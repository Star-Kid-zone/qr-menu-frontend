<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Frontend: Architecture & Rules

> **Platform:** FeastOwl (feastowl.com), a multi-tenant restaurant QR SaaS. Local: app on `localhost:3000`, tenants on `<slug>.localhost:3000`. Production: app on `feastowl.com`, tenants on `<slug>.feastowl.com`.
> **This package:** Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript, Vitest, React Testing Library.
> **Sibling package:** the Express backend at `../../qr-backend/qr-menu-backend` has its own `AGENTS.md`. Start Claude from the package you are working in. Config in `.claude/`, `.mcp.json` and this file is read from the start folder.
> Keep everything above the `END:nextjs-agent-rules` marker untouched; `next dev` rewrites it.

## Where things are

| What | Where |
|---|---|
| Architecture spec (feature slices, patterns, anti-pattern table) | [`.agents/frontend-architect.md`](./.agents/frontend-architect.md) |
| Security guardrails (shared with the backend) | [`.agents/security-and-patterns.md`](./.agents/security-and-patterns.md) |
| Design-tool skills (impeccable, lottie, scroll) | `.agents/skills/`, locked by `skills-lock.json`. Do not move. |
| Agents | `.claude/agents/`: `frontend-pattern-architect` (rule enforcer), `security-auditor` (read-only) |
| Project skills | `.claude/skills/`: `add-feature-slice`, `guest-bundle-guard`, `ui-verify`, `frontend-security-review` (plus junctions to `dotlottie-web`, `text-to-lottie`) |
| Path-scoped rules | `.claude/rules/` |
| Product and ideas | `PRODUCT.md`, `IDEAS.md` |
| UX audit, site-system and website-cms plans | `docs/ux-audit/`, `docs/site-system/PLAN.md`, `docs/website-cms/PLAN.md` |
| Browser MCP output (screenshots, logs) | `.playwright-mcp/` (gitignored, safe to empty) |

## Invariants

### A. Response envelope (what the backend sends)
```json
{ "success": true, "message": "optional", "data": { }, "meta": { "page": 1, "pageSize": 20, "total": 100, "totalPages": 5 }, "requestId": "req_abc123" }
{ "success": false, "error": "Human-readable", "code": "ERROR_CODE", "details": [{ "field": "email", "message": "Invalid email" }], "requestId": "req_abc123" }
```

### B. Client-side HTTP pipeline
- **NEVER** instantiate ad-hoc `axios.create()` or raw `fetch()`.
  - Documented exceptions (axios cannot do these): the unload analytics beacon in `useAnalytics.hook.ts` (`sendBeacon` / `keepalive`) and the streamed response in `superadminService.runAutomationScript`. Server-side fetches in `public-site.service.ts` are also allowed.
- **NEVER** use the browser's `confirm()` / `alert()`. Use `useConfirmDialog()` from `@/hooks/useConfirmDialog` (or `ConfirmationDialog` directly).
- **ALWAYS** import `api` from `@/services/api.service`.
- The Axios interceptor automatically unwraps `response.data = response.data.data` while preserving `meta`, `message`, and `requestId`.
- Mutating methods (`POST`, `PUT`, `PATCH`, `DELETE`) automatically attach `X-CSRF-Token`.
- The client does not send `X-Workspace-Id`; the backend resolves the workspace from the logged-in user.
- Concurrent 401s trigger a mutexed single `/auth/refresh` request.
- Every `api.*()` call carries its response type (`api.get<T>()`); there is no second unwrap. IDs are strings everywhere: validate route ids with `isApiId()`, never `Number(id)`.
- Load data with `useAsyncData` / `useWorkspace()` / `useIndustryTaxonomy()`, and show failures with `LoadErrorNotice` (message plus retry), never silently. Guest pages (tenant host `/` and `/menu`) must not import admin-only code; use `m` + `MotionRoot` (LazyMotion), not `motion`. `node scripts/check-bundle-budget.mjs` measures a running production server against the budget.

### C. Standardized error extraction
- **NEVER** write `err?.response?.data?.message || err?.message`.
- **ALWAYS** call `getApiErrorMessage(err, "Fallback message")` from `@/utils/errors`.

### D. Tenancy, from the client's side
Guest sites are subdomain-only: never serve or link a guest site at `/<slug>`; links are host-relative. The backend owns tenant isolation (see its `AGENTS.md`); the client never sends or trusts a workspace id.

### E. Brand
App primary is aubergine with saffron accents; marketing tokens live under `.mkt`; display font is Fraunces.

## Secrets

Claude must never read `.env.local` or any `.env.*` file. `.env.example` is the only env file it may read, and it holds no real values. This is enforced in `.claude/settings.json` (Read, Edit and shell patterns). If you need to know a variable, read `.env.example` or grep the code for `process.env`; do not work around the block with `cat`, `grep`, `Get-Content` or similar.

## Commands

Run from this folder.

| Command | Purpose |
|---|---|
| `pnpm dev` | Next dev server on `localhost:3000` |
| `pnpm test` | Vitest (run from PowerShell with an uppercase `D:` working directory) |
| `pnpm lint` / `pnpm typecheck` / `pnpm check:deps` | Must stay clean, 0 warnings |
| `pnpm build` then `pnpm start`, then `pnpm check:bundle` | Guest bundle budget |

## Cross-stack contract

A backend schema or response change means updating `src/features/*/types.ts` here in the same change. The backend is at `../../qr-backend/qr-menu-backend`.
