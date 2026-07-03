// The Hono app: the public surface Vapi talks to, plus the Inngest endpoint.
// Hono runs unchanged on Node (via @hono/node-server, see server.ts) and on
// Cloudflare Workers (see worker.ts).
//
//   POST /api/vapi   <- Vapi tool-call webhook
//   /api/inngest     <- Inngest serves + runs the durable workflow here
//   GET  /call       <- click-to-talk web demo
//   GET  /health     <- liveness

import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { serve as inngestServe } from "inngest/hono";
import { callPageHtml } from "./call-page.js";
import { connectLinks, enrollSelf, getCallerStore, resolveCaller } from "./callers.js";
import { accessHook, hookHealth, postHook, preHook, verifyHookAuth } from "./cate.js";
import { config, describeMode } from "./config.js";
import { connectPageHtml, verifyResultPage } from "./connect-page.js";
import { homePageHtml } from "./home-page.js";
import { settingsPageHtml } from "./settings-page.js";
import type { CallerIdentity } from "./identity.js";
import { CODING_TASK_EVENT, inngest } from "./inngest/client.js";
import { functions } from "./inngest/functions.js";
import {
  ArcadeAuthRequiredError,
  authStatus,
  confirmUserIdentity,
  listMyEmails,
  listMyOpenPrs,
  TOOLS,
} from "./integrations/arcade.js";
import {
  BRIEF_TOOL,
  buildResults,
  CODING_TASK_TOOL,
  extractToolCalls,
  getCaller,
  getCallId,
  getMessageType,
  type ParsedToolCall,
  type VapiWebhookBody,
} from "./vapi.js";

export const app = new Hono();

app.get("/health", (c) => c.json({ ok: true, mode: describeMode() }));

app.get("/", (c) => c.html(homePageHtml(process.env.DEMO_PHONE || "+1 (580) 729-3384")));

app.get("/call", (c) => c.html(callPageHtml(config.vapi.publicKey, config.vapi.assistantId)));

app.get("/settings", (c) => c.html(settingsPageHtml()));

// Self-serve enrollment: anyone connects their own GitHub and gets a call-in PIN.
app.get("/connect", (c) => c.html(connectPageHtml(config.vapi.publicKey, config.vapi.assistantId)));
app.post("/api/connect", async (c) => {
  const enrollment = await enrollSelf(getCallerStore(c.env));
  // Bind this browser to its user_id so the custom verifier (/auth/verify) can
  // confirm the same person who started the OAuth flow.
  setCookie(c, "vtp_uid", enrollment.userId, {
    path: "/",
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    maxAge: 6 * 60 * 60,
  });
  return c.json(enrollment);
});
app.get("/api/connect/status", async (c) => {
  const userId = c.req.query("u");
  return c.json({ links: userId ? await connectLinks(userId) : [] });
});

// Custom user verifier: Arcade redirects here (303) after a user authorizes a
// tool. We confirm the browser's user_id (cookie set at /api/connect) matches the
// flow, which lets end-users with ANY user_id authorize without an Arcade.dev login.
// Configure this URL in Arcade dashboard → Auth → Settings → Custom verifier.
app.get("/auth/verify", async (c) => {
  const flowId = c.req.query("flow_id");
  const userId = getCookie(c, "vtp_uid");
  if (!flowId || !userId) {
    return c.html(verifyResultPage(false, "Missing session — start again at /connect."), 400);
  }
  try {
    const { nextUri } = await confirmUserIdentity(flowId, userId);
    if (nextUri) return c.redirect(nextUri, 303);
    return c.html(verifyResultPage(true));
  } catch (err) {
    console.warn(`[verify] ${(err as Error).message}`);
    return c.html(verifyResultPage(false, "We couldn't verify this session. Please try again."), 400);
  }
});

// Arcade Contextual Access (CATE) hooks — Arcade calls these during tool execution.
app.get("/hooks/health", (c) => c.json(hookHealth()));
app.post("/hooks/access", async (c) => {
  if (!verifyHookAuth(c.req.header("authorization"))) return c.json({ error: "unauthorized" }, 401);
  return c.json(accessHook(await c.req.json().catch(() => ({}))));
});
app.post("/hooks/pre", async (c) => {
  if (!verifyHookAuth(c.req.header("authorization"))) return c.json({ error: "unauthorized" }, 401);
  return c.json(preHook(await c.req.json().catch(() => ({}))));
});
app.post("/hooks/post", async (c) => {
  if (!verifyHookAuth(c.req.header("authorization"))) return c.json({ error: "unauthorized" }, 401);
  return c.json(postHook(await c.req.json().catch(() => ({}))));
});

app.on(["GET", "POST", "PUT"], "/api/inngest", inngestServe({ client: inngest, functions }));

app.post("/api/vapi", async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as VapiWebhookBody;
  const type = getMessageType(body);

  if (type !== "tool-calls") {
    if (type === "end-of-call-report") console.log(`[vapi] call ${getCallId(body) ?? "?"} ended.`);
    return c.json({});
  }

  const caller = getCaller(body);
  const store = getCallerStore(c.env);
  const results: Array<{ toolCallId: string; result?: string; error?: string }> = [];

  for (const call of extractToolCalls(body)) {
    // Per call: resolve the caller to an Arcade user (static PIN/team, then the
    // dynamic /connect store). The access code may be spoken per request.
    const accessCode = String(call.args.access_code ?? "").trim() || undefined;
    const identity = await resolveCaller({ number: caller.number, accessCode, store });

    if (call.name === CODING_TASK_TOOL) {
      results.push(await handleCodingTask(call, caller, body, identity));
    } else if (call.name === BRIEF_TOOL) {
      results.push(await handleBrief(call, identity));
    } else {
      results.push({ toolCallId: call.id, error: `Unknown tool: ${call.name}` });
    }
  }

  return c.json(buildResults(results));
});

