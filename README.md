# 🏠 Estate CRM — MERN Stack

A full-featured real-estate lead management CRM built with **MongoDB · Express · React · Node.js**.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Auth | Register · Login · JWT · Protected routes |
| 👥 Leads | Full CRUD · Search · Filter · Pagination |
| 📊 Dashboard | Live stats · Charts · Recent activity |
| 📈 Analytics | Monthly trends · Source & property distribution |
| 📝 Notes | Add notes to each lead via dedicated API |
| 🔔 Follow-ups | Track follow-up history |
| 🌙 Dark mode | Persisted theme toggle |
| 📱 Responsive | Mobile-first, fully responsive layout |

---

## 🗂️ Project Structure

```
mern-crm/
├── backend/              # Node.js + Express REST API
│   ├── config/           # DB connection
│   ├── controllers/      # Route handlers (MVC)
│   ├── middleware/        # Auth, validation, error handling
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routers
│   ├── utils/            # asyncHandler helper
│   ├── app.js            # Express app config
│   └── server.js         # Entry point
│
├── frontend/             # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/   # Reusable UI + layout components
│   │   ├── context/      # ThemeContext
│   │   ├── hooks/        # Custom hooks (useAuth)
│   │   ├── lib/          # API client + utils
│   │   ├── pages/        # Route pages
│   │   └── styles/       # Global CSS + Tailwind
│   └── vite.config.ts
│
└── docs/                 # Additional documentation
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)

### 1 · Backend

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET

npm run dev        # Starts on http://localhost:5000
```

### 2 · Frontend

```bash
cd frontend
npm install
npm run dev        # Starts on http://localhost:5173
```

> The Vite dev server proxies `/api/*` → `http://localhost:5000` automatically.

---

## 🔌 API Endpoints

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login & get JWT |
| GET | `/api/auth/me` | Private | Get profile |
| PUT | `/api/auth/profile` | Private | Update name/phone |
| PUT | `/api/auth/password` | Private | Change password |
| GET | `/api/leads` | Private | List leads (filter/sort/paginate) |
| POST | `/api/leads` | Private | Create lead |
| GET | `/api/leads/:id` | Private | Get single lead |
| PUT | `/api/leads/:id` | Private | Update lead |
| DELETE | `/api/leads/:id` | Private | Delete lead |
| POST | `/api/leads/:id/notes` | Private | Add note |
| POST | `/api/leads/:id/followups` | Private | Add follow-up |
| GET | `/api/dashboard/stats` | Private | Live counters |
| GET | `/api/dashboard/analytics` | Private | Charts data |

---

## 🐛 Bugs Fixed (vs original repo)

1. `react` / `react-dom` moved from `peerDependencies` (optional) → `dependencies` so they actually install
2. `Signup.tsx` — replaced hardcoded `fetch('http://localhost:5000/...')` with `authApi.register()`
3. `Leads.tsx` — delete filter now uses `_id` (MongoDB field) instead of `id`
4. `LeadDetails.tsx` — notes now use the dedicated `POST /leads/:id/notes` endpoint instead of `PUT` which replaced all notes
5. `api.ts` — added missing `addNote` and `addFollowUp` methods
6. `Navbar.tsx` — outside-click properly closes the profile dropdown (the `profileRef` was declared but never used)
7. `Settings.tsx` — now loads and saves real user data from the API (was fully static)
8. `mockData.ts` `Lead.notes` — was typed as `string`; corrected to `{ text: string; date: string }[]`
9. `vite.config.ts` — explicit `server.port: 5173` + `/api` proxy configured
10. Backend `.env` — `.env.example` provided (no `.env` existed; server crashed on start)
11. Backend CORS — origin comparison now robust (handles array vs `'*'`)
12. Backend `validationMiddleware` — added `validateLogin` middleware (was missing)

---

## 🛠️ Tech Stack

**Frontend**: React 18 · TypeScript · Vite · Tailwind CSS v3 · Recharts · Sonner · React Router v6  
**Backend**: Node.js · Express 5 · Mongoose · JWT · bcryptjs · express-validator  
**Database**: MongoDB

---

## 📄 License

MIT
