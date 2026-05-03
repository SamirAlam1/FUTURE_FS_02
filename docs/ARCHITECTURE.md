# Architecture Overview

## System Diagram

```
Browser (port 5173)
       │
       │  /api/* → proxy
       ▼
  Vite Dev Server ──────────────────────► React App (SPA)
       │                                  ├── React Router (client routing)
       │  HTTP /api/*                     ├── ThemeContext (dark/light)
       ▼                                  ├── Lazy-loaded pages
Express Server (port 5000)               └── Sonner toasts
       │
       ├── CORS middleware
       ├── Auth middleware (JWT verify)
       ├── Validation middleware (express-validator)
       ├── Routes → Controllers → Models
       └── Error middleware (central handler)
               │
               ▼
          MongoDB (Mongoose)
          ├── users collection
          └── leads collection
```

---

## Auth Flow

```
Client                           Server
  │                                 │
  │── POST /api/auth/login ────────►│
  │   { email, password }           │── validateLogin middleware
  │                                 │── User.findOne({ email })
  │                                 │── bcrypt.compare(password, hash)
  │◄── { token, user } ────────────│── jwt.sign({ id }, secret, 30d)
  │                                 │
  │── GET /api/leads ─────────────►│ Authorization: Bearer <token>
  │                                 │── protect middleware
  │                                 │── jwt.verify(token)
  │                                 │── req.user = User.findById(id)
  │◄── { success, data: leads } ───│
```

---

## Lead Lifecycle

```
New ──► Contacted ──► Site Visit ──► Converted
  └──────────────────────────────► Lost
```

---

## Data Models

### User
```js
{
  name:      String (required)
  email:     String (unique, required)
  password:  String (hashed, select: false)
  role:      'admin' | 'agent'  (default: 'agent')
  phone:     String
  timestamps: true
}
```

### Lead
```js
{
  name:         String (required)
  phone:        String (required)
  email:        String
  propertyType: '1BHK'|'2BHK'|'3BHK'|'Villa'|'Plot'
  budget:       String
  location:     String
  source:       'Website'|'Instagram'|'Call'|'Referral'|'Social Media'|'Advertisement'|'Walk-in'
  status:       'New'|'Contacted'|'Site Visit'|'Converted'|'Lost'
  notes:        [{ text: String, date: Date }]
  followUps:    [{ date: Date, remark: String }]
  assignedTo:   ObjectId → User
  timestamps: true
}
```

---

## Frontend State Strategy

| State | Where | Why |
|---|---|---|
| JWT token | `localStorage` | Persists across page reloads |
| User profile | `localStorage` | Avoids extra API call on every render |
| Theme | `localStorage` + `<html class>` | Prevents flash of wrong theme |
| Leads list | Component `useState` | Simple, no global state needed |
| Loading/error | Component `useState` | Co-located with the component that uses it |

---

## Security Measures

1. **Passwords** — bcryptjs (salt rounds: 10), never returned in queries (`select: false`)
2. **JWT** — 30-day expiry; verified on every protected request
3. **Validation** — express-validator on all mutation endpoints
4. **CORS** — Whitelist-only; origin must match `CLIENT_URL`
5. **Error messages** — Mongoose validation/cast errors normalised; stack traces only in `development`
