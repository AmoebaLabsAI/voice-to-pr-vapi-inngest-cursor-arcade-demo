import { htmlDoc } from "./ui.js";

export function settingsPageHtml(): string {
  const css = `
    body { display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; }
    .card { width:min(680px,94vw); background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:28px 26px 22px; }
    .top { display:flex; align-items:flex-start; justify-content:space-between; gap:14px; margin-bottom:20px; }
    .nav { display:flex; gap:14px; align-items:center; flex-wrap:wrap; justify-content:flex-end; }
    .nav a { font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:var(--inksoft); }
    .nav a:hover { color:var(--ink); }
    h1 { font-size:28px; margin:0 0 8px; }
    .sub { font-size:14px; margin:0; max-width:54ch; }
    .section { margin-top:18px; border-top:1px solid var(--line); padding-top:18px; }
    .row { display:flex; gap:12px; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; }
    .opt { display:flex; gap:10px; flex-wrap:wrap; }
    .pill { border:1px solid var(--line2); background:transparent; border-radius:999px; padding:10px 12px; cursor:pointer;
      display:flex; align-items:center; gap:10px; }
    .pill:hover { border-color:var(--arred); }
    .pill input { margin:0; }
    .pill span { font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:var(--inksoft); }
    .meta { font-family:var(--mono); font-size:12px; color:var(--muted); line-height:1.5; }
    .meta b { color:var(--inksoft); font-weight:700; }
    .toast { font-family:var(--mono); font-size:12px; color:var(--inksoft); min-height:18px; margin-top:10px; }
    .foot { margin-top:18px; border-top:1px solid var(--line); padding-top:14px; }
  `;

  const body = `
  <div class="card">
    <div class="top">
      <div>
        <div class="brand"><span class="mark"></span><span class="wm">voice-to-pr</span></div>
        <h1>Settings</h1>
        <p class="sub">Choose a theme for this demo UI. Your preference is saved in your browser.</p>
      </div>
      <div class="nav">
        <a href="/">Home</a>
        <a href="/call">Talk</a>
        <a href="/connect">Connect</a>
      </div>
    </div>

    <div class="section">
      <div class="lbl">Theme</div>
      <div class="row">
        <div class="opt" role="radiogroup" aria-label="Theme">
          <label class="pill"><input type="radio" name="theme" value="system"/><span>System</span></label>
          <label class="pill"><input type="radio" name="theme" value="dark"/><span>Dark</span></label>
          <label class="pill"><input type="radio" name="theme" value="light"/><span>Light</span></label>
        </div>
        <div class="meta">
          Saved: <b id="saved">system</b><br/>
          Effective: <b id="effective">dark</b>
        </div>
      </div>
      <div class="toast" id="toast"></div>
    </div>

    <div class="foot"><span class="foot">Arcade per-user OAuth · Vapi · Inngest · Cursor</span></div>
  </div>

  <script type="module">
    const KEY = "vtp_theme";
    const root = document.documentElement;
    const savedEl = document.getElementById("saved");
    const effEl = document.getElementById("effective");
    const toast = document.getElementById("toast");

    function normalize(v) {
      return (v === "light" || v === "dark" || v === "system") ? v : "system";
    }
    function effectiveTheme(saved) {
      if (saved === "light" || saved === "dark") return saved;
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    function apply(saved, announce) {
      const s = normalize(saved);
      root.dataset.theme = s;
      savedEl.textContent = s;
      effEl.textContent = effectiveTheme(s);
      if (announce) {
        toast.textContent = "Saved theme: " + s;
        clearTimeout(apply._t);
        apply._t = setTimeout(() => (toast.textContent = ""), 1400);
      }
    }

    const initial = normalize(localStorage.getItem(KEY) || root.dataset.theme);
    apply(initial, false);

    for (const input of document.querySelectorAll('input[name="theme"]')) {
      input.checked = input.value === initial;
      input.addEventListener("change", () => {
        const v = normalize(input.value);
        localStorage.setItem(KEY, v);
        apply(v, true);
      });
    }

    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: light)");
      mq.addEventListener?.("change", () => {
        const saved = normalize(localStorage.getItem(KEY) || "system");
        if (saved === "system") apply(saved, false);
      });
    }
  </script>
  `;

  return htmlDoc("Settings · voice-to-pr", body, css);
}

