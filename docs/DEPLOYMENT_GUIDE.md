# RideSafe Deployment Guide (GitHub & Vercel)

This guide explains how to publish the existing **RideSafe** Next.js prototype through GitHub and Vercel while keeping the existing Neon PostgreSQL database and credentials secure.

> **Vercel Plan Note:** Vercel Hobby is appropriate only if your usage complies with Vercel's applicable non-commercial terms for personal or academic projects.

---

## 1. Prepare the Repository

Before pushing, verify the workspace is clean and sensitive files stay untracked:

```bash
git status
```

Confirm:
- `.env.local` and `.neon` do **not** appear in `git status` (both are ignored in `.gitignore`).
- `.env.example` contains only empty placeholder keys (`DATABASE_URL=` and `DATABASE_URL_UNPOOLED=`).
- `package-lock.json`, `next.config.ts`, `public/sw.js`, `public/offline.html`, `public/icon-192.png`, `public/icon-512.png`, `db/init.sql`, and `db/seed.sql` are included.

If changes are not yet committed locally:

```bash
git add -A
git commit -m "release: finalize RideSafe academic prototype for Vercel"
```

## 2. Connect GitHub

Check the configured Git remote:

```bash
git remote -v
```

- If `origin` already points to your GitHub repository, keep it intact.
- If no remote is configured on a fresh clone/copy, create an empty GitHub repository first and attach it (do not force-push):
  ```bash
  git remote add origin <your-github-repository-url>
  ```

## 3. Push the Project to GitHub

Push the `main` branch to your GitHub remote:

```bash
git push -u origin main
```

Never commit `.env.local` or any database connection string.

## 4. Import the GitHub Repository into Vercel

1. Sign in to the Vercel dashboard.
2. Click **Add New… → Project**.
3. Select **Continue with GitHub** and authorize access to your RideSafe repository if prompted.
4. Click **Import** next to the RideSafe repository.

## 5. Select the Correct Production Branch

1. In Vercel **Project Settings → Git** (and during initial import), confirm the **Production Branch** is set to `main`.
2. Ensure **Root Directory** is left at the repository root (`.`).

## 6. Configure `DATABASE_URL` Securely

1. Open **Project Settings → Environment Variables** in Vercel (or expand **Environment Variables** during import).
2. Add the runtime pooled connection variable:
   - **Name:** `DATABASE_URL`
   - **Value:** Your existing **pooled** Neon PostgreSQL connection string from `.env.local` (do **not** prefix with `NEXT_PUBLIC_`).
   - **Environments:** Check **Production** only.
3. **Do not connect Preview deployments to the production database** unless you explicitly attach a separate non-production Neon branch to Preview. Leaving `DATABASE_URL` unset on Preview ensures accidental PR/branch previews cannot create test data in the production Neon branch.

## 7. Other Environment Variables

- **`DATABASE_URL_UNPOOLED`:** **Not required** in Vercel runtime environment variables. The Next.js application never reads `DATABASE_URL_UNPOOLED`; it is used only by standalone local schema scripts (`npm run db:init`, `npm run db:seed`, `node scripts/db.mjs inspect`).
- **`VERCEL`:** Automatically provided by Vercel (`"1"`), which enables `Secure` session cookies over production HTTPS.

## 8. Deploy with Default Next.js Settings

Use Vercel's standard Next.js project configuration (no `vercel.json` is needed):
- **Framework Preset:** Next.js
- **Build Command:** `npm run build` (default)
- **Install Command:** `npm install` (or `npm ci` via lockfile; default is fine)
- **Node.js Version:** `24.x` (matches `engines` in `package.json` — verify under **Settings → Build and Deployment → Node.js Version**)
- **Important:** Do **not** add `npm run db:init` or `npm run db:seed` to the Vercel build command. The existing Neon `production` branch is already initialized and seeded.

Click **Deploy**.

## 9. Check Vercel Build Logs

1. Watch the **Building** log stream on the deployment screen.
2. Confirm:
   - Dependencies install cleanly from `package-lock.json`.
   - `next typegen` / TypeScript passes.
   - All expected routes build cleanly (`/`, `/about`, `/assistance`, `/mechanic`, `/safety`, `/track`, `/_not-found`, `/icon.svg`, `/manifest.webmanifest`, `/api/[resource]`).

