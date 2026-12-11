# AGENTS.md — SAMS Global website

Canonical context for every coding agent (Claude Code, Codex, Antigravity, Cursor, others).
Tool-specific files (`CLAUDE.md`, …) only point here. Edit this file, never duplicate it.

## Project
Rebuild of samsglobal.co.uk for Revinr IT: one Next.js 16 app with Payload 3 on Postgres
(public site + admin CMS). Process: spec-driven development, Gates 0–5.

## Read order (token budget: read nothing else unless the active spec cites it)
1. `specs/constitution.md` — non-negotiable rules. Always.
2. `specs/ACTIVE.md` — names the one active spec.
3. That spec's folder only: `spec.md`, then `plan.md` / `tasks.md` if they exist.

Do **not** open other spec folders, the whole design canvas, or Notion unless the active spec
names the exact file or ID. Specs copy in the requirement text they need, so Notion is optional.

## Sources (open only what the active spec cites)
| What | Where |
| --- | --- |
| Design canvas (39 artboards, `*.dc.html`) | `SAMS-canvas-build-1796807497-796e/project/` |
| Shared prototype data (100 KB — grep, never read whole) | `…/project/site-data.js` |
| Page builder prototype | `…/project/page-builder.js` |
| Legal page text | `…/project/policies-data.js` |
| Prototype theme (reference only, not the build theme) | `SAMS-canvas-build-1796807497-796e/theme.css` |
| Media asset list | `SAMS-canvas-build-1796807497-796e/media-manifest.csv` |
| Full docs, FR-* requirements, Q-* questions, task table | Notion: "SAMS Global Website Redesign" |
| Payload reference | `.claude/skills/payload/SKILL.md` |

## Gates (per spec, matches the Notion Task Breakdown "Gate" column)
| Gate | Meaning | Who moves it forward |
| --- | --- | --- |
| 0 | Not started | — |
| 1 | `spec.md` written | Human approves |
| 2 | `plan.md` written | Human approves |
| 3 | `tasks.md` written | Human approves |
| 4 | Implementing | Agent works the task list |
| 5 | Verified: every acceptance check in `spec.md` passes | Human signs off |

An agent never advances past gates 1, 2, 3 or 5 on its own. Record the gate in the spec's header.

## Notion sync (required)
Notion "SAMS Global Website Redesign" is the source of truth and the tracker.
- **Before writing a spec (gate 1):** read the Notion pages the module touches: the cited FR-* rows, the Data Model and Frontend Conventions sections, the Q-* rows, and its Task Breakdown rows. Copy the needed text into `spec.md`.
- **After each gate change or spec completion:** update the Task Breakdown rows. Set Gate to the new value and add to Notes `specs/NN-<module>/ — <what changed>`. If a Q-* question is answered, record the answer on the Open Questions page.
- Read Notion only at these two points, never during gate 4. An agent without Notion access stops and tells the human what to sync.

## Checks (scoped to the active spec)
- During gate 4, run only the checks listed in the active `spec.md` ("Verify" section), against the files it touches.
- Full lint, type-check and test suites run only at gate 5 or when the spec says so.
- Never re-verify closed specs unless the active spec changes their files.
- **A verify task is ticked only with evidence**, written under `## Notes` in `tasks.md` in the same step:
  - **Commands:** the command and its result, e.g. "`pnpm build` exit 0", "19 tests pass".
  - **Browser checks** (layout, links, admin):
    - the URL and viewport checked (375px and 1440px for layout);
    - what was seen, e.g. sections in order, `scrollWidth` = 375, no overflow;
    - the screenshot path under the session scratchpad.
  - **Admin or human checks:** who did them, and the date.
  - **Not done:** if a check could not be run, leave it unticked and say why.
- At gate 5 the reviewer trusts recorded evidence. It re-runs only the fast checks (type-check, tests, lint, build), and repeats a browser check only when its evidence is missing or does not match the code.

## Expert roles
Role briefs live in `.claude/agents/*.md` (Claude Code loads them as subagents; other agents read them as role briefs):
`payload-expert`, `nextjs-expert`, `theme-css-expert`, `spec-reviewer`.
Antigravity loads them as subagents through thin wrappers in `.agents/agents/` (edit the `.claude/agents/` brief, never the wrapper body). `.agents/rules/db-safety.md` re-states constitution §6 when DB/env files are touched.

## Commands
`pnpm dev` · `pnpm lint` · `pnpm test:int` · `pnpm test:e2e` · `pnpm generate:types` · `pnpm generate:importmap`
Database migration commands are restricted: see constitution §6.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
