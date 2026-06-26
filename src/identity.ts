// Map the caller to an Arcade user_id so the agent's tool calls run under THAT
// person's OAuth grants (least privilege, per action). Vapi gives us the
// caller's phone number on phone calls (call.customer.number); on web calls or
// for stronger auth we use a spoken access code passed as a tool argument.
//
// This is what makes the demo MULTI-USER: each distinct user_id has its own
// Arcade grants, so two callers can do different things from the same number —
// each acts only as themselves, with only what they've connected.
//
// SECURITY: caller-ID is spoofable, so a phone number only resolves to a real
// identity if it's explicitly pre-enrolled in CALLER_MAP. Anyone we can't map
// to a known person becomes ANONYMOUS — a user_id with no grants — so an
// unrecognized caller can NEVER act as you (or anyone else). In production,
// swap CALLER_MAP for a verified identity (signed JWT / SSO).

import { config } from "./config.js";

// A user_id that, by design, has authorized nothing. Every tool call for this
// user trips Arcade's auth-required gate, so anonymous callers do nothing.
export const ANONYMOUS_USER_ID = "anonymous@voice-to-pr.demo";

export interface CallerIdentity {
  userId: string;
  method: "access_code" | "phone" | "anonymous";
  // True only when we trust this is a specific, pre-enrolled person.
  known: boolean;
}

export function identifyCaller(input: { number?: string; accessCode?: string }): CallerIdentity {
  const map = config.callerMap;

  // 1) Spoken access code — the credential you hand out (and rotate) for a demo.
  const code = input.accessCode?.trim();
  if (code && map[code]) {
    return { userId: map[code], method: "access_code", known: true };
  }

  // 2) Pre-enrolled phone number — convenience for known teammates only.
  const number = input.number?.trim();
  if (number && map[number]) {
    return { userId: map[number], method: "phone", known: true };
  }

  // 3) Everyone else: no identity we trust -> no grants -> no actions.
  return { userId: ANONYMOUS_USER_ID, method: "anonymous", known: false };
}
