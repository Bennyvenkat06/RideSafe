# RideSafe

**Roadside help, within reach.**  
An academic two-wheeler roadside assistance Progressive Web App (PWA) prototype by **Team 5 – Change Makers**, **KG Reddy College of Engineering and Technology (KGRCET)** (Design Thinking and Social Innovation).

> **Academic prototype disclaimer:** RideSafe is an educational prototype, not a live roadside dispatch or emergency service. All mechanic listings, call-out fees, distances, and arrival estimates are illustrative demonstration data. No real mechanics are dispatched and no payments are processed. For real emergencies in India, call **112** (police/fire/medical) or **1033** (applicable National Highway assistance) — do not place test calls during demonstrations.

---

## Problem Statement

Two-wheeler riders stranded by punctures or mechanical breakdowns in semi-urban and outer-corridor areas around **KGRCET, Moinabad, and Aziz Nagar** often face difficulty finding an appropriate nearby mechanic, uncertain availability and arrival times, unclear upfront pricing, roadside safety risks, weak mobile connectivity, and storage limits on entry-level smartphones.

## Main Features

- **Structured Rider Assistance Flow (`/`, `/assistance`)**: Select from 6 breakdown types (`Tyre puncture`, `Bike not starting`, `Battery issue`, `Out of fuel`, `Mechanical breakdown`, `Towing required`), choose one of 3 pilot areas (`KGRCET`, `Moinabad`, `Aziz Nagar`) manually or via optional on-device geolocation, compare illustrative call-out fees and ETAs, and submit a request.
- **Rider Tracking Desk (`/track`)**: Review submitted requests, see a 6-step visual progress tracker and event history timeline, approve or reject mechanic quotations, cancel eligible requests with inline confirmation, or start a new demo session.
- **Simulated Mechanic Desk (`/mechanic`)**: Switch between demo mechanic identities in the same browser session, submit price quotations and arrival ETAs, decline incoming requests, or advance accepted jobs (`En route` → `Arrived` → `Completed`).
- **Safety & Emergency Guidance (`/safety`)**: Practical roadside waiting guidance and clearly separated official helpline links (`112` and `1033`) for real emergencies.
- **Bilingual Support (English & Telugu)**: Switch between English and Telugu across operational rider/mechanic screens and offline safety guidance (with the academic report on `/about` presented in English).
- **PWA Offline Safety Fallback (`/offline.html`)**: Public static bilingual safety fallback cached by the service worker for repeat visits when connectivity drops, without caching API responses or private session data.
- **Academic Project Overview (`/about`)**: Summarizes the Design Thinking methodology, SDG alignment (SDG 11, SDG 9, SDG 3), prototype limitations, and proposed future evaluation targets.

## Technology Stack

- **Framework**: Next.js 16 (App Router) with React 19 and strict TypeScript
- **Styling**: Tailwind CSS v4 + custom utility CSS (`app/globals.css`)
- **Database**: Neon PostgreSQL (`@neondatabase/serverless`) in schema `ridesafe`
- **API & Validation**: Next.js Route Handlers (`app/api/[resource]/route.ts`) + Zod (`zod`)
- **Icons**: `lucide-react`
- **Testing**: Node.js built-in test runner (`node --test`) + Playwright Core (`playwright-core`)
- **Runtime / Package Manager**: Node.js `24.x` and `npm`
- **Hosting Target**: GitHub + Vercel (serverless Node.js runtime)

## Architecture Summary

- Next.js App Router serves static/dynamic pages and same-origin JSON route handlers (`/api/mechanics`, `/api/session`, `/api/requests`, `/api/action`).
- PostgreSQL access stays strictly server-side (`lib/api.ts` with `import "server-only"`) using the pooled `DATABASE_URL` connection string and parameterized tagged-template SQL queries.
- An anonymous `HttpOnly`, `SameSite=Strict` cookie (`ridesafe_demo`, 24-hour TTL) isolates demo sessions. Both `/track` and `/mechanic` intentionally share this cookie in the same browser profile so one user can demonstrate both roles across two tabs.
- Mutations enforce a server-side state machine (`REQUESTED` → `QUOTED` / `DECLINED` → `APPROVED` / `DECLINED` / `CANCELLED` → `EN_ROUTE` → `ARRIVED` → `COMPLETED`) with conditional SQL `UPDATE` statements and atomic `request_events` inserts.
- `public/sw.js` caches only `/offline.html`. API calls, mutations, and page payloads are never cached by the service worker.

## Local Setup & Environment Configuration

1. Use **Node.js 24.x** and `npm`.
2. Install locked dependencies:
   ```bash
   npm ci
   ```
3. Copy `.env.example` to `.env.local` and supply the existing Neon database URLs (never commit `.env.local`):
   ```env
   DATABASE_URL=<pooled-neon-connection-string>
   DATABASE_URL_UNPOOLED=<direct-neon-connection-string>
   ```
   - `DATABASE_URL` (pooled) is used at runtime by Next.js (`lib/api.ts`).
   - `DATABASE_URL_UNPOOLED` (direct) is used only by standalone schema scripts (`scripts/db.mjs`).

## Database Setup Commands

The existing Neon `ridesafe` schema and seed records are already initialized. On a fresh authorized Neon database, `scripts/db.mjs` loads `.env.local` explicitly and runs additive, repeatable SQL:

```bash
npm run db:init
npm run db:seed
```

To verify both database connections and inspect existing tables without modifying data:

```bash
node scripts/db.mjs inspect
```

## Development & Verification Commands

All scripts defined in `package.json`:

```bash
npm run dev              # Start local Next.js development server
npm run build            # Build optimized Next.js production bundle
npm start                # Start production server (default port 3000)
npm run lint             # Run ESLint across the repository
npm run typecheck        # Run next typegen and TypeScript check (tsc --noEmit)
npm test                 # Run unit state-machine tests (tests/domain.test.mjs)
```

End-to-end integration and browser verification (run against a running production server, e.g. `npm run start -- --port 3122` with `TEST_BASE_URL=http://127.0.0.1:3122`):

```bash
npm run test:integration # Real Neon API workflow, isolation & concurrency tests
npm run test:browser     # Playwright Edge end-to-end & responsive layout check
```

To include PWA service worker, offline fallback, and Telugu checks in the browser check, set `CHECK_PWA=1` before running `npm run test:browser`. To run the sanitized database-unavailable production check after building:

```bash
node --test tests/production.test.mjs
```

## Deployment Overview

RideSafe deploys as a single Next.js project on Vercel using Node.js 24.x, `npm run build`, and `DATABASE_URL` configured as a private server environment variable for Production. Schema initialization scripts are never executed during Vercel builds.

See the full documentation set in `docs/`:
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Client Handover Guide](docs/CLIENT_HANDOVER.md)
- [Faculty Demonstration Guide](docs/FACULTY_DEMONSTRATION_GUIDE.md)
- [Test Report](docs/TEST_REPORT.md)
- [Project Limitations](docs/PROJECT_LIMITATIONS.md)
- [Product Specification](docs/PRODUCT_SPECIFICATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Implementation Status](docs/IMPLEMENTATION_STATUS.md)
