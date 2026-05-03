# Estate CRM — Frontend

React 18 + Vite + TypeScript SPA.

## Tech Stack

| Package | Purpose |
|---|---|
| react 18 | UI framework |
| react-router-dom v6 | Client-side routing |
| tailwindcss v3 | Utility-first CSS |
| recharts | Charts & graphs |
| sonner | Toast notifications |
| lucide-react | Icons |
| clsx + tailwind-merge | Conditional class merging |

---

## Setup

```bash
npm install
npm run dev    # http://localhost:5173
```

> Requires the backend running on port 5000. The Vite dev server
> automatically proxies `/api/*` → `http://localhost:5000`.

---

## File Structure

```
frontend/src/
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx        # Top bar with dark mode + profile menu
│   │   ├── Sidebar.tsx       # Collapsible nav sidebar
│   │   └── ProtectedRoute.tsx# Redirects to /login if no JWT
│   └── ui/
│       ├── StatCard.tsx      # KPI card widget
│       └── LoadingSpinner.tsx # Centered spinner + button variant
├── context/
│   └── ThemeContext.tsx      # Dark/light mode context + hook
├── hooks/
│   └── useAuth.ts            # Token + user state + login/logout helpers
├── lib/
│   ├── api.ts                # All fetch wrappers + TypeScript types
│   └── utils.ts              # cn(), formatDate(), STATUS_COLORS
├── pages/
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── Dashboard.tsx
│   ├── Leads.tsx             # Table + mobile cards + search/filter
│   ├── AddLead.tsx           # Create + edit (shared component)
│   ├── LeadDetails.tsx       # Full lead view + notes + follow-ups
│   ├── Analytics.tsx         # Charts page
│   └── Settings.tsx          # Profile + password + notifications
├── styles/
│   └── index.css             # Tailwind directives + component classes
├── App.tsx                   # Router + layout + lazy loading
└── main.tsx                  # Entry point
```

---

## Routes

| Path | Page | Auth |
|---|---|---|
| `/login` | Login | Public |
| `/signup` | Signup | Public |
| `/` | Dashboard | Protected |
| `/leads` | Leads list | Protected |
| `/leads/:id` | Lead details | Protected |
| `/add-lead` | Add lead | Protected |
| `/edit-lead/:id` | Edit lead | Protected |
| `/analytics` | Analytics | Protected |
| `/settings` | Settings | Protected |

---

## Key Design Decisions

- **Proxy** — Vite proxies `/api` so the frontend never hardcodes `localhost:5000`
- **Lazy loading** — All pages are `React.lazy()` loaded, improving initial bundle size
- **`_id` vs `id`** — All MongoDB document IDs are accessed as `_id` (bug fix from original)
- **Dedicated note endpoint** — Notes use `POST /leads/:id/notes`, not a full `PUT` (preserves existing notes)
- **Theme** — `dark` class applied to `<html>` so all Tailwind `dark:` utilities work
- **Outside-click** — Profile dropdown closes on outside click via `mousedown` listener on `document`

---

## Available Scripts

```bash
npm run dev       # Start dev server (port 5173)
npm run build     # Production build (type-check → bundle)
npm run preview   # Preview production build locally
```
