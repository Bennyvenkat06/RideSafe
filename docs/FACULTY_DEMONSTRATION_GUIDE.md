# RideSafe Faculty Demonstration & Viva Guide

**Project:** RideSafe — *Roadside help, within reach.*  
**Team:** Team 5 – Change Makers  
**Course:** Design Thinking and Social Innovation  
**Institution:** KG Reddy College of Engineering and Technology (KGRCET)

---

## 1. Project Introduction
RideSafe is an academic Progressive Web App (PWA) prototype built to help two-wheeler riders locate suitable roadside assistance during unexpected mechanical breakdowns or tyre punctures in semi-urban and outer-corridor areas.

## 2. Original Problem Statement
Two-wheeler riders stranded along semi-urban stretches around KGRCET, Moinabad, and Aziz Nagar struggle to quickly locate an appropriate mechanic, verify whether a workshop is available, anticipate fair call-out pricing, and wait safely under patchy mobile connectivity and basic smartphone constraints.

## 3. Field Interaction Context
Based on the project team's initial problem framing around the KGRCET–Moinabad–Aziz Nagar corridor, key pain points identified were:
- Riders often do not know which nearby repair shop handles specific two-wheeler issues (e.g., puncture vs. battery vs. towing).
- Riders face uncertain availability, long unpredictable waits, and lack of upfront pricing transparency.
- Stranded riders on highway/semi-urban edges face safety risks, while poor connectivity and entry-level phones discourage installing heavy native apps.

*(Note: No new primary field survey or commercial mechanic onboarding was conducted during this software engineering release; numeric usability/field targets remain unmeasured proposals.)*

## 4. Target Users
1. **Primary Users:** Daily two-wheeler commuters, students, and local riders around KGRCET, Moinabad, and Aziz Nagar.
2. **Secondary Users (Simulated in Prototype):** Local small-scale two-wheeler mechanics/workshops responding with price quotations and estimated arrival times.

## 5. Root Causes
- Lack of structured breakdown-to-service matching in semi-urban corridors.
- Informal word-of-mouth discovery with no upfront quotation approval step.
- High friction of app-store downloads during an urgent roadside breakdown.
- Weak mobile internet reception and lack of clear separation between ordinary breakdowns and life-threatening emergencies.

## 6. Design Thinking Methodology
- **Empathize:** Examined the anxiety, uncertainty, pricing ambiguity, and roadside vulnerability faced by stranded riders and the scheduling challenges of local mechanics.
- **Define:** Framed the gap between a breakdown occurring and transparently confirming an available mechanic with clear safety guidance.
- **Ideate:** Explored zero-install web access, manual pilot-area fallback (removing hard dependency on GPS), upfront quote approval before dispatch, and bilingual English/Telugu clarity.
- **Prototype:** Built the two-desk web application (Rider Desk + Track Assistance + simulated Mechanic Desk + Safety Guide + bilingual offline fallback) backed by PostgreSQL.
- **Test:** Verified functional workflow, state-machine integrity, session isolation, cross-tab synchronization, responsive mobile layouts (360–1440 px), and offline fallback in automated browser and database checks; real-world field pilot testing remains future work.

## 7. Alternative Solutions Considered
- **Native Android/iOS Application:** Rejected for initial prototype because stranded riders on low-end phones under weak connectivity rarely want to download and install an app during an emergency.
- **Static Phone Directory / Map Pins Only:** Rejected because static listings do not indicate service capability, upfront quotation approval, or step-by-step progress.
- **Phone Call-Center Dispatch:** Rejected for the software prototype due to operational staffing costs and lack of transparent written quotation records.

## 8. Why a Progressive Web App (PWA) Was Selected
- Opens instantly from a URL/QR code without app-store downloads or large storage footprints.
- Works cross-platform on entry-level Android phones, iOS browsers, and desktops from one codebase.
- Supports a lightweight cached bilingual safety fallback (`/offline.html`) for repeat visitors experiencing patchy connectivity.

## 9. Why a Native Application Was Not Selected Initially
- Requires Play Store / App Store distribution, significantly larger initial download sizes, device storage, and separate platform maintenance—counterproductive when a stranded rider needs quick access on limited data/storage.

## 10. Product Architecture
- **Frontend & Routing:** Next.js App Router (React + TypeScript) serving six routes (`/`, `/assistance`, `/track`, `/mechanic`, `/safety`, `/about`) plus a bilingual 404 view.
- **API Layer:** Same-origin Route Handler (`/api/[resource]`) with strict Zod payload validation, same-origin/cross-site CSRF checks, and `no-store` headers.
- **Database:** Neon PostgreSQL (`@neondatabase/serverless`) in the `ridesafe` schema (`mechanics`, `demo_sessions`, `assistance_requests`, `request_events`) using parameterized SQL, row locks, conditional status transitions, and atomic event inserts.
- **Session Isolation:** Anonymous 24-hour `HttpOnly`, `SameSite=Strict` cookie isolating each browser profile's demo data while letting two tabs demonstrate Rider and Mechanic roles cleanly.
- **Offline Boundary:** Service worker (`public/sw.js`) caches only `/offline.html` and explicitly skips all `/api/` requests and private data.

