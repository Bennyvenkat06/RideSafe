# Architecture
Next.js App Router serves six pages and same-origin JSON route handlers. The React client stores only language preference locally. The server uses the official Neon HTTP driver with the pooled database URL. Standalone schema commands explicitly load .env.local and use the direct URL. The ridesafe namespace isolates app tables.

## Records and transitions
Mechanics are public fictional providers. A 24-hour random UUID in an HttpOnly, SameSite=Strict cookie (Secure over HTTPS) identifies a demo session. Both desks intentionally share that session. GET requests never allocate sessions. Writes validate a bounded JSON body with Zod and reject mismatched browser origins. Session and mechanic IDs in request creation and transitions are checked against server records. SQL parameters carry all user inputs.

Mechanic actions are REQUESTED → QUOTED or DECLINED, APPROVED → EN_ROUTE, EN_ROUTE → ARRIVED and ARRIVED → COMPLETED. Riders approve or reject QUOTED (APPROVED or DECLINED) and can cancel REQUESTED, QUOTED or APPROVED. A conditional UPDATE and event insert share one SQL statement. Stale attempts get HTTP 409. Creation also inserts its event atomically.

## Bounds and retention
A session can create 12 total requests with one open at a time. Session creation is serialized and limited to 60 per minute and 1,000 retained live sessions. Session-specific reads check expiry. On the next session allocation, expired demo sessions and their dependent demo requests/events are pruned. Starting a new demo rotates the caller's cookie. Older sessions expire normally. No phone numbers, names, device coordinates or IP addresses are stored by the application.

## Offline and deployment
Public static offline guidance is the service worker's only cached document. API calls, mutations, session responses and page payloads are never cached by the worker. Hosted use requires HTTPS; localhost supports testing. Vercel serves the Next.js app using its standard Node.js runtime.
