// Click-to-talk web demo (GET /call), in the shared Arcade "Token Drop" design.
// Loads the Vapi browser SDK from a CDN and starts a web call with the PUBLIC key.

import { htmlDoc } from "./ui.js";

export function callPageHtml(publicKey: string, assistantId: string): string {
  const ready = Boolean(publicKey && assistantId);
  const cfg = `window.__VAPI__=${JSON.stringify({ publicKey, assistantId, ready })};`;
  const css = `
    body { display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; }
    .card { width:min(460px,94vw); background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:30px 26px 22px; text-align:center; }
    .card .brand { justify-content:center; margin-bottom:16px; }
    h1 { font-size:28px; margin:0 0 8px; }
    .sub { font-size:14px; margin:0 0 24px; }
    .mic { width:120px; height:120px; border-radius:999px; border:1px solid var(--line2); background:var(--arred); color:#fff;
      font-family:var(--mono); font-size:14px; font-weight:700; text-transform:uppercase; letter-spacing:.08em; cursor:pointer; transition:transform .12s, background .15s; }
    .mic:hover { transform:translateY(-2px); }
    .mic:disabled { opacity:.5; cursor:not-allowed; }
    .mic.live { background:#7a0020; }
    .status { margin-top:16px; min-height:20px; color:var(--inksoft); font-size:13px; font-family:var(--mono); }
    .hint { margin-top:10px; color:var(--muted); font-size:12px; }
    .hint a { color:var(--inksoft); }
    .log { margin-top:18px; text-align:left; max-height:220px; overflow:auto; display:flex; flex-direction:column; gap:8px; }
    .line { padding:8px 12px; border-radius:10px; font-size:13px; line-height:1.4; max-width:88%; font-family:var(--mono); }
    .line.user { background:var(--raise); align-self:flex-end; }
    .line.assistant { background:#1a0010; border:1px solid #3a0a24; align-self:flex-start; }
    .chips { margin-top:24px; display:flex; gap:8px; flex-wrap:wrap; justify-content:center; }
    .notice { background:#1a0008; border:1px solid var(--arred); color:#ffb3c1; padding:10px; border-radius:10px; margin-bottom:16px; font-size:13px; font-family:var(--mono); }
  `;
  const body = `
  <div class="card">
    <div class="brand"><span class="mark"></span><span class="wm">voice-to-pr</span></div>
    <h1>Talk to your codebase</h1>
    <p class="sub">Tap the mic and say what you want changed &mdash; a Cursor agent opens the PR as you.</p>
    ${ready ? "" : '<div class="notice">Not configured: set VAPI_PUBLIC_KEY and VAPI_ASSISTANT_ID.</div>'}
    <button id="mic" class="mic" ${ready ? "" : "disabled"}>Tap to talk</button>
    <div class="status" id="status">${ready ? "Tap to talk" : "Unavailable"}</div>
    <div class="hint">Try: &ldquo;there&rsquo;s a typo in the README, fix it.&rdquo; &middot; First connect at <a href="/connect">/connect</a> &middot; Theme in <a href="/settings">/settings</a></div>
    <div class="log" id="log"></div>
    <div class="chips"><span class="chip">Vapi</span><span class="chip">Inngest</span><span class="chip">Cursor</span><span class="chip">Arcade</span></div>
  </div>
<script>${cfg}</script>
<script type="module">
  const C = window.__VAPI__;
  const mic = document.getElementById("mic");
  const statusEl = document.getElementById("status");
  const log = document.getElementById("log");
  const setStatus = (t) => { statusEl.textContent = t; };
  const addLine = (role, text) => {
    const d = document.createElement("div");
    d.className = "line " + (role === "user" ? "user" : "assistant");
    d.textContent = (role === "user" ? "you: " : "agent: ") + text;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  };
  if (C.ready) {
    try {
      const mod = await import("https://esm.sh/@vapi-ai/web@2.5.2");
      const Vapi = mod.default;
      const vapi = new Vapi(C.publicKey);
      let live = false;
      mic.addEventListener("click", () => { live ? vapi.stop() : vapi.start(C.assistantId); });
      vapi.on("call-start", () => { live = true; mic.classList.add("live"); mic.textContent = "End call"; setStatus("Connected — start talking"); });
      vapi.on("call-end", () => { live = false; mic.classList.remove("live"); mic.textContent = "Tap to talk"; setStatus("Call ended — tap to talk again"); });
      vapi.on("speech-start", () => setStatus("Assistant speaking…"));
      vapi.on("speech-end", () => setStatus("Listening…"));
      vapi.on("message", (m) => { if (m && m.type === "transcript" && m.transcriptType === "final") addLine(m.role, m.transcript); });
      vapi.on("error", (e) => setStatus("Error: " + ((e && e.message) || e)));
    } catch (err) {
      setStatus("Failed to load voice SDK: " + (err && err.message ? err.message : err));
    }
  }
</script>`;
  return htmlDoc("Talk to your codebase · Arcade", body, css);
}
