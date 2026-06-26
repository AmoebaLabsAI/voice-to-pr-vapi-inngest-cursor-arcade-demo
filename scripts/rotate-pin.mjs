// Rotate the demo PIN that maps to you (ARCADE_USER_ID): revoke the old code,
// mint a fresh random 4-digit one, rewrite .env, and emit the new CALLER_MAP
// JSON on stdout so it can be piped straight into `wrangler secret put`.
// Teammate entries (other users, or +phone keys) are left untouched.
//
//   npm run rotate-pin     # new PIN -> you, updates .env + pushes the secret
//
// Human-readable output goes to stderr; ONLY the JSON goes to stdout.

import fs from "node:fs";
import path from "node:path";

const ENV = path.resolve(process.cwd(), ".env");
if (!fs.existsSync(ENV)) {
  process.stderr.write(`No .env at ${ENV}\n`);
  process.exit(1);
}

const lines = fs.readFileSync(ENV, "utf8").split("\n");
const readKey = (k) => {
  const l = lines.find((x) => x.startsWith(k + "="));
  if (!l) return "";
  let v = l.slice(k.length + 1).trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1);
  }
  return v;
};

const owner = readKey("ARCADE_USER_ID");
if (!owner) {
  process.stderr.write("ARCADE_USER_ID not set in .env — can't tell which entry is your PIN.\n");
  process.exit(1);
}

let map = {};
try {
  map = JSON.parse(readKey("CALLER_MAP") || "{}");
} catch {
  map = {};
}

// Revoke the previous demo PIN(s): code keys (not +phone) that resolve to you.
const removed = [];
for (const k of Object.keys(map)) {
  if (map[k] === owner && !k.startsWith("+")) {
    removed.push(k);
    delete map[k];
  }
}

// Mint a fresh 4-digit PIN that doesn't collide with any existing key.
let pin;
do {
  pin = String(Math.floor(1000 + Math.random() * 9000));
} while (map[pin]);
map[pin] = owner;

const json = JSON.stringify(map);
const idx = lines.findIndex((x) => x.startsWith("CALLER_MAP="));
const newLine = "CALLER_MAP=" + json;
if (idx >= 0) lines[idx] = newLine;
else lines.push(newLine);
fs.writeFileSync(ENV, lines.join("\n"));

process.stderr.write(
  `\n  Rotated demo PIN${removed.length ? ` (revoked ${removed.join(", ")})` : ""}:\n` +
    `    ${pin}  ->  ${owner}\n` +
    `  Updated .env. Pushing CALLER_MAP to the Worker...\n\n`,
);
process.stdout.write(json);
