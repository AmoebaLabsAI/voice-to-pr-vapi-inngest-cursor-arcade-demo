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
  * { box-sizing: border-box; }
  html, body { margin:0; background:var(--paper); color:var(--ink); font-family:var(--sans); }
  ::selection { background:var(--arred); color:#fff; }
  a { color:inherit; text-decoration:none; }
  ::-webkit-scrollbar { width:10px; height:10px; }
  ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:999px; }
  /* Arcade "stage" grid backdrop */
  .grid-bg { position:fixed; inset:0; z-index:-1; pointer-events:none;
    background-image:
      linear-gradient(to right, rgba(255,255,255,.04) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,.04) 1px, transparent 1px);
    background-size:64px 64px;
    -webkit-mask-image: radial-gradient(ellipse at 50% 18%, #000 30%, transparent 75%);
    mask-image: radial-gradient(ellipse at 50% 18%, #000 30%, transparent 75%); }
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

export const KBD_HELP_CSS = `
  /* Keyboard shortcut help overlay (toggle with ?) */
  .kbd-help-fab {
    position:fixed; right:18px; bottom:18px; z-index:50;
    width:44px; height:44px; border-radius:12px;
    border:1px solid var(--line2); background:rgba(12,12,12,.82);
    color:var(--inksoft); font-family:var(--mono); font-weight:800;
    letter-spacing:.06em; cursor:pointer;
    display:flex; align-items:center; justify-content:center;
    box-shadow:0 18px 48px rgba(0,0,0,.55);
    transition:transform .12s, border-color .15s, color .15s, background .15s;
  }
  .kbd-help-fab:hover { transform:translateY(-1px); border-color:var(--arred); color:var(--ink); background:rgba(20,20,20,.9); }
  .kbd-help-fab:focus-visible { outline:2px solid var(--arred); outline-offset:2px; }

  .kbd-help-overlay {
    position:fixed; inset:0; z-index:60;
    background:rgba(0,0,0,.72);
    display:flex; align-items:center; justify-content:center;
    padding:22px;
  }
  .kbd-help-dialog {
    width:min(520px, 94vw);
    border-radius:16px;
    border:1px solid var(--line);
    background:linear-gradient(180deg, rgba(12,12,12,.96), rgba(8,8,8,.96));
    box-shadow:0 30px 90px rgba(0,0,0,.7);
    padding:22px 20px 18px;
  }
  .kbd-help-top { display:flex; align-items:flex-start; justify-content:space-between; gap:14px; }
  .kbd-help-title { margin:0; font-family:var(--serif); font-weight:400; font-size:22px; letter-spacing:-.01em; }
  .kbd-help-close {
    border:1px solid var(--line2); background:transparent; color:var(--inksoft);
    border-radius:10px; padding:8px 10px;
    font-family:var(--mono); font-size:11px; font-weight:800;
    text-transform:uppercase; letter-spacing:.08em; cursor:pointer;
  }
  .kbd-help-close:hover { border-color:var(--arred); color:var(--ink); }
  .kbd-help-close:focus-visible { outline:2px solid var(--arred); outline-offset:2px; }
  .kbd-help-sub { margin:8px 0 0; color:var(--muted); font-size:13px; line-height:1.55; }
  .kbd-help-list { margin:16px 0 0; display:flex; flex-direction:column; gap:10px; }
  .kbd-help-item { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:10px 12px; border-radius:12px; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.06); }
  .kbd-help-keys { display:flex; gap:8px; align-items:center; }
  .kbd-help-item kbd {
    font-family:var(--mono); font-size:12px; font-weight:800;
    letter-spacing:.02em; color:var(--ink);
    background:#0a0a0a; border:1px solid var(--line2);
    border-bottom-color:#111;
    padding:6px 8px; border-radius:10px;
    box-shadow:0 2px 0 rgba(255,255,255,.04) inset;
  }
  .kbd-help-desc { color:var(--inksoft); font-size:13px; line-height:1.4; }
  .kbd-help-foot { margin:14px 0 0; color:var(--muted); font-size:12px; font-family:var(--mono); letter-spacing:.06em; text-transform:uppercase; }
`;

export function keyboardHelpOverlayHtml(): string {
  return `
<button id="kbd-help-open" class="kbd-help-fab" type="button" aria-haspopup="dialog" aria-controls="kbd-help-overlay" aria-label="Keyboard shortcuts (press ?)">
  ?
</button>
<div id="kbd-help-overlay" class="kbd-help-overlay" hidden>
  <div id="kbd-help-dialog" class="kbd-help-dialog" role="dialog" aria-modal="true" aria-labelledby="kbd-help-title">
    <div class="kbd-help-top">
      <div>
        <h2 class="kbd-help-title" id="kbd-help-title">Keyboard shortcuts</h2>
        <p class="kbd-help-sub">Press <b>?</b> any time to toggle this panel.</p>
      </div>
      <button id="kbd-help-close" class="kbd-help-close" type="button">Close</button>
    </div>
    <div class="kbd-help-list" aria-label="Shortcut list">
      <div class="kbd-help-item">
        <div class="kbd-help-keys"><kbd>?</kbd></div>
        <div class="kbd-help-desc">Show / hide shortcuts</div>
      </div>
      <div class="kbd-help-item">
        <div class="kbd-help-keys"><kbd>Esc</kbd></div>
        <div class="kbd-help-desc">Close panel</div>
      </div>
    </div>
    <div class="kbd-help-foot">Tip: works anywhere (unless you’re typing)</div>
  </div>
</div>`;
}

export function keyboardHelpOverlayScript(): string {
  // Keep this as a plain string (no external deps) so it can be inlined on every page.
  return `
(() => {
  const overlay = document.getElementById("kbd-help-overlay");
  const dialog = document.getElementById("kbd-help-dialog");
  const openBtn = document.getElementById("kbd-help-open");
  const closeBtn = document.getElementById("kbd-help-close");
  if (!overlay || !dialog || !openBtn || !closeBtn) return;

  let lastFocus = null;
  const isEditable = (el) => {
    if (!el) return false;
    const t = el;
    if (t.isContentEditable) return true;
    const tag = (t.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select";
  };
  const isOpen = () => !overlay.hasAttribute("hidden");
  const open = () => {
    if (isOpen()) return;
    lastFocus = document.activeElement;
    overlay.removeAttribute("hidden");
    closeBtn.focus();
  };
  const close = () => {
    if (!isOpen()) return;
    overlay.setAttribute("hidden", "");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  };
  const toggle = () => (isOpen() ? close() : open());

  openBtn.addEventListener("click", toggle);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("mousedown", (e) => {
    if (e.target === overlay) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented) return;
    if (isEditable(e.target)) return;
    const key = e.key;
    const isQuestion = key === "?" || (key === "/" && e.shiftKey);
    if (isQuestion) {
      e.preventDefault();
      toggle();
      return;
    }
    if (key === "Escape") {
      close();
    }
  });
})();
`;
}

/** Wrap a page body in the full HTML doc with shared CSS + the grid backdrop. */
export function htmlDoc(title: string, body: string, pageCss = ""): string {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${title}</title>
<style>${BASE_CSS}${KBD_HELP_CSS}${pageCss}</style>
</head>
<body>
<div class="grid-bg"></div>
${body}
${keyboardHelpOverlayHtml()}
<script>${keyboardHelpOverlayScript()}</script>
</body>
</html>`;
}
