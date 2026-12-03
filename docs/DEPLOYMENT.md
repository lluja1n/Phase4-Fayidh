# Phase 6 – Deployment Guide (Render + MongoDB Atlas)

Fayidh is deployed as **one Render web service**: the Express server answers `/api/...` and also sends the built React app.
Because the front end and the API share one address, there are no CORS problems, and Render gives HTTPS automatically.

## 1. Database – MongoDB Atlas (owner: M2)

1. Create a free account at mongodb.com/atlas → **Create cluster** (M0 free tier).
2. **Database Access** → add a database user (username + a strong password).
3. **Network Access** → **Add IP Address** → `0.0.0.0/0` (Render's IP address changes, so it must be allowed from anywhere; the password still protects the database).
4. **Connect** → **Drivers** → copy the connection string and add the database name `fayidh` before the `?`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/fayidh?retryWrites=true&w=majority`
5. Put it in your own `server/.env` as `MONGODB_URI` and run `npm run seed --prefix server` once to load the demo data and the admin account.

> Never paste the connection string into chats, AI tools, screenshots or commits. If it leaks, change the database user's password in Atlas.

## 2. Web service – Render (owner: M1)

1. Create a free account at render.com and connect GitHub.
2. **New** → **Web Service** → choose the `Phase4-Fayidh` repository, branch `main`.
3. Settings:

   | Setting | Value |
   | --- | --- |
   | Runtime | Node |
   | Build Command | `npm run render-build` |
   | Start Command | `npm start` |
   | Instance type | Free |

4. **Environment** → add these variables (values are typed only in Render, never in the code):

   | Key | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | the Atlas connection string |
   | `JWT_SECRET` | a long random text (different from your local one) |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CLIENT_ORIGIN` | the Render address, e.g. `https://fayidh.onrender.com` |

5. **Create Web Service**. When the log shows `Fayidh API running on port …`, open the Render address.
6. Check `https://<your-app>.onrender.com/api/health` → `{"status":"ok"}`.

Notes:
- The free plan sleeps after ~15 minutes without visitors; the first visit after that takes about a minute. Open the site a few minutes before the presentation.
- Every push to `main` redeploys automatically.

## 3. Production settings already in the code

| Requirement | Where |
| --- | --- |
| Environment variables for secrets | `server/src/config/env.js`, `server/.env.example`; `.env` is git-ignored |
| HTTPS | Provided by Render for every `onrender.com` address |
| CORS | `server/src/app.js` – only `CLIENT_ORIGIN` is allowed |
| Security headers | Helmet in `server/src/app.js` |
| Passwords | Hashed with bcrypt (`server/src/models/User.js`) |
| Login sessions | Signed JWT, checked with the account status on every request (`server/src/middleware/auth.js`) |
| Brute force | Login locked 15 minutes after 5 wrong tries (3 for admin) |
| Minified assets | `vite build` minifies JS and CSS into `dist/` |
| Error messages | No stack traces are sent to users in production (`server/src/middleware/errorHandler.js`) |

## 4. Live testing checklist (owner: M3)

Test on desktop **and** on a phone, and note any problem with its page, steps, and a screenshot.

- [ ] Home, Browse, search, filters, listing details (guest)
- [ ] Organization sign-up → Check Email → activation link → log in
- [ ] Student sign-up (university email) → verify → request
- [ ] Wrong password message; suspended account blocked
- [ ] Create listing with images → edit → remove
- [ ] Purchase request; donation request (business organization is blocked)
- [ ] Seller accepts (stock goes down, contact shown) and rejects with a reason
- [ ] My Requests → cancel a pending request
- [ ] Admin: dashboard, suspend / reactivate, categories, remove listing
- [ ] Refresh any page → still logged in; no broken links
- [ ] Phone: no sideways scrolling, menu opens

## 5. Submission (owners: M5 and everyone)

- Live URL on Blackboard, plus the demo logins (see the README: Demo Accounts – give the admin email, and the admin password only in the Blackboard submission, not in GitHub).
- Short video (M4) showing how to use the site.
- AI Declaration PDF + Evidence ZIP for Phase 6, and the "Phase 6 – Deployment" section appended to `AI_USAGE.md`.
