// Shared frontend shell for the Worker-served pages (/, /call, /connect, verify).
// One source of truth for the Arcade "Token Drop" design system so every page is
// cohesive: pure-black editorial, Arcade red (#ff0037), GT Cinetype/Sectra/Mono
// with system fallbacks, mono-uppercase labels, thin borders, stage grid.

export const KBD_HELP_CSS = `
  /* Keyboard shortcut help overlay */
  .kbd-help-btn {
    position:fixed; right:18px; bottom:18px; z-index:40;
    width:42px; height:42px; border-radius:999px;
    border:1px solid var(--line2); background:rgba(12,12,12,.92); color:var(--inksoft);
    font-family:var(--mono); font-size:14px; font-weight:800; letter-spacing:.08em;
    cursor:pointer; transition:transform .12s, border-color .15s, color .15s, background .15s;
  }
  .kbd-help-btn:hover { transform:translateY(-1px); border-color:var(--arred); color:var(--ink); background:rgba(20,20,20,.92); }
  .kbd-help-btn:focus { outline:2px solid rgba(255,0,55,.6); outline-offset:3px; }

  .kbd-help-backdrop {
    position:fixed; inset:0; z-index:60;
    background:rgba(0,0,0,.68);
    backdrop-filter: blur(6px);
    display:flex; align-items:center; justify-content:center;
    padding:24px;
  }
  .kbd-help {
    width:min(620px, 96vw);
    border:1px solid var(--line);
    background:linear-gradient(180deg, rgba(20,20,20,.96), rgba(10,10,10,.96));
    border-radius:16px;
    box-shadow: 0 16px 80px rgba(0,0,0,.65);
    padding:22px 20px 18px;
  }
  .kbd-help-head { display:flex; justify-content:space-between; gap:12px; align-items:flex-start; }
  .kbd-help-title { font-family:var(--serif); font-size:26px; margin:4px 0 0; }
  .kbd-help-close { padding:10px 14px; border-radius:12px; width:auto; }
  .kbd-help-list { margin-top:18px; border-top:1px solid var(--line); }
  .kbd-row { display:flex; justify-content:space-between; gap:16px; padding:14px 2px; border-bottom:1px solid rgba(255,255,255,.06); }
  .kbd-desc { color:var(--inksoft); font-size:14px; line-height:1.35; }
  .kbd-keys { display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end; }
  kbd {
    font-family:var(--mono);
    font-size:12px;
    padding:6px 9px;
    border-radius:10px;
    background:rgba(255,255,255,.06);
    border:1px solid rgba(255,255,255,.12);
    color:var(--ink);
  }
  .kbd-or { color:var(--muted); font-family:var(--mono); font-size:11px; text-transform:uppercase; letter-spacing:.08em; }
  .kbd-help-foot { margin-top:14px; color:var(--muted); }
`;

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
${KBD_HELP_CSS}
`;

export const KBD_HELP_OVERLAY = `
  <button type="button" id="kbdHelpBtn" class="kbd-help-btn" aria-label="Keyboard shortcuts" aria-haspopup="dialog" aria-controls="kbdHelpBackdrop">?</button>
  <div id="kbdHelpBackdrop" class="kbd-help-backdrop" hidden>
    <div class="kbd-help" role="dialog" aria-modal="true" aria-labelledby="kbdHelpTitle" tabindex="-1">
      <div class="kbd-help-head">
        <div>
          <div class="lbl">Keyboard shortcuts</div>
          <div id="kbdHelpTitle" class="kbd-help-title">Help</div>
        </div>
        <button type="button" id="kbdHelpClose" class="btn ghost kbd-help-close" aria-label="Close help (Escape)">Close</button>
      </div>
      <div class="kbd-help-list">
        <div class="kbd-row">
          <div class="kbd-desc">Toggle shortcut help</div>
          <div class="kbd-keys"><kbd>?</kbd> <span class="kbd-or">or</span> <kbd>Ctrl</kbd>+<kbd>/</kbd></div>
        </div>
        <div class="kbd-row">
          <div class="kbd-desc">Close</div>
          <div class="kbd-keys"><kbd>Esc</kbd></div>
        </div>
      </div>
      <div class="kbd-help-foot foot">Press “?” anytime</div>
    </div>
  </div>
  <script>
    (() => {
      const btn = document.getElementById("kbdHelpBtn");
      const backdrop = document.getElementById("kbdHelpBackdrop");
      const closeBtn = document.getElementById("kbdHelpClose");
      const dialog = backdrop && backdrop.querySelector(".kbd-help");
      if (!btn || !backdrop || !closeBtn || !dialog) return;
      let lastActive = null;
      const isEditableTarget = (t) => {
        const el = t instanceof HTMLElement ? t : null;
        if (!el) return false;
        if (el.isContentEditable) return true;
        const tag = el.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
        return Boolean(el.closest("[contenteditable='true']"));
      };
      const setOpen = (open) => {
        if (open) {
          lastActive = document.activeElement;
          backdrop.hidden = false;
          document.body.style.overflow = "hidden";
          setTimeout(() => dialog.focus(), 0);
        } else {
          backdrop.hidden = true;
          document.body.style.overflow = "";
          if (lastActive && lastActive instanceof HTMLElement) lastActive.focus();
          lastActive = null;
        }
      };
      btn.addEventListener("click", () => setOpen(true));
      closeBtn.addEventListener("click", () => setOpen(false));
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) setOpen(false);
      });
      window.addEventListener("keydown", (e) => {
        if (e.defaultPrevented) return;
        if (isEditableTarget(e.target)) return;
        const k = e.key;
        const toggle = (k === "?" || (k === "/" && e.shiftKey) || (k === "/" && (e.ctrlKey || e.metaKey)));
        if (toggle) { e.preventDefault(); setOpen(backdrop.hidden); return; }
        if (k === "Escape" && !backdrop.hidden) { e.preventDefault(); setOpen(false); }
      });
    })();
  </script>
`;

/** Wrap a page body in the full HTML doc with shared CSS + the grid backdrop. */
export function htmlDoc(title: string, body: string, pageCss = ""): string {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${title}</title>
<style>${BASE_CSS}${pageCss}</style>
</head>
<body>
<div class="grid-bg"></div>
${body}
${KBD_HELP_OVERLAY}
</body>
</html>`;
}
