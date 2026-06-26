// Self-serve enrollment for the multi-user demo. Anyone hits /connect, gets a
// short call-in PIN, and connects THEIR OWN GitHub/Slack/Gmail. Because static
// config can't grow at runtime, the PIN -> user_id map lives in Workers KV (and
// an in-memory fallback for local dev).
//
// SECURITY: a self-signup always gets a fresh, ISOLATED user_id ("web-<uuid>"),
// never a real or pre-enrolled identity. So typing someone else's email can't
// hijack their grants — the only way to act as a GitHub user is to complete that
// provider's OAuth yourself.

import { authStatus, TOOLS } from "./integrations/arcade.js";
import { identifyCaller, type CallerIdentity } from "./identity.js";

interface KVLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

export interface CallerStore {
  getUser(code: string): Promise<string | undefined>;
  putCode(code: string, userId: string, ttlSeconds: number): Promise<void>;
}

// In-memory fallback for local dev (no KV binding). Module-level so it survives
// across requests within a single Node process.
const mem = new Map<string, { userId: string; exp: number }>();
function memStore(): CallerStore {
  return {
    async getUser(code) {
      const e = mem.get(code);
      if (!e) return undefined;
      if (e.exp < Date.now()) {
        mem.delete(code);
        return undefined;
      }
      return e.userId;
    },
    async putCode(code, userId, ttl) {
      mem.set(code, { userId, exp: Date.now() + ttl * 1000 });
    },
  };
}

function kvStore(kv: KVLike): CallerStore {
  return {
    async getUser(code) {
      return (await kv.get("pin:" + code)) ?? undefined;
    },
    async putCode(code, userId, ttl) {
      await kv.put("pin:" + code, userId, { expirationTtl: ttl });
    },
  };
}

export function getCallerStore(env?: unknown): CallerStore {
  const kv = (env as { CALLERS?: KVLike } | undefined)?.CALLERS;
  return kv ? kvStore(kv) : memStore();
}

const CODE_TTL = 6 * 60 * 60; // 6h — demo PINs auto-expire.

// GitHub only for self-serve: it's the core "PR as you" beat, and a GitHub App
// can be made public instantly (no Google-style restricted-scope review).
const CONNECT_TOOLS: Array<{ tool: string; label: string }> = [
  { tool: TOOLS.githubCreatePr, label: "GitHub" },
];

export interface ConnectLink {
  label: string;
  url?: string;
  completed: boolean;
}

/** Per-tool authorize status + OAuth URL for a given user_id. */
export async function connectLinks(userId: string): Promise<ConnectLink[]> {
  const out: ConnectLink[] = [];
  for (const t of CONNECT_TOOLS) {
    try {
      const s = await authStatus(t.tool, userId);
      out.push({ label: t.label, url: s.url, completed: s.completed });
    } catch {
      out.push({ label: t.label, completed: false });
    }
  }
  return out;
}

async function uniquePin(store: CallerStore): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    if (!(await store.getUser(pin))) return pin;
  }
  return String(Math.floor(1000 + Math.random() * 9000));
}

export interface Enrollment {
  pin: string;
  userId: string;
  links: ConnectLink[];
}

/** Mint an isolated user_id + PIN and return its connect links. */
export async function enrollSelf(store: CallerStore): Promise<Enrollment> {
  const userId = "web-" + crypto.randomUUID();
  const pin = await uniquePin(store);
  await store.putCode(pin, userId, CODE_TTL);
  const links = await connectLinks(userId);
  return { pin, userId, links };
}

/** Static CALLER_MAP first (your PIN + pre-enrolled team), then the dynamic store. */
export async function resolveCaller(input: {
  number?: string;
  accessCode?: string;
  store: CallerStore;
}): Promise<CallerIdentity> {
  const stat = identifyCaller({ number: input.number, accessCode: input.accessCode });
  if (stat.method !== "anonymous") return stat;

  const code = input.accessCode?.trim();
  if (code) {
    const userId = await input.store.getUser(code);
    if (userId) return { userId, method: "access_code", known: true };
  }
  return stat;
}
