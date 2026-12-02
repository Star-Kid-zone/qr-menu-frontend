---
paths:
  - "src/features/public-site/**"
  - "src/app/(public)/**"
  - "src/proxy.ts"
---

# Guest page rules

- Subdomain-only tenancy: never serve or link a guest site at `/<slug>`; links are host-relative; no hard-coded hosts.
- Do not call `headers()` in a guest page (makes it dynamic). Take the slug from the URL and set `revalidate`.
- Animate with `m` under `MotionRoot`, `useReducedMotion`, or CSS. Never import `motion`.
- Nothing admin-only is imported. Lottie and fingerprinting load lazily. Analytics uses `publicAnalytics.service.ts`.
- After a change, run the `guest-bundle-guard` skill.
