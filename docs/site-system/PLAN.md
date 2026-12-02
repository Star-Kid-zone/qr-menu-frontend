# Guest Site System — Layouts, Skins, Business Types, Occasions

> Status: **Step 1 in progress** (started 2026-11-14).
> Successor to [`docs/website-cms/PLAN.md`](../website-cms/PLAN.md) — that plan built the section CMS
> (site document, section registry, kits, history, domains). This plan builds the *look* system on top of it.
> Read [`AGENTS.md`](../../AGENTS.md) first; every rule there applies here.

---

## 0. Decisions already made (do not re-open)

| Topic | Decision |
|---|---|
| 3D | **None.** No three.js / R3F. Motion = framer-motion (installed) + dotLottie (installed). |
| Ordering | **No ordering flow anywhere.** No cart, checkout, or order buttons. Existing Pay / Review buttons stay exactly as they are. |
| Festival looks | **Manual only.** Owner picks a festival, dates and intensity. Nothing auto-applies; no prompts or emails. |
| Festival regions | **India, Gulf, Western** (+ 4 general occasions). |
| Item attributes | **Approved.** New `attributes` + `price_options` JSON columns on `menu`. Display-only. |
| Business types | Wine / cheese were examples. Ship **37** types across 6 families (pubs, bars, shops included). |
| Icons | **Drawn new** as SVG. The packs in the owner's local folder were reference only — do not copy them. |
| Photos | We do not generate photos. Fallback art is **illustration built from icons + ornaments** until the owner uploads photos. |
| Back-compat | ~~No live site may change appearance on deploy.~~ **Lifted 2026-11-14 by the owner: all existing data is dummy — do it the proper way** (one system for every page, no compatibility branches). |

---

## 1. The model: five layers

```
 1. LAYOUT         structure + motion            code   "where things go, how they move"
 2. SKIN           colour, type, shape, icons,   data   "what it looks like"
                   ornaments, texture, tempo
 3. BUSINESS TYPE  words, icon vocabulary,       data   "what the business is"
                   attribute sets, section mix
 4. OCCASION       festival overlay, dated       data   "what's happening this week"
 5. OWNER          explicit choices              db     always wins (see precedence)
```

### 1.1 Precedence (resolver order, lowest → highest)

```
layout defaults < skin < business type < occasion < owner explicit values
```

Exceptions (these are rules, enforce them in the resolver and its tests):

1. **Business type never recolours.** It only fills: words, icon vocabulary, attribute sets, section defaults, curated-list title, copy starters. It may *recommend* a skin/layout; it never applies one silently.
2. **Occasion writes only `--occ-*` variables** (decorations, banners, Lottie colour) at intensity `subtle`.
   Only at intensity `full` may it shift `--site-accent` — and even then an owner's explicit accent wins unless the owner chose `full`, which is itself an explicit choice. Practically: `full` ⇒ occasion accent applied; `subtle` ⇒ owner/skin accent untouched.
3. **Layout never reads a hard-coded colour, font, icon or ornament.** Only tokens.
4. **Owner explicit values** = the colour / font / card / overlay columns the owner edited. Until an owner edits them they equal the skin's values (that is how today's data already works — kits/themes write those columns).

### 1.2 Token contract (the only interface between layers)

