// Self-serve sign-up page (GET /connect), styled in the Arcade "Token Drop"
// design system: pure-black editorial, Arcade red (#ff0037), GT Cinetype/Sectra/
// Mono with system fallbacks, mono-uppercase labels, thin borders, stage grid.
// Anyone connects their own GitHub/Slack/Gmail, gets a call-in PIN, and the PR
// is opened as THEM.

export function connectPageHtml(publicKey: string, assistantId: string): string {
  const ready = Boolean(publicKey && assistantId);
  const cfg = "window.__CFG__=" + JSON.stringify({ publicKey, assistantId, ready }) + ";";
  return `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Call your codebase · Arcade</title>
<style>
  :root {
    --paper:#000; --panel:#0c0c0c; --raise:#141414;
    --line:#222; --line2:#333; --ink:#fff; --inksoft:#bdbdbd; --muted:#7c7c7c;
    --arred:#ff0037; --arred-h:#d4002e; --lime:#c4ff00; --green:#3fd17a;
    --sans:"GT Cinetype", Arial, system-ui, sans-serif;
    --serif:"GT Sectra", Georgia, serif;
    --mono:"GT Cinetype Mono", ui-monospace, "JetBrains Mono", monospace;
    color-scheme: dark;
  }
  * { box-sizing: border-box; }
  html, body { margin:0; min-height:100vh; background:var(--paper); color:var(--ink); font-family:var(--sans); }
  ::selection { background:var(--arred); color:#fff; }
  body { display:flex; align-items:center; justify-content:center; padding:24px; position:relative; isolation:isolate; }
  /* Arcade "stage" grid backdrop */
  body::before {
    content:""; position:fixed; inset:0; z-index:-1;
    background-image:
      linear-gradient(to right, rgba(255,255,255,.04) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,.04) 1px, transparent 1px);
    background-size:64px 64px;
    -webkit-mask-image: radial-gradient(ellipse at 50% 28%, #000 28%, transparent 72%);
    mask-image: radial-gradient(ellipse at 50% 28%, #000 28%, transparent 72%);
  }
  .card { width:min(440px,94vw); background:var(--panel); border:1px solid var(--line);
    border-radius:16px; padding:30px 26px 20px; box-shadow:0 24px 64px rgba(0,0,0,.6); }
  .brand { display:flex; align-items:center; justify-content:center; gap:9px; margin-bottom:16px; }
  .brand .mark { width:11px; height:11px; background:var(--arred); transform:rotate(45deg);
    box-shadow:0 0 22px rgba(255,0,55,.55); }
  .brand .wm { font-family:var(--mono); font-size:12px; letter-spacing:.2em; text-transform:uppercase; font-weight:700; }
  h1 { font-family:var(--serif); font-weight:400; font-size:30px; line-height:1.12; margin:0 0 10px; text-align:center; }
  .sub { color:var(--muted); text-align:center; font-size:14px; line-height:1.55; margin:0 0 24px; }
  .sub b { color:var(--inksoft); font-weight:600; }
  .lbl { font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:var(--muted); margin-bottom:6px; display:block; }
  input { width:100%; background:#0a0a0a; border:1px solid var(--line2); border-radius:10px;
    padding:12px 13px; color:var(--ink); font-size:14px; font-family:var(--sans); outline:none; transition:border-color .15s; margin-bottom:12px; }
  input:focus { border-color:var(--arred); }
  .btn { width:100%; border:none; border-radius:10px; padding:13px 16px; cursor:pointer;
    font-family:var(--mono); font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:.06em;
    transition:background .15s,border-color .15s,color .15s,transform .12s; }
  .btn.prim { background:var(--arred); color:#fff; }
  .btn.prim:hover { background:var(--arred-h); }
  .btn:disabled { opacity:.55; cursor:not-allowed; }
  .btn.ghost { background:transparent; border:1px solid var(--line2); color:var(--inksoft); margin-top:8px; }
  .btn.ghost:hover { border-color:var(--arred); color:var(--ink); }
  .btn.mini { width:auto; padding:8px 13px; font-size:11px; background:transparent; border:1px solid var(--line2);
    color:var(--inksoft); text-decoration:none; display:inline-block; }
  .btn.mini:hover { border-color:var(--arred); color:var(--ink); }
  .pinwrap { text-align:center; margin:8px 0 20px; }
  .pinwrap .k { font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.12em; color:var(--muted); }
  .pinwrap .v { font-family:var(--mono); font-size:42px; letter-spacing:.2em; color:var(--lime); font-weight:700;
    margin-top:6px; font-variant-numeric:tabular-nums; text-shadow:0 0 30px rgba(196,255,0,.3); }
  .row { display:flex; align-items:center; justify-content:space-between; gap:12px; border:1px solid var(--line);
    border-radius:10px; padding:11px 13px; margin-bottom:8px; }
  .row .name { font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.04em; color:var(--inksoft); }
  .row.done .name { color:var(--green); }
  #ready { margin-top:20px; padding-top:18px; border-top:1px solid var(--line); text-align:center; }
  #ready .ok { color:var(--green); font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.06em; margin:0 0 12px; }
  .status { margin-top:12px; min-height:18px; color:var(--inksoft); font-size:13px; font-family:var(--mono); }
  .kbdhint { margin-top:14px; text-align:center; color:var(--muted); font-size:12px; font-family:var(--mono); }
  kbd { display:inline-block; padding:2px 6px; border-radius:6px; border:1px solid var(--line2); background:rgba(255,255,255,.03); color:var(--inksoft); font-family:var(--mono); font-size:11px; letter-spacing:.02em; }
  .notice { background:#1a0008; border:1px solid var(--arred); color:#ffb3c1; padding:10px; border-radius:10px;
    margin-bottom:16px; font-size:13px; font-family:var(--mono); }
  .foot { margin-top:22px; text-align:center; font-family:var(--mono); font-size:10px; text-transform:uppercase; letter-spacing:.1em; color:var(--muted); }
  .modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,.72); display:none; align-items:center; justify-content:center; padding:20px; }
  .modal { width:min(560px, 92vw); background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:18px 18px 14px; text-align:left; }
  .modal h2 { margin:0 0 10px; font-size:16px; font-family:var(--mono); letter-spacing:.04em; text-transform:uppercase; color:var(--inksoft); }
  .modal .row2 { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:10px 0; border-top:1px solid var(--line); }
  .modal .row2:first-of-type { border-top:none; }
  .modal .desc { font-size:13px; color:var(--inksoft); line-height:1.45; }
  .modal .keys { white-space:nowrap; }
  .modal .foot2 { margin-top:12px; color:var(--muted); font-size:12px; font-family:var(--mono); }
</style>
</head>
<body>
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
    <div class="kbdhint"><kbd>Enter</kbd> submit &middot; <kbd>R</kbd> refresh &middot; <kbd>Space</kbd> toggle talk &middot; <kbd>?</kbd> shortcuts</div>
    <div class="foot">Arcade per-user OAuth · Vapi · Inngest · Cursor</div>
  </div>
  <div id="kbdModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
    <div class="modal">
      <h2>Keyboard shortcuts</h2>
      <div class="row2"><div class="desc">Submit “Get my PIN”</div><div class="keys"><kbd>Enter</kbd></div></div>
      <div class="row2"><div class="desc">Refresh connection status</div><div class="keys"><kbd>R</kbd></div></div>
      <div class="row2"><div class="desc">Toggle talk (when ready)</div><div class="keys"><kbd>Space</kbd> <kbd>Enter</kbd></div></div>
      <div class="row2"><div class="desc">Close dialog / end call</div><div class="keys"><kbd>Esc</kbd></div></div>
      <div class="row2"><div class="desc">Show / hide this dialog</div><div class="keys"><kbd>?</kbd></div></div>
      <div class="foot2">Tip: shortcuts won&rsquo;t trigger while you&rsquo;re typing in a text field.</div>
    </div>
  </div>
<script>${cfg}</script>
<script type="module">
  const C = window.__CFG__;
  const $ = (id) => document.getElementById(id);
  const kbdModal = $("kbdModal");
  let userId = null, pin = null, vapi = null, live = false;

  const isTypingTarget = (el) => {
    if (!el) return false;
    const tag = (el.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || el.isContentEditable;
  };
  const isModalOpen = () => kbdModal && kbdModal.style.display === "flex";
  const setModalOpen = (open) => { if (kbdModal) kbdModal.style.display = open ? "flex" : "none"; };
  const toggleModal = () => setModalOpen(!isModalOpen());
  if (kbdModal) {
    kbdModal.addEventListener("click", (e) => { if (e.target === kbdModal) setModalOpen(false); });
  }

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

  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;
    if (key === "?" || (key === "/" && e.shiftKey)) {
      e.preventDefault();
      toggleModal();
      return;
    }

    if (key === "Escape") {
      if (isModalOpen()) {
        e.preventDefault();
        setModalOpen(false);
        return;
      }
      if (live && vapi) {
        e.preventDefault();
        vapi.stop();
      }
      return;
    }

    // While typing, don't hijack keys (except Enter for submit below).
    const typing = isTypingTarget(e.target);

    // Step 1: Enter submits "Get my PIN".
    const step1Visible = $("step1").style.display !== "none";
    if (step1Visible && key === "Enter") {
      e.preventDefault();
      $("go").click();
      return;
    }

    if (typing) return;

    // Step 2: R refreshes connection status (when visible).
    const step2Visible = $("step2").style.display !== "none";
    const refreshVisible = step2Visible && $("refresh").style.display !== "none";
    if (refreshVisible && (key === "r" || key === "R")) {
      e.preventDefault();
      $("refresh").click();
      return;
    }

    // When ready: Space/Enter toggles talk.
    const readyVisible = step2Visible && $("ready").style.display !== "none";
    if (readyVisible && (key === " " || key === "Enter")) {
      e.preventDefault();
      $("mic").click();
    }
  });
  </script>
</body>
</html>`;
}

