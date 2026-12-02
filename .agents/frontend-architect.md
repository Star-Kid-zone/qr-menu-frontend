# Frontend Pattern Architect: Specification & Enforcer Guide

> **Target Directory:** `qr-frotnend/qr-menu-frontend`  
> **Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4, Axios, Zod, Vitest 5.x, React Testing Library  

---

## 1. Feature-Slice Architecture

To keep large Next.js applications clean and maintainable, all domain-specific logic is organized by feature slice in `src/features/<feature_name>/`. Next.js page files in `src/app/` act purely as thin routing shells.

```
src/
├── app/                              # Next.js App Router (Routing Shells ONLY)
│   ├── (auth)/login/page.tsx         # Thin page rendering <LoginForm />
│   └── admin/menu/page.tsx           # Thin page rendering <MenuListPage />
├── features/                         # Feature Slices (Domain Logic & UI)
│   └── menu/
│       ├── components/               # Feature-specific components
│       │   ├── MenuListPage.tsx      # Main feature page container
│       │   ├── MenuGridList.tsx      # Sub-components
│       │   └── MenuScanModal.tsx     # Feature modals
│       ├── hooks/                    # Feature state hooks
│       │   ├── useMenuListState.ts   # State orchestration
│       │   └── useMenuListState.test.ts # Automated unit test
│       ├── types.ts                  # Domain & DTO types
│       └── index.ts                  # Barrel export
├── components/                       # Shared Cross-Feature Design System
│   ├── ui/                           # Primitive components (Notice, Modal, Button)
│   └── layouts/                      # Layout components (Sidebar, WorkspaceSwitcher)
├── services/
│   └── api.service.ts                # Centralized, single Axios client
└── utils/
    ├── errors.ts                     # getApiErrorMessage extractor
    ├── storage.ts                    # Safe localStorage/cookie helpers
    └── cn.ts                         # Tailwind clsx + twMerge utility
```

---

## 2. Layer-by-Layer Standard Code Patterns

### A. Centralized API Client (`src/services/api.service.ts`)
**NEVER** use `fetch()` or instantiate `axios.create()` in components or features.
All requests MUST use the single singleton `api` instance:
```typescript
import api from '@/services/api.service';
import type { MenuItem, MenuItemInput } from '../types';

export const menuService = {
  async getMenuItems(params?: { category?: string; search?: string }) {
    // api automatically unwraps { success: true, data: [...] } => response.data is the raw array
    // api automatically attaches X-CSRF-Token on POST/PATCH/DELETE
    // The workspace comes from the logged-in user on the server. api.service still sends an
    // The client no longer sends X-Workspace-Id; the backend ignores it.
    const response = await api.get<MenuItem[]>('/menu', { params });
    return response.data;
  },

  async createMenuItem(data: MenuItemInput) {
    const response = await api.post<MenuItem>('/menu', data);
    return response.data;
  },

  async deleteMenuItem(id: string) {
    const response = await api.delete(`/menu/${id}`);
    return response.data;
  },
};
```

### B. Standardized Error Extraction (`src/utils/errors.ts`)
**NEVER** do ad-hoc extraction like `err?.response?.data?.message || err?.message`.
**ALWAYS** use `getApiErrorMessage(err, fallback)`:
```typescript
import { useState } from 'react';
import { getApiErrorMessage } from '@/utils/errors';
import { Notice } from '@/components/ui/Notice';

export function MenuItemEditor() {
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (values: FormData) => {
    try {
      setError(null);
      await menuService.createMenuItem(values);
    } catch (err: unknown) {
      // Extracts backend error envelope or fallback cleanly
      const message = getApiErrorMessage(err, 'Failed to save menu item. Please try again.');
      setError(message);
    }
  };

  return (
    <div>
      {error && <Notice variant="error" message={error} className="mb-4" />}
      {/* Form UI */}
    </div>
  );
}
```

### C. State Orchestrator Hook Pattern (`src/features/*/hooks/*.ts`)
Complex state (filtering, debounced search, modal visibility, pagination) must be decoupled into a dedicated custom hook:
```typescript
import { useState, useMemo } from 'react';
import type { MenuItem } from '../types';

export function useMenuListState(initialItems: MenuItem[] = []) {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, selectedCategory]);

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, page]);

  return {
    items,
    setItems,
    searchQuery,
    setSearchQuery: (q: string) => { setSearchQuery(q); setPage(1); },
    selectedCategory,
    setSelectedCategory: (c: string) => { setSelectedCategory(c); setPage(1); },
    page,
    setPage,
    paginatedItems,
    totalItems: filteredItems.length,
    totalPages: Math.ceil(filteredItems.length / pageSize),
  };
}
```

