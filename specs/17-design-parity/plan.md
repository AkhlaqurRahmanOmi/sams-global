# 17-design-parity — plan

Gate 2. Written 2026-12-15 and waiting for human approval. It implements `spec.md`.

All work is CSS and template changes on organisms that already exist, plus two small server-rendered additions: the homepage featured card and the product-page preview panel.
**No schema change, no migration.** Design values come from the `*.dc.html` files named in each step. They are written as tokens in `theme.css` only (constitution §3).

## Findings that change the spec
- **DP-2 is content, not code.** The `institutions.products.independence` field exists (`src/payload/fields/institutionsContent.ts:32`). `AudienceProducts` renders it when the field is set. An editor fills it in, so it moves to "Content, not code".
- **DP-3 needs no field.** The design sets `independent: audience === 'institutions'` and derives the text from the product name (`ProductPage.dc.html:252`).
- **QA-16 rule, from the design.** Step cards: `border-top: 4px` in `--brand` for steps 1…n-1 and `--ok-fg` for the last step. Arrows use `--brand`. The live site uses the product accent (orange on CRM).
- **QA-28–31 rule, from the design.** The legal band is pale: `#E7EFF2` with dark ink and a hairline bottom border. The live site uses the dark teal band (`--section-teal-*`). Use the existing `--section-pale-*` tokens.
- **QA-21 rule, from the design.** The tabs are underline tabs (`EventsInsights.dc.html:26–29`):
  - left aligned, gap 4px, a hairline under the row;
  - 16px/600, padding 12/18/13;
  - the active tab has a 4px `--brand-strong` underline and a white wash;
  - top corners are rounded.
  Live tabs are spread pills.
- **QA-22 rule, from the design.** The grid is 3 columns. `.ei-feat` spans 2 columns, collapsing to 1 column under 900px (mobile-first: 1 column at base, 3 at `--bp-lg`). The live grid is 2 columns.
- **QA-1/8 rule, from the design.**
  - Nav links are 15px/600 with a 24px gap and a 2px underline on the current link.
  - The full nav shows from 1081px; under that, the drawer.
  - The live nav switches at `--bp-nav` 1240px.

## Phone layout (mobile-first, decided before CSS)
| Part | base (phone) | `--bp-md` 768 | `--bp-lg` 1024+ |
| --- | --- | --- | --- |
| Featured card (home) | Stacked: eyebrow, h3, body, then the orange pill CTA below, full width | Same | Text and CTA in one row (`flex-wrap`, CTA at the right), as drawn |
| Product detail | Heading and intro, then cards in 1 column | Cards in 2 columns | Heading full width; cards in 3 columns |
| Product preview panel | Full width under the numbers | Same | Max width of the drawn panel (≈560px), left aligned |
| Adoption note | Icon and text wrap | — | One line |
| CTA band (product) | Heading, text, then the buttons stacked | Buttons in a row | As drawn |
| Event tabs | Equal-width underline tabs, short labels (design `<640px`) | Full labels, left aligned | Same |
| Past events | 1 column | 1 column | 3 columns; featured spans 2 |
| Contact | Tabs wrap; form, then "What happens next", then "Contact us directly" | Tabs on one row | Same single column, max width as drawn |
| Brochure groups | 1 column | 2 columns | 2 columns |
| Legal band | Pale band; padding 28/20/26 | — | Padding 40/32/36 |

## Approach
1. **Header (QA-1, QA-8)** · `theme-css-expert`
   - Lower `--bp-nav` in `theme.css` to the design's switch point (1081px → `min-width: 1081px`). It is a nav-only custom media, already allowed by 03-site-shell.
   - Set nav link size, weight, gap and the active underline in `MainNav.css` from tokens. Check that no product-page CSS overrides the nav font.
   - `isRouteActive` already marks audience parents for product pages. Confirm it in the browser; no logic change is expected.
