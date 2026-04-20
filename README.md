# 💪 AMGYM – Gym Management System

> **Full-stack gym management platform:** Node.js backend · React admin dashboard · React Native mobile app

---

## 📁 Project Structure

```
AMGYM/
├── backend/            ← Node.js + Express + PostgreSQL API
├── admin-dashboard/    ← React + Vite admin web app
├── mobile/             ← React Native (Expo) Android app
└── docs/               ← API documentation
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install

# Copy and fill your environment variables
copy .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgresql://user:pass@ep-xxx.us-east-1.aws.neon.tech/amgym?sslmode=require
JWT_SECRET=your_secret_here
ADMIN_EMAIL=admin@amgym.com
ADMIN_PASSWORD=Admin@123
MSG91_API_KEY=your_msg91_key
MSG91_SENDER_ID=AMGYM
```

```bash
npm run dev       # Starts on http://localhost:5000
```

### 2. Admin Dashboard

```bash
cd admin-dashboard
npm install
npm run dev       # Starts on http://localhost:5173
```

Login with your `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.

### 3. Mobile App

```bash
cd mobile
npm install
npx expo start    # Scan QR with Expo Go on Android
```

**To build APK:**
```bash
npm install -g eas-cli
eas login
eas build --platform android
```

---

## 🗄️ Database (Neon)

1. Go to [neon.tech](https://neon.tech) → Create free account
2. Create project → Copy connection string
3. Paste into `DATABASE_URL` in `backend/.env`
4. Schema is auto-applied on first server start ✅

---

## 📡 API Reference

| Method | Endpoint              | Auth | Description |
|--------|-----------------------|------|-------------|
| POST   | `/auth/login`         | ❌   | Admin login → JWT |
| GET    | `/auth/verify`        | ✅   | Verify token |
| GET    | `/members`            | ✅   | List/search members |
| POST   | `/members`            | ✅   | Add member |
| PUT    | `/members/:id`        | ✅   | Update member |
| GET    | `/members/export/csv` | ✅   | Download CSV |
| GET    | `/payments`           | ✅   | List payments + filter |
| POST   | `/payments`           | ✅   | Record payment + extend + SMS |
| GET    | `/payments/export/csv`| ✅   | Download CSV |
| GET    | `/dashboard-stats`    | ✅   | Stats + chart data |

**Auth header:** `Authorization: Bearer <token>`

---

## 📱 SMS (MSG91)

1. Register at [msg91.com](https://msg91.com)
2. Get API Key from dashboard
3. Create a sender ID (e.g., `AMGYM`)
4. Set `MSG91_API_KEY` and `MSG91_SENDER_ID` in `.env`

> Without API key, SMS module runs in **mock mode** (logs to console only).

---

## 🏗️ Business Logic

| Plan      | Duration |
|-----------|----------|
| Monthly   | 30 days  |
| Quarterly | 90 days  |
| Yearly    | 365 days |

- **Status**: `Active` if `end_date >= today`, else `Expired`
- **Payment**: extends from `end_date` (or today if expired) by plan duration
- **SMS**: sent automatically on payment confirmation
- **Expiry reminder**: cron job runs daily 9 AM IST, sends SMS 2 days before expiry

---

## ☁️ Deployment

### Backend on Render.com
1. Push `backend/` to GitHub
2. Create Web Service on [render.com](https://render.com)
3. Add all env vars from `.env`
4. Deploy — auto runs `node server.js`

### Admin Dashboard on Vercel
1. Push `admin-dashboard/` to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Set `VITE_API_URL=https://your-render-url.onrender.com`

---

## ✨ Features

- [x] JWT authentication
- [x] Add / list / update members
- [x] Auto end_date calculation
- [x] Payment recording (Cash / UPI / Card)
- [x] Membership auto-extension on payment
- [x] MSG91 SMS integration
- [x] Expiry reminder cron (2 days before)
- [x] Admin dashboard with revenue charts
- [x] Search + filter members (Active / Expired)
- [x] CSV export (members + payments)
- [x] React Native Android app
- [x] Dark gym theme (Black + Yellow)
