# Technical Requirements Document — Anndaan

Optimized for **AI coding tools** (Claude Code, Cursor, v0, Bolt) and a **sub-2-hour solo build**.

---

## 📄 Document Overview

Backend: Firebase (Auth + Firestore + Storage). Frontend: Vite + React + Tailwind + DaisyUI. Zero custom server, zero Cloud Functions in MVP — every piece of logic that would need a backend function is done as a client-side query filter instead, to keep the build to one deployable app.

---

## 🏛️ System Architecture

```
        ┌─────────────────────────────┐
        │   React (Vite) Web App      │
        │  Browse / Donate / Detail /  │
        │  My Donations / My Claims    │
        └──────────────┬───────────────┘
                        │ Firebase SDK (client-side, no custom API server)
        ┌───────────────┼────────────────┐
        ▼               ▼                ▼
  Firebase Auth   Firestore DB     Firebase Storage
  (Google Sign-In) (users, donations) (donation photos)
                        │
                        ▼
              Firebase Hosting
             (public deploy URL,
              PWA-installable)
```

No custom backend server. The React app talks directly to Firebase via the client SDK — this is what makes a 2-hour build realistic.

---

## 🛠️ Technology Stack

| Component | Technology | Why This Choice |
|---|---|---|
| Frontend framework | **Vite + React 18** | Fastest possible scaffold + HMR; skips Next.js SSR/routing complexity you don't need for an MVP with no SEO requirement |
| Styling | **Tailwind CSS + DaisyUI** | DaisyUI gives pre-built button/card/modal/tab components out of the box — no custom CSS needed, huge time saver |
| Routing | **react-router-dom v6** | Standard, AI tools know it well, 5 routes total |
| Auth | **Firebase Auth — Google Sign-In provider** | One line to wire up, zero OTP/SMS cost or setup, works instantly in browser |
| Database | **Firestore** | Real-time listeners are a natural fit for live status (Available → Reserved → Picked Up); no schema migrations to write |
| File storage | **Firebase Storage** | Direct client upload SDK, no server upload endpoint to write |
| Image compression | **browser-image-compression** (npm) | Compresses photo client-side before upload — 3 lines of code, keeps uploads fast |
| Hosting/Deploy | **Firebase Hosting** | `firebase deploy` — one command, free tier, PWA-ready |
| PWA | **vite-plugin-pwa** | Auto-generates manifest + service worker for "Add to Home Screen" |
| State management | **React Context + Firestore `onSnapshot` listeners** | No Redux/Zustand needed — Firestore's real-time listeners *are* your state sync |

**All packages, exact install command:**
```bash
npm create vite@latest anndaan -- --template react
cd anndaan
npm install firebase react-router-dom browser-image-compression
npm install -D tailwindcss postcss autoprefixer daisyui vite-plugin-pwa
npx tailwindcss init -p
```

---

## 🗄️ Database Schema (Firestore)

### Collection: `users`
| Field | Type | Notes |
|---|---|---|
| `id` | string | = Firebase Auth `uid`, doc ID |
| `name` | string | From Google profile |
| `email` | string | From Google profile |
| `phone` | string | Optional, added on first donate/reserve if collected |
| `address` | string | Default address, editable per listing |
| `lat` / `lng` | number | Nullable, Phase 1 |
| `created_at` | timestamp | Server timestamp on first login |

### Collection: `donations`
| Field | Type | Notes |
|---|---|---|
| `id` | string | Auto-generated doc ID |
| `donor_id` | string | References `users.id` |
| `food_name` | string | Max 60 chars |
| `photo_url` | string | Firebase Storage download URL |
| `quantity` | string | e.g. `"Serves 10"` |
| `expiry_time` | timestamp | Used to filter Browse Food query |
| `address` | string | Pickup location text |
| `lat` / `lng` | number | Nullable, Phase 1 |
| `veg_flag` | boolean | true = veg |
| `status` | string | `"available"` \| `"reserved"` \| `"picked_up"` \| `"cancelled"` |
| `reserved_by` | string \| null | References `users.id` |
| `reserved_at` | timestamp \| null | Drives 30-min client-side timeout check |
| `created_at` | timestamp | Server timestamp, used for Browse sort |

