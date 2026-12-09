# RideSafe Project Limitations

RideSafe is a **functional academic prototype** created for *Design Thinking and Social Innovation* at KG Reddy College of Engineering and Technology. It is **not** a live roadside dispatch platform, commercial marketplace, or emergency response service.

---

## 1. Operational & Service Limitations

- **Simulated Mechanic Profiles:** All listed providers (*Demo Road Crew*, *Demo Pit Stop*, *Demo Service Van*) are seeded demonstration records in `ridesafe.mechanics`.
- **No Real Mechanic Partnerships:** No actual workshops or roadside technicians are onboarded, verified, or monitored through this application.
- **No Real-World Dispatch:** Submitting a request creates a demonstration database record only; no technician is notified or dispatched in the real world.
- **No Guaranteed Arrival Times:** Distances and ETAs (including seeded 15–35 minute estimates and mechanic-entered ETAs) are illustrative only.
- **No Payment Processing:** Call-out fees and mechanic quotations (`₹`) are demonstration figures; no payment gateway, invoicing, or financial settlement exists.
- **No Real-Time GPS Tracking:** Optional browser geolocation is processed solely on-device to suggest the closest of the three pilot areas (`KGRCET`, `Moinabad`, `Aziz Nagar`) and is discarded immediately. Neither rider nor mechanic coordinates are transmitted, stored, or tracked live on a map.

## 2. Connectivity & Offline Limitations

- **Internet Required for Live Requests:** Searching database mechanics, creating requests, submitting or approving quotes, and updating progress require active internet connectivity.
- **First-Time Offline Use Not Guaranteed:** The service worker (`public/sw.js`) caches `/offline.html` only after a successful online visit. A user opening the link offline for the very first time cannot load the fallback page.
- **Manual Status Refresh:** Tracking and mechanic desks use explicit **Refresh** buttons (and same-browser cross-tab reset events) rather than continuous background polling or push notifications.

## 3. Session, Authentication & Scale Boundaries

- **Simulated Role Switching (Not Production Auth):** Both Rider (`/track`) and Mechanic (`/mechanic`) views share a single anonymous 24-hour `HttpOnly` cookie (`ridesafe_demo`) in the same browser profile so one user can demonstrate both roles across two tabs. Two separate phones or browsers cannot interact on the same request.
- **Demo Rate & Capacity Limits:** Each session is limited to **12 total requests** and **1 open request at a time**, and global demo session creation is bounded (`60/minute`, `1,000` live retained sessions, `24-hour` expiry pruned on subsequent session allocations).
- **Language Scope:** English and Telugu are supported across the operational rider/mechanic interface and offline safety guide; the academic `/about` page is provided in English only.

## 4. Infrastructure & Academic Validation Limits

- **Free-Tier Hosting & Database Constraints:** Vercel Hobby (subject to non-commercial terms) and Neon free-tier quotas/compute limits apply and are unsuitable for unmonitored public production traffic.
- **Pending Field Validation:** The proposed targets (60-second discovery, 95% independent completion, 4/5 satisfaction, 90% pilot coverage, 30-minute arrival ambition, and field 1 MB transfer) have not been tested with real commuters on real mobile networks.
- **Emergency Calls Are External:** Helplines (`112`, `1033`) rely entirely on standard device `tel:` links and external public infrastructure; do not test them during demonstrations.
