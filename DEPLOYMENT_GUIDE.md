# 🚀 45-Day Family Challenge — Deployment Guide

## What you have
A full React app with:
- Email/password login (Firebase Auth)
- Real-time data sync (Firestore)
- Family leaderboard view
- Deployable to Vercel (free)

---

## STEP 1 — Set up Firebase (5 min)

1. Go to https://console.firebase.google.com
2. Click **"Add project"** → name it "family-challenge" → Create
3. In the project, click **"Build" → "Authentication"**
   - Click **"Get started"**
   - Enable **"Email/Password"** provider → Save
4. Click **"Build" → "Firestore Database"**
   - Click **"Create database"**
   - Choose **"Start in production mode"** → pick your region → Done
5. Click the **gear icon ⚙️** → **"Project settings"**
   - Scroll to **"Your apps"** → click **"</>"** (Web)
   - Register app name: "family-challenge-web" → Register
   - **COPY the firebaseConfig object** — you'll need it next

---

## STEP 2 — Add your Firebase config (2 min)

Open the file: `src/firebase.js`

Replace all the `"REPLACE_WITH_YOUR_..."` values with
the real values from your Firebase project settings.

Example:
```js
const firebaseConfig = {
  apiKey: "AIzaSyAbc123...",
  authDomain: "family-challenge.firebaseapp.com",
  projectId: "family-challenge-abc123",
  storageBucket: "family-challenge-abc123.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

---

## STEP 3 — Set Firestore Security Rules (2 min)

1. In Firebase Console → **Firestore → Rules tab**
2. Replace everything with the contents of `firestore.rules`
3. Click **Publish**

---

## STEP 4 — Deploy to Vercel (5 min)

### Option A: Via GitHub (recommended)
1. Create a free account at https://github.com (if you don't have one)
2. Create a new repository named "family-challenge"
3. Upload all the files from this folder to that repo
4. Go to https://vercel.com → Sign up with Google → **"Add New Project"**
5. Import your GitHub repo → Click **Deploy**
6. Vercel gives you a live URL like: `family-challenge.vercel.app` ✅

### Option B: Via Vercel CLI
```bash
npm install -g vercel
cd family-challenge
npm install
vercel
```
Follow the prompts — it deploys automatically.

---

## STEP 5 — Share with family!

Send your family the Vercel URL (e.g. `family-challenge.vercel.app`)

Each person:
1. Opens the link on their phone or computer
2. Taps **"Sign up"**
3. Enters their name, email, and a password
4. Picks their tier and starts logging!

You can see each other's progress in the **👨‍👩‍👧 Family** tab.

---

## Costs
- Firebase: **FREE** (Spark plan covers this easily)
- Vercel: **FREE** (Hobby plan)
- Total: **$0/month** 🎉

---

## Need help?
If you get stuck on any step, come back to Claude and say
"I'm on Step X of the deployment guide" and I'll walk you through it!
