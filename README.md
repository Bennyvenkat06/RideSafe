# RideSafe
Roadside help, within reach. A two-wheeler roadside assistance prototype by Team 5 – Change Makers, KG Reddy College of Engineering and Technology.

## Run locally
Use Node.js 24 and npm. In the prepared workspace run `npm run dev` and open http://localhost:3000. For a fresh checkout run `npm ci`, then supply the existing project's pooled DATABASE_URL and direct DATABASE_URL_UNPOOLED in .env.local. The placeholder keys are in .env.example. Keep both URLs server-side.

The existing Neon database is initialized and seeded. For another authorized installation use `npm run db:init` then `npm run db:seed`. The scripts explicitly load .env.local, operate in the ridesafe schema and can be repeated. Neither command resets the database.

## Demonstrate the whole flow
1. Pick a breakdown on the rider desk, select a pilot area and request an available demo mechanic.
2. Open the mechanic desk in a second tab in the same browser profile. Select the assigned mechanic and submit an amount and ETA.
3. Refresh rider tracking and approve the quote. On the mechanic desk refresh, then mark en route, arrived and completed.
4. Refresh tracking and open the request history. Start a new demo from either desk for an empty session.

## Verification and deployment
Run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`. Start the production build with `npm start`. To run end-to-end checks, start that build on port 3100 (`npm run start -- --port 3100`) and run `npm run test:integration` and `npm run test:browser`. The tests create ordinary, expiring demo requests in the configured database. The browser check uses installed Edge by default. Set BROWSER_CHANNEL for another installed Chromium channel and TEST_BASE_URL for another server. Set CHECK_PWA=1 against a production build to include offline and Telugu checks.

For Vercel import the repository as a Next.js project using Node.js 24. Configure DATABASE_URL as a private server environment variable in the intended environment. Keep DATABASE_URL_UNPOOLED in the migration environment. Build with npm run build. Run schema commands separately when needed. Publishing is a separate user action.

## Limits
This is an anonymous role simulation with fictional mechanics. Area, distance, price and arrival estimates are illustrative. No real dispatch, emergency calls, payments or field guarantees. Geolocation is optional and processed only on-device. Live actions require internet. The production service worker caches basic bilingual safety guidance after a successful visit; first-time offline access is not guaranteed.

See [product specification](docs/PRODUCT_SPECIFICATION.md), [architecture](docs/ARCHITECTURE.md) and [implementation status](docs/IMPLEMENTATION_STATUS.md).
