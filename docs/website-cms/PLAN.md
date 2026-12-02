# Website CMS — Plan

Turn the guest site (landing + menu) from fixed layouts into a section-based CMS:
pick a restaurant-type kit to build a site in one click, then hide, reorder and
customise every section. Serve it on our subdomains, on a customer's own domain,
or feed it to a customer-hosted site.

Status (2026-11-09): **Phases 0–2 done**, **Phase 4 first release (14 kits)**, **Phase 5 app side done** (custom domains need the TLS front door — see below).

---

## 1. Where we are

| Area | Today |
|---|---|
| Style themes | 113 landing + 113 menu aesthetics (`components/templates/*/constants.ts`). Generic descriptions; ~33 hero images shared across all of them (`themeImages.ts`). |
| Layouts | 10 landing + 10 menu "structures". Each is a single large component with section order hard-coded, so sections can't be reordered or hidden individually. |
| Design controls | 9 colours per page, font, card shape, heading style, hero tint, tagline/badge/marquee, loading screen. Click-to-edit studio (`features/workspace/studio`). |
| Content | Announcement (scheduled), story + stats, gallery, FAQs, offers, social, hours. |
| Reviews | Google reviews synced to `google_reviews` with a featured flag. |
| Visibility | Five booleans: menu / pay / review buttons, offers, announcement. |
| Vertical | Wording varies by industry group; no cuisine field. |
| Hosting | `<slug>.<TENANT_ROOT_DOMAIN>` and `<slug>.localhost`; `/[slug]` on localhost. No custom domains, no content API. |

## 2. Model

```
Kit (cuisine × vibe)  → section list + variants, style, palette, fonts, art pack, copy, menu defaults
Style (curated)       → design tokens
SiteDocument          → globals + pages; each page is an ordered list of sections
```

Tokens cascade: platform → kit → style → site overrides → section overrides. Every level can be reset.

```ts
Section = {
  id, type, variant,
  hidden: boolean,                                  // every section, including header/hero/footer
  props, style?,
  visibility?: { from?, to?, days?, hours?, devices? },
  children?: Item[]                                 // FAQ items, gallery images, highlights — each hideable/reorderable
}
```

Order is array order. No section is locked; the editor warns (e.g. "no way to contact you") instead of blocking.

## 3. Section library

**Landing**

- Opening: intro/splash · announcement · header · hero (photo, slideshow, video, split, layered parallax, text-only, menu-first)
- About: story · stats · chef & team · highlights · press & awards
- Food: signature dishes · menu preview · today's specials · combos · dietary promise
- Engage: offers · events · catering/private dining · gift cards · loyalty/newsletter · CTA banner · video
- Trust: Google reviews · testimonials · social feed · gallery
- Visit: hours (live "Open now") · location & map · locations list · reservations · order online / delivery partners · contact form · FAQ
- Utility: rich text · spacer/divider · embed
- Global: floating action bar · popup/overlay · footer (each column hideable) · cookie notice

**Menu**

