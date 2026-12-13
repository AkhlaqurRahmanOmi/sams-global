# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Public site:** UK and international universities and colleges (admissions, partnerships, finance) and student-recruitment agencies, assessing SAMS Global's products.
- **Admin (CMS):** SAMS Global staff, mostly non-technical (marketing and sales). They update page copy, events, brochures, testimonials, statistics and preview cards a few times a week, often in short sessions between other work. Confirmed by the human, 2026-12-13.

## Product Purpose
Rebuild of samsglobal.co.uk for Revinr IT: one Next.js 16 app with Payload 3 on Postgres. The public site explains the SAMS products (Pay, Manage, Planner for institutions; CRM for agencies) and collects enquiries, demo bookings, event registrations and brochure requests. The admin lets staff run that content without a developer. Success for the admin: a staff member can make a routine change, see whether it is live, and publish it without help.

## Positioning
SAMS Global builds software for the people who run international student recruitment: commission verification (Pay), agency management (Manage), recruitment travel planning (Planner) and agency CRM.

## Operating Context
- Content moves through draft and publish; visitors see only published content.
- Access is role-based (spec 12): areas per role plus per-user extras, checked on the server. Users can be suspended; key actions are written to an audit log.
- Work follows spec-driven gates (`AGENTS.md`); Notion "SAMS Global Website Redesign" is the tracker.

## Capabilities and Constraints
- All design values live in `src/styles/theme.css` (constitution §3); no hex or px outside it.
- Admin designs exist in the canvas: `SAMS-canvas-build-1796807497-796e/project/Admin*.dc.html`, `admin-ui.css`, help guides in `help-data.js`.
- Email is not built yet (Q-12): no invitations, password reset or registrant emails.
- The page builder is not built yet.

## Brand Commitments
- Name: SAMS Global. Palette and type as in `src/styles/theme.css` (deep teal, brand blue, warm orange accent, Poppins).
- British English, plain words, sentence case.

## Evidence on Hand
- Real product copy, partner organisations and statistics in the CMS (specs 04–13). Three CRM/Manage/Planner figures are still placeholders (Q-8); do not invent figures.
- Partner logos await rights confirmation (Q-9).

## Product Principles
1. Plain language over system language: say what happens to visitors, not what the database does.
2. Show what is live: draft versus published must always be obvious.
3. Server-checked access: the interface hides what a role can't do, and the server refuses it anyway.
4. Mobile-first and accessible (WCAG 2.2 AA) on the public site; the admin works down to phone width.

## Accessibility & Inclusion
WCAG 2.2 AA for the public site and the admin.
