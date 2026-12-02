---
name: frontend-security-review
description: Security checklist for the Next.js frontend: headers and CSP, route protection, XSS sinks, the revalidate endpoint, api.service CSRF and refresh, secrets and dependencies. Use when asked to audit frontend security or after changing api.service, next.config, proxy.ts, or route handlers.
---

# Frontend security review

Report as a severity-ranked table with `file:line`, exploit path and fix. Compare against the last baseline in the backend package's `docs/security-audit/SECURITY_FINDINGS.md` (`../../qr-backend/qr-menu-backend/docs/security-audit/`) and mark items fixed or still open.

## Checks
1. **Headers**: `next.config.ts` sets CSP, `X-Frame-Options` or `frame-ancestors`, `Referrer-Policy`, `Permissions-Policy` and HSTS through `headers()`.
2. **Route protection**: admin gating on the client is not a control. Confirm the backend enforces auth and role for whatever the UI hides. Check what `proxy.ts` does and does not guard.
3. **XSS sinks**: `grep -rn "dangerouslySetInnerHTML" src`. Allowed only with `JSON.stringify(...).replace(/</g, '\\u003c')`. Check `href` and `src` values built from API data for `javascript:` schemes.
4. **`/api/revalidate`**: secret accepted from a header only, never a query string; compared in constant time.
5. **HTTP pipeline**: `grep -rnE "axios\.create|fetch\(" src`. Only the documented exceptions in `AGENTS.md` are allowed. In `services/api.service.ts`: CSRF header on `POST/PUT/PATCH/DELETE`, a single mutexed `/auth/refresh`, and a clean sign-out on refresh failure.
6. **Token storage**: no access or refresh token in `localStorage` or `sessionStorage`; cookies are httpOnly and set by the backend.
7. **Dialogs and input**: no `window.confirm/alert/prompt`; route params validated with `isApiId()`.
8. **Secrets**: only `NEXT_PUBLIC_*` values reach the browser; `.env.local` is gitignored and Claude never reads it (blocked in `.claude/settings.json`); check the variable names in `.env.example` and grep the code for `process.env` instead.
9. **Dependencies**: `pnpm audit` is 0; `pnpm check:deps` is clean; `.mcp.json` packages are pinned to exact versions.
