// Self-serve sign-up page (GET /connect), styled in the Arcade "Token Drop"
// design system: pure-black editorial, Arcade red (#ff0037), GT Cinetype/Sectra/
// Mono with system fallbacks, mono-uppercase labels, thin borders, stage grid.
// Anyone connects their own GitHub/Slack/Gmail, gets a call-in PIN, and the PR
// is opened as THEM.

import { htmlDoc } from "./ui.js";

export function connectPageHtml(publicKey: string, assistantId: string): string {
  const ready = Boolean(publicKey && assistantId);
  const cfg = "window.__CFG__=" + JSON.stringify({ publicKey, assistantId, ready }) + ";";
  const css = `
  body { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
  .card { width:min(440px,94vw); background:var(--panel); border:1px solid var(--line);
    border-radius:16px; padding:30px 26px 20px; box-shadow:0 24px 64px rgba(0,0,0,.35); }
  html.theme-light .card { box-shadow:0 24px 64px rgba(0,0,0,.12); }
  .brand { justify-content:center; margin-bottom:16px; }
  h1 { font-size:30px; line-height:1.12; margin:0 0 10px; text-align:center; }
  .sub { text-align:center; font-size:14px; margin:0 0 24px; }
  .sub b { color:var(--inksoft); font-weight:600; }
  .lbl { margin-bottom:6px; display:block; }
  input { width:100%; background:var(--raise); border:1px solid var(--line2); border-radius:10px;
    padding:12px 13px; color:var(--ink); font-size:14px; font-family:var(--sans); outline:none; transition:border-color .15s; margin-bottom:12px; }
  input:focus { border-color:var(--arred); }
  .btn { width:100%; }
  .btn.ghost { margin-top:8px; }
  .btn.mini { width:auto; padding:8px 13px; font-size:11px; border:1px solid var(--line2); }
  .pinwrap { text-align:center; margin:8px 0 20px; }
  .pinwrap .k { font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.12em; color:var(--muted); }
  .pinwrap .v { font-family:var(--mono); font-size:42px; letter-spacing:.2em; color:var(--lime); font-weight:700;
    margin-top:6px; font-variant-numeric:tabular-nums; text-shadow:0 0 30px rgba(196,255,0,.3); }
  .row { display:flex; align-items:center; justify-content:space-between; gap:12px; border:1px solid var(--line);
    border-radius:10px; padding:11px 13px; margin-bottom:8px; background:var(--panel); }
  .row .name { font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.04em; color:var(--inksoft); }
  .row.done .name { color:var(--green); }
  #ready { margin-top:20px; padding-top:18px; border-top:1px solid var(--line); text-align:center; }
  #ready .ok { color:var(--green); font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.06em; margin:0 0 12px; }
  .status { margin-top:12px; min-height:18px; color:var(--inksoft); font-size:13px; font-family:var(--mono); }
  .notice { background:rgba(255,0,55,.12); border:1px solid var(--arred); color:var(--inksoft);
    padding:10px; border-radius:10px;
    margin-bottom:16px; font-size:13px; font-family:var(--mono); }
  .foot { margin-top:22px; text-align:center; }
  .meta { margin-top:10px; display:flex; justify-content:center; gap:14px; }
  .meta a { font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:var(--inksoft); }
  .meta a:hover { color:var(--ink); }
  `;

  const body = `
  <div class="card">
    <div class="brand"><span class="mark"></span><span class="wm">Arcade</span></div>
    <h1>Call your codebase</h1>
    <p class="sub">Connect your own GitHub, get a call-in PIN, then phone it in &mdash; the pull request is opened as <b>you</b>.</p>
    ${ready ? "" : '<div class="notice">Voice not configured (VAPI keys) — you can still connect and call the number.</div>'}
    <div id="step1">
      <span class="lbl">Your name (optional)</span>
      <input id="name" placeholder="e.g. Alex" autocomplete="off"/>
      <button id="go" class="btn prim">Get my PIN &rarr;</button>
    </div>
    <div id="step2" style="display:none">
      <div class="pinwrap"><div class="k">Your call-in PIN</div><div class="v" id="pin">----</div></div>
      <span class="lbl">Connect your accounts</span>
      <div id="links"></div>
      <button id="refresh" class="btn ghost">I&rsquo;ve connected &mdash; refresh</button>
      <div id="ready" style="display:none">
        <div class="ok">You&rsquo;re set &mdash; call in and say your PIN</div>
        <button id="mic" class="btn prim">Tap to talk</button>
        <div class="status" id="status"></div>
      </div>
    </div>
    <div class="foot">Arcade per-user OAuth · Vapi · Inngest · Cursor</div>
    <div class="meta"><a href="/settings">Settings</a><a href="/">Home</a></div>
  </div>
<script>${cfg}</script>
<script type="module">
  const C = window.__CFG__;
  const $ = (id) => document.getElementById(id);
  let userId = null, pin = null, vapi = null, live = false;

  function renderLinks(links) {
    const box = $("links"); box.innerHTML = "";
    let allDone = true;
    for (const l of links) {
      if (!l.completed) allDone = false;
      const row = document.createElement("div");
      row.className = "row" + (l.completed ? " done" : "");
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = (l.completed ? "✓ " : "○ ") + l.label + (l.completed ? " connected" : "");
      row.appendChild(name);
      if (!l.completed) {
        const a = document.createElement("a");
        a.href = l.url || "#"; a.target = "_blank"; a.rel = "noopener";
        a.className = "btn mini"; a.textContent = "Connect";
        row.appendChild(a);
      }
      box.appendChild(row);
    }
    $("ready").style.display = allDone ? "block" : "none";
    $("refresh").style.display = allDone ? "none" : "block";
  }

  $("go").addEventListener("click", async () => {
    $("go").disabled = true; $("go").textContent = "Setting up…";
    try {
      const r = await fetch("/api/connect", { method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({ name: $("name").value.trim() }) });
      const d = await r.json();
      userId = d.userId; pin = d.pin;
      $("pin").textContent = d.pin;
      renderLinks(d.links);
      $("step1").style.display = "none";
      $("step2").style.display = "block";
    } catch (e) {
      $("go").disabled = false; $("go").textContent = "Get my PIN →";
      alert("Something went wrong — try again.");
    }
  });

  $("refresh").addEventListener("click", async () => {
    if (!userId) return;
    $("refresh").textContent = "Checking…";
    try {
      const r = await fetch("/api/connect/status?u=" + encodeURIComponent(userId));
      const d = await r.json();
      renderLinks(d.links);
    } finally { $("refresh").textContent = "I've connected — refresh"; }
  });

  $("mic").addEventListener("click", async () => {
    if (!C.ready) { $("status").textContent = "Voice not configured — call the number instead."; return; }
    if (!vapi) {
      const mod = await import("https://esm.sh/@vapi-ai/web@2.5.2");
      vapi = new (mod.default)(C.publicKey);
      vapi.on("call-start", () => { live = true; $("mic").textContent = "End call"; $("status").textContent = "Connected — say: my code is " + pin; });
      vapi.on("call-end", () => { live = false; $("mic").textContent = "Tap to talk"; $("status").textContent = "Call ended."; });
      vapi.on("message", (m) => { if (m && m.type === "transcript" && m.transcriptType === "final") $("status").textContent = (m.role === "user" ? "you: " : "agent: ") + m.transcript; });
      vapi.on("error", (e) => { $("status").textContent = "Error: " + ((e && e.message) || e); });
    }
    live ? vapi.stop() : vapi.start(C.assistantId);
  });
  </script>
`;

  return htmlDoc("Call your codebase · Arcade", body, css);
}

