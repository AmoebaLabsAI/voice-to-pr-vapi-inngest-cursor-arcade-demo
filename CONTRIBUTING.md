# Contributing

Thanks for helping improve **voice-to-pr**.

## Local setup

### Prerequisites
- **Node.js**: >= 20.6 (see `package.json` `engines.node`)
- **npm**: comes with Node

### Install

```bash
npm install
cp .env.example .env
```

By default, anything you leave blank in `.env` runs in **MOCK mode**, so you can run the demo without external accounts. To force mock mode even when keys exist, set `MOCK_MODE=1`.

### Run locally (mock mode)

Start the API server:

```bash
npm run dev
```

Start the Inngest dev server (dashboard + local runner):

```bash
npm run inngest
```

Simulate a call (in a third terminal):

```bash
npm run simulate -- "Fix the off-by-one in search pagination"
```

The server listens on `PORT` (default `3000`). The Inngest dev server will call back into `http://localhost:3000/api/inngest`.

### Typecheck

```bash
npm run typecheck
```

## Running against real integrations (optional)

1. Copy `.env.example` to `.env` (if you haven’t already).
2. Fill in the relevant keys (e.g. `ARCADE_API_KEY`, `CURSOR_API_KEY`, `VAPI_PRIVATE_KEY`, `VAPI_PUBLIC_KEY`).
3. Map callers to Arcade users with `CALLER_MAP` (JSON object).
4. Have each user grant access once:

```bash
npm run authorize
```

## Pull request notes (quick)
- Keep PRs **small and focused**.
- If you changed TypeScript, run `npm run typecheck` before pushing.
