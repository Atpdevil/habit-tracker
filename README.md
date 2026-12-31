# Habit Tracker Book

A two-page square-grid habit tracker journal designed like an open bullet journal spread on your desk, with local file persistence, responsive mobile views (including 90-degree rotated book mode), PDF printing, and optional free multi-device cloud sync via Firebase Auth + Cloud Firestore.

## Features
- **Two-Page Square-Grid Book Layout**: Left and right pages stay aligned row-by-row across the center spine.
- **Left Page**: Editable month title, day numbers (`1–31`), daily **Memorable Moments**, **Monthly Wins**, live **Month Snapshot** stats, and **Notes & Reflection**.
- **Right Page**: Customizable vertical habit headers, interactive square ticking grid, interactive vertical line graph (`Sleep (hrs)` or custom metrics), and vertical **Overall Goal** margin.
- **Customization**: Multiple pens/pencils paired with ink colors, 8 fonts, 6 book/paper themes, 4 grid styles, and inline-editable headings.
- **Mobile & Print Ready**: Includes 90-degree `Rotate` mode, `Left` / `Right` single-page views, `Zoom`, and single-page landscape PDF printing.
- **Persistence & Sync**:
  - **Local (`npm start`)**: Saves automatically to `data/journal.json`, and reads Firebase config from gitignored `firebase-config.local.json` or environment variables.
  - **Vercel**: Reads Firebase config from Vercel Environment Variables via `api/firebase-config.js` (keeping API keys out of GitHub), saves in browser `localStorage`, and syncs across laptop & mobile per user via Firebase Auth + Cloud Firestore.

## Run Locally
Double-click `start.bat` or run:
```bash
npm start
```
Then open `http://127.0.0.1:3456` (for LAN mobile testing, run with `HOST=0.0.0.0`).

## Vercel + Firebase Setup
1. In **Vercel Dashboard → Project Settings → Environment Variables**, add:
   - `FIREBASE_API_KEY`
   - `FIREBASE_AUTH_DOMAIN`
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_STORAGE_BUCKET`
   - `FIREBASE_MESSAGING_SENDER_ID`
   - `FIREBASE_APP_ID`
2. In **Firebase Console**:
   - **Authentication → Sign-in method**: Enable **Google** and **Email/Password**.
   - **Authentication → Settings → Authorized domains**: Add your Vercel domain (e.g. `your-app.vercel.app`).
   - **Firestore Database → Rules**: Paste the contents of `firestore.rules` and click **Publish**.
