// Shared frontend shell for the Worker-served pages (/, /call, /connect, verify).
// One source of truth for the Arcade "Token Drop" design system so every page is
// cohesive: pure-black editorial, Arcade red (#ff0037), GT Cinetype/Sectra/Mono
// with system fallbacks, mono-uppercase labels, thin borders, stage grid.

export const BASE_CSS = `
  :root {
    --paper:#000; --panel:#0c0c0c; --raise:#141414;
    --line:#222; --line2:#333; --ink:#fff; --inksoft:#bdbdbd; --muted:#7c7c7c;
    --arred:#ff0037; --arred-h:#d4002e; --lime:#c4ff00; --green:#3fd17a; --amber:#ffb700;
    --sans:"GT Cinetype", Arial, system-ui, sans-serif;
    --serif:"GT Sectra", Georgia, serif;
    --mono:"GT Cinetype Mono", ui-monospace, "JetBrains Mono", monospace;
    color-scheme: dark;
  }
  html.theme-light {
    --paper:#fff; --panel:#f6f6f6; --raise:#ffffff;
    --line:#e6e6e6; --line2:#d6d6d6; --ink:#0b0b0b; --inksoft:#2b2b2b; --muted:#666;
    color-scheme: light;
  }
  * { box-sizing: border-box; }
  html, body { margin:0; background:var(--paper); color:var(--ink); font-family:var(--sans); }
  ::selection { background:var(--arred); color:#fff; }
  a { color:inherit; text-decoration:none; }
  ::-webkit-scrollbar { width:10px; height:10px; }
  ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:999px; }
  html.theme-light ::-webkit-scrollbar-thumb { background:#cfcfcf; }
  /* Arcade "stage" grid backdrop */
  .grid-bg { position:fixed; inset:0; z-index:-1; pointer-events:none;
    background-image:
      linear-gradient(to right, rgba(255,255,255,.04) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,.04) 1px, transparent 1px);
    background-size:64px 64px;
    -webkit-mask-image: radial-gradient(ellipse at 50% 18%, #000 30%, transparent 75%);
    mask-image: radial-gradient(ellipse at 50% 18%, #000 30%, transparent 75%); }
  html.theme-light .grid-bg {
    background-image:
      linear-gradient(to right, rgba(0,0,0,.06) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0,0,0,.06) 1px, transparent 1px);
    -webkit-mask-image: radial-gradient(ellipse at 50% 18%, #fff 30%, transparent 75%);
    mask-image: radial-gradient(ellipse at 50% 18%, #fff 30%, transparent 75%);
  }
  .brand { display:flex; align-items:center; gap:9px; }
  .brand .mark { width:11px; height:11px; background:var(--arred); transform:rotate(45deg); box-shadow:0 0 22px rgba(255,0,55,.55); }
  .brand .wm { font-family:var(--mono); font-size:12px; letter-spacing:.2em; text-transform:uppercase; font-weight:700; }
  h1 { font-family:var(--serif); font-weight:400; margin:0; }
  .sub { color:var(--muted); line-height:1.55; margin:0; }
  .lbl { font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:var(--muted); }
  .btn { display:inline-block; border:none; border-radius:10px; padding:13px 18px; cursor:pointer;
    font-family:var(--mono); font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; text-align:center;
    transition:background .15s, border-color .15s, color .15s, transform .12s; }
  .btn.prim { background:var(--arred); color:#fff; }
  .btn.prim:hover { background:var(--arred-h); }
  .btn.ghost { background:transparent; border:1px solid var(--line2); color:var(--inksoft); }
  .btn.ghost:hover { border-color:var(--arred); color:var(--ink); }
  .btn:disabled { opacity:.55; cursor:not-allowed; }
  .chip { font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.06em; color:var(--muted);
    border:1px solid var(--line); border-radius:999px; padding:5px 11px; }
  .foot { font-family:var(--mono); font-size:10px; text-transform:uppercase; letter-spacing:.1em; color:var(--muted); }
`;

const THEME_SCRIPT = `
(() => {
  const KEY = "vtp_theme";
  const VALID = new Set(["system", "light", "dark"]);
  const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function getPref() {
    try {
      const v = localStorage.getItem(KEY);
      return VALID.has(v || "") ? v : "system";
    } catch {
      return "system";
    }
  }

  function apply(pref) {
    const wantsDark = pref === "dark" || (pref === "system" && mq && mq.matches);
    const root = document.documentElement;
    root.classList.toggle("theme-dark", wantsDark);
    root.classList.toggle("theme-light", !wantsDark);
    root.dataset.themePref = pref;
  }

  function setPref(pref) {
    const p = VALID.has(pref) ? pref : "system";
    try { localStorage.setItem(KEY, p); } catch {}
    apply(p);
  }

  const pref = getPref();
  apply(pref);

  if (mq) {
    mq.addEventListener?.("change", () => {
      if (getPref() === "system") apply("system");
    });
  }

  window.__setThemePref = setPref;
})();
`;

/** Wrap a page body in the full HTML doc with shared CSS + the grid backdrop. */
export function htmlDoc(title: string, body: string, pageCss = ""): string {
  return `<!doctype html>
<html lang="en" class="theme-dark">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${title}</title>
<style>${BASE_CSS}${pageCss}</style>
<script>${THEME_SCRIPT}</script>
</head>
<body>
<div class="grid-bg"></div>
${body}
</body>
</html>`;
}
