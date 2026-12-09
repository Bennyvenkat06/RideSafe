# RideSafe Client Handover Guide

Welcome to **RideSafe** — a web prototype designed by **Team 5 – Change Makers** (KG Reddy College of Engineering and Technology) to demonstrate how stranded two-wheeler riders and nearby mechanics can coordinate assistance.

This guide is written for non-technical team members and project demonstrators.

---

## 1. What RideSafe Is

RideSafe is an **academic Progressive Web App (PWA) prototype** for two-wheeler breakdowns in the **KGRCET, Moinabad, and Aziz Nagar** pilot zone.

- You can open it directly in any modern phone or laptop browser (Chrome, Edge, Safari) — no app-store installation is needed.
- It uses a real cloud PostgreSQL database (Neon) so requests, quotes, and status updates survive page refreshes.
- **Important:** All mechanics, call-out fees, distances, and arrival times are **simulated demonstration data**. There is no live mechanic dispatch, payment, or real-time GPS tracking.

---

## 2. How to Open the Website

- Open the live Vercel deployment URL provided in your Vercel dashboard in Google Chrome, Microsoft Edge, or Safari.
- For the smoothest live presentation on a laptop, open **two tabs side by side in the same browser window/profile** (do **not** use Incognito for one tab and Normal for the other).

> **Why the same browser is required:** RideSafe uses a single temporary, anonymous browser session cookie to let you play both the **Rider** and the **Mechanic** without creating accounts or logging in. Two completely different phones or two separate browser profiles will each get their own isolated demo session and will **not** see each other's requests.

---

## 3. Step-by-Step Live Demonstration

### Step A: Start a Fresh Demo (Optional)
If previous test requests are still visible from earlier practice:
1. Open **Track assistance** (`/track`) or **Mechanic desk** (`/mechanic`).
2. Under **Demonstration workspace**, click **Start a new demo**.
3. Click **Confirm**. You will see **"New demo session started."** and an empty request list.

### Step B: Rider Selects Breakdown and Area (Tab 1)
1. On the home screen (**Rider desk**), tap one of the 6 breakdown cards (for example, **Tyre puncture**).
2. On **Find assistance**:
   - Either select an area from the **Pilot area** dropdown (**KGRCET**, **Moinabad**, or **Aziz Nagar**), or click **Use my location** (if you are outside the 8 km pilot radius or deny permission, choose an area manually).
3. Click **Find mechanics**.
4. Review the matching demo mechanics:
   - Available mechanics (e.g., **Demo Pit Stop**, **Demo Road Crew**) show an illustrative distance, call-out fee, ETA, and an active **Request assistance** button.
   - Unavailable mechanics (e.g., **Demo Service Van**) show an **Unavailable** badge and a disabled button.
5. Click **Request assistance** on an available mechanic (remember which mechanic you picked, e.g., **Demo Pit Stop** in **KGRCET**).
6. You are automatically taken to **Track assistance** (`/track`), where the request status reads **Requested** (`1/6`).

### Step C: Mechanic Submits a Quotation (Tab 2)
1. Open a **second tab** in the same browser and click **Mechanic desk** (`/mechanic`) in the top bar.
2. Check **Demo mechanic identity** at the top matches the mechanic you requested (if you opened the tab earlier, a banner will also offer a one-click switch button if open requests belong to another demo mechanic).
3. Under **Incoming requests**, enter:
   - **Estimated charge (₹)** (for example, `275`)
   - **Arrival (minutes)** (for example, `18`)
4. Click **Submit quotation** (or **Decline request** if demonstrating a declined request).
5. The card moves to **Awaiting rider approval** (`2/6`).

### Step D: Rider Approves the Quote (Tab 1)
1. Switch back to **Tab 1** (**Track assistance**) and click **Refresh**.
2. Review the ₹275 quotation and 18-minute ETA.
3. Click **Approve quote** (or demonstrate **Reject quote** / **Cancel request** — rejecting or cancelling asks for a quick inline **Confirm** / **Keep** click).
4. The status updates to **Approved** (`3/6`).

### Step E: Mechanic Completes Assistance (Tab 2 → Tab 1)
1. Switch to **Tab 2** (**Mechanic desk**) and click **Refresh**.
2. Under **Active assistance**, click:
   - **Mark en route** (`4/6`)
   - **Mark arrived** (`5/6`)
   - **Complete assistance** (`6/6`)
3. Switch back to **Tab 1** and click **Refresh** to show the rider the **Completed** status, expanded **Request history** timestamps, and persistence across a full browser reload.

---

## 4. Language Switching, Offline Demo & Academic Info

- **Switch Languages:** Click **తెలుగు** in the top header to switch rider, mechanic, and safety pages to Telugu; click **English** to switch back. Your choice stays saved in the browser after refreshing. *(Note: The **About** page stays in English as the academic report.)*
- **Demonstrate Offline Behavior:**
  1. Visit `/safety` while online so the browser installs the service worker and saves `/offline.html`.
  2. Turn off Wi-Fi / Mobile Data (or toggle **Offline** in browser DevTools → Network).
  3. Refresh or navigate to any RideSafe page: the browser displays the saved **bilingual offline safety page** with guidance and emergency numbers (`112`, `1033`).
  4. Turn internet back on and click **Try again** to resume live requests.
- **Safety Guide (`/safety`) & About (`/about`):** Open **Safety guide** for roadside safety guidance and official helplines (**do not call 112 or 1033 during a demo**). Open **About** to review the Design Thinking summary, SDG alignment, prototype limitations, and proposed evaluation targets.

---

## 5. What Actually Works vs. What Is Simulated

| Real & Working | Simulated for Prototype Demo |
| --- | --- |
| Live Neon PostgreSQL storage & refresh persistence | Mechanic companies (*Demo Pit Stop*, *Demo Road Crew*, *Demo Service Van*) |
| Server-enforced status workflow & timestamps | Illustrative distances, base call-out fees, and ETAs |
| Anonymous session isolation across different browsers/devices | Two-role switching in one browser session (no login/passwords) |
| Validation, duplicate open-request prevention, and concurrency protection | Real-world dispatch, SMS/calls, payments, or live GPS map tracking |
| English/Telugu UI & repeat-visit offline safety page | Real emergency service integration |

---

## 6. Ownership, Accounts & Future Maintenance

- **Who Controls What:**
  - **GitHub:** Hosts the source code repository (`main` branch).
  - **Vercel:** Builds and hosts the live website and sets the private `DATABASE_URL` environment variable.
  - **Neon:** Hosts the PostgreSQL database (`production` branch, `ridesafe` schema).
- **Important Security Rule:** Never share `.env.local` screenshots, database URLs, or account passwords in WhatsApp groups, slides, or reports.
- **How Handover / Transfer Works:**
  1. Add the receiving maintainer as a collaborator or transfer ownership on **GitHub**, **Vercel**, and **Neon**.
  2. After transferring ownership, the new owner should rotate the Neon database password/role credentials and update `DATABASE_URL` in Vercel **Settings → Environment Variables**, then click **Redeploy**.
  3. Future updates only require pushing verified commits to the `main` branch on GitHub; Vercel will redeploy automatically.