## 11. Complete Rider and Mechanic Demonstration
1. Rider picks breakdown (`/`) → chooses area manually or via local GPS fallback (`/assistance`) → selects available demo mechanic → creates request (`/track`, `REQUESTED`).
2. Mechanic tab (`/mechanic`, same browser session) views incoming request → enters quote (₹) and ETA (min) → submits (`QUOTED`).
3. Rider refreshes `/track` → reviews and approves quote (`APPROVED`).
4. Mechanic refreshes `/mechanic` → marks `EN_ROUTE` → `ARRIVED` → `COMPLETED`.
5. Rider refreshes `/track` → confirms `Completed` status and full event history persist on reload.

## 12. Advantages and Social Relevance
- Reduces rider uncertainty through structured breakdown matching and upfront quote approval.
- Supports local accessibility via English and Telugu interfaces and manual area selection without forcing GPS permission.
- Prioritizes human safety by separating mechanical issues from emergency helplines (`112` / `1033`) and caching safety steps for repeat offline visits.

## 13. SDG Alignment
- **Primary:** **SDG 11 — Sustainable Cities and Communities** (safer, more resilient local mobility support in semi-urban corridors).
- **Supporting:** **SDG 9 — Industry, Innovation and Infrastructure** (accessible digital coordination connecting commuters and local micro-service mechanics) and **SDG 3 — Good Health and Well-being** (roadside safety guidance and clear access to emergency helplines).

## 14. Actual Technical Test Results
- Automated unit, ESLint (`0` errors / `0` warnings), TypeScript, and Next.js production build checks passed.
- Real Neon PostgreSQL integration tests passed (persistence, state transitions, session isolation, concurrency `200`/`409`, input validation, expired session `401`, origin `403`, payload cap `413`).
- Automated headless Edge Playwright suite (`CHECK_PWA=1`) passed across `360`, `390`, `768`, and `1440` px viewports, two-tab workflow, cross-tab reset, late GPS protection, Telugu persistence, and offline `/offline.html` fallback.
- Essential rider creation flow measured **197,712 encoded bytes (~193.1 KB across 30 requests)** in local headless Edge testing (under the 1 MB design target; not a field cellular measurement).

## 15. Unverified Academic Evaluation Targets
The following metrics on `/about` are **proposed future pilot targets**, not measured field results:
- Find appropriate assistance within **60 seconds**.
- **≥ 95%** independent usability task completion.
- **≥ 4/5** user satisfaction score.
- **90%** coverage of selected pilot route test points.
- **30-minute** arrival ambition (subject to mechanic availability).
- **≤ 1 MB** essential transfer (supported locally at 193.1 KB in headless Edge; field validation pending).

## 16. Limitations
Simulated mechanics/pricing/ETAs, no real dispatch or payments, shared browser-session role switching, no real-time GPS tracking, manual tracking refresh, dependence on internet for live API calls, first-time offline use not guaranteed, and no real field trials yet. See [PROJECT_LIMITATIONS.md](PROJECT_LIMITATIONS.md).

## 17. Future Scope
Real mechanic onboarding and verification, live workshop authentication, push notifications/WebSockets, verified service coverage mapping across highway corridors, field usability testing with KGRCET–Moinabad–Aziz Nagar commuters, and payment/receipt integration.

## 18. Conclusion
RideSafe demonstrates a working, database-backed, security-hardened PWA prototype translating Design Thinking insights into a practical two-wheeler assistance workflow ready for controlled demonstration and future field evaluation.

---

## 5-Minute Live Demonstration Script

- **0:00 – 0:45 (Problem & Home Screen):** Open `/` on mobile width or desktop. Explain the KGRCET–Moinabad–Aziz Nagar two-wheeler problem, the 6 clear breakdown buttons, and the visible **Safety First / Call 112** distinction. Toggle briefly to **తెలుగు** and back to **English**.
- **0:45 – 1:45 (Breakdown to Request):** Click **Tyre puncture**, show manual area selection (`KGRCET`) + privacy note that coordinates stay on-device, click **Find mechanics**, point out illustrative fees/ETAs and the disabled **Unavailable** mechanic card, and click **Request assistance** on **Demo Pit Stop**.
- **1:45 – 3:15 (Two-Tab Quotation & Approval):** Switch to **Tab 2** (`/mechanic`), explain both tabs share one anonymous demo session (no fake login), submit a ₹275 quote with 18 min ETA. Switch to **Tab 1** (`/track`), click **Refresh**, point out the `2/6` progress tracker, and click **Approve quote**.
- **3:15 – 4:15 (Completion & Persistence):** On **Tab 2**, refresh and step through **Mark en route → Mark arrived → Complete assistance**. On **Tab 1**, refresh and reload the browser page to show real PostgreSQL persistence and event timestamps.
- **4:15 – 5:00 (Safety, Offline & Targets):** Show `/safety` (real vs. demo helpline warning) and `/about` (SDGs 11/9/3, prototype limitations, and proposed evaluation targets). Mention offline `/offline.html` fallback if tested in DevTools.