Splash · header (logo, language, search) · announcement · hero · category nav · dietary filters · specials · combos · happy hour · category list (existing 10 structures become variants) · allergen legend · pay/review/call-waiter · cart bar · footer.
Categories: hide, reorder, schedule. Items: hide, sold out, availability window, badges (new, chef's pick, spice level, bestseller), card variant.

**Site status**: Open / Temporarily closed / Holiday / Renovation / Ordering paused → themed banner or popup, hours update, order/pay buttons hidden.

**Google reviews section**: layout (carousel, grid, marquee, single quote) · featured only · min stars · max count · hide photos · aggregate badge · "Write a review" · auto-hide below an average · Google attribution kept.

## 4. Kits — cuisine × vibe

Vibes: Casual · Premium · Quick-service · Family · Street/Night.

| Region | Cuisines |
|---|---|
| Middle East | Arabian/Mandi · Lebanese mezze · Turkish grill · Persian · Shawarma & street |
| South Asia | North Indian · South Indian · Biryani house · Chaat & sweets · Kerala/coastal · Sri Lankan |
| East/SE Asia | Chinese · Indo-Chinese · Japanese/Sushi · Ramen · Korean BBQ · Thai · Vietnamese |
| Europe | Italian trattoria · Pizzeria · French bistro · Spanish tapas · Greek/Mediterranean |
| Americas | Burger joint · American diner · BBQ smokehouse · Steakhouse · Mexican · Fried chicken |
| Café & sweet | Coffee shop · Bakery · Desserts & ice cream · Juice bar · Bubble tea |
| Other | Seafood · Vegan/health · Pub & bar · Cocktail lounge · Food truck · Cloud kitchen |

A kit sets: palette and font pairing, art pack, section order and variants, menu layout and item card, dietary emphasis (halal, veg/non-veg dot, spice), starter copy, locale (RTL for Arabic), splash animation.
Kits live in platform storage, managed by superadmin (same pattern as menu blueprints). Add `cuisine` to workspaces.
Curate ~20 of the 113 styles into the main picker; rewrite their descriptions.

## 5. Art packs (SVG + Lottie, theme-coloured)

| Asset | Format | Recolouring |
|---|---|---|
| Dividers, background patterns | Inline/tiled SVG | `currentColor` + CSS variables |
| Spot illustrations (highlights, empty/closed states) | SVG, 2–3 tone slots | CSS variables |
| Splash, steam, sizzle, open-now pulse, scroll cue, add-to-cart | `.lottie` | dotLottie colour slots set from tokens at runtime |

Lazy-load, `prefers-reduced-motion` → static poster, cap per page; owner can swap or hide any asset.
Runtime: `@lottiefiles/dotlottie-react` (to add in Phase 3). Authoring: `text-to-lottie` skill, curated LottieFiles/unDraw (check licences), commissioned hero sets.

## 6. Opening and hero

- Intro/splash: optional, once per session, under 2.5s, skippable; logo reveal or kit Lottie.
- Hero: upload, focal-point crop per breakpoint, tint/gradient, text position, up to 2 CTAs; sources: uploads, kit photo library, gallery/menu photos, optional AI generation (reuse `platform_prompts`).

## 7. Hosting

| Mode | URL | Mechanism |
|---|---|---|
| A. Hosted | `vimal.feastowl.com` | Host → slug (Phase 0 hardened this) |
| B. Custom domain | `www.pizzaroma.com` | CNAME + TXT verification → `site_domains` lookup → certificate via CloudFront multi-tenant / Cloudflare for SaaS / Caddy on-demand TLS (Amplify domain associations are not meant for hundreds of customer domains) |
| C. Headless | customer's own site | Public content API with site keys, publish webhooks, embeddable widgets (menu, reviews, hours, booking), starter SDK rendering the same SiteDocument |

Target routing in `src/proxy.ts`: platform hosts → admin/marketing; tenant subdomain or verified custom domain → rewrite to `/_site/{slug}/…`; anything else → 404. Tenant hosts redirect `/admin` to the app domain.

Tables: `sites`, `site_domains`, `site_pages` (draft_doc / published_doc jsonb, version), `site_page_versions`, `site_kits`, `site_api_keys`. Zod discriminated union per section type, shared by both sides; rich text sanitised; all queries via `tenant.scope.ts`; domain uniqueness enforced on verification.

## 8. Phases

| Phase | Scope | Status |
|---|---|---|
| 0 | Host routing hardening | **Done** |
| 1 | Section registry, SiteDocument, CSS-variable tokens, split landing structures into sections, legacy adapter | **Done** |
| 2 | Landing editor: reorder/hide/variants, visibility rules, site status, draft/publish/history | **Done** (history + restore instead of draft/publish — see below) |
| 3 | Menu page as sections, category/item visibility, reviews section settings, dotLottie runtime + art packs | |
| 4 | Kits (launch 8: Arabian, North Indian, South Indian, Italian, Pizzeria, Burger, Café, Japanese), quick-start wizard, splash + hero system | |
| 5 | Custom domains (`proxy.ts`, verification, TLS) | **App side done**; TLS front door is infra |
| 6 | Headless API, widgets, SDK, extra pages | |

## Phase 0 — what changed

Frontend (`qr-frotnend/qr-menu-frontend`)
- `src/utils/tenantHost.ts`: tenant = exactly `<slug>.localhost` or `<slug>.<TENANT_ROOT_DOMAIN>`; platform subdomains (`app`, `www`, `api`…) and foreign/deeper hosts return null. Previously `app.feastowl.com` was tenant "app" and `menu.pizzaroma.com` was tenant "menu". Added `isLocalDevHost`.
- `src/services/public-site.service.ts`: `PublicApiError` keeps the status. A tenant host whose slug doesn't exist now follows a stored redirect or 404s (it used to render the platform marketing page); a 5xx/network failure goes to the error boundary instead of a 404. Single `getRequestHost()` / `getRequestProto()`.
- `src/app/(public)/[slug]/page.tsx`, `[slug]/menu/page.tsx`: use the shared helpers (previously `host.includes("localhost")`).
- `src/utils/tenantHost.test.ts`: 36 cases.

Backend (`qr-backend/qr-menu-backend`)
- `src/constants/reservedSlugs.constants.ts`: reserved slug set (superset of the frontend's platform subdomains).
- `updateWorkspaceSchema.publicSlug`: rejects reserved slugs, leading/trailing hyphen, >63 chars (DNS label limit).
- Registration: reserved base slugs get a numeric suffix; `slugify` caps at 50 chars.
- `src/tests/reservedSlugs.test.ts`.

## Phase 1 — what changed (part 1)

Backend
- `workspaces.site_document jsonb` (migration `0036_site_document.sql`, NULL = default layout). drizzle-kit also re-emitted the hand-written 0035 changes (0035 had no snapshot); those were trimmed from 0036 and the new snapshot repairs the drift.
- `validation/schemas/siteDocument.schema.ts`: `{ version: 1, landing?, menu? }`, each `{ sections: [{ id, type, hidden?, variant?, props? }] }`; ≤60 sections, unique ids, 64 KB cap, strict keys. Unknown `type` is accepted (the frontend registry decides what renders).
- Saved through `PUT /workspace` (`siteDocument`, `null` resets); returned by workspace settings and `GET /public/portal/:slug` (`portalInfo.siteDocument`).

Frontend — `src/components/templates/sections/`
- `types.ts` (SiteDocument, section context/definitions), `document.ts` (defensive parse; `resolvePageSections` keeps saved order + hidden flags and slots in catalogue sections the saved layout doesn't mention after their default predecessor; `visibleSections`), `themeVars.ts` (`--site-*` CSS variables on the page root).
- `landing/`: 13 sections split out of BaseTemplate (announcement, hero, marquee, stats, story, signature-dishes, popular-items, offers, gallery, reviews, visit, faq, footer), `registry.ts` (order = default order), `LandingSections.tsx` (renders visible sections, tags each with `data-section-id/type` via `display: contents`).
- `BaseTemplate.tsx` is now theme merge + section list. Verified identical HTML to the previous version (4 themes × full/empty data) before removing the comparison harness.

## Phase 1 — part 2: structure layouts

All 10 `landing_structure` layouts build their content from section blocks (`sections/landing/structureSections.tsx`: `structureSections`, `renderRegion`, `isShown`). Each keeps its frame; the saved order applies **within each region** and hidden sections disappear everywhere. Native orders live in `sections/landing/structureOrders.ts` (shared with the editor), so an uncustomised site renders exactly as before — verified with a git-HEAD vs working-copy HTML comparison for all 10 layouts × 3 data sets before the harness was removed.

Regions per layout:
- Minimal, Story, Cards: one column — every section reorders freely.
- Compact: announcement on top, banner strip (frame, tied to hero), then one column.
- Dashboard: top (announcement, hero) · tile grid · footer.
- HorizontalSplit: top band (announcement, hero, stats) · left column · right column (visit, faq) · footer.
- Magazine: announcement · hero beside a story/stats sidebar · body · footer.
- Split: left sidebar (hero; visit-tied hours/contact) · right column; the hours+FAQ band is fixed, visit/faq reorder inside it.
- SidebarRight: sidebar (hero, stats, visit hours) · main column; banner and "Find Us" are frame tied to hero/visit.
- Tabs: top · tab bar · one region per tab. A tab shows only if one of its sections is visible; tabs order by their first section's saved position.

Known limits: frame parts tied to a section hide with it but can't move; in Story, moving the story below the dishes can shift the left/right image alternation; in Tabs, reordering inside a tab can leave a trailing margin on the last block.

`renderRegion` adds no wrapper element (a wrapper, even `display: contents`, swallows `space-y-*` / `divide-*` spacing), so structure blocks have no `data-section-*` tags; the default page (BaseTemplate) keeps them.

## Phase 2 — Sections editor

- Website → Landing page → Edit → **Sections** (new rail item in `LandingDesignStudio`): `features/workspace/components/SectionsPanel.tsx`. Drag rows or use the up/down buttons; eye toggle hides/shows; **Reset order** returns to the layout's native order (keeps a customised menu page). Warns when every section is hidden. Lists sections in the selected layout's native order.
- `site_document` is a normal form value (`WorkspaceSettingsFormValues`), so the live preview follows edits and the page's Save button stores it (`PUT /workspace` `siteDocument`).

Open: `x-forwarded-host` is trusted as sent — restrict to known proxies before host-keyed caching; `/admin` still answers on tenant hosts (handled in Phase 5 `proxy.ts`).

## Phase 2 — site status and section schedules

- `site_document.status = { mode, message?, until? }`, mode ∈ open · closed-today · temporarily-closed · holiday · renovation. `SiteStatusBanner` (components/templates/sections) renders it above the landing and menu pages and in both admin previews; it disappears by itself from the `until` date. Editor: Website → Landing page → **Open / closed** (`SiteStatusPanel`).
- Section `schedule = { from?, to? }` (inclusive "YYYY-MM-DD"). Out-of-window sections are left out on the default page and in all 10 layouts. Editor: calendar button on each row in **Sections**; the row shows "Shows 1 Dec – 31 Dec" / "Until…" / "Ended…".
- Dates are evaluated in the restaurant's time zone (`workspaces.default_timezone`, now returned by the public portal as `timezone`), so server render and browser agree and guests abroad see the restaurant's day.
- Backend schema: strict `schedule` (from ≤ to) and `status` (enum, message ≤ 200).

Time zone: Settings → Business details → **Time zone** (`features/settings/components/TimeZoneCard.tsx`), saved as `timezone` on `PUT /workspace` (validated IANA zone). The picker shows modern names (Asia/Kolkata, Europe/Kyiv) — ICU still lists legacy ones (Asia/Calcutta).

## Phase 2 — menu page categories

- Website → Menu page → Edit → **Categories** (`MenuCategoriesPanel`): reorder, hide, and date windows per category. Shares its row UI with the landing Sections panel (`OrderableList`).
- Stored as `site_document.menu.sections` with `type: "category"`, `props.name`; matched by name (trimmed, case-insensitive). Renamed/new categories appear after placed ones, in item order; entries for categories no longer on the menu are dropped on the next save.
- Applied once in `useMenuTemplateData` (`applyMenuCategoryLayout`), so all 10 menu layouts and the default menu follow it; items in hidden/out-of-window categories are removed before search, filters and chips. No saved layout → the item list is returned unchanged.
- Search box / filter chips switches: `sections/menu/parts.ts` (`{ id, type: "search"|"filters", hidden: true }`). The hook returns `showSearch`, `filterCategories`, and empties `hasPopular` / `allTypes` / `allDietaryTags` when filters are off; the search `<input>` is wrapped in all 9 places. Category tabs/sidebars (navigation) are unaffected.

## Phase 2 — history, and section designs

**Decision: version history + restore instead of draft/publish.** The editor already previews unsaved changes live, so a separate draft stage mostly duplicates that, and would force rules like "colours go live on save but sections need publishing" or "a closure notice waits for publish". History gives the undo that draft/publish was for.

- `site_document_versions` (migration 0037): snapshot after every real change (canonical-JSON compare — jsonb reorders keys), plus the pre-first-change state; newest 30 kept per workspace. Recorded inside the `PUT /workspace` transaction.
- `GET /workspace/site-versions`, `POST /workspace/site-versions/:id/restore` (permission `workspace`; repository queries all scoped by workspace_id — SQL asserted in tests). Restore re-validates the snapshot and goes through the normal update path, so it's recorded and undoable; the guest page cache is revalidated.
- UI: Website page header → **History** (`SiteHistoryModal`): date, summary ("2 sections hidden · Holiday closure"), who saved it, "Live now", Restore with confirmation. Colours/fonts are not versioned.

**Section designs (variants)** — default page only (the 10 layouts draw their own): Hero = Full screen / Text beside photo / Short banner; Photos = Grid / Scrolling strip (focusable region for keyboard scrolling). Picker in each Sections row ("Design"); the default design is stored as no `variant`.

## Phase 4 — restaurant-type kits and art (first release)

- **Kits** (`components/templates/sections/kits/kits.ts`): Italian trattoria, Pizzeria, Arabian/Mandi, North Indian, South Indian, Burger joint, Café & bakery, Japanese. Each sets style template, 9 landing + 9 menu colours, font, heading style, card shape, photo tint, menu layout, landing section order + designs, dividers and opening screen. Starter wording (tagline/badge/scrolling strip) only fills empty fields; content is never touched. Switches the landing page to the default layout (`landing_structure: ""`) so designs/dividers/intro apply.
- Tests hold every kit to: options the studio offers, WCAG AA contrast (text/bg, muted/bg, text on surface/band/footer, button text 4.5:1; accent on bg 3:1), valid sections, and acceptance by the settings form schema.
- **Picker**: Website → Landing page → Edit → Layout → "Start from a restaurant type" (`KitPicker`), with confirmation; applies to the unsaved form (live preview; Cancel reverts; History after Save). `site_document.kit` records the choice (backend-validated id).
- **Decorative divider** section (`landing/divider.tsx`, motifs in `art/motifs.tsx`): wave, arabesque, terracotta tile, rangoli, seigaiha, zigzag, leaf, dots — repeating SVG patterns in `currentColor` (theme accent), `aria-hidden`. Hidden by default for existing sites.
- **Opening screen** section (`landing/intro.tsx`): once per visit (sessionStorage), ~2.2 s, Skip button, never server-rendered, inline in the admin preview. Designs: "Steaming cup" (Lottie) or "Logo and name".
- **Lottie**: `@lottiefiles/dotlottie-react` 0.21.1. `art/ThemedLottie.tsx` loads client-only (`next/dynamic`, ssr:false), recolours via the `accent` colour slot (and again on theme change), and renders a static SVG under prefers-reduced-motion. First animation `art/lottie/steam.ts` is hand-authored; its structure is tested (slot routing, timeline, group transforms). **Not yet visually verified in a browser** — the browser automation tools were unavailable this session.
- Dividers, designs and the opening screen render on the default page only; the 10 fixed layouts don't draw them.

Next for Phase 4: more kits (the remaining cuisines in §4), a visual check of the Lottie and more animations (sizzle, open-now pulse), kit-matched stock photos per cuisine, and a first-run wizard (cuisine → look → auto-fill → publish).

## Phase 4 — kits, second batch

Added Lebanese mezze, Turkish grill, Chinese, Mexican taqueria, Steakhouse, Seafood (14 kits total) and two motifs (window lattice, papel picado). Same tests apply to every kit (options, WCAG AA, sections, form schema).

## Phase 5 — custom domains (app side)

**Backend**
- `site_domains` (migration 0038): domain, verification token, verified_at. Partial unique index on `domain WHERE verified_at IS NOT NULL` → many workspaces may have a domain *pending*, only one can verify it (first to verify wins; a squatter can't block the real owner). Max 3 per workspace.
- `utils/customDomain.ts`: forgiving normalisation (pasted URLs, ports, trailing dot), strict hostname rules (no IPs, no single-label), platform domains (`TENANT_ROOT_DOMAIN` and its subdomains, `*.localhost`) refused.
- Ownership: TXT `_qrmenu-verify.<domain>` = token (`node:dns` resolveTxt, 5 s timeout, split TXT chunks joined). Clear reasons: record missing vs value mismatch. Lost verify race → 409 via unique violation.
- Endpoints: `GET/POST /workspace/domains`, `DELETE /workspace/domains/:id`, `POST /workspace/domains/:id/verify` (permission `workspace`, all repository queries scoped by workspace_id); public `GET /public/domains/:host` → `{ slug }` for verified domains only.
- Portal returns `customDomain` (first verified) → canonical URL.
- Env: `TENANT_ROOT_DOMAIN` (default feastowl.com, must equal the frontend's `NEXT_PUBLIC_TENANT_ROOT_DOMAIN`), `CUSTOM_DOMAIN_CNAME_TARGET` (default `sites.<root>`).

**Frontend**
- `src/proxy.ts` (Next 16 proxy): classifies the host (platform / tenant subdomain / custom). Strips the incoming `x-qr-tenant-slug` header on every request, then sets it only for a verified custom domain (60 s cache, 30 s for misses, outages not cached). Unknown custom domain → 404 "isn't set up yet" page (noindex). Admin pages (`/admin`, `/superadmin`, `/login`, `/register`, `/forgot-password`) on restaurant hosts redirect to `NEXT_PUBLIC_APP_BASE_URL` — skipped on local `*.localhost` hosts and same-host targets (the dev server otherwise loops).
- Platform hosts besides the root: IPs, `localhost`, `*.amplifyapp.com`, `*.vercel.app`, `*.cloudfront.net`, plus `NEXT_PUBLIC_PLATFORM_HOSTS` (comma list; `.suffix` entries allowed).
- `/<x>` on a custom domain is a 404 (never another restaurant); on subdomains the old behaviour stays (renamed-slug redirects depend on it).
- Canonical URLs (landing, menu, structured data) use the verified custom domain when there is one (`getTenantCanonicalUrl`).
- Settings → **Website address** (`CustomDomainsCard`): free address, add domain, copyable TXT/CNAME records, apex-domain note, Check now with reasons, Remove with confirmation.

Verified live against the dev servers with a temporary verified row (since removed): custom domain served the right site and menu, `/admin` redirected, unknown domain 404, a spoofed tenant header on the platform host was ignored, canonical switched to the custom domain once the 60 s portal cache expired.

**Infra still required (not code):** customer domains need TLS certificates issued per domain. Put a front door in front of the Next app and point `CUSTOM_DOMAIN_CNAME_TARGET` at it:
- CloudFront multi-tenant distributions (SaaS Manager) or Cloudflare for SaaS (custom hostnames), forwarding the original `Host` / `x-forwarded-host` to the app; or
- a small Caddy proxy with on-demand TLS whose `ask` endpoint calls `GET /public/domains/:host` (200 = issue a cert).
Amplify domain associations are not meant for hundreds of customer domains.

Still open: `x-forwarded-host` is trusted as sent — once the front door is chosen, accept it only from that proxy. Sitemap/robots on custom domains still point at subdomains.

## Layouts rebuilt (replacing the 10 old structures)

The 10 `landing_structure` layouts were redesigned from scratch as full layouts in `components/templates/sections/layouts/<name>/`, keeping the saved keys so existing sites carried over:
split → **Royal Luxe**, minimal → **Odyssey Classic**, magazine → **Trattoria**, cards → **Legend**, dashboard → **Bento**, tabs → **Street Pop**, story → **Chef's Journal**, sidebar-right → **Café Notebook**, compact → **Link Card**, horizontal-split → **Zen Grid**.
References studied (screenshots): kailashparbatgroup.com, royalcourtindia.com, tavernettadenver.com, odysseyitalian.com.

- Contract (`layouts/types.ts`): every layout implements all 15 section types plus a Frame with a navigation bar built from the visible sections; `LayoutPage` renders through the same engine as the default page, so order, hiding, date windows and designs apply in every layout (the old "moves only within its area" limits are gone). `layouts.test.tsx` checks all content appears, the divider is an SVG, nav links point at real sections, hidden/order rules hold, and empty sites don't crash (221 tests).
- Colours come only from the owner's theme tokens (color-mix for tints), each layout has its own SVG ornaments; checked in Chrome on light and dark palettes, desktop and mobile, no horizontal overflow.
- Dev-only preview: `/layout-lab/<key>?palette=dark` (404 in production) with a fully populated sample restaurant.
- Old `Structure*.tsx`, `structureOrders.ts` and their tests were removed; `structureCatalogue` remains.
- Known: layouts use one fixed hero/gallery treatment each (the hero/gallery "Design" choice applies to the default page; divider motif and opening screen apply everywhere).
