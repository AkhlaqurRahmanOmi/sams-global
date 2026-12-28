# 18-crm-pricing-trial — plan

Gate 4. Written 2026-12-15 with the spec; approved 2026-12-15 (human: "start the 18 task").

## Approach
1. **Data first.**
   - New Payload global `crm-pricing`, edited under the `pages` area, with drafts and versions like the other content.
   - Fields:
     - `currency` (default `£`), `billingLine`, `heroIntro`;
     - `trialUrl` and `loginUrl` (validated with the existing `hrefField`);
     - `plans[]`: `key`, `name`, `price` (number, 2 dp), `minUsers`, `emailsPerUser`, `fit`, `points[]`, `featured`, `badge`;
     - `groups[]`: `name`, `rows[]` with `feature` and `cells[]`. Each cell has `plan` (the plan `key`) and is either `included` (boolean) or `value` (text);
     - `faqs[]`: `question`, `answer`;
     - `customCard`: heading, text, `points[]`, button label (the "Need more?" card).
   - Seed from `S.crmPricing` in `scripts/seed/` (`pnpm seed`). Values are copied, not invented.
2. **Lead storage.**
   - New collection `crm-trials` in the Enquiries group, modelled on `Submissions`:
     - access through `dataAccess('crmTrials')`;
     - the existing CSV export endpoint, parameterised;
     - never created or edited in the admin, except the `status` field.
   - Add `crmTrials.view`, `crmTrials.export` and `crmTrials.delete` to `src/lib/access/permissions.ts`. The seeded Administrator role passes them automatically.
3. **Read helpers in `src/lib/crm-pricing/`.**
   - `getCrmPricing()` reads the published global through the Local API.
   - Pure functions, unit-tested:
     - `formatMoney(n, currency)`: `£12.50`, `£15`, `£1,080`;
     - `estimate(plan, users)`: billable users, monthly and annual totals, and the label;
     - `lowestPrice(plans)`.
   - These are ports of `CrmPricing.dc.html:205–226`.
4. **Routes.**
   - `src/app/(site)/products/[slug]/pricing/page.tsx` and `…/free-trial/page.tsx`.
   - Each loads the product by slug and calls `notFound()` unless it is `sams-crm`.
   - `generateMetadata` and `BreadcrumbList` follow the product page pattern.
   - The trial route has `actions.ts` with `submitCrmTrial`.
   - Add both routes to `src/app/sitemap.ts`.
5. **Pricing page components.** Reuse first:
   - `Hero` (the product hero photo for CRM, with the eyebrow), `CtaBand` (closing band), `TextLink`, `Button`, `Icon` (check).
   - New organisms:
     - `PricingPlans`: plan cards plus the custom card, server-rendered;
     - `CostEstimator`: client;
     - `PlanComparison`: a server-rendered table with its own scroll wrapper on phones;
     - `FaqList`: `<details>`.
   - New molecule `PlanCard`, used by `PricingPlans`.
   - New template `CrmPricingPage`.
6. **Trial page components.**
   - New template `CrmTrialPage`.
   - New organisms:
     - `CrmTrialForm` (client): it reuses `FormField`, `Input`, `Select`, `Checkbox` and `FieldError`;
     - `TrialAside`: four cards; it reuses `ContactAside` styles where they match;
     - `TrialSteps`: four numbered cards. It could reuse `ProductStart`'s step markup, but the design uses cards, so it is new.
   - The country list comes from `Intl.DisplayNames('en-GB')`, built once on the server and passed as options.
7. **Server action `submitCrmTrial`.** It copies `contact/actions.ts`:
   - honeypot, using a field named `company_url`, not `website`;
   - `extractClientIp`, `hashIp` and the 5-per-10-minutes limiter;
   - server validation with the design's exact messages;
   - `payload.create({ collection: 'crm-trials', overrideAccess: true })`;
   - it returns `{ ok, errors, values }`.

   The confirmation renders only on `ok` (CT-9). A thrown error returns the CT-10 message.
