# Estate CRM — Backend

Node.js + Express REST API using MVC architecture.

## Tech Stack

| Package | Purpose |
|---|---|
| express 5 | HTTP framework |
| mongoose | MongoDB ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT auth |
| express-validator | Request validation |
| cors | Cross-origin requests |
| morgan | HTTP request logger |
| dotenv | Environment variables |
| nodemon | Dev auto-restart |

---

## Setup

```bash
npm install
cp .env.example .env   # then edit MONGO_URI and JWT_SECRET
npm run dev            # http://localhost:5000
```

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://localhost:27017/estate-crm` |
| `JWT_SECRET` | JWT signing secret | `some_long_random_string` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |

---

## File Structure

```
backend/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # register, login, getMe, updateProfile, changePassword
│   ├── leadController.js      # CRUD + notes + follow-ups
│   └── dashboardController.js # stats + analytics aggregations
├── middleware/
│   ├── authMiddleware.js      # JWT protect + role authorize
│   ├── errorMiddleware.js     # Central error handler
│   └── validationMiddleware.js# express-validator rules
├── models/
│   ├── User.js                # name, email, password (hashed), role, phone
│   └── Lead.js                # lead fields + notes[] + followUps[]
├── routes/
│   ├── authRoutes.js
│   ├── leadRoutes.js
│   └── dashboardRoutes.js
├── utils/
│   └── asyncHandler.js        # Wraps async controllers
├── app.js                     # Express app config
├── server.js                  # Entry point
└── .env.example
```

---

## API Reference

### Auth

```
POST  /api/auth/register    { name, email, password, role? }
POST  /api/auth/login       { email, password }
GET   /api/auth/me          [JWT required]
PUT   /api/auth/profile     { name, phone } [JWT required]
PUT   /api/auth/password    { currentPassword, newPassword } [JWT required]
```

### Leads

```
GET    /api/leads                     [JWT] ?search=&status=&sort=&page=&limit=
POST   /api/leads                     [JWT] { name, phone, email?, propertyType, budget, location, source?, status? }
GET    /api/leads/:id                 [JWT]
PUT    /api/leads/:id                 [JWT] (any lead field)
DELETE /api/leads/:id                 [JWT]
POST   /api/leads/:id/notes           [JWT] { text }
POST   /api/leads/:id/followups       [JWT] { date, remark }
```

### Dashboard

```
GET /api/dashboard/stats              [JWT] → live counters
GET /api/dashboard/analytics          [JWT] → aggregated charts data
```

---

## Error Response Format

```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

## Success Response Format

```json
{
  "success": true,
  "data": { ... }
}
```
