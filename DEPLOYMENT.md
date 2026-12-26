# Poseiden Edits — Deployment Guide

This repository contains a production full-stack architecture:
- `/client` — React 18 + Vite + Tailwind CSS + Framer Motion + Three.js (`@react-three/fiber`, `@react-three/drei`)
- `/server` — Node.js + Express + Helmet + CORS + Rate Limiting + Express Validator + Nodemailer
- `/api/index.js` — Vercel Serverless Function wrapper for `/server/index.js`

---

## 1. Gmail SMTP App Password Setup (Required for Contact Form)

Never commit `.env` files to Git. To send enquiries to `sajilsharon79@gmail.com` via Gmail SMTP:
1. Open your Google Account → **Security** → enable **2-Step Verification**.
2. Search for **App passwords** in Google Account Security.
3. Generate a 16-character App Password (select **Mail** / **Other**).
4. Copy the 16-character password (no spaces) into `SMTP_PASS`.

---

## 2. Local Development

### Start the Backend (`/server`)
```bash
cd server
cp .env.example .env
# Edit .env with your SMTP_USER, SMTP_PASS, CONTACT_TO=sajilsharon79@gmail.com
npm install
npm run dev
```
The API runs on `http://localhost:5000` (`GET /api/health`, `GET /api/portfolio`, `POST /api/contact`).

### Start the Frontend (`/client`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Vite runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

---

## 3. Option A — All-in-One Deployment on Vercel

The root `vercel.json` builds `/client` to `client/dist` and exposes `/api/*` via `api/index.js`.

1. Push this repository to GitHub.
2. Import the repository in **Vercel Dashboard** → **Add New Project**.
3. Keep the root directory as `.` (Vercel reads `vercel.json` automatically).
4. Add **Environment Variables** in Vercel Project Settings:
   - `SMTP_USER` = your Gmail address
   - `SMTP_PASS` = your 16-char Gmail App Password
   - `CONTACT_TO` = `sajilsharon79@gmail.com`
   - `CLIENT_URL` = `https://your-project.vercel.app`
5. Deploy! Both the React app and `/api/health`, `/api/portfolio`, `/api/contact` will run on your Vercel domain.

*(Note: When frontend and backend share the same Vercel origin, `VITE_API_URL` can be left unset/empty so requests hit `/api/...` cleanly.)*

---

## 4. Option B — Frontend on Vercel + Backend on Render or Railway

### Step 1: Deploy Backend (`/server`) to Render or Railway
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `PORT` = `5000` (Render/Railway may inject `PORT` automatically)
  - `SMTP_USER` = your Gmail address
  - `SMTP_PASS` = your 16-char Gmail App Password
  - `CONTACT_TO` = `sajilsharon79@gmail.com`
  - `CLIENT_URL` = `https://your-frontend-domain.vercel.app` (comma-separated if you also have a custom domain, e.g. `https://poseidenedits.com,https://www.poseidenedits.com`)

### Step 2: Deploy Frontend (`/client`) to Vercel
- **Root Directory**: `client`
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**:
  - `VITE_API_URL` = `https://your-backend-service.onrender.com` (no trailing slash)

### Step 3: Verify CORS & Health
1. Visit `https://your-backend-service.onrender.com/api/health` → expect `{ "status": "ok" }`.
2. Visit `https://your-backend-service.onrender.com/api/portfolio` → expect JSON portfolio items.
3. Submit a test enquiry on the deployed frontend and confirm delivery to `sajilsharon79@gmail.com`.