---

## 15 Challenging Faculty Viva Questions & Concise Answers

1. **How is RideSafe different from just searching for a mechanic on Google Maps?**  
   Google Maps shows static business pins and phone numbers without filtering by two-wheeler breakdown capability, confirming current demo availability, capturing an upfront quote for approval, or providing a structured status tracker and bilingual safety guide.

2. **Aren't there already roadside assistance platforms in India? What is novel here?**  
   Commercial roadside assistance plans exist for paid subscribers and urban highways, and RideSafe does not claim to be the first in India. Its contribution in this academic context is tailoring a zero-install, low-transfer bilingual PWA with upfront quote confirmation and manual-area fallback specifically for semi-urban two-wheeler corridors around KGRCET, Moinabad, and Aziz Nagar.

3. **Where is the real technical innovation in this prototype?**  
   Instead of static mockups, it enforces a PostgreSQL-backed atomic state machine with conditional updates, strict Zod validation, anonymous session isolation, cross-tab reset sync, and a carefully bounded service worker that delivers bilingual offline safety guidance without caching stale private data.

4. **How do you ensure mechanics are actually available in rural or semi-urban areas?**  
   In this prototype, mechanic availability is seeded demonstration data (`available = true/false`), and unavailable providers are explicitly disabled. Real-world availability would require workshop onboarding, live shift toggles, and field coverage verification.

5. **What happens if a rider has zero internet connectivity at the breakdown spot?**  
   Live assistance creation and updates require an active internet connection (the UI detects offline state and blocks requests cleanly). If the rider visited the app online earlier, the service worker intercepts navigation and shows the cached bilingual `/offline.html` safety guidance and official `112`/`1033` helplines.

6. **Can a rider use RideSafe offline on their very first visit?**  
   No. Browser service workers must be fetched and installed during an initial online visit. First-time offline access cannot be guaranteed and is explicitly documented as a limitation.

7. **How is data persistence handled — is it just browser `localStorage`?**  
   No. All requests, quotations, ETAs, and state-transition timestamps are stored in Neon PostgreSQL (`ridesafe.assistance_requests` and `ridesafe.request_events`). Only the language preference is stored in `localStorage`.

8. **Why do both the Rider and Mechanic share the same browser session?**  
   For safe academic evaluation without storing personal names, phone numbers, or passwords, one anonymous `HttpOnly` cookie scopes all demo requests so an evaluator can test both roles in two tabs of the same browser. Production deployment with real mechanics would require separate authenticated accounts.

9. **Can another user view or tamper with my active request?**  
   No. Another browser or incognito window receives a different random UUID cookie (`ridesafe_demo`), and every read and mutation filters strictly by `session_id` in PostgreSQL, returning empty lists or HTTP `409` on cross-session attempts.

10. **How are pricing disputes prevented in your workflow?**  
    Call-out fees shown during discovery are marked illustrative, and the workflow requires the mechanic to submit an explicit quotation (`Estimated charge ₹` and `ETA`) that the rider must actively **Approve** (or **Reject**) before the job moves to `EN_ROUTE`.

11. **What if a rider faces an accident, fire, or medical emergency instead of a puncture?**  
    RideSafe explicitly separates mechanical breakdowns from emergencies on the home page, assistance page, safety page, and offline fallback, displaying direct `tel:112` (emergency) and `tel:1033` (National Highway) guidance with clear warnings not to call them during demos.

12. **Have you proven the 30-minute arrival time in the field?**  
    No. Thirty minutes is an academic service ambition subject to real provider availability and traffic conditions. Seeded ETAs (15–35 min) and test quotes are illustrative only.

13. **Is the 95% usability completion target already verified?**  
    No. It is a proposed target for future human usability testing with target riders; automated Playwright tests verified technical flow completion, not human field usability.

14. **How did you test the 1 MB data consumption target?**  
    In local headless Edge testing of the production build, the essential rider flow (`/` → `/assistance` → request → `/track`) transferred `197,712` encoded bytes (`~193.1 KB` across 30 requests). While well under 1 MB locally, real mobile network conditions and repeat reloads remain to be field-measured.

15. **What is required to take RideSafe from an academic prototype to a real-world service?**  
    Real mechanic onboarding and verification, separate rider/mechanic authentication, real-time push/WebSocket updates, audited pricing/payment workflows, route-level availability coverage checks, legal/emergency compliance, and structured field trials with riders around Moinabad and Aziz Nagar.