**Firestore Security Rules (exact):**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /donations/{donationId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
                     && request.resource.data.donor_id == request.auth.uid;
      allow update: if request.auth != null
                     && (resource.data.donor_id == request.auth.uid
                         || request.auth.uid == request.resource.data.reserved_by
                         || request.auth.uid == resource.data.reserved_by);
    }
  }
}
```

---

## 🔌 API Design (client SDK calls, not REST — logical operations)

| Operation | Firestore Call | Purpose |
|---|---|---|
| Login | `signInWithPopup(auth, GoogleAuthProvider)` | Auth |
| Create donation | `addDoc(collection(db,'donations'), {...})` | Donate Food |
| Browse listings | `onSnapshot(query(donationsRef, where('status','==','available'), where('expiry_time','>', Timestamp.now()), orderBy('created_at','desc')))` | Browse Food, real-time |
| View one listing | `onSnapshot(doc(db,'donations', id))` | Listing Detail |
| Reserve | `updateDoc(donationRef, {status:'reserved', reserved_by: uid, reserved_at: serverTimestamp()})` | Reserve flow |
| Mark picked up | `updateDoc(donationRef, {status:'picked_up'})` | Close loop |
| Cancel | `updateDoc(donationRef, {status:'cancelled'})` | Donor cancels |
| My Donations | `onSnapshot(query(donationsRef, where('donor_id','==',uid)))` | My Donations tab |
| My Claims | `onSnapshot(query(donationsRef, where('reserved_by','==',uid)))` | My Claims tab |
| Upload photo | `uploadBytes(storageRef, compressedFile)` → `getDownloadURL()` | Donate Food photo |

*Note on required composite index:* the Browse Food query (`status ==` + `expiry_time >` + `orderBy created_at`) needs a Firestore composite index — Firebase will show a one-click "Create Index" link in the console the first time you run it locally. Click it before demoing.

---

## 🔒 Security & Rate Limiting

- Contact info (`phone`, `email`) is stored on the `users` doc, never on the public `donations` doc — the app fetches the counterpart's user doc **only after** `reserved_by` is set on a donation the current user owns or has reserved.
- Firestore security rules (above) are the only rate-limiting/auth layer needed for MVP scale — no custom backend to secure.
- Firebase Storage rules: only authenticated users can upload; max file size 5MB enforced client-side pre-compression.

---

## 🤖 AI Integration

None in MVP. Phase 3 candidate: AI-based photo quality check (flag spoiled food) — would use a vision model (e.g. Claude with image input) called from a Cloud Function on upload.

---

## 🚀 Deployment Strategy

1. `firebase login` → `firebase init hosting` (select existing Firebase project, public dir = `dist`)
2. `npm run build`
3. `firebase deploy --only hosting`
4. Share the resulting `https://<project-id>.web.app` URL — installable as PWA immediately, no app store needed

---

## ⚡ Performance Requirements

- Browse Food list loads within 2 seconds on a normal connection (Firestore real-time listener + Vite's small bundle size)
- Photo uploads compressed to <500KB client-side before upload
- Lighthouse PWA score target: installable, works offline for previously-loaded listings (via `vite-plugin-pwa` default caching)
- Supports 100 concurrent listings with no visible slowdown (well within Firestore free tier limits)

---

## 💰 Cost Estimate (Firebase Spark/free tier)

| Users | Estimated Cost |
|---|---|
| 100 | $0/month — comfortably within Spark free tier (50K reads, 20K writes/day) |
| 1,000 | $0–5/month — likely still free tier or low Blaze pay-as-you-go |
| 10,000 | ~$20–50/month on Blaze plan — mainly Firestore reads; consider adding pagination/caching at this scale |

---

## ✅ Development Checklist (day-by-day → here, minute-by-minute for the 2-hr build)

| Time | Task |
|---|---|
| 0:00–0:15 | Vite + React scaffold, Tailwind + DaisyUI install, Firebase project created, SDK config wired |
| 0:15–0:30 | Google Sign-In auth flow + `users` doc auto-create on first login |
| 0:30–0:55 | Donate Food form (all fields) + photo compression + Storage upload + Firestore doc create |
| 0:55–1:25 | Browse Food list (real-time query) + Listing Detail page + Reserve button logic |
| 1:25–1:45 | My Donations + My Claims tabs (filtered queries, status badges, Mark Picked Up / Cancel buttons) |
| 1:45–1:55 | Firestore security rules + Storage rules deployed |
| 1:55–2:00 | `npm run build` + `firebase deploy`, smoke-test the live URL |

---

## 🏁 Technical Success Criteria

- [ ] `firebase deploy` completes with no errors
- [ ] A donation posted on one browser tab appears in another tab's Browse Food within 2 seconds (real-time listener working)
- [ ] Reserving a listing correctly locks it (`status` flips, second user can't also reserve it)
- [ ] Firestore security rules block a user from editing another user's donation directly (test via console)
- [ ] Live PWA install prompt appears on mobile Chrome
