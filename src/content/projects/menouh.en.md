---
lang: en
project: menouh
order: 2
title: Menouh
tagline: Three-sided event management SaaS — organizers, vendors, guests — built for francophone Africa.
client: Personal product
year: "2026 — ongoing"
role: "<!-- À VALIDER : rôle exact -->"
team: "<!-- À VALIDER : taille d'équipe -->"
duration: "<!-- À VALIDER : durée -->"
problem: >-
  Planning a wedding or a corporate event in Douala today runs on a notebook
  and WhatsApp: the budget lives in a spreadsheet, vendors are found by word of
  mouth, guests are chased one by one. None of the Western tools hold up in
  this market — they assume a credit card, a stable connection, and a vendor
  directory that doesn't exist locally. The problem isn't translating an
  existing product; it's designing the one that's missing.
result: >-
  Increment 1 is delivered: server-side budget engine, vendor selection funnel
  with real-time simulation, side-by-side comparator, quotes tied into the
  budget, and an activity log. The monorepo runs on PostgreSQL and covers
  thirteen domain modules. The next increments — tasks, scheduling, messaging
  — are in progress.
decisions:
  - title: Monorepo over two separate repositories
    body: >-
      The NestJS API and the Next.js front-end live in a single repository,
      under `apps/api` and `apps/web`. Two repositories would have meant
      versioning and publishing a shared types package to keep DTOs in sync, at
      a point where the data model still changes every week. The monorepo turns
      front/back consistency into a compile error rather than a bug found in
      QA. Splitting can come when a real constraint calls for it — team size,
      compliance, or release cadence.
  - title: One schema for all three roles
    body: >-
      Organizer, vendor, and guest are three very different experiences, but
      they sit on a single database with role-based guards rather than three
      side-by-side products. The reason is domain-driven: the same person is a
      vendor one day and an organizer the next, and a quote connects both
      sides. Three databases would have turned every cross-role interaction
      into inter-service synchronization, for isolation benefits a product at
      this stage simply doesn't need.
  - title: Mobile Money as the primary rail, through an aggregator
    body: >-
      <!-- À VALIDER --> Payments are designed around MTN MoMo and Orange
      Money, with card as the secondary case — the exact inverse of Western
      SaaS. The integration goes through an aggregator exposing a unified API
      rather than direct connections to each operator: one integration to write
      and maintain, at the cost of a commission and a dependency, isolated
      behind a `PaymentProvider` abstraction. The architectural decision is
      settled; implementation is scheduled for V1.x.
  - title: Server-side budget engine
    body: >-
      Budget math — total, committed, paid, available — is computed by the API,
      not the browser, and every movement leaves a trace in the history.
      Summing client-side would have been faster to write and smoother to use,
      but the budget is the number an organizer makes decisions on: two open
      tabs showing two different totals is all it takes to lose trust in the
      entire product.
stack:
  - group: Backend
    items: ["NestJS 11", "Prisma 6", "PostgreSQL 16", "JWT", "bcrypt"]
  - group: Web
    items: ["Next.js 15", "React 19", "TypeScript", "PWA"]
  - group: Quality
    items: ["Jest"]
  - group: Infra
    items: ["Docker", "Docker Compose"]
---

Menouh is a two-application monorepo sharing a single data model.

The NestJS **API** is a modular monolith: thirteen domain modules — `events`,
`budget`, `expenses`, `quotes`, `vendors`, `event-vendors`, `guests`,
`invitations`, `tasks`, `planning`, `documents`, `activity`, `auth` — mapped
onto the product's actual domains rather than onto technical layers.
Authentication is JWT with role-based guards, and Prisma carries the schema
and migrations on PostgreSQL 16.

The Next.js 15 **web front-end**, on the App Router, serves two audiences from
one application. Public pages — a vendor profile, an RSVP page shared by link
— are server-rendered, because they have to be indexable and open fast on a
low-bandwidth phone. The dashboards stay client-side. The interface runs on an
in-house CSS design system with self-hosted fonts and no utility framework: in
this market, every kilobyte transferred has a real cost to the user.

The **heart of the product** is the vendor selection funnel. An organizer moves
a vendor from "favorite" to "confirmed" and sees the budget impact recalculate
before committing, with a side-by-side comparator and quotes that feed directly
into budget lines. That's where the difference with a spreadsheet is won.

The **invitation studio** generates the event card with AI assistance wired to
OpenRouter, designed to fall back cleanly to a manual mode when no key is
configured — the feature can't depend on a third-party service to remain
usable.
