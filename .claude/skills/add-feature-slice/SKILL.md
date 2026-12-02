---
name: add-feature-slice
description: Add a page or feature to the frontend as a feature slice under src/features with a thin app route, typed api.service calls, useAsyncData loading, error handling and tests. Use when asked to build a new screen, admin page or feature.
---

# Add a feature slice

Rules: `AGENTS.md` and `.agents/frontend-architect.md`. Open the nearest existing feature (for example `menu`) and mirror it. Read the matching guide in `node_modules/next/dist/docs/` before using any Next.js API.

## Steps
1. **Slice**: `src/features/<feature>/` with `components/`, `hooks/`, `types.ts`, `index.ts` (barrel). Feature modals live here, not in `components/ui/`.
2. **Route shell**: `src/app/.../page.tsx` only renders `<FeaturePage />`. No state or effects in `page.tsx`.
3. **Types**: DTO types in `types.ts`, matching the backend response. IDs are `string`.
4. **Service**: calls go through `api` from `@/services/api.service`, typed `api.get<T>()`. Never `axios.create` or raw `fetch`. The interceptor already unwraps `data` and attaches the CSRF header.
5. **Loading**: `useAsyncData` for the page's own fetch, `useWorkspace()` and `useIndustryTaxonomy()` for those records, `LoadErrorNotice` with retry on error.
6. **Errors**: `toast.error(getApiErrorMessage(err, "Fallback"))` in every `catch`; inline `Notice` for form errors.
7. **Dialogs**: `useConfirmDialog()` / `ConfirmationDialog`, `PromptDialog` for text. Never `confirm` / `alert` / `prompt`.
8. **IDs from the URL**: validate with `isApiId()`; never `Number(id)`.
9. **Styling**: `cn()` and Tailwind v4, brand tokens (aubergine primary, saffron accent), Fraunces for display.
10. **Tests**: Vitest and React Testing Library for hooks and components. Run from PowerShell with an uppercase `D:` working directory.
11. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm check:deps`.
12. If the backend shape is unclear, read the controller and schema in `../../qr-backend/qr-menu-backend` rather than guessing.

## Guest-facing work
If the page renders on a tenant host (`/` or `/menu`), also apply the `guest-bundle-guard` skill.