// Shown after the custom verifier (/auth/verify) runs, in the OAuth popup/tab.
export function verifyResultPage(ok: boolean, message?: string): string {
  const title = ok ? "GitHub connected" : "Couldn't connect";
  const detail = ok
    ? "You're verified. Go back to the previous tab, tap \u201Crefresh\u201D, then call in and say your PIN."
    : message || "Something went wrong.";
  const color = ok ? "#3fd17a" : "#ff0037";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${title} · Arcade</title>
<style>
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; background:#000; color:#fff;
    font-family:"GT Cinetype", Arial, system-ui, sans-serif; padding:24px; }
  .card { width:min(420px,92vw); background:#0c0c0c; border:1px solid #222; border-radius:16px; padding:32px 26px; text-align:center; }
  .mark { width:11px; height:11px; background:${color}; transform:rotate(45deg); margin:0 auto 16px; box-shadow:0 0 22px ${color}55; }
  h1 { font-family:"GT Sectra", Georgia, serif; font-weight:400; font-size:26px; margin:0 0 10px; }
  p { color:#bdbdbd; font-size:14px; line-height:1.55; margin:0 0 18px; }
  a { display:inline-block; font-family:"GT Cinetype Mono", ui-monospace, monospace; font-size:12px; text-transform:uppercase;
    letter-spacing:.06em; color:#fff; background:#ff0037; border-radius:10px; padding:11px 16px; text-decoration:none; }
</style></head>
<body><div class="card">
  <div class="mark"></div>
  <h1>${title}</h1>
  <p>${detail}</p>
  <a href="/connect">Back to sign-up</a>
</div></body></html>`;
}
