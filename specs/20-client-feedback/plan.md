# 20-client-feedback — plan

## Approach
- Small edits to existing components. One new atom (`CountUp`). No schema change.
- **Event card (CF-01a):** `eventToCard()` picks the button text from `event.registration`.
- **Localhost (CF-02):** the cause is server configuration, so `getServerSideURL()` stays as it is. `check-seo.mjs` gains a check of the full page HTML, skipped when the tested host is itself local.
- **Hero (CF-06a, b):** new home-only tokens, applied under `.c-hero--home`. Other heroes keep theirs. Start from 32px top padding and a 16:7 phone photo, then measure at the three viewports. If CF-06a still fails at 1366×768, reduce the home gaps before touching the font size.
- **Count-up (CF-06c, d):**
  - `CountUp` receives `value`, `format` and the final `display`. The server renders `display`.
  - After hydration, a figure that is still off screen is set to 0 and counts up when 30% visible. A figure already on screen keeps its final value, so it never flashes.
  - Each frame uses `formatStat()`. The last frame renders `display` itself.
  - An invisible copy of `display` holds the width, so the layout does not move.
  - `StatFigure` uses it, which covers the homepage and all product pages. `StatFigure` is shared, so For institutions counts up too. `StatStrip` on About is unchanged.
- **Partners link (CF-07):** change the one `PARTNERS_LINK` constant.
- **CRM preview (CF-10):** `isAnimated('crm')` becomes true and the `crm` branch reads `step`. Student rows are dim until their turn, then show their stage. Figures do not count, because they are not derived from the five rows. Step 7 equals today's output, footnote included.
- **Illustrations (CF-11a):** add `ProductIllustration` to `ProductCard` and `AudienceProductCard`, inside an `aria-hidden` wrapper. The cards must also set the `--accent-*` properties that the drawings read; today they set only `--product-accent`.
- **Logos (CF-11b):** make transparent PNGs with ImageMagick by converting white to alpha (not a flood fill, which leaves white inside letters and a fringe). Save them as new files in `design-media/`; the originals stay.
- **Our story (CF-12):** replace the wrapping flex row with a two-column grid at `--bp-lg`, with both first lines on the same top line.
- **Agent Maturity Programme (CF-14):** one temporary redirect in `redirects.ts`. This fixes every link at once and is one line to remove later.

## Files
| Path | Change |
| --- | --- |
| `src/lib/home/featured.ts` | Button text by registration mode |
| `tests/int/featured.int.spec.ts` | Cases for `none` and the other modes |
| `scripts/check-seo.mjs` | Fail on `localhost` or `127.0.0.1` in public HTML |
| `redirects.ts` | Temporary redirect to the external programme site |
| `src/styles/theme.css` | Home hero tokens, count-up duration, card illustration size |
| `src/components/organisms/Hero/Hero.css` | Home-only padding and phone photo ratio |
| `src/components/atoms/CountUp/{CountUp.tsx,CountUp.css,index.ts}` | New client atom |
| `src/lib/statistics/set.ts` | Add `value` and `format` to `StatItemView` |
| `src/components/atoms/StatFigure/StatFigure.tsx` | Render the value through `CountUp` |
| `tests/int/statistics.int.spec.ts` | End value for all four formats |
| `src/components/organisms/TrustedBy/TrustedBy.tsx` | `PARTNERS_LINK` target and comment |
| `src/lib/previews/view.ts` | CRM steps |
| `tests/int/previews.int.spec.ts` | Replace the "CRM is static" test |
| `src/components/molecules/ProductCard/*` | Illustration and accent properties |
| `src/components/molecules/AudienceProductCard/*` | Same, plus one more subgrid row (`span 4` becomes `span 5`) |
| `src/components/organisms/AboutStory/AboutStory.css` | Two-column grid |
| `scripts/seed/statistics.ts` | "September 2026 recruitment intake" |
| `design-media/logo-sams-{pay,manage,planner,crm}-transparent.png` | New files |

## Schema / migrations
None.

## Done by a human
1. Set `NEXT_PUBLIC_SERVER_URL` on staging and production before the build, then rebuild and redeploy.
2. Add and publish the Operational Maturity 2027 event as in CF-01b.
3. Change the note on the three SAMS Pay figures. The seed does not update existing rows.
4. Replace the four product logos in the admin.

## Order
1. Quick fixes: event card, partners link, redirect, SEO check, seed text.
2. Hero and Our story.
3. Count-up.
4. CRM preview.
5. Illustrations and logos.
6. Journey checks (CF-03, CF-08, CF-11c, CF-15), then lint, type-check, tests and build.

## Risks
- **Hidden figures:** an error in `CountUp` could leave a 0 on the page. The server value is final, and the component always ends on `display`.
- **Card height:** illustrations make the homepage and For institutions cards taller, most of all on phones. Screenshots go to the human before gate 5.
- **Small text in drawings:** the drawings contain small labels. If they are unreadable at card size, ask the human whether to keep them.
- **Redirect and trailing slash:** the site uses `trailingSlash: true`. Test both forms of the URL.
- **External site:** visitors leave for a site outside this project. Its content and uptime are not checked here.
- **Overlap with spec 19:** its remaining tasks are admin screens. The admin statistic previews use `StatFigure`, so check that they still show final figures.