type Caller = ReturnType<typeof getCaller>;

// submit_coding_task: hand off to the durable workflow, running as the caller.
// We synchronously check which tools the caller has granted (the auth-interrupt
// beat) so the assistant can say what still needs connecting.
async function handleCodingTask(
  call: ParsedToolCall,
  caller: Caller,
  body: VapiWebhookBody,
  identity: CallerIdentity,
) {
  const instruction = String(call.args.instruction ?? "").trim();
  if (!instruction) {
    return { toolCallId: call.id, error: "I didn't catch what you'd like changed." };
  }

  const repoUrl = resolveRepo(String(call.args.repo ?? "").trim());
  const slackChannel = String(call.args.slack_channel ?? "").trim() || config.routing.slackChannel;
  const callerName = String(call.args.caller_name ?? caller.name ?? "").trim() || undefined;
  const requestId = crypto.randomUUID().slice(0, 8);

  // No trusted identity -> do nothing. We never run as a fallback user, so an
  // unrecognized caller can't open PRs (or burn agent compute) as anyone.
  if (identity.method === "anonymous") {
    return {
      toolCallId: call.id,
      result:
        "I couldn't verify who you are, so I can't make changes on anyone's behalf. " +
        "Tell me your access code and I'll run this as you.",
    };
  }

  // Auth-interrupt: which of the actions we'll take as this caller aren't granted yet?
  const missing = await missingGrants(identity.userId, [
    { label: "Slack", tool: TOOLS.slackSend },
    { label: "GitHub", tool: TOOLS.githubCreatePr },
    { label: "Gmail", tool: TOOLS.gmailSend },
  ]);

  await inngest.send({
    name: CODING_TASK_EVENT,
    data: {
      requestId,
      repoUrl,
      instruction,
      slackChannel,
      userId: identity.userId,
      actingMethod: identity.method,
      callerName,
      callerNumber: caller.number,
      vapiCallId: getCallId(body),
    },
  });
  console.log(`[vapi] queued ${requestId} as ${identity.userId} (${identity.method}): "${instruction}" on ${repoUrl}`);

  const base = `Got it — running this as ${shortUser(identity.userId)}. A Cursor agent is coding now; I'll open the pull request and post to ${slackChannel} when it's ready. Tracking id ${requestId}.`;
  const authMsg = missing.length
    ? ` Heads up: to act fully as you, you still need to connect ${joinAnd(missing)} — I've put the links in the call summary.`
    : "";
  return { toolCallId: call.id, result: base + authMsg };
}

// brief_me: a pure per-user Arcade read (no Cursor) — your inbox + open PRs.
async function handleBrief(call: ParsedToolCall, identity: CallerIdentity) {
  const repoUrl = resolveRepo(String(call.args.repo ?? "").trim());

  if (identity.method === "anonymous") {
    return {
      toolCallId: call.id,
      result: "I couldn't verify who you are. Tell me your access code and I'll read your inbox and pull requests.",
    };
  }

  const parts: string[] = [];
  const needsAuth: string[] = [];

  try {
    const emails = await listMyEmails({ userId: identity.userId, n: 5 });
    parts.push(
      emails.length
        ? `${emails.length} recent emails, latest "${emails[0]?.subject ?? "no subject"}" from ${emails[0]?.from ?? "someone"}`
        : "no recent emails",
    );
  } catch (err) {
    if (err instanceof ArcadeAuthRequiredError) needsAuth.push("Gmail");
    else console.warn(`[brief] gmail: ${(err as Error).message}`);
  }

  try {
    const prs = await listMyOpenPrs({ repoUrl, userId: identity.userId });
    parts.push(prs.length ? `${prs.length} open pull requests on that repo` : "no open pull requests");
  } catch (err) {
    if (err instanceof ArcadeAuthRequiredError) needsAuth.push("GitHub");
    else console.warn(`[brief] github: ${(err as Error).message}`);
  }

  const who = shortUser(identity.userId);
  let result = parts.length ? `For ${who}: ${parts.join("; ")}.` : `I couldn't read anything for ${who}.`;
  if (needsAuth.length) result += ` To read your ${joinAnd(needsAuth)}, connect ${needsAuth.length > 1 ? "them" : "it"} first.`;
  return { toolCallId: call.id, result };
}

async function missingGrants(
  userId: string,
  tools: Array<{ label: string; tool: string }>,
): Promise<string[]> {
  const missing: string[] = [];
  for (const t of tools) {
    try {
      const s = await authStatus(t.tool, userId);
      if (!s.completed) {
        missing.push(t.label);
        if (s.url) console.log(`[auth] ${userId} connect ${t.label}: ${s.url}`);
      }
    } catch (err) {
      console.warn(`[auth] check failed for ${t.label}: ${(err as Error).message}`);
    }
  }
  return missing;
}

// Use the caller-named repo only if it's a real github.com/owner/repo URL;
// otherwise fall back to the default (the voice agent sometimes turns a project
// name into a malformed URL like github.com/voice-to-pr).
function resolveRepo(requested: string): string {
  return /github\.com\/[^/\s]+\/[^/\s]+/i.test(requested) ? requested : config.cursor.defaultRepoUrl;
}

function shortUser(userId: string): string {
  return userId.split("@")[0] || userId;
}

function joinAnd(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
