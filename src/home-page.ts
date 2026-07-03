// Landing page (GET /). Explains the demo and routes people to the two ways to
// try it: connect their own GitHub (/connect) or just call the number.

import { htmlDoc } from "./ui.js";

export function homePageHtml(phone: string): string {
  const tel = "tel:" + phone.replace(/[^+0-9]/g, "");
  const css = `
    .wrap { max-width:900px; margin:0 auto; padding:40px 24px 48px; }
    .topbar { display:flex; align-items:center; justify-content:space-between; margin-bottom:56px; }
    .nav { display:flex; gap:20px; align-items:center; }
    .nav a { font-family:var(--mono); font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:var(--inksoft); }
    .nav a:hover { color:var(--ink); }
    .nav .theme-toggle { padding:9px 12px; font-size:11px; border-radius:999px; }
    .hero { text-align:center; padding:16px 0 4px; }
    .hero h1 { font-size:64px; line-height:1.03; letter-spacing:-.02em; }
    .hero .sub { font-size:18px; max-width:640px; margin:18px auto 0; }
    .hero .sub b { color:var(--inksoft); font-weight:600; }
    .cta { display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:34px; }
    .phone { font-family:var(--mono); font-size:13px; color:var(--lime); border:1px solid var(--line2); border-radius:10px;
      padding:12px 18px; letter-spacing:.04em; }
    .phone:hover { border-color:var(--lime); }
    .steps { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-top:64px; }
    .step { border:1px solid var(--line); border-radius:14px; padding:18px 16px; background:var(--panel); }
    .step .n { font-family:var(--mono); font-size:11px; color:var(--arred); letter-spacing:.12em; }
    .step h3 { font-family:var(--sans); font-size:15px; margin:9px 0 6px; font-weight:600; }
    .step p { color:var(--muted); font-size:13px; line-height:1.5; margin:0; }
    .gov { margin-top:48px; border:1px solid var(--line); border-radius:14px; padding:24px; background:var(--panel); }
    .gov .lbl { display:block; margin-bottom:8px; }
    .gov h2 { font-family:var(--serif); font-weight:400; font-size:24px; margin:0 0 10px; }
    .gov p { color:var(--inksoft); font-size:14px; line-height:1.65; margin:0; }
    .gov .em { color:var(--arred); }
    .chips { display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:40px; }
    .footwrap { text-align:center; margin-top:44px; }
    @media (max-width:680px) {
      .hero h1 { font-size:40px; }
      .steps { grid-template-columns:1fr 1fr; }
      .topbar { margin-bottom:36px; }
    }
  `;
  const body = `
  <div class="wrap">
    <div class="topbar">
      <div class="brand"><span class="mark"></span><span class="wm">voice-to-pr</span></div>
      <div class="nav">
        <button id="themeToggle" type="button" class="btn ghost theme-toggle" aria-pressed="true">Dark: on</button>
        <a href="/connect">Connect</a><a href="/call">Talk</a><a href="${tel}">Call</a>
      </div>
    </div>

    <section class="hero">
      <h1>Call your codebase.</h1>
      <p class="sub">Describe a change out loud. A <b>Cursor</b> agent writes the code and opens the pull request &mdash; and <b>Arcade</b> runs every action as <b>you</b>, on your own GitHub, with per-user OAuth.</p>
      <div class="cta">
        <a class="btn prim" href="/connect">Connect &amp; get a PIN</a>
        <a class="btn ghost" href="/call">Talk in the browser</a>
        <a class="phone" href="${tel}">${phone}</a>
      </div>
    </section>

    <section class="steps">
      <div class="step"><div class="n">01</div><h3>Vapi</h3><p>You speak. A voice agent captures the change you want and which repo.</p></div>
      <div class="step"><div class="n">02</div><h3>Inngest</h3><p>A durable workflow runs the job &mdash; surviving retries, waits, and restarts.</p></div>
      <div class="step"><div class="n">03</div><h3>Cursor</h3><p>A Cloud Agent writes the code on a branch and pushes it.</p></div>
      <div class="step"><div class="n">04</div><h3>Arcade</h3><p>Opens the PR &mdash; and posts/emails &mdash; <em>as you</em>, scoped to your grants.</p></div>
    </section>

    <section class="gov">
      <span class="lbl">The governance layer</span>
      <h2>Every action runs as a real person.</h2>
      <p>Authenticated actions go through Arcade under a <span class="em">specific user's</span> OAuth grant &mdash; no shared bot tokens. Contextual Access adds inline policy on every tool call: read-only roles, allow-listed repo owners, and secret/PII redaction.</p>
    </section>

    <div class="chips">
      <span class="chip">Vapi</span><span class="chip">Inngest</span><span class="chip">Cursor Cloud Agents</span>
      <span class="chip">Arcade per-user OAuth</span><span class="chip">Cloudflare Workers</span>
    </div>

    <div class="footwrap"><span class="foot">Built on Arcade &middot; Connect your GitHub or call the number to try it</span></div>
  </div>
  <script>
    (() => {
      const key = "vtp_theme";
      const btn = document.getElementById("themeToggle");
      if (!btn) return;
      const isLight = () => document.documentElement.classList.contains("light");
      const render = () => {
        const darkOn = !isLight();
        btn.textContent = darkOn ? "Dark: on" : "Dark: off";
        btn.setAttribute("aria-pressed", String(darkOn));
      };
      const setTheme = (theme) => {
        document.documentElement.classList.toggle("light", theme === "light");
        try { localStorage.setItem(key, theme); } catch {}
        render();
      };
      btn.addEventListener("click", () => setTheme(isLight() ? "dark" : "light"));
      render();
    })();
  </script>`;
  return htmlDoc("Call your codebase · Arcade", body, css);
}