2. **Footer and CTA band (QA-7, QA-32)** · `theme-css-expert`
   - Align `CtaBand.css` (order, alignment, button block) with `Institutions.dc.html` and `Main.dc.html`.
   - Align `SiteFooter.css` columns, spacing and the bottom line with `SiteFooter.dc.html`.
   - "Admin (demo)" is added only if the human says yes (spec Open questions).
3. **Homepage (QA-2, QA-4)** · `nextjs-expert` + `theme-css-expert`
   - New pure function `src/lib/home/featured.ts`, `pickFeatured(events, brochures, today)`. It ports `S.featuredCard`/`S.eventCard`/`S.brochureCard`:
     - next upcoming published `type: 'event'` → `{ eyebrow: 'What’s coming up', title, body: "<dateLabel> · <location>. <summary>", cta: 'Find out more and register', href: /events-and-insights/<slug>/ }`;
     - otherwise the featured brochure → `{ eyebrow: 'Featured resource', title, body: summary, cta: 'Download the brochure', href: /brochures/<slug>/ }`;
     - if neither exists → `null`.
   - It uses `isUpcomingEvent` and `todayIn` from `lib/events/dates.ts`.
   - New molecule `FeatureLink` (server): a whole-card link. Rendered in `app/(site)/page.tsx` inside `TrustedBy`, after `StatGroup`. Data comes from the cached `getPublishedEvents()` and `getPublishedBrochures()`; drafts are excluded already.
   - Hero: compare `Hero`/`HeroBlend` height, blend and text width with `Main.dc.html` at 1440px. Adjust tokens only.
4. **Product pages (QA-11/13/18, QA-12/15, QA-16, DP-3, DP-4, DP-5)** · `nextjs-expert` + `theme-css-expert`
   - `ProductDetail.css`:
     - header full width (drop the 1fr/2fr split);
     - points `repeat(3, …)` at `--bp-lg`;
     - add the adoption note (`independent` prop) under the list, with the check icon atom.
   - `ProductPage.tsx`:
     - pass `independent={product.audience === 'institutions'}` to `ProductDetail`;
     - pass `secondaryButton={{ href: brochureHref, label: brochureLabel }}` to `CtaBand`, with text "A walkthrough tailored to your team, or the brochure to share with colleagues.";
     - pass `brochure` to `ProductHow` for the in-practice link.
   - `app/(site)/products/[slug]/page.tsx`: get the brochure for `product.key` from `getPublishedBrochures()`. Use the product's own brochure, else `sams-global`. The label is "Download the <short name> brochure", or "Download the SAMS Global brochure" for the fallback.
   - `ProductHow.tsx`:
     - in-practice "Download the <short> brochure" text link when the product has its own brochure;
     - render the static `PreviewPanel` (final state, `buildPreviewView(key, data, FINAL_STEP)`) under the numbers, from `getProductPreviews()`.
   - `ProductHow.css`, flow step cards: top border `--brand`, last step `--ok-fg`, arrow `--brand`. This replaces the accent colours on the flow only (QA-16).
5. **Events (QA-20–23)** · `theme-css-expert`
   - `EventTabs.css`: underline tabs as above.
   - `EventList.css`: past and webinar grid `repeat(3, …)` at `--bp-lg`, featured card `grid-column: span 2`. Webinar cards match the design's card.
   - Events hero: check the height and crop against `EventsInsights.dc.html`.
6. **Contact (QA-25, QA-26)** · `theme-css-expert`
   - `ContactPage` template CSS: one column at all widths, in the order form → "What happens next" → "Contact us directly". The content max width is as drawn.
   - `TypeTabs`: one row at `--bp-md`. The 4th tab ("Request the brochure") stays; it is a decision from spec 11.
   - Hero crop as in `Contact.dc.html`.