### D. Reusable UI Primitives & Styling (`cn()` + Tailwind v4)
- Combine dynamic classes with `cn(...)` from `@/utils/cn`.
- Use standard accessible UI components:
  - `<Notice variant="error | warning | info | success" message="..." />`
  - `<ConfirmationDialog isOpen={...} title="..." onConfirm={...} onCancel={...} />`
  - `<Modal isOpen={...} onClose={...} title="...">`

---

## 3. Strict Rules & Anti-Patterns Checklist

| Rule | Allowed Pattern | Prohibited Anti-Pattern |
|---|---|---|
| **API Client** | `api.get('/endpoint')` via `@/services/api.service` | `axios.get('http://...')` or `fetch('/api/...')` |
| **Error Messages** | `getApiErrorMessage(err, "Fallback")` | Reading `err.response.data.error` manually |
| **User Feedback** | `<Notice variant="error" message={err} />` | Raw red text `<div className="text-red-500">` |
| **Feature Code** | In `src/features/<feature>/` | Placing feature modals in `src/components/ui/` |
| **Page Route Files** | Pure orchestrators rendering `<FeaturePage />` | 500-line `page.tsx` files with state and effects |
| **CSRF & Tokens** | Injected automatically by `api.service.ts` | Manually setting `headers['X-CSRF-Token']` |
| **Testing** | Vitest + `@testing-library/react` | Writing untyped or untested custom hooks |
| **Data loading** | `useAsyncData` for a page's own fetch (render `<LoadErrorNotice>` with a retry on error); `useWorkspace()` for the workspace record (one cached request, refetched after `workspaceService.updateWorkspace`); `useIndustryTaxonomy(industryId)` for categories/types | Per-page `useState` + `useEffect` loaders that swallow errors, or a second `workspaceService.getWorkspace()` call |
| **Dialogs** | `useConfirmDialog()` / `ConfirmationDialog`, and `PromptDialog` for a text answer | `window.confirm` / `alert` / `prompt` |
| **Toasts** | `toast.error(getApiErrorMessage(err, "Fallback"))` in every `catch`; the `Toaster` is mounted once in `AppProviders` and uses CSS only (no framer-motion) | `toast.error("literal")` that ignores the server's message |
| **Guest pages (tenant sites)** | Live in `src/features/public-site/`; routes are `app/(public)/tenant-site/[slug]/{page,menu/page}.tsx`. `proxy.ts` rewrites a tenant host's `/` and `/menu` there; a direct `/tenant-site/*` request is a 404 and `/<slug>` on the apex is never served (subdomain-only tenancy). Pages take the slug from the URL, set `revalidate`, and are refreshed by `/api/revalidate`. | Calling `headers()` in a guest page (makes it dynamic), linking to `/<slug>`, hard-coded hosts |
| **Guest bundle** | Animate with the `m` component under `<MotionRoot>` (`LazyMotion`, engine loaded lazily), `useReducedMotion` from `@/hooks`, or CSS; load Lottie and fingerprinting lazily; guest analytics uses `publicAnalytics.service.ts` (no axios client) | `import { motion } from "framer-motion"` or heavy admin-only libraries in components rendered on guest pages |
| **Bundle budget** | After `pnpm build` and `next start`, run `node scripts/check-bundle-budget.mjs [tenantHost] [baseUrl]`: it fetches a real tenant page and sums the gzip size of the scripts a browser downloads (budget set from measured sizes) | Trusting build-manifest chunk lists, which include lazily loaded chunks |
| **Dead code** | `pnpm check:deps` and `npx knip` stay clean; lint has 0 warnings; unused-var names start with `_` | Exporting symbols nothing imports, leaving unused imports |
| **API IDs** | Opaque strings: typed `string`, compared as strings, validated with `isApiId()` from `@/utils` | `Number(id)`, `parseInt(id)`, `Number.isFinite(id)`, `z.number()` for IDs, `setValueAs: Number` on ID selects, `/^\d+$/` ID checks, `id.slice(...)` labels, sorting or arithmetic on IDs |

