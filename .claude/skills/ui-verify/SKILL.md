---
name: ui-verify
description: Verify a UI change in the running app with the Playwright MCP browser: load the page, check the console, take screenshots, test mobile width. Use when asked to check, screenshot, or confirm a frontend change works in the real app.
---

# Verify UI in the browser

Needs the `playwright` MCP server from this package's `.mcp.json` (tools named `mcp__playwright__*`). If it is not connected, say so; do not claim the UI was checked.

## Steps
1. Make sure the dev server is up: `pnpm dev` (app at `http://localhost:3000`; a tenant site at `http://<slug>.localhost:3000`).
2. Navigate to the page. Take a snapshot (accessibility tree) first, then a screenshot only when layout matters.
3. Exercise the change: click, type, submit. Check the happy path and one error path.
4. Read the console messages and network failures. A new error or a failed request counts as a failure.
5. Repeat at a phone width (about 390x844). Guest pages are phone-first.
6. For auth-gated pages, sign in through the login form; do not paste or print tokens or `.env.local` values.

## Output location
Playwright MCP writes screenshots, snapshots and console logs to `.playwright-mcp/` in this package (gitignored). Name important screenshots meaningfully. Empty the folder when it grows; nothing in it is source.

## Report
What was loaded, what was clicked, console errors (none or the text), and the screenshots taken.
