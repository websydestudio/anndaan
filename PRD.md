# Product Requirements Document — Anndaan

> *"What's extra for you is everything for someone else."*

---

## 🗂️ Project Overview

| | |
|---|---|
| **Project Name** | Anndaan — Community Food Donation & Redistribution App |
| **One-line Solution** | A hyperlocal web app where anyone can donate surplus food with photos, quantity, and expiry details, and anyone in need can browse, inspect, and claim it before pickup. |
| **Build Target** | Functional MVP buildable in ~2 hours with AI coding tools (Cursor / Claude Code / Bolt) |
| **Platform** | Web app (PWA-installable). Native Android/iOS wrap via Capacitor is Phase 2. |

---

## 🎯 Product Vision

Every day, good, edible surplus food from homes, hotels, restaurants, and events is thrown away, while NGOs, shelters, and individuals nearby go without. Anndaan closes that gap with a transparent, photo-and-expiry-based listing system — so trust is built into every donation, not assumed. Anyone can both give and receive from the same account: there's no fixed "donor" or "receiver" role, only neighbors helping neighbors.

---

## 👥 Target User

Every user can act as **both donor and receiver** from one account — no role selection at signup.

| Persona | Who | Core Need |
|---|---|---|
| Household Donor | Priya — cooks in bulk, hosts gatherings | Easy way to give away leftovers instead of tossing them |
| Restaurant/Hotel Owner | Rajesh — daily kitchen surplus | Fast, repeatable posting process |
| NGO Coordinator | Anitha — feeds 40+ people daily | Reliable stream of *safe*, inspectable food |
| Individual in Need | Suresh — temporary financial gap | Simple, dignified way to find verified food nearby |

---

## ✨ Core Features (MVP — numbered, with exact specs)

1. **Login (Google Sign-In)**
   - Single "Continue with Google" button. No separate signup flow — first login auto-creates a user profile doc.
2. **Donate Food** — form fields, all required unless noted:
   - Food name (text, max 60 chars)
   - Photo (1 image, camera or gallery upload, compressed client-side to <500KB before upload)
   - Quantity (free text, e.g. "Serves 10")
   - Pickup address (text, optional lat/lng auto-captured via browser Geolocation if permission granted)
   - Expiry / best-before (datetime picker, must be in the future — inline error if past)
   - Veg / Non-veg toggle
   - On submit → creates a Firestore doc with `status: "available"`, redirects to Browse
3. **Browse Food**
   - Grid/list of all listings where `status == "available"` AND `expiry_time > now`
   - Sorted by `created_at` descending (newest first) — distance sort is Phase 2
   - Each card: photo thumbnail, food name, quantity, veg/non-veg badge, expiry countdown
   - Empty state: friendly "No food nearby right now — check back soon" message
4. **Listing Detail**
   - Full photo, all fields, expiry countdown
   - "Reserve This" button (hidden if you are the donor, or if status ≠ available)
5. **Reserve Flow**
   - Tapping Reserve sets `status: "reserved"`, `reserved_by: <uid>`, `reserved_at: now`
   - Donor's phone/email (from their profile) is revealed to the receiver once reserved, and vice versa
   - Client-side check: if `reserved_at` is older than 30 minutes and status is still "reserved", treat listing as auto-released back to "available" on next read (real Cloud Function version is Phase 2)
6. **My Donations tab**
   - All listings where `donor_id == currentUser`, with live status badge (Available / Reserved / Picked Up / Expired)
   - Donor can **Cancel** an unclaimed listing, or **Mark Picked Up**
7. **My Claims tab**
   - All listings where `reserved_by == currentUser`, with live status
   - Receiver can **Mark Picked Up**
8. **Auto-expiry (client-side for MVP)**
   - Any listing with `expiry_time < now` is simply excluded from Browse Food queries — no visual "expired" state needed to build, just a query filter

---

## 📱 Screen Inventory

1. Login
2. Browse Food (home)
3. Donate Food (form)
4. Listing Detail
5. My Donations
6. My Claims

*(6 screens total — deliberately minimal to hit the 2-hour build target.)*

---

## 🔄 Key User Flows

**Donate a food item**
Login → tap "+ Donate" → fill form → upload photo → submit → land back on Browse Food, new listing visible instantly.

**Claim a food item**
Login → Browse Food → tap a card → view detail → tap Reserve → contact info revealed → coordinate pickup outside the app → mark Picked Up from My Claims.

**Track your activity**
Login → My Donations tab shows everything you've posted with live status → My Claims tab shows everything you've reserved.

---

## 📊 Success Metrics (MVP demo scale)

- End-to-end flow (post → browse → reserve → pickup) completes with zero crashes
- Listing appears in Browse Food within 2 seconds of being posted (Firestore real-time listener)
- Supports 100 concurrent listings without visible slowdown
- App is installable as a PWA ("Add to Home Screen") on both Android and iOS Safari/Chrome

---

## 🚫 Out of Scope (for MVP)

- Phone OTP login (Google Sign-In only for MVP)
- Distance-based sorting / map view
- Filters (veg/non-veg, distance)
- Push notifications
- In-app chat
- Cloud Function–driven auto-expiry / auto-release (handled client-side for MVP)
- NGO document verification / trust badges
- AI photo quality checks
- Ratings, CSR certificates, delivery/logistics integration
- Native Android/iOS app (Capacitor wrap)

---

## 🏗️ Development Phases

| Phase | Scope |
|---|---|
| **Phase 0 (this MVP, ~2 hrs)** | Login, Donate, Browse, Reserve, My Donations/Claims, client-side expiry |
| **Phase 1** | Phone OTP, distance sort + filters, Cloud Function auto-expire/auto-release, push notifications |
| **Phase 2** | Capacitor mobile wrap, map view, in-app chat, ratings |
| **Phase 3** | AI photo QC, NGO verification, CSR certificates, delivery integration |

---

## 🔐 Privacy & Safety

- Contact details (phone/email) are **never public** — only revealed to the counterpart after a reservation is confirmed.
- Photo uploads are compressed client-side; no EXIF/location metadata is stored beyond the address field the user explicitly enters.
- Clear in-app disclaimer on the Donate Food form: donors are responsible for food safety; Anndaan is a connection platform, not a food safety guarantor.
- Firestore security rules: a user can only write to donation docs they own (`donor_id == auth.uid`) or reserve/pickup docs they're the counterpart on.

---

## ✅ Definition of Done (MVP)

- [ ] User can sign in with Google
- [ ] User can create a donation with photo, and it appears in Browse Food in real time
- [ ] User can view a listing's detail page and reserve it
- [ ] Reserving reveals both parties' contact info
- [ ] My Donations and My Claims both show correct, live-updating status
- [ ] Expired listings never appear in Browse Food
- [ ] App is deployed to a public Firebase Hosting URL
- [ ] App passes the "Add to Home Screen" PWA install prompt on mobile Chrome

---

## 🎨 Design System

- **Vibe**: warm, trustworthy, community-driven — not corporate/clinical
- **Primary color**: warm green `#2E7D32` (growth, food, sustainability)
- **Accent color**: warm orange `#F57C00` (calls-to-action, "Donate" button)
- **Background**: off-white `#FAFAF7`
- **Typography**: Inter or system-ui, 16px base body, bold 24–28px headers
- **Components**: rounded corners (12px radius cards), soft shadows, large touch targets (min 44px) — built with Tailwind CSS + DaisyUI for pre-built speed
- **Tone of copy**: simple, dignified, zero stigma language ("in need" not "poor"/"needy")
