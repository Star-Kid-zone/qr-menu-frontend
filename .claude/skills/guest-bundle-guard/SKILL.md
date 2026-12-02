---
name: guest-bundle-guard
description: Keep tenant guest pages (tenant host / and /menu, features/public-site) light and static: no admin imports, LazyMotion `m`, lazy Lottie, bundle budget check. Use when touching src/features/public-site, app/(public), proxy.ts, or anything rendered on a guest page.
---

# Guest bundle guard

Guest pages are what diners load on a phone. They live in `src/features/public-site/`; routes are `app/(public)/tenant-site/[slug]/{page,menu/page}.tsx`. `proxy.ts` rewrites a tenant host's `/` and `/menu` there.

## Checklist
- No admin-only code or heavy admin libraries imported into anything a guest page renders.
- Animate with `m` under `<MotionRoot>` (LazyMotion), `useReducedMotion` from `@/hooks`, or CSS. Never `import { motion } from "framer-motion"`.
- Lottie and fingerprinting load lazily. Guest analytics uses `publicAnalytics.service.ts` (no axios client).
- Do not call `headers()` in a guest page; it makes the page dynamic. Pages take the slug from the URL, set `revalidate`, and are refreshed by `/api/revalidate`.
- Subdomain-only tenancy: never link to `/<slug>`, never hard-code hosts; links are host-relative. A direct `/tenant-site/*` request must stay a 404.

## Measure
```powershell
pnpm build
pnpm start            # in a second terminal
pnpm check:bundle     # node scripts/check-bundle-budget.mjs [tenantHost] [baseUrl]
```
The script fetches a real tenant page and sums the gzip size of the scripts a browser downloads. Do not trust build-manifest chunk lists; they include lazy chunks. Report the number against the budget, and say if the server was not running so the check was skipped.
