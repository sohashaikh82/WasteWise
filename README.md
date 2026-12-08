# 🌍 WasteWise – Give Unused Things a Second Life
**Campus & Industries | Build Smarter Ecosystems** · Vertical: Campus · *Don't Waste It. Pass It On.*

## Problem
Students own unused textbooks, lab coats, calculators and kits while others buy the same things new. No campus platform connects them.

## Solution
A campus reuse marketplace with **Smart Match** (rule-based need→item matching with explanations), a **Waste Impact Tracker** and **Second Life Stories** (completed handovers only).

## Run (VS Code terminal)
```
npm install
npm run dev
```
Open http://localhost:5173. Demo accounts: click **Demo Student** (Aarav) or **Demo Admin** on the login page.

## Features
Auth (college-email validation, profile edit, protected routes, admin role) · Marketplace (search, category/condition/type filters, favourites, report) · List/Edit/Delete items with images · Smart Match · Requests (accept/reject, one successful claim per item, completion, history) · In-app messages and notifications · Impact dashboard (rings, weekly chart, demand insights) · Points, badges, leaderboard · Admin panel.

## Architecture
`src/services/store.jsx` = data + business logic (localStorage demo DB) · `src/utils/match.js` = matching algorithm (swap for AI later) · `src/pages.jsx` = pages · `src/App.jsx` = shell/auth/routes · `src/services/firebase.js` + `firestore.rules` = Firebase prep.

## Collections (Firebase target)
users, items, requests, messages, notifications, favourites, transactions, impactRecords, reports.

## Environment
Copy `.env.example` to `.env` (never commit it). Allowed email domains: `VITE_ALLOWED_EMAIL_DOMAINS`.

## Assumptions & limitations
- Currently runs in **DEMO MODE** (localStorage). Demo records are tagged "demo". Firebase Auth/Firestore/Storage are not yet wired into the services; rules are provided in `firestore.rules`.
- Money/waste figures are **estimates** from fixed per-category averages (see Sustainability page), not measurements.
- Demo "accounts" have no passwords.

## Deploy
Push to GitHub (single `main` branch), import in Vercel, framework Vite. `vercel.json` included.
