// Pre-authorize the Arcade tools the workflow uses (Slack, GitHub, Gmail) for a
// given user_id. Prints an OAuth URL for anything not yet granted; open it,
// approve, and that user's tool calls will then execute AS THEM.
//
// This is how you pre-enroll a team for the multi-user demo — each person
// connects their own accounts once, ahead of time, so on stage their calls open
// PRs authored by them.
//
//   npm run authorize                  # you (ARCADE_USER_ID)
//   npm run authorize -- alice@acme.com   # pre-enroll a teammate
//   USER_ID="+15551234567" npm run authorize

import { Arcade } from "@arcadeai/arcadejs";
import { config } from "../src/config.js";

if (!config.arcade.apiKey) {
  console.error("Missing ARCADE_API_KEY in .env");
  process.exit(1);
}

const userId = process.argv[2]?.trim() || process.env.USER_ID?.trim() || config.arcade.userId;

const client = new Arcade({ apiKey: config.arcade.apiKey });
const tools = [
  "Slack.SendMessage",
  "Github.CreatePullRequest",
  "Github.ListPullRequests",
  "Gmail.SendEmail",
  "Gmail.ListEmails",
];

console.log(`Authorizing tools as ${userId}:\n`);
let pending = 0;
for (const tool of tools) {
  try {
    const auth = await client.tools.authorize({ tool_name: tool, user_id: userId });
    if (auth.status === "completed") {
      console.log(`✓ ${tool} already authorized`);
    } else {
      pending++;
      console.log(`→ Connect ${tool}:\n   ${auth.url}`);
    }
  } catch (err) {
    console.error(`! ${tool}: ${(err as Error).message}`);
  }
}

console.log(
  pending
    ? `\nOpen the ${pending} link(s) above and approve as ${userId}, then re-run to confirm all ✓.`
    : `\nAll tools authorized for ${userId}. 🎉`,
);
export {};
