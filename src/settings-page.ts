import { htmlDoc } from "./ui.js";

type ThemePref = "system" | "light" | "dark";

export function settingsPageHtml(): string {
  const css = `
    body { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
    .card { width:min(520px,94vw); background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:30px 26px 22px; }
    .brand { justify-content:center; margin-bottom:16px; }
    h1 { font-size:30px; line-height:1.12; text-align:center; margin:0 0 10px; }
    .sub { text-align:center; font-size:14px; margin:0 0 22px; }
    .opts { display:flex; flex-direction:column; gap:10px; margin:14px 0 18px; }
    .opt { border:1px solid var(--line); border-radius:12px; padding:12px 12px; display:flex; align-items:center; gap:12px;
      background:var(--raise); cursor:pointer; }
    .opt:hover { border-color:var(--line2); }
    .opt input { accent-color: var(--arred); margin:0; width:16px; height:16px; }
    .opt .t { font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.08em; color:var(--inksoft); }
    .opt .d { font-size:13px; color:var(--muted); margin-top:3px; }
    .stack { display:flex; flex-direction:column; }
    .row { display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:8px; }
    .status { margin-top:12px; min-height:18px; text-align:center; color:var(--inksoft); font-size:13px; font-family:var(--mono); }
    .row .btn { min-width:180px; }
    .linkrow { margin-top:14px; display:flex; justify-content:center; gap:14px; }
    .linkrow a { font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:var(--inksoft); }
    .linkrow a:hover { color:var(--ink); }
  `;

  const body = `
  <div class="card">
    <div class="brand"><span class="mark"></span><span class="wm">voice-to-pr</span></div>
    <h1>Settings</h1>
    <p class="sub">Choose how this demo should look. Your preference is saved in this browser.</p>

    <span class="lbl">Theme</span>
    <div class="opts" id="opts">
      <label class="opt">
        <input type="radio" name="theme" value="system"/>
        <div class="stack"><div class="t">System</div><div class="d">Match your OS light/dark setting</div></div>
      </label>
      <label class="opt">
        <input type="radio" name="theme" value="dark"/>
        <div class="stack"><div class="t">Dark</div><div class="d">Always use the dark theme</div></div>
      </label>
      <label class="opt">
        <input type="radio" name="theme" value="light"/>
        <div class="stack"><div class="t">Light</div><div class="d">Always use the light theme</div></div>
      </label>
    </div>

    <div class="row">
      <button id="reset" class="btn ghost" type="button">Reset to system</button>
      <a class="btn prim" href="/">Done</a>
    </div>
    <div class="status" id="status"></div>
    <div class="linkrow"><a href="/">Home</a><a href="/connect">Connect</a><a href="/call">Talk</a></div>
  </div>

<script type="module">
  const KEY = "vtp_theme";
  const VALID = new Set(["system","light","dark"]);
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const status = $("#status");

  function getPref() {
    try {
      const v = localStorage.getItem(KEY);
      return VALID.has(v) ? v : "system";
    } catch { return "system"; }
  }

  function setPref(pref) {
    const p = VALID.has(pref) ? pref : "system";
    try { localStorage.setItem(KEY, p); } catch {}
    if (typeof window.__setThemePref === "function") window.__setThemePref(p);
    if (status) status.textContent = "Theme: " + p;
  }

  const pref = getPref();
  for (const r of $$('input[name="theme"]')) {
    r.checked = r.value === pref;
    r.addEventListener("change", () => setPref(r.value));
  }
  $("#reset")?.addEventListener("click", () => {
    const v = "system";
    for (const r of $$('input[name="theme"]')) r.checked = r.value === v;
    setPref(v);
  });
  setPref(pref);
</script>
`;

  return htmlDoc("Settings · Arcade", body, css);
}