7. **Brochures (DP-6)**: `BrochureGroup.css` 2 columns at `--bp-md`; the brochures page eyebrow is plain text.
8. **Legal (QA-28–31)**: `policy-page.css`. The band uses `--section-pale-bg`/`-fg` with a hairline bottom border, and padding from the design. `Breadcrumb` variant `default`, not `inverse`. `Eyebrow` tone dark.
9. **DP-1 (deploy)**: no code change unless the human asks. Write in the Notes that `NEXT_PUBLIC_SERVER_URL` must be the public origin on the staging server. Re-check canonical URLs after the human sets it.
10. **Verify**:
    - browser checks at 375px and 1440px, plus 1024 and 1280px for the header;
    - `pnpm lint`, `pnpm lint:css`, `pnpm test:int`, `pnpm build`;
    - `spec-reviewer` pass.

## Files
| Path | Change |
| --- | --- |
| `src/styles/theme.css` | `--bp-nav` value; any new size tokens (featured card padding, preview panel max width, tab padding) |
| `src/components/organisms/MainNav/MainNav.css` | Nav type, gap, active underline |
| `src/components/organisms/CtaBand/CtaBand.css` | Layout per design |
| `src/components/organisms/SiteFooter/{SiteFooter.tsx,SiteFooter.css}` | Spacing, bottom line (Admin link only if approved) |
| `src/lib/home/featured.ts`, `tests/int/featured.int.spec.ts` | New: pure picker + tests |
| `src/components/molecules/FeatureLink/{FeatureLink.tsx,FeatureLink.css,index.ts}` | New |
| `src/app/(site)/page.tsx` | Featured card in `TrustedBy` |
| `src/components/organisms/Hero/*`, `HeroBlend/*` | Token tweaks only if heights differ |
| `src/components/organisms/ProductDetail/{ProductDetail.tsx,ProductDetail.css}` | Full-width header, 3 columns, adoption note |
| `src/components/organisms/ProductHow/{ProductHow.tsx,ProductHow.css}` | Brochure link, preview panel, flow colours |
| `src/components/templates/ProductPage/ProductPage.tsx` | `independent`, CTA secondary button, brochure props |
| `src/app/(site)/products/[slug]/page.tsx` | Brochure lookup, previews |
| `src/components/organisms/EventTabs/EventTabs.css`, `EventList/EventList.css` | Underline tabs, 3-column grids, featured span |
| `src/components/templates/ContactPage/*.css`, `src/components/molecules/TypeTabs/TypeTabs.css` | Single column, one-row tabs |
| `src/components/organisms/BrochureGroup/BrochureGroup.css`, brochures hero eyebrow | 2 columns, plain eyebrow |
| `src/app/(site)/_legal/{policy-page.tsx,policy-page.css}` | Pale band |
| `specs/17-design-parity/spec.md` | DP-2 moved to content (done with this plan) |

## Schema / migrations
None. The featured card, brochure links and preview panel read existing collections and globals. The adoption note on product pages is derived; on institutions it is the existing field.

## Client boundaries
None new. `FeatureLink`, `ProductDetail`, `ProductHow` and `PreviewPanel` stay server components. `MainNav` is already a client component (03-site-shell). This plan changes only its CSS.

## Subagents
- `theme-css-expert`: steps 1, 2, 5–8, and the CSS of steps 3–4.
- `nextjs-expert`: steps 3–4 (data, featured picker, props).
- `spec-reviewer`: before Gate 5.

## Risks
- **Closed specs change.** 03, 05, 06, 08, 09, 10 and 11 are Gate 5. Each change is limited to the files above and re-checked by this spec's Verify list. Their own checks are not re-run (AGENTS.md).
- **`--bp-nav` lower.** The nav must fit in 1081px with 6 items and the button. If it does not fit, keep 1240px and record why in the Notes.
- **Preview panel duplicates the homepage panel.** It is the same component in its final state, so there is one source and no drift.
- **Featured card shows nothing.** With no upcoming event and no featured brochure, the card is omitted. This is expected until an editor adds the conference event.