CSS custom properties on the page root (extends today's `themeCssVars`):

| Variable | Source | Meaning |
|---|---|---|
| `--site-bg`, `--site-surface`, `--site-section-bg`, `--site-footer-bg`, `--site-border`, `--site-text`, `--site-text-muted`, `--site-accent`, `--site-accent-text`, `--site-hero-overlay`, `--site-font` | skin → owner | existing, unchanged |
| `--site-font-display` | skin | display face (falls back to `--site-font`) |
| `--site-radius` | skin | base radius (cards derive from it) |
| `--site-tempo` | skin | `1` calm … `1.6` lively — multiplies motion distances/durations |
| `--occ-1`, `--occ-2`, `--occ-3`, `--occ-ink` | occasion | decoration tints; unset when no occasion |

React context (`SiteLookContext`) carries what CSS can't:

```ts
interface SiteLook {
  layout: LayoutKey;
  skin: SkinDefinition;            // resolved
  iconStyle: IconStyle;            // skin.iconStyle
  ornaments: OrnamentSet;          // skin.ornaments
  business: BusinessTypeDefinition;// resolved (generic when unset)
  occasion: ActiveOccasion | null; // resolved for "today" in the restaurant time zone
  motion: 'off' | 'subtle' | 'full'; // owner setting ∧ prefers-reduced-motion
}
```

Components get icons via `<SiteIcon name="pint" />` — the component reads style + colours from context. **No component imports an icon style directly.**

---

## 2. Inventory (counts are targets; tests enforce the totals)

| Thing | Today | Target |
|---|---|---|
| Business types | 14 kits | **37** |
| Attribute sets | dietary/allergen/spice/calories | **12** |
| Landing layouts | 10 | **20** (10 new + 10 upgraded) |
| Landing section types | 15 | **20** |
| Menu structures | 10 | **22** (12 new) |
| Skins | 113 themes | **125** in **12 families** |
| Icon render styles | 0 | **7** |
| Icon vocabulary | 0 | **~160** |
| Occasions | 0 | **32** |
| Lottie files | 1 | **~40** |
| New owner content types | 0 | **5** |
| Studio / admin screens | — | **9** added or reworked |

### 2.1 Business types (37 in 6 families)

| Family | Types (id) |
|---|---|
| Restaurants (17) | `italian-trattoria`, `pizzeria`, `sushi-bar`, `japanese`, `chinese`, `thai-pan-asian`, `north-indian`, `south-indian`, `biryani-house`, `arabian-mandi`, `lebanese-mezze`, `turkish-grill`, `mexican`, `steakhouse`, `seafood`, `burger-joint`, `fine-dining` |
| Quick & casual (4) | `street-food`, `shawarma-wraps`, `healthy-vegan`, `fast-food` |
| Cafés & sweets (6) | `cafe`, `bakery-patisserie`, `desserts-ice-cream`, `juice-bar`, `chai-tea-house`, `indian-sweets` |
| Bars & lounges (5) | `pub`, `cocktail-bar`, `wine-bar`, `brewery-taproom`, `shisha-lounge` |
| Shops (4) | `wine-shop`, `cheese-deli`, `chocolatier`, `gourmet-hampers` |
| Other (1) | `generic` |

The 14 existing kits map onto these ids (kit `japanese` → `japanese`, etc.); kits become **recipes** = `{ businessType, layout, skin, menuStructure, sections }`.

Each pack (`BusinessTypeDefinition`) contains:

```ts
{
  id, family, label, description,
  terms: VerticalTerms & { curatedListTitle: string },   // extends industryTerms.ts
  attributeSets: AttributeSetId[],                        // §2.2
  priceOptionPresets: PriceOptionPreset[],                // e.g. ['Glass','Bottle'] / ['Half','Pint']
  categoryIcons: { match: string[]; icon: IconName }[],   // keyword → icon, EN + HI + AR keywords
  defaultIcon: IconName,
  sectionDefaults: SectionInstance[],                     // order + which new sections start visible
  copy: { tagline, badge, marquee },                      // only fills empty fields
  recommended: { layouts: LayoutKey[3], skins: SkinId[3], menuStructure: MenuStructureKey },
  badges: ('halal'|'pure-veg'|'jain'|'veg-marks')[],
  alcohol?: { ageNotice: 18 | 21 },                       // bars, pubs, wine shop
  fallbackArt: IllustrationRecipe,                        // icons + ornaments composition
}
```

### 2.2 Attribute sets (12, display-only)

Stored on `menu.attributes` as `{ [setId]: { [field]: value } }`, validated per set (backend Zod + frontend schema share field definitions via the field table below).

| # | Set id | Fields (type) | Used by |
|---|---|---|---|
| 1 | `food` | dietary[] · allergens[] (EU-14) · spice 0–3 · calories · serves · vegMark(`veg`/`non-veg`/`egg`) | all food (dietary/allergens/spice/calories keep their existing columns; set 1 only adds `serves`, `vegMark`) |
| 2 | `wine` | colour(enum red/white/rosé/sparkling/orange/dessert) · grape · region · country · vintage(int) · abv(num) · sweetness(enum) · body(enum) · tastingNotes · pairing | wine bar, wine shop, fine dining, italian, pub |
| 3 | `beer` | style · brewery · abv · ibu(int) · serve(enum tap/bottle/can) | pub, brewery, burger joint |
| 4 | `spirits` | baseSpirit(enum) · abv · flavour[] · glass | cocktail bar, pub, wine shop |
| 5 | `cheese` | milk(enum cow/goat/sheep/buffalo/mixed) · texture(enum) · age · origin · rind · pasteurised(bool) · pairing | cheese & deli, wine bar |
| 6 | `coffee` | origin · roast(enum) · process · notes · milkOptions[] | café, chai house, bakery |
| 7 | `bakery` | eggless(bool) · weight · pieces(int) · freshDaily(bool) · shelfLifeDays(int) | bakery, desserts, sweets, chocolatier |
| 8 | `japanese` | pieces(int) · preparation(enum raw/seared/cooked) · fish · wasabi(bool) | sushi bar, japanese |
| 9 | `grill` | cut · weight · grade · origin · doneness[] | steakhouse, turkish grill, mandi |
| 10 | `product` | brand · origin · size · unitPrice · inStock(bool) | all shops |
| 11 | `shisha` | flavour · strength(enum) | shisha lounge |
| 12 | `hamper` | contents[] · occasion · boxSize | hampers, sweets, chocolatier |

String limits: 120 chars per field, 12 items per array, 2 KB per item's attributes total.

**Price options** (`menu.price_options`): `[{ label: string(≤24), price: decimal-string }]`, max 6. When present the card shows all options; `menu.price` stays as the "from" price (keep it = lowest option; the service sets it).

### 2.3 Landing section types (20)

Existing 15 unchanged: `intro, announcement, hero, marquee, stats, story, signature-dishes, popular-items, offers, gallery, reviews, visit, faq, divider, footer`.

New 5 (`defaultVisible: false`; a business type's `sectionDefaults` may turn them on for *new* sites only):

| Type | Data source | Editor |
|---|---|---|
| `awards` | `awards` table | Awards & press panel |
| `team` | `team_members` table | Team panel |
| `amenities` | `workspaces.amenities` | Amenities panel (pick from ~20 + note) |
| `events` | `site_events` table (upcoming only, `starts_at >= today`) | Events panel |
| `curated-list` | section `props.itemIds` (≤12) + `props.title` | Curated list panel (pick menu items) |

### 2.4 Layouts (structure + motion only)

**Every layout implements all 20 section types** (`Record<LandingSectionType, …>` + `layouts.test.tsx`).

New 10:

| key | Nav | Hero | Signature motion (once) | Hours | Gallery |
|---|---|---|---|---|---|
| `grand-hall` | centred crest, links both sides | arched photo window, name left | curtain parts → headline sets line by line | printed card | arched mosaic |
| `noir-salon` | minimal bar + overlay menu | dark full stage, spotlight | spotlight sweeps across the name | ticker strip | horizontal reel |
| `atelier-editorial` | sticky side rail (sections) | magazine cover, huge type | headline wipe | table | asymmetric spread |
| `conservatory` | floating pill | photo in organic leaf-edged shape | Lottie vines draw in | dial | scattered polaroids |
| `pier` | floating header | photo over animated water line | waves (hero + dividers) | tide-row | porthole row (full width) |
| `ember` | bold bar + sticky Menu | diagonal-cut photo | Lottie smoke/sizzle | open/close countdown | diagonal strip |
| `tatami` | vertical-text nav (laptop) | paper panels over photo | shoji panels slide | vertical columns | scroll-framed grid |
| `bazaar` | patterned awning | tiled frame around photo | tile pattern assembles | stall board | dense tile mosaic |
| `supper-club` | symmetric deco bar | centred deco frame | fans unfold | deco clock | symmetric framed pairs |
| `midnight-diner` | chunky bar | neon-sign headline | neon flicker once | neon "open" sign | chunky card grid |

Existing 10 (`royal-luxe, odyssey-classic, trattoria, legend, bento, street-pop, chefs-journal, cafe-notebook, link-card, zen-grid`): add 5 new section types, replace footer with Footer v2, fix empty halves (Visit), replace thin galleries, add light motion via the motion kit. Keep their structure.

**Footer v2 (every layout, never empty):** crest/logo · tagline · "Scan to see menu" QR · address + map link · phone · email · WhatsApp · today's hours · quick links (visible sections) · social · amenities icons · credit line · back-to-top. Missing fields are omitted; the footer still renders name + QR + links + credit.

### 2.5 Menu structures (22)

Existing 10 (`accordion, bento, compact, grid, list, magazine, masonry, sidebar, story, tabs`) gain: attribute chips, price options, new item sheet, occasion overlay, Footer v2.

New 12:

| key | Pairs with | Notes |
|---|---|---|
| `bill-of-fare` | grand-hall | framed card, ornamental dividers |
| `spotlight` | noir-salon | one category at a time |
| `magazine-spread` | atelier-editorial | feature item + list per category |
| `garden-cards` | conservatory | soft organic cards |
| `catch-board` | pier | board style, "market price" |
| `grill-board` | ember | big price tiles, sticky category bar |
| `bento-box` | tatami | compartment grid |
| `market-stalls` | bazaar | categories as awnings |
| `deco-card` | supper-club | symmetric two columns |
| `jukebox` | midnight-diner | neon list, flip-in categories |
| `drinks-list` | pub/bars/wine shop | columns: ABV, style, origin, one column per price option |
| `shop-shelf` | shops | product grid: unit price, origin, stock |

All structures: scroll-following category rail (chips on phone, sidebar ≥1024px) · search · filters generated from the business type's attribute sets · item sheet (bottom sheet <768px, modal ≥768px) · age notice for alcohol types · status banner · occasion overlay · Footer v2.
New setting **"Match my layout"** (`menu_structure = ''` + `landing_structure` set ⇒ use the pair). On for new sites.

### 2.6 Skins (125 in 12 families)

```ts
interface SkinDefinition {
  id: SkinId; family: SkinFamily; label: string; description: string;
  palette: KitPalette;                      // 9 roles (existing type)
  fonts: { display: string; body: string }; headingClass: string;
  shape: { radius: number; card: string; border: 'none'|'hairline'|'double'; shadow: 'none'|'soft'|'lifted' };
  iconStyle: IconStyle;
  ornaments: { divider: MotifId; frame: FrameId; corner: CornerId; pattern: PatternId };
  background: { texture: TextureId; lottie?: LottieId };
  heroOverlay: string;
  tempo: 1 | 1.2 | 1.4 | 1.6;
  legacyThemeSlug?: string;                 // the old landing_theme slug it replaces
}
```

Families → icon style / ornaments / background:

| # | Family | Icon style | Ornaments | Background |
|---|---|---|---|---|
| 1 | royal-classic | engraved | crest, arches, gilt rules | fine damask |
| 2 | luxury-minimal | fine-line | thin rules | plain + grain |
| 3 | modern-minimal | line | none | plain |
| 4 | editorial | line | column rules | paper |
| 5 | warm-rustic | hand-drawn | twine, stamps | kraft |
| 6 | botanical | hand-drawn | leaves, vines | soft blobs |
| 7 | bold-pop | filled | stickers, tape | halftone |
| 8 | retro-vintage | engraved | badges, banners | print grain |
| 9 | neon-night | neon | glow lines | dark gradient |
| 10 | futurist | duotone | grid lines | mesh gradient |
| 11 | soft-glass-clay | duotone | rounded blobs | frosted gradient |
| 12 | pixel-90s | pixel | pixel borders | pixel pattern |

- 113 existing themes → skins **mechanically** (converter script reads `themeData.ts` + `menuThemeData.ts`; family assigned by a hand-written slug→family table). Output must reproduce today's colours/fonts exactly (snapshot test).
- 12 new flagship skins, one per family, designed by hand.
- Landing + menu share one skin by default; `menu_skin_id` optional override.

### 2.7 Icons (~160 × 7 styles)

Render styles: `line`, `fine-line`, `filled`, `duotone`, `neon` (all from one layered drawing), `engraved` (base + hatch layer), `hand-drawn` and `pixel` (redrawn; core 60 first, others fall back to `line`).

Drawing format (one file per icon, 24×24 viewBox, in `src/components/site-icons/glyphs/<name>.tsx`):

```tsx
export const pint: Glyph = {
  outline: "M…",       // stroke paths
  fill: "M…",          // solid areas (filled/duotone)
  detail: "M…",        // inner detail (fine-line/engraved/duotone accents)
  hatch?: "M…",        // engraved only
};
```

Vocabulary groups: UI 24 · amenities 20 · dietary/allergen 20 · food categories 40 · drinks/bar 22 · shop 12 · festival ~22.
Category → icon: keyword match (EN/HI/AR, case/diacritics-insensitive) from the business type, then the generic table, then `defaultIcon`. Owner override stored in `site_document.menu.sections[type=category].props.icon`.

### 2.8 Occasions (32, manual)

| Region | Occasions (id) |
|---|---|
| India (10) | `diwali`, `holi`, `navratri-dussehra`, `durga-puja`, `ganesh-chaturthi`, `onam`, `pongal-sankranti`, `raksha-bandhan`, `india-independence-day`, `india-republic-day` |
| Gulf (8) | `ramadan`, `eid-al-fitr`, `eid-al-adha`, `uae-national-day`, `saudi-national-day`, `saudi-founding-day`, `qatar-national-day`, `kuwait-national-day` |
| Western (10) | `christmas`, `new-years-eve`, `valentines-day`, `easter`, `halloween`, `thanksgiving`, `st-patricks-day`, `mothers-day`, `fathers-day`, `oktoberfest` |
| General (4) | `grand-opening`, `anniversary`, `summer`, `winter` |

Pack: `{ id, region, label, tints[3–4], ink, ornaments{corner,divider,border}, lottie, heroDecoration, bannerSuggestion, specialsCategorySuggestion, badgeIcon, dates: 'fixed:MM-DD' | 'table' | 'none', defaultLeadDays, defaultTrailDays }`.
Moving dates (`table`): `src/components/templates/occasions/dates.ts`, years 2026–2030, per region where they differ (Eid in IN vs Gulf may differ by a day — store per region). Superadmin can edit the table (stored in `platform_settings` key `occasion_dates`, overlays the shipped table).

Site document field:

```ts
occasions?: Array<{ id: OccasionId; from: 'YYYY-MM-DD'; to: 'YYYY-MM-DD'; intensity: 'subtle' | 'full'; banner?: string }>  // max 12
```

Resolution: on the server, for "today" in `workspaces.default_timezone`: the entries whose window contains today; if several, the one with the latest `from` wins (owner's most specific choice). One active at a time. Public page ISR revalidate must not exceed the time to the next local midnight (existing revalidation service).

### 2.9 Owner-managed content (5)

| Content | Storage | Limits |
|---|---|---|
| Awards & press | table `awards` (workspace_id, title ≤120, publisher ≤120, year int, url, logo_url, sort_order) | 24 per workspace |
| Team | table `team_members` (workspace_id, name ≤80, role ≤80, bio ≤400, photo_url, sort_order, is_visible) | 24 |
| Events | table `site_events` (workspace_id, title ≤120, description ≤600, starts_at tz, ends_at tz?, image_url, link_url, is_visible) | 50 |
| Amenities | `workspaces.amenities` jsonb `[{ id: AmenityId, note?: ≤80 }]` | 20 |
| Curated lists | site document section props `{ title ≤60, itemIds ≤12 }` | per section |

(`site_events` not `events` — `approval_events` exists and "events" is too generic.)

---

## 3. Engineering rules (apply to every step)

1. **Backend tiers**: route → controller → service → repository. Repositories filter by `workspaceId` from the tenant scope (`repositories/scopes`). Zod schema per body. IDOR test for every new route (other workspace's id ⇒ 404).
2. **Envelope**: success/error envelope from the backend `AGENTS.md` §1A (`../../qr-backend/qr-menu-backend/AGENTS.md`). Use `ApiResponse` / `AppError`.
3. **Frontend HTTP**: only `api` from `@/services/api.service`; errors via `getApiErrorMessage`; confirms via `useConfirmDialog`.
4. **Back-compat**: every new column has a default that reproduces today's render. New section types `defaultVisible: false`. The skin adapter maps `landing_theme`/`menu_theme` when `skin_id` is empty.
5. **No hard-coded look in layouts/structures**: lint-style test greps layout files for hex colours / `font-family` literals (allow-list: `transparent`, `currentColor`, `#fff`/`#000` only inside contrast helpers).
6. **Motion**: one orchestrated moment per layout; everything else responds to the visitor. `useReducedMotion()` ⇒ no non-essential motion. Animate `transform`/`opacity` only. Pause off-screen (IntersectionObserver). Lottie via existing `ThemedLottie` (self-hosted WASM, CSP-safe).
7. **Layout quality floor**: no horizontal scroll at 360–1920px; no `100vh` (use `100dvh`/`svh`); no empty half-width columns; footer never empty; visible focus; contrast ≥ 4.5:1 body, 3:1 large.
8. **Copy**: sentence case, plain verbs, no all-caps labels, no "→" suffixes, no single-word italic accents in headlines.
9. **Next.js 16**: read `node_modules/next/dist/docs/` before using framework APIs (see frontend AGENTS.md).
10. **Each step ends** with: typecheck (both apps) · unit tests · screenshots at 1440 and 390 for touched pages · a short status line added to §5 of this file.

---

## 4. Steps

### Step 1 — Contract, data model, migrations, endpoints
Backend:
- [x] Migration `0039_site_system`: `workspaces.skin_id varchar(64) default ''`, `workspaces.menu_skin_id varchar(64) default ''`, `workspaces.business_type varchar(64) default ''`, `workspaces.amenities jsonb`, `menu.attributes jsonb default '{}'`, `menu.price_options jsonb default '[]'`, tables `awards`, `team_members`, `site_events` (+ workspace indexes, FKs on delete cascade).
- [x] Drizzle schema + relations.
- [x] Zod: attribute-set field table + `menuAttributesSchema`, `priceOptionsSchema`; extend menu create/update schemas.
- [x] Zod: `siteDocumentSchema.occasions` (max 12, dates valid, from ≤ to).
- [x] Zod: awards / team / events / amenities bodies; workspace settings accept `skinId`, `menuSkinId`, `businessType` (slug regex, ≤64).
- [x] Repositories (workspace-scoped) + services + controllers + routes: `/workspace/awards`, `/workspace/team`, `/workspace/events` (GET list, POST, PUT `:id`, DELETE `:id`), `/workspace/amenities` (GET, PUT). Limits enforced in services.
- [x] Public portal payload: include `awards`, `team`, `events` (upcoming, visible), `amenities`, item `attributes` + `price_options`, `skin_id`, `menu_skin_id`, `business_type`.
- [x] Menu service: when `price_options` given, set `price` = lowest option.
- [x] Tests: schema tests, service limit tests, IDOR tests, public payload test.
Frontend:
- [x] Types for the new payload fields (`RawPublicSiteData`, `Menu`).
- [x] `src/components/site-system/` scaffolding: `types.ts` (SkinDefinition, BusinessTypeDefinition, OccasionDefinition, SiteLook), `resolveSiteLook.ts` (pure, unit-tested precedence incl. the 4 rules in §1.1), `SiteLookContext.tsx`, `tokens.ts` (extends `themeCssVars` with display font, radius, tempo, `--occ-*`).
- [x] Occasion window resolution (`activeOccasion(doc, todayISO)`), unit-tested.
- [x] `services/` client functions for awards/team/events/amenities.
Done when: both typechecks pass, all tests pass, existing pages render pixel-identical (no new data ⇒ no change).

### Step 2 — Skins + icons
- [x] Converter script → `src/components/site-system/skins/legacy/*.ts` (113) + slug→family table; snapshot test that converted values equal today's theme values.
- [x] 12 flagship skins.
- [x] Skin adapter: `skin_id` empty ⇒ legacy slug from `landing_theme` / `menu_theme`.
- [x] Icon engine `<SiteIcon>` + 7 styles; glyph set (UI, amenities, dietary/allergen first, then food, drinks, shop, festival).
- [x] Ornament set (dividers, frames, corners, patterns) as themed SVG components reading tokens.
- [x] Contrast test over all 125 skins.

### Step 3 — Business types
- [x] 37 packs in `src/components/site-system/business-types/`; kits → recipes.
- [x] Attribute set UI in menu item form (fields by business type), price options editor, icon override for categories.
- [x] Category → icon matcher (EN/HI/AR) with tests.
- [x] Fixtures: full, sparse, pub, wine-shop, cheese-deli, sushi-bar, café.

### Step 4 — Layout wave 1
- [x] Shared: section wrapper, spacing + fluid type scale, motion kit (line reveal, curtain, parallax, counter, marquee, magnetic button), Lottie kit, Footer v2, new section components' shared data hooks.
- [x] `grand-hall`, `noir-salon`, `atelier-editorial` (+ `bill-of-fare`, `spotlight`, `magazine-spread`, `drinks-list`, `shop-shelf`).
- [x] Content-contract test (every datum in the full fixture appears; sparse fixture has no empty blocks) for these layouts.

### Step 5 — Layout wave 2
- [x] `conservatory`, `pier`, `ember`, `tatami` + `garden-cards`, `catch-board`, `grill-board`, `bento-box`.

### Step 6 — Layout wave 3 + upgrade existing
- [x] `bazaar`, `supper-club`, `midnight-diner` + `market-stalls`, `deco-card`, `jukebox`.
- [x] Existing 10 layouts: 5 new sections, Footer v2, Visit/gallery fixes, light motion.
- [x] Existing 10 menu structures: attribute chips, price options, item sheet, overlay, footer.

### Step 7 — Occasions
- [x] 32 packs, dates table 2026–2030, server-side resolution, overlay renderer (`--occ-*`, ornaments, Lottie, hero decoration, banner), Festive-specials category helper (uses existing category schedule).
- [x] Superadmin: occasion packs + dates editor.

### Step 8 — Studio + admin
- [x] Business type picker (37) · layout gallery (20, real thumbnails, "Match my layout") · style gallery (125 by family, recommended first) · Occasions screen (region list, dates, intensity, preview-on-date) · 5 content panels · menu item form attributes · `/admin/listbusiness` rework · superadmin blueprints carry business type/layout/skin/new content.
- [ ] Full screenshot + contract + contrast + a11y pass; Lighthouse mobile ≥ 85 on 3 flagship layouts.

---

## 5. Status log

- 2026-11-14 — Plan written. Step 1 started.
- 2026-11-14 — **Step 1 done.**
  - Backend: migration `0039_site_system` (applied to local dev DB); `awards`, `team_members`, `site_events` tables; `workspaces.skin_id / menu_skin_id / business_type / amenities`; `menu.attributes / price_options`.
  - Backend: Zod `menuAttributes.schema.ts` (12 sets), `siteContent.schema.ts`, `siteDocument.occasions`, theme keys; `siteContent` repository → service → controller → routes under `/workspace/{awards,team,events,amenities}`; menu create/update carry attributes + price options (price = lowest option); public portal returns all new fields.
  - Backend tests: `siteSystem.schema.test.ts`, `siteContent.test.ts` (limits, not-found, SQL tenant scoping). Live check: cross-workspace PUT/DELETE → 404.
  - Frontend: `src/components/site-system/` (types, attributes mirror, `resolveSiteLook`, `tokens`, `SiteLookContext`, `occasions/activeOccasion`); `services/siteContent.service.ts`; payload mapping in `public-site.service.ts`; `parseSiteDocument` keeps `occasions` on round trips.
  - Frontend tests: `site-system/siteSystem.test.ts` (precedence rules, occasion windows, attribute parity with backend).
  - Totals: backend 274 tests, frontend 626 tests, both typechecks clean. Guest pages unchanged (no new data ⇒ no change).
  - Notes: (a) run frontend Vitest from PowerShell — Git Bash's `/d/...` path loads Vitest twice and every file fails with "reading 'config'". (b) Fixed two stale tests unrelated to this plan: registration `blueprintId` test (sign-up no longer takes it) and the menu "Popular" chip test (emoji → icon since 2026-11-09; only Grid and Masonry show the chip for that data).
  - Guest pages are cached 60 s (`PUBLIC_REVALIDATE_SECONDS`), so an occasion switches on within a minute of local midnight — meets §2.8.
- 2026-11-14 — **Step 2 done.**
  - Skins (`site-system/skins/`): 125 = 12 flagship (one per family: royal-velvet, ivory-atelier, fresh-grid, broadsheet, farmhouse, glasshouse, block-party, diner-print, after-hours, orbit, soft-clay, arcade) + 113 converted. `FAMILY_DEFAULTS` for the 12 families; `resolveSiteSkin` adapter (skin_id → legacy template → fallback; menu prefers menu_skin_id); `ownerPaletteFromSettings` mirrors buildLandingContext's column→role mapping.
  - **Changed from plan:** converted skins are derived at runtime from `LANDING_THEME_DATA` (+ a hand-written slug→family table) instead of generated into 113 files — one source of truth, and a test proves every converted value equals the template's.
  - Icons (`site-system/icons/`): `<SiteIcon>` with 8 styles (line, fine-line, filled, duotone, neon, engraved, hand-drawn, pixel) from one layered drawing per icon. **64 drawn so far** (24 site/UI, 20 amenities, 20 dietary/allergen incl. all EU-14 via aliases). Food/drink/shop icons move to Step 3 (with business types); festival badges to Step 7.
  - **Changed from plan:** hand-drawn = wobble filter + double pass on the same drawing (not redrawn); pixel = the drawing rasterised on a 12×12 grid and scaled with `image-rendering: pixelated` (not redrawn). Revisit if they look weak on real pages.
  - Ornaments (`site-system/ornaments/`): 10 frames, 8 corners, 12 textures; dividers reuse ART_MOTIFS.
  - Dev page `/skin-lab` (404 in production): every flagship skin + full icon sheet. Reviewed at 1440 and 390 px; fixed the grain texture (rendered solid black), stamp frame, twine corner, filled-style details outside the shape, the shrimp drawing.
  - Tests: `skins/skins.test.tsx` (catalogue, exact conversion, adapter, contrast, every icon × style, ornaments). Frontend 661 tests pass; typecheck + eslint clean.
  - **Open issue (decision pending) — existing templates' contrast:** 46 of the 113 old style templates fail at least one WCAG AA check (mostly button text on accent; worst: `luxury-minimal` card text = card colour, `glassmorphism` uses non-hex colours). Not changed (existing sites must not change on deploy); the test pins this list so it can only shrink. Needs an owner decision: fix the template values (changes live sites using them) or leave them.
- 2026-11-14 — **Step 3 done.**
  - Business types (`site-system/business-types/`): 37 in 6 families (17 restaurants, 4 quick-casual, 6 cafés/sweets, 5 bars/lounges, 4 shops, 1 generic) with terms, attribute sets, size presets, category→icon rules, copy starters, 3 recommended layouts + skins, menu structure, badges, age notice for alcohol. `resolveBusinessType`: saved `business_type` → the starter kit's type (`KIT_BUSINESS_TYPE`, all 14 kits mapped) → generic.
  - Category → icon matcher (`categoryIcon`): ordered EN/HI/AR keyword rules, whole-word for Latin, diacritics ignored; type rules first, then the generic table, then the type default. Wine colour words only in wine-led types ("Red curry" stays curry).
  - Icons: +74 (food 40, drinks 22, shop 12) → **138 drawn**; reviewed in `/skin-lab`, redrew wrap, taco, steak.
  - Menu item form: `ItemDetailsFields` (sizes and prices with presets; one fieldset per attribute set of the business type) in Add and Edit. With sizes, the price field shows the lowest size; preview uses it too.
  - Fixtures (`site-system/fixtures.ts`): FULL, SPARSE, pub, wine-shop, cheese-deli, sushi-bar, café.
  - Verified in the browser with the test owner set to `pub`: panel shows beer/spirits/wine fields + Half/Pint; item created with sizes + attributes (price stored as lowest); edit page loads them; editing a size saves.
  - **Fixed a pre-existing bug:** editing any menu item without a spice level or calories failed (400) because the edit form sends `''` and the schema rejected it. Schema now accepts `''` (= clear); test added.
  - **Found, for Step 8:** the old "restaurant type" (industry) setting is still required to pick categories on the add form; it overlaps with business type. Step 8 should merge them (pick business type → set industry categories).
  - Tests: frontend 742, backend 275; typecheck + eslint clean.
- 2026-11-14 — **Step 4 done (layout wave 1).**
  - Kit (`site-system/kit/`): `tokens.ts` (token values, fluid type scale, spacing, photo scrim/light helpers), `look.ts` (`lookFromSettings` for landing + menu, additive tokens for old layouts, one Google Fonts request per face), `motion.tsx` (CSS hero moments — line reveal, curtain, wipe, spotlight sweep — plus Reveal, Counter, Parallax, MarqueeTrack, Magnetic; all off for reduced motion and `data-motion="off"`), `lottie/` (builder + 2 new themed animations, sparkle and candle → 3 total), `content.ts` (awards/team/events/amenities/curated list, time-zone aware), `blocks.tsx`, `FooterV2.tsx`, `terms.ts`.
  - New token `--site-footer-text/-muted/-accent`: picked for contrast against the footer colour (many skins pair a dark footer with dark text). Test: ≥4.5:1 on all 12 flagship skins.
  - 5 new section types (`awards`, `team`, `amenities`, `events`, `curated-list`), `defaultVisible: false` → 20 types. Old layouts + default page use shared plain versions until Step 6.
  - Layouts `grand-hall`, `noir-salon`, `atelier-editorial` (`system: true`: full skin tokens, texture, display face, motion kit). The original ten are unchanged (their colours still come from the template).
  - Menu kit (`site-system/menu-kit/`) + structures `bill-of-fare`, `spotlight`, `magazine-spread`, `drinks-list`, `shop-shelf`. Shared registry `templates/menu/structureRegistry.ts` (public menu + admin preview) with **Match my layout**: no saved structure + a site-system layout ⇒ its pair; existing sites unaffected. Item sheet shows sizes and item details (only when present).
  - **Changed from plan:** business-type copy starters (tagline/badge/marquee) are NOT rendered on live pages — only real owner content is shown (matches the existing "no placeholder copy" rule). They're for the Step 8 editor.
  - **Changed from plan:** detail filters show at most 3 groups (fixed choices first; free-text fields with >6 values skipped) — all values at once was a wall of chips.
  - Labs: `/layout-lab/<key>?skin=&business=`, `/menu-lab/<key>?skin=&business=pub|wine-shop`. Reviewed at 1440 and 390: no horizontal scroll on any.
  - Tests: content contract (`siteLayouts.test.tsx`: 34 values × 3 layouts, sparse = no empty boxes, footer never empty, token-only grep over layout + structure files), `menuKit.test.tsx`, `kit.test.tsx`. Frontend 997 pass; typecheck clean; eslint: no new problems (2 errors pre-exist in `MenuCatalogCard.tsx` and `ListReviewPage.tsx`).
  - Note: the running dev server served a stale copy of `kit/blocks.tsx` during review (hydration warning in the lab); tests render the current code correctly. Restarting `next dev` clears it.
- 2026-11-14 — **Step 5 done (layout wave 2).**
  - Layouts `conservatory` (floating pill nav, leaf-shaped photo, vines Lottie draws in once, scattered polaroids, 24-hour hours dial), `pier` (floating header, hero over moving water, portholes, waves between sections, tide-row hours), `ember` (heavy bar + always-reachable Menu button on phones, slanted photo with embers, big-price board, slanted photo strip, live open/close countdown), `tatami` (vertical-text section rail on laptops, paper screens with one sliding open, lattice gallery, hours in upright columns).
  - Menus `garden-cards`, `catch-board` (board on the footer colour; price 0 without sizes ⇒ "Market price"), `grill-board` (price tiles), `bento-box` (compartments; filler cells keep the box rectangular at 2 and 4 columns). Paired via `LAYOUT_MENU_PAIRS`.
  - Kit: `standardSections()` factory (announcement, marquee, stats, offers, reviews, FAQ, awards, team, amenities, events, curated list, divider built from a layout's heading/card/radius — layouts design hero, story, dishes, gallery, visit, footer themselves); motion `sk-slide-r`, `sk-slide-in`, `sk-wave`, `sk-bob`; Lottie `vines` (plays once — ThemedLottie got `loop`) and `embers` → 5 total; `openStatus.ts` (pure `openStatusAt` + `useOpenStatus` via useSyncExternalStore, null on the server, handles closing after midnight and the restaurant time zone).
  - **Fixed (affects Step 4 layouts too):** the page root used `overflow-x: hidden`, which made it the scroll container and silently disabled every sticky header. Site-system layouts now use `overflow-x: clip`; the original ten keep `hidden` (unchanged, so their headers still don't stick — fix in Step 6 when they're upgraded). Test added.
  - **Fixed:** responsive grids without a base column count sized their single phone column to the longest truncated line (Tatami's list overflowed). Added `grid-cols-1` across all site-system files.
  - Accessibility: Pier's tide row shows "Mon" etc. visually but reads full day + hours to screen readers (the content contract caught it).
  - Reviewed at 1440 and 390 (layout lab + menu lab): no page scrolls sideways.
  - Tests: frontend 1292 pass (content contract now ×7 layouts, token grep ×9 menu structures, open-status, market price, bento fillers); typecheck clean; eslint no new problems.
- 2026-11-14 — **Step 6 done (layout wave 3 + upgrade of the original ten).**
  - **Decision (owner, 2026-11-14): all existing data is dummy — no back-compat. Do it the proper way.** The "no live site may change on deploy" rule (§0) is lifted for this project; everything now runs on one system.
  - Layouts `bazaar` (scalloped awning, tiled photo frame revealed tile by tile, dishes as stalls, hanging stall board for hours, dense mosaic), `supper-club` (symmetric deco bar, stepped deco frames, fans unfold beside the name, mirrored columns, framed photo pairs, a clock set to tonight's closing time), `midnight-diner` (chunky bar + checkerboard, the name as a neon sign that flickers on once, live neon Open sign, chunky offset-shadow cards). Menus `market-stalls`, `deco-card`, `jukebox` (selections A1…; a chosen category flips in). Motion: `sk-tile-out`, `sk-fan`, `sk-flicker`, `sk-flip`. **20 layouts, 22 menu structures — plan totals reached.**
  - **One source of colour for every page:** `buildLandingContext` now builds `t` from the resolved look (skin → owner colours) and merges the business type's wording into `c.terms`; `LayoutPage` and the default page always set the full token set, texture, display face and motion kit, with `overflow-x: clip` (sticky headers now work in all 20 layouts). Removed the back-compat shims (`system` flag, `additiveLookVars`, `themeVars.ts`). Any skin now works in any layout, including the original ten.
  - Original ten: Footer v2 (Trattoria keeps its damask band on top), count-up stats, the five owner-content sections (shared design). Fixed empty Visit columns in Legend, Street Pop, Chef's Journal, Café Notebook (a new test renders every layout with hours-only and contact-only data and fails on any empty grid cell).
  - Original menus: colours from the look (`buildMenuTheme` reads `p.look`, set by `useMenuTemplateData`); sizes with prices + item-detail chips on every card (via the shared `DietaryBadges`, currency from `MenuCurrencyContext`); age notice + menu footer on every menu (via `MenuPayFooter`, and the default menu). Footer/age notice moved to `menu-kit/chrome.tsx`.
  - Content contract now covers **all 20 layouts** (34 values each, sparse = no empty boxes, half-filled Visit = no empty columns, footer never empty, business wording); original 10 menu structures tested for sizes, details, age notice and footer.
  - Tests: frontend 1955 pass; typecheck clean; eslint: only the 2 errors that pre-date this work (`MenuCatalogCard.tsx`, `ListReviewPage.tsx`).
- 2026-11-14 — **Step 7 done (occasions).**
  - 32 packs (`site-system/occasions/definitions.ts`): India 10, Gulf 8, Western 10, general 4 — tints (banner ink ≥4.5:1, tested), decoration band, divider/corner, badge icon, optional Lottie (sparkle for Diwali / New Year's Eve / anniversary at full strength), suggested banner + specials-category wording, and a date rule.
  - Dates (`occasions/dates.ts`): fixed (incl. windows that cross New Year), computed exactly (Easter via the Gregorian computus, Thanksgiving, Mother's / Father's Day, Oktoberfest), table for 2026–2030 (Diwali, Holi, Navratri–Dussehra, Durga Puja, Ganesh Chaturthi, Onam, Raksha Bandhan, Ramadan, both Eids). **Every Islamic entry and every lunar entry from 2028 on is marked `approx`**; India's Islamic dates are the Gulf dates + 1 day. `occasionWindow` / `nextOccasionWindow` merge superadmin corrections over the table.
  - Resolution: `lookFromSettings` reads `site_document.occasions` for today in the restaurant time zone (owner entries only — nothing turns on by itself); subtle = decorations only, full = also the accent (resolveSiteLook rule 2).
  - Overlay (`OccasionOverlay`): banner (owner's words, else the pack's) with the badge or Lottie, plus a decoration band (11 designs: toran, diyas, lanterns, bunting, flags, stars, snow, hearts, leaves, splash, kites) in the `--occ-*` tokens. On all 20 layouts, the default page, every menu (`MenuOccasionBanner` in TenantMenuPage + admin preview). Fixed headers (Pier, Conservatory, Noir Salon) sit below the banner via `--occ-offset`, set on scroll.
  - Icons: +21 festival badges (`icons/glyphsFestival.ts`) → **159 drawn**.
  - Superadmin: `GET/PUT /superadmin/occasion-dates` (Zod: `id:year` keys, window inside its year, ≤400 entries; stored in `platform_settings.occasion_dates` via new `platformSetting.repository.ts`), `GET /workspace/occasion-dates` (read-only, for Step 8's Occasions screen). Page `/superadmin/occasion-dates` (nav: Communication → Occasion dates) to check/correct each year; "Check" badge on approximate dates.
  - Not in this step: the owner's Occasions screen (pick, dates, strength, preview) and the festive-specials category helper — both are studio UI, Step 8.
  - Lab: `/layout-lab/<key>?occasion=<id>&intensity=full|subtle`. Checked Diwali (full) on Grand Hall and Eid al-Fitr on Pier.
  - Tests: frontend 2000 pass (occasions.test: catalogue, contrast, badges/bands exist, table coverage, Easter/Thanksgiving/Oktoberfest, cross-year windows, India +1, overrides, active only within the owner's dates, subtle vs full, tokens, banner text); backend 278 pass.
- 2026-11-15 — **Step 8 done (studio + admin).**
  - Studio: business-type picker (37), layout gallery (20, "Match my layout" for the menu), style gallery (recommended first), Occasions screen with **preview on a date** (preview-only `preview_date`, never saved; honoured by `siteToday()` for the occasion, closed notices and dated menu sections), 5 content panels. Item forms already had the type's attribute fields (Step 3).
  - Industry merged into business type: saving a type sets the business industry on the server (`businessTypeIndustry.ts`, find-or-create "Restaurants" / "Food & Drink Shops"). The "Restaurant type" dropdown is gone from Business details; menu pages point to the studio (`BUSINESS_TYPE_HREF`).
  - Blueprints carry `site: { businessType, layout, skinId }`; a style leaves colours blank so it decides them (`blueprintLook`). Superadmin editor has the three pickers.
  - **Fixed:** the studio filled blank colours/fonts/template with defaults, so the preview ignored the style and the first save would have overwritten it. Blank now stays blank.
  - **No `/<slug>` URLs anywhere:** `(public)/[slug]` deleted; guest links are `/` and `/menu`; renamed slugs redirect to the new subdomain; superadmin links build subdomain URLs (`tenantSiteUrl`).
  - **Migrations rebased:** one `0000_baseline` generated from the schema (the old chain could not build a fresh DB); duplicate `platform_settings_key_unique` removed. Dev DB rebuilt from migrations; seed creates "Trattoria Vimal" (italian-trattoria, grand-hall, royal-velvet).
  - Quality: Lighthouse mobile — Grand Hall a11y 100 / BP 100 / SEO 92 (robots.txt fetch timed out on the dev server); Noir Salon 100 / 100 / 100 after fixing the hours "Closed" contrast (opacity → italic); Atelier Editorial 100 across. Heroes now `fetchPriority="high"` + eager (Next 16 deprecates `priority`); font preconnects via `SiteFonts`. **Performance not met yet:** production build, local, slow 4G + 4× CPU: LCP 3.8 s, CLS 0 — image download (HTTP/1.1, no CDN) and render-blocking CSS remain; re-measure on a deployed host.
  - Tests: frontend 2002 pass; backend 286 pass.
  - ~~Open: contrast of the 46 old style templates~~ → retired, see below.
- 2026-11-15 — **46 old style templates retired** (owner decision: retire, not fix). Every one failed WCAG AA on page text, supporting text, button text or card text.
  - Removed from `themeData.ts`, `menuThemeData.ts`, `templatePalettes.ts`, `themeImages.ts`, both template option lists, the legacy family table and their photos in `public/landing/`. **Skins: 12 flagship + 67 converted = 79** (was 125); the contrast test now requires every converted skin to pass (no baseline list).
  - One fallback for "no / unknown template": `DEFAULT_TEMPLATE_SLUG = 'swiss-international'` (`templates/core/defaultTemplate.ts`), used by the guest pages, both previews, the menu lab, blueprints and the backend blueprint default. Kit presets moved to the closest surviving template (pizzeria → vintage-print, North Indian → forge, South Indian → botanical, café → light-academia, taqueria → maximalism).
- 2026-11-15 — **Plan gaps closed** (audit against §2–§4).
  - Phone height: every guest component uses `dvh` (no `100vh` / `h-screen`), rule §3.7.
  - Step checkboxes 1–7 ticked (the status log already recorded them).
  - **Category icon override** (§2.7): Sections panel → "Category icons" (Automatic or any food / drinks / shop / dietary icon), stored as `props.icon` on the category section; `iconForCategory(name, look)` everywhere icons are drawn (7 places). `SiteLook.categoryIcons`.
  - **Kits are recipes** (§2.1): a kit = business type (→ its first recommended layout + style) + section order + starter wording; applying it uses the same `skinFormValues` as the style gallery; menu matches the layout. Kit colours/fonts/templates removed. **Fixed:** business-type recommendations named 10 old layouts by folder name (e.g. `cafe-notebook`) instead of their saved key (`sidebar-right`); a test now checks every recommended layout / style / menu exists.
  - **Blueprints carry content** (§Step 8): `content: { amenities, awards, team, events }` (events as "N days after sign-up"); seeded on sign-up; superadmin tab "Website content". Factory blueprints set amenities only (no invented press or staff).
  - **Blank colour defaults:** all 20 colour/font columns default to `''` (migration `0001_blank_colour_defaults`), so a new site follows its style; blueprints with a style blank the menu colours too.
  - **Hero decoration** (§2.8): festival corner ornaments frame the hero on all layouts and the default page (`OccasionHeroDecoration`).
  - **Occasion wording editor** (§Step 7): `/superadmin/occasion-packs` edits each pack's suggested banner and specials category (`platform_settings.occasion_packs`; colours stay in code). The Occasions screen uses it and saves the banner into the owner's entry.
  - **Lottie: 28 animations** (5 layout + 23 festival); every one of the 32 occasions has one (shown in the banner at full strength); stills use the festival icon. Plan target was ~40: the rest would be business-type art, which has no place on the page yet.
  - Tests: frontend 2069 pass; backend 294 pass.
- 2026-11-15 — **Occasions: on/off, opening scene, studio cleanup.**
  - Occasions no longer have dates: `site_document.occasion = { id, intensity, banner? }` is on while present and off when removed (owner's choice). Backend schema and tests updated; `preview_date` removed. The superadmin date table now only feeds "Next: 1 Dec" hints in the picker.
  - Owner UI: Occasions panel shows an empty state or the occasion that is on (Change / Turn off, banner text, strength); picking happens in a modal (region tabs, search, date hints).
  - **Opening scene** (`OccasionIntro`, scenes in `occasions/intros.ts`): a full-screen festival scene when a guest opens the site or menu, then it fades (3.6 s): particles (snow, fireworks, colour clouds, hearts, leaves, petals, stars, bubbles, confetti, sparkles) plus flyers (Santa's sleigh, kite, lanterns, bats, balloons, snake boat) and the festival's Lottie and wording. Once per visit; Skip or Esc; left out for reduced motion. All 32 occasions have a scene.
  - Studio: rail grouped into Set up / Content / Fine-tune (folded), one panel per job with a title and one line; colour presets only on colour panels; the open panel survives Edit/Save. Footer always renders last; kit wording no longer piles up; blank colours now save (= follow the style).
- 2026-11-15 — **Occasion dates removed entirely**: date table (occasions/dates.ts), the dates field on packs, the superadmin Occasion dates page and GET/PUT /superadmin/occasion-dates + GET /workspace/occasion-dates. Occasions are on/off only; the picker shows each festival's region.
