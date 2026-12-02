# Fullstack Security & Architecture Sentinel Guide

> **Scope:** Fullstack Cross-Layer Verification, OWASP Hardening, and Multi-Tenant Isolation  
> **Backend:** `qr-backend/qr-menu-backend`  
> **Frontend:** `qr-frotnend/qr-menu-frontend`  

---

## 1. Multi-Tenant Isolation & Anti-IDOR Framework

The QR Restaurant SaaS platform hosts multiple restaurants and branches. A critical security flaw is **Insecure Direct Object Reference (IDOR)**, where a logged-in user at Restaurant A queries or mutates Restaurant B's resources by guessing an ID.

### The Invariant:
**No database query or mutation may ever execute based solely on a client-provided resource ID without explicit tenant binding.**

```
Client Request
      │
      ├──> No workspace header: the frontend does not send X-Workspace-Id and the backend ignores it
      │
      ▼
authenticateToken
      │
      ├──> Resolves the user (owner or staff) from the JWT + session
      ├──> Workspace = the one the user owns (each user has exactly one)
      │    (there is no tenant-context middleware; `workspace_members` is never written)
      │
      ▼
Repository Layer
      │
      └──> PostgreSQL: `and(eq(table.id, resourceId), eq(table.workspaceId, workspaceId))`
           (or `userId` / `ownerUserId` for menu, analytics, staff, shifts)
```

### Required Test Guardrail:
Every new repository method must have a unit test asserting that querying with a mismatching `workspaceId` returns `null` or 0 affected rows.

---

## 2. Authentication & Session Lifecycle Security

1. **Token Storage:**
   - Access tokens and refresh tokens are stored in `httpOnly`, `SameSite=Lax`, `Secure` (in prod) cookies.
   - **NEVER** expose the raw access or refresh token to JavaScript `window.localStorage`.
2. **CSRF Protection:**
   - A cryptographically random CSRF token is issued in an accessible cookie / handshake endpoint.
   - Every state-modifying request (`POST`, `PUT`, `PATCH`, `DELETE`) is intercepted by `api.service.ts` to attach `X-CSRF-Token`.
   - The Express middleware `verifyCsrfToken` rejects mutating calls missing or carrying invalid CSRF tokens.
3. **Graceful Session Expiration:**
   - 401 Unauthorized responses trigger automatic token refresh deduplication via `api.service.ts`.
   - If refresh fails, storage is wiped cleanly via `clearStorage()` and the user is redirected to `/login?reason=session_expired`.

---

## 3. OWASP Top 10 Guardrails Matrix

| OWASP Vulnerability | Risk Scenario in QR SaaS | Mandatory Mitigation Pattern |
|---|---|---|
| **A01: Broken Access Control (IDOR)** | User mutates another restaurant's menu item or staff record. | Bind the tenant in the SQL itself (`workspaceId`, or `userId`/`ownerUserId` for user-keyed tables); updates and deletes carry the owner check in their own WHERE (`applyOwnedUpdate`), never only a prior lookup. Never trust a client-supplied `workspaceId`/`userId` (public analytics events are re-checked against their owner). |
| **A02: Cryptographic Failures** | Exposing API secrets, database passwords, or unencrypted tokens. | Use `bcryptjs` for passwords and AES-256-GCM (`utils/tokenEncryption.ts`, key `TOKEN_ENCRYPTION_KEY`) for integration tokens. `env.ts` refuses to start without strong `JWT_SECRET`/`JWT_REFRESH_SECRET` (32+ chars, not the example values) and `TOKEN_ENCRYPTION_KEY`. |
| **A03: Injection (SQL / Command)** | Attacker injects SQL into search filters. | Parameterized Drizzle queries, no raw concatenation into `sql\`...\``, escape `%`/`_` in `LIKE`, Zod on every body/query, only primitive caller-supplied filter values. |
| **A04: Insecure Design** | Unlimited scan requests or order creation flooding the database. | Apply `express-rate-limit` per IP/endpoint. Hard request body size limits in `app.ts`. |
| **A05: Security Misconfiguration** | Leaking full server stack traces to clients in production. | `errorHandler.ts` checks `env.isDevelopment`. Production returns a generic message for 5xx with a unique `requestId`; 4xx (including Postgres constraint errors mapped by `translateDbError`) return their real message. |
| **A06: Vulnerable Components** | Outdated or insecure packages in `pnpm-lock.yaml`. | Run automated audits regularly (`pnpm audit`). Enforce strict peer dependency resolutions. |
| **A07: Identification & Auth Failures** | Brute-force credential stuffing on `/auth/login`. | Strict rate limiting on auth endpoints (limiters run after `authenticateToken` on authenticated routers so they count per user). Password rules in Zod. Every access token carries a server-side session id (`sid`); tokens without one are rejected. OTP guesses are counted atomically in the database before the code is compared, and a code is single-use. `change-password` is owner-only. OAuth connect flows are bound to the browser that started them (httpOnly `oauth_state` cookie checked in every callback). |
| **A08: Software & Data Integrity** | Deserialization of untrusted payloads or unvalidated JSON. | Validate all incoming request bodies, queries, and params with Zod schemas before hitting controllers. Free-form JSON uses `boundedJsonSchema(OBJECT_LIMITS.*)` (`validation/schemas/common.schema.ts`), which runs `sanitizeObject()` (`utils/sanitize.utils.ts`: depth, entry and byte caps; drops `__proto__`/`constructor`/`prototype`). URL fields use `externalHttpUrlSchema`/`noDangerousSchemeSchema`, which also catch `java\tscript:`-style tricks. |
| **A09: Logging & Monitoring** | Failing to detect attacks or trace user actions. | Attach `requestId` to every request. Log structured events with Winston/Pino logger without logging PII/passwords. |
| **A10: Server-Side Request Forgery** | Fetching external image URLs or webhooks. | Restrict external URL fetching to whitelisted domains (AWS S3, Google CDN). Reject private subnet IP ranges. |

---

## 4. Contract Parity & Automated Verification

To prevent frontend-backend divergence:
1. **Schema Mirroring:**
   - When a Drizzle schema table in `qr-backend/qr-menu-backend/src/db/schema/` changes, the corresponding Zod validation schema in `src/validation/schemas/` and frontend interface in `qr-frotnend/qr-menu-frontend/src/features/*/types.ts` must be updated simultaneously.
2. **Pre-Push Automated Verification:**
   Before marking any feature complete:
   ```bash
   # In Backend:
   cd qr-backend/qr-menu-backend
   pnpm test

   # In Frontend:
   cd qr-frotnend/qr-menu-frontend
   pnpm test
   pnpm build
   ```