// Shown after the custom verifier (/auth/verify) runs, in the OAuth popup/tab.
export function verifyResultPage(ok: boolean, message?: string): string {
  const title = ok ? "GitHub connected" : "Couldn't connect";
  const detail = ok
    ? "You're verified. Go back to the previous tab, tap \u201Crefresh\u201D, then call in and say your PIN."
    : message || "Something went wrong.";
  const color = ok ? "#3fd17a" : "#ff0037";
  const css = `
  body { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
  .card { width:min(420px,92vw); background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:32px 26px; text-align:center; }
  .mark { width:11px; height:11px; background:${color}; transform:rotate(45deg); margin:0 auto 16px; box-shadow:0 0 22px ${color}55; }
  h1 { font-size:26px; margin:0 0 10px; }
  p { color:var(--inksoft); font-size:14px; line-height:1.55; margin:0 0 18px; }
  a { display:inline-block; font-family:var(--mono); font-size:12px; text-transform:uppercase;
    letter-spacing:.06em; color:#fff; background:var(--arred); border-radius:10px; padding:11px 16px; }
  `;
  const body = `<div class="card">
  <div class="mark"></div>
  <h1>${title}</h1>
  <p>${detail}</p>
  <a href="/connect">Back to sign-up</a>
</div>`;
  return htmlDoc(`${title} · Arcade`, body, css);
}