8. **CRM CTA band.** In `ProductPage.tsx`, pass `tertiaryButtons` to `CtaBand` for `product.key === 'crm'` only: "See pricing" and "Start a free trial". This may need a small `CtaBand` prop extension: a list of extra ghost buttons.
9. **Tokens.** Add to `theme.css`:
   - pricing: plan card padding and radius, featured border, badge, price size (44/38px), estimator result size, segmented control, stepper size (44px), table cell padding, group row colours;
   - trial: card padding (32/22), sidebar gap, help card edge.

   Reuse existing colour tokens (`--brand-strong`, `--deep-ink`, `--warm-orange`, `--section-pale-*`, `--line`, `--ok-fg`, error colours).

**Phone layout (Q-5, stated before CSS).**
- **Pricing:**
  - plan cards, the estimator (inputs above the result) and the FAQ stack in one column;
  - the comparison table keeps 3 columns inside a horizontally scrolling wrapper (`overflow-x: auto`, `tabindex="0"`, labelled by the caption), with cells 10px/14px as in the design's 600px rule;
  - the hero buttons wrap.
- **Trial:**
  - the form, then the sidebar, in one column;
  - fieldsets one column;
  - the submit button full width;
  - setup steps 1 column, 2 at `--bp-md`, 4 at `--bp-lg`.

## Files
| Path | Change |
| --- | --- |
| `src/payload/globals/CrmPricing.ts` | new global |
| `src/payload/collections/CrmTrials.ts` | new collection |
| `src/payload.config.ts` | register both |
| `src/payload/endpoints/exportCsv.ts` | add `crmTrialsExport` (same helper) |
| `src/lib/access/permissions.ts` | `crmTrials.view/export/delete` |
| `src/lib/crm-pricing/{index,format}.ts` | `getCrmPricing`, `formatMoney`, `estimate`, `lowestPrice` |
| `src/lib/crm-trial/validate.ts` | field rules and messages (shared by action and tests) |
| `src/app/(site)/products/[slug]/pricing/page.tsx` | pricing route |
| `src/app/(site)/products/[slug]/free-trial/{page.tsx,actions.ts}` | trial route and action |
| `src/app/sitemap.ts` | two entries |
| `src/components/templates/{CrmPricingPage,CrmTrialPage}/` | templates |
| `src/components/organisms/{PricingPlans,CostEstimator,PlanComparison,FaqList,CrmTrialForm,TrialAside,TrialSteps}/` | organisms |
| `src/components/molecules/PlanCard/` | molecule |
| `src/components/organisms/CtaBand/CtaBand.tsx` | optional extra buttons |
| `src/components/templates/ProductPage/ProductPage.tsx` | CRM pricing and trial buttons |
| `src/styles/theme.css` | tokens above |
| `scripts/seed/` (existing `pnpm seed`) | seed `crm-pricing` from `S.crmPricing` |
| `tests/int/crm-pricing.int.spec.ts`, `tests/int/crm-trial-validate.int.spec.ts` | unit tests |
| `migrations/<timestamp>_crm_pricing_trial.ts` | generated, not applied |

## Schema / migrations
- New global `crm_pricing` (with versions), with its array tables: plans, plan points, groups, rows, cells and faqs.
- New collection `crm_trials`.
- New permission keys are code only; roles store keys as text, so there is no schema change for them. `payload-types.ts` is regenerated.
- Generate the migration with `pnpm payload migrate:create crm_pricing_trial`. **Never apply it.** A human reviews and runs it (constitution §6).
- The migration only adds tables, so it stays backwards compatible with the running image.

## Risks
| Risk | Mitigation |
| --- | --- |
| SAMS later asks to post trials to the CRM API (Q-CRM-1 was answered "store only") | The action writes the row first; an API call can be added after the insert without changing the form. |
| Comparison cells drift out of order when an editor adds or reorders a plan | Cells are keyed by plan `key`, not by position; rendering looks the cell up by key and shows "—" when it is missing. |
| Prices shown before SAMS confirms Micro features, VAT, email period (Q-CRM-2/4/5) | Content is CMS-editable. Launch checklist item, not a code blocker. |
| `[slug]/pricing` accidentally serves other products | `notFound()` unless the slug is `sams-crm`. A Verify check covers Pay. |
| Contact form honeypot name `website` collides with the trial's real Website field | Use `company_url` as the honeypot. |
| Large country `<select>` built on every request | Build the list once at module level on the server. |