## 10. Check Serverless Function Errors

After deployment:
1. Open the Vercel project's **Logs** (or **Monitoring / Runtime Logs**) tab.
2. Trigger `/api/mechanics` and `/api/requests` from the deployed site.
3. Verify `/api/[resource]` runs on the Node.js serverless runtime with HTTP `200` responses and zero uncaught errors.
4. If `/api/mechanics` returns HTTP `503` with `{"error":"unavailable"}`, verify `DATABASE_URL` is set for **Production**, uses the **pooled** Neon URL, and has no leading/trailing spaces or missing SSL parameters.

## 11. Verify Neon Connectivity

1. Visit `https://<your-deployed-domain>/api/mechanics` in a browser (or inspect Network tab during mechanic search).
2. Confirm it returns a JSON array of the 9 seeded demo mechanics across `KGRCET`, `Moinabad`, and `Aziz Nagar`.
3. Create and complete one test request via `/assistance` → `/track` ↔ `/mechanic`, then execute the full [Post-Deployment Verification Checklist](#post-deployment-verification-checklist) below.

## 12. Redeploy After Environment Variable Changes

Changing environment variables in Vercel does **not** retroactively update an existing deployment:
1. Open **Deployments** in Vercel.
2. Open the `⋯` menu on the latest Production deployment and select **Redeploy**.

## 13. Update the Website via Future Git Commits

1. Make and verify changes locally (`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`).
2. Commit and push to `main`:
   ```bash
   git push origin main
   ```
3. Vercel automatically triggers a new Production build and deployment.

## 14. Roll Back a Faulty Deployment

If a future update introduces a bug in Production:
1. Open **Deployments** in the Vercel dashboard.
2. Locate the last known healthy Production deployment.
3. Click `⋯` → **Instant Rollback** (or **Promote to Production**) to restore the previous build immediately without touching the database.

---

## Post-Deployment Verification Checklist

Run these checks on the live Vercel HTTPS URL immediately after publishing (never call real emergency numbers `112` or `1033` during testing):

1. Home page (`/`) loads cleanly with all 6 breakdown cards.
2. Navigation routes (`/`, `/track`, `/safety`, `/about`, `/mechanic`, and an unknown path for 404) work without errors.
3. Browser DevTools Console shows zero critical application or hydration errors.
4. Manual pilot area selection (`KGRCET`, `Moinabad`, `Aziz Nagar`) works on `/assistance`.
5. Demo mechanic discovery returns available and disabled unavailable demo mechanics.
6. Rider can create an assistance request and lands on `/track`.
7. Opening `/mechanic` in a **second tab of the same browser profile** displays the request under the matching demo mechanic.
8. Mechanic can submit a price quotation and arrival ETA.
9. Rider refreshes `/track` and approves the quotation.
10. Mechanic refreshes `/mechanic` and advances the request through **Mark en route**, **Mark arrived**, and **Complete assistance**.
11. `Completed` status and timeline persist after refreshing `/track`.
12. Opening `/track` in an **incognito/private window** shows an isolated empty session (`No requests yet`).
13. English ↔ Telugu toggle switches labels cleanly and persists across reload (`/about` remains English).
14. `ridesafe_demo` session cookie is issued with `HttpOnly`, `SameSite=Strict`, and `Secure` over HTTPS.
15. Service worker (`/sw.js`) registers and caches `/offline.html` (check DevTools → Application → Service Workers & Cache Storage).
16. After visiting online once, enabling DevTools Offline mode and navigating shows the bilingual `/offline.html` safety fallback.
17. Layout works cleanly on a real mobile phone browser without horizontal scrolling.
18. Neon-connected API endpoints (`/api/mechanics`, `/api/session`, `/api/requests`, `/api/action`) return `Cache-Control: private, no-store`.
19. Academic prototype and emergency disclaimers remain clearly visible.
20. No database credentials or secrets appear in HTML, client JS, Network payloads, or logs.
