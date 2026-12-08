# 🌍 WasteWise – Give Unused Things a Second Life
**Hackathon challenge: Campus & Industries – Building Smarter Ecosystems** · Vertical: Campus
*Don't Waste It. Pass It On.*

**Live demo:** https://6b179e037ba58833fbbcb463--strong-caramel-7ad402.netlify.app/ · **Repo:** https://github.com/sohashaikh82/WasteWise

---
## 1. Problem
Students own unused textbooks, lab coats, calculators and project kits while others buy the same things new. No campus platform connects them, so money, resources and learning time are wasted.

## 2. Solution
WasteWise is a campus reuse ecosystem. Students list items (Free / Donation / Exchange), request what they need, and get **Smart Match** suggestions. Every completed handover feeds a **Waste Impact Tracker**, a leaderboard, and **Second Life Stories**.

### How it fits "Building Smarter Ecosystems"
| Ecosystem actor | What WasteWise gives them |
|---|---|
| Students | Free access to resources, instant matches, points and badges |
| Departments / labs | Surplus lab and project material gets reused instead of discarded |
| Admin / sustainability office | Moderation tools, demand insights, measurable impact data |
| Industry partners (roadmap) | Same listing flow can accept surplus donations from industry |

The three differentiators: **Smart Match** (explainable matching), **Waste Impact Tracker** (data computed from real records) and **Second Life Stories** (completed handovers only).

## 3. Features
Auth with college-email validation · Marketplace (search, category / condition / type filters, favourites, report, share link) · List / edit / delete items with image upload · **Smart Match** · Requests (accept / reject, one successful claim per item, completion, history) · In-app messages + notifications · Impact dashboard (rings, weekly chart, demand insights) · Points, badges, leaderboard · Admin panel (role-based) · Demo mode.

**Smart Match algorithm** (`src/utils/match.js`): keywords 50 + category 20 + academic year 15 + condition 15, each with a human-readable reason. Deterministic, unit-tested, and replaceable with an AI scorer.

## 4. Tech stack
React 18 + Vite · Tailwind CSS · Framer Motion · Lucide · Recharts · Vitest. Firebase (Auth / Firestore / Storage) is the live-backend target: `firestore.rules` and `src/services/firebase.js` are prepared.

## 5. Architecture
```
src/
  components/   ui.jsx (shared UI), Login.jsx, ErrorBoundary.jsx
  pages/        one lazy-loaded file per route
  services/     store.jsx (state + persistence), firebase.js (live-mode prep)
  utils/        match.js, impact.js, transitions.js, validate.js, crypto.js, constants.js (pure, unit-tested)
```
UI components hold no business rules; rules live in pure functions under `utils/` so they can be tested without React.

## 6. Database (Firebase target)
`users, items, requests, messages, notifications, favourites, transactions, impactRecords, reports`. See `firestore.rules`: owners edit their own items and profiles; only the item owner can decide a request; messages are readable only by participants; reports and admin operations require the admin role.

## 7. Quality
- **Testing:** `npm test` runs 30 unit tests: matching, impact maths, request/approval/points workflow (no double claims, owner-only approval, points only after handover) and validation.
- **Security:** salted password hashing and login throttling in the demo; input length limits; image type/size checks; React output escaping; owner-only state transitions; security headers + CSP (`netlify.toml`, `public/_headers`, `vercel.json`); no secrets in the repo (`.env.example` only).
- **Accessibility:** skip link, landmarks, labelled form controls, `aria-live` toasts, dialog semantics with Esc-to-close, visible focus rings, `prefers-reduced-motion`, higher-contrast text.
- **Performance:** route-level code splitting, vendor chunks (React / Framer Motion / Recharts), memoised filtering, images resized in the browser.
- **CI:** GitHub Actions runs tests and the production build on every push to `main`.

## 8. Run locally
```
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```
Demo logins: click **Demo Student** (Aarav) or **Demo Admin**. New accounts need a college email (`.edu`, `.edu.in`, `.ac.in`, `.ac.uk`; change in `VITE_ALLOWED_EMAIL_DOMAINS`) and a password of 8+ characters with a letter and a number.

## 9. Deploy
Netlify or Vercel: build `npm run build`, output `dist`. Config files are included.

## 10. Assumptions and limitations (please read)
- Runs in **DEMO MODE**: data lives in the browser's localStorage and demo records are tagged "demo". They do not represent real campus activity.
- Firebase is **prepared but not yet connected** to the UI services. Demo password hashing is for demonstration only; production would use Firebase Authentication.
- Money and waste figures are **estimates** from fixed per-category averages (shown on the Sustainability page), not measurements.
- Images are stored as small data URLs in demo mode; production would use Firebase Storage.
