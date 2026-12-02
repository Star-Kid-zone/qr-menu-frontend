---
paths:
  - "src/**/*.tsx"
  - "src/**/*.ts"
---

# UI code rules

- HTTP only through `api` from `@/services/api.service`, typed `api.get<T>()`. No `axios.create`, no raw `fetch`.
- Errors: `getApiErrorMessage(err, "Fallback")`; `toast.error(...)` in every `catch`.
- Dialogs: `useConfirmDialog()` / `ConfirmationDialog` / `PromptDialog`. Never `confirm`, `alert`, `prompt`.
- Data loading: `useAsyncData`, `useWorkspace()`, `useIndustryTaxonomy()`, with `LoadErrorNotice` and retry. Never swallow a load error.
- IDs are strings: `isApiId()`, never `Number(id)` or `parseInt(id)`.
- Brand: aubergine primary, saffron accent, marketing tokens under `.mkt`, Fraunces display.
