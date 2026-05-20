# GRE Practice App — Setup Guide

## What was built

A full-stack Next.js app with:
- **Landing page** with pricing tiers
- **Firebase Auth** — email/password + Google sign-in
- **2 free tests** enforced server-side; Stripe payments unlock 10/30/100
- **Test interface** supporting all 7 GRE question types (timed)
- **Results page** with scaled scores (130–170) and full answer review
- **Vercel-ready** build

---

## Step 1 — Firebase setup

1. Go to [Firebase Console](https://console.firebase.google.com/) → project `mock-test-7b534`
2. **Enable Authentication**: Authentication → Sign-in methods → Enable **Email/Password** and **Google**
3. **Enable Firestore**: Firestore Database → Create database (production mode)
4. **Get web app config**: Project Settings → Your apps → Add web app (if not done) → copy the config object
5. **Get service account key**: Project Settings → Service accounts → Generate new private key → download JSON

### Firestore security rules
Go to Firestore → Rules and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    match /attempts/{attemptId} {
      allow read: if request.auth.uid == resource.data.uid;
      allow write: if false; // only server writes
    }
  }
}
```

---

## Step 2 — Create .env.local

Copy `.env.local.example` to `.env.local` and fill in the values:

```
# From Firebase web app config
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=mock-test-7b534.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=mock-test-7b534
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=mock-test-7b534.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234...

# Paste the entire service account JSON on ONE line
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"mock-test-7b534",...}

# From Stripe dashboard → Developers → API keys
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...

# Fill after deploying (see Step 4)
STRIPE_WEBHOOK_SECRET=whsec_...

# Your deployed URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Step 3 — Run locally

```bash
cd gre-app
npm run dev
```

Open http://localhost:3000

---

## Step 4 — Deploy to Vercel

1. Push `gre-app/` to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → import the repo
3. Set **Root Directory** to `gre-app`
4. Add all environment variables from `.env.local` in the Vercel dashboard
5. Deploy

### Set up Stripe webhook (after first deploy)
1. Stripe Dashboard → Developers → Webhooks → Add endpoint
2. URL: `https://YOUR-APP.vercel.app/api/stripe/webhook`
3. Events: select `checkout.session.completed`
4. Copy the **Signing secret** → add as `STRIPE_WEBHOOK_SECRET` in Vercel env vars
5. Redeploy

---

## Pricing tiers

| Plan | Price | Tests |
|------|-------|-------|
| Free | $0 | Tests 1–2 |
| Starter | $5 | Tests 1–10 |
| Standard | $10 | Tests 1–30 |
| Full Access | $20 | All 100 tests |

Buying a higher tier replaces the lower one (cumulative unlock).
