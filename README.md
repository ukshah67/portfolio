# Portfolio Manager

A full-stack Indian equity (NSE/BSE) portfolio management application built with **React, Vite, TypeScript, Tailwind CSS, Express, MongoDB Atlas, and Yahoo Finance**.

**Live Site:** [https://shares.nichecomp.in](https://shares.nichecomp.in)  
**Backend API:** `https://portfolio-backend-6tqz.onrender.com`

## Features
- **Authentication & Role-Based Access**: JWT-based login with `admin` and `user` roles. Users are scoped to their mapped portfolio owner; admins can manage users, reset passwords, and edit owner mappings via the Admin Panel.
- **Multi-Owner Portfolios**: Filter the dashboard and charts across individual portfolio owners or all portfolios combined.
- **Buy, FIFO Sell & Inline Edit**: Record buys/sells (FIFO deduction on sell, with owned-quantity validation), edit quantity/price/date/owner inline, and delete holdings.
- **Live Prices & Caching**: Fetches real-time NSE/BSE quotes via `yahoo-finance2` with fallback chain (`quote()` → `quoteSummary()` → `chart()`), auto-refreshes every 60 seconds, and caches prices in MongoDB Atlas.
- **Interactive Charts**:
  - **Investment Overview**: Invested amount vs. current value bar chart.
  - **Portfolio Performance**: Historical line chart using `yahooFinance.chart()` with `7D`, `30D`, `120D`, and `180D` ranges, purchase event markers, duplicate-intraday deduplication, and toggleable per-stock series.
- **Resilient NSE/BSE Search**: Combines a bundled local database of 22,000+ Indian stocks (`indianStocks.json`) with Yahoo Finance fallback via a crash-proof wrapper that handles validation errors (`FailedYahooValidationError`) and rate limits.
- **Responsive UI**: Zero-overflow layout across desktop (`1440px`), laptop (`1280px`), tablet (`768px–1024px`), and mobile (`375px`) with dedicated card views on mobile, portfolio holder badge above the holdings table, compact side-by-side form/table on `xl:`, and custom **Portfolio Manager** favicon/branding.
- **Automatic Database Reconnect**: Retries MongoDB Atlas connections every 10 seconds on startup failure or disconnect.

## Project Structure
```text
├── client/                  # React + Vite + TypeScript + Tailwind CSS + Recharts
│   ├── index.html           # App title & favicon metadata
│   ├── public/favicon.svg   # Portfolio Manager SVG favicon
│   └── src/
│       ├── components/      # Dashboard, Charts, HoldingsTable, AddHoldingForm, Login, AdminPanel, OwnerSelector
│       ├── context/         # AuthContext, PortfolioContext
│       └── types.ts
└── server/                  # Express + TypeScript + Mongoose + yahoo-finance2
    ├── package.json         # Build compiles TS & copies indianStocks.json to dist/
    └── src/
        ├── index.ts         # API routes, MongoDB reconnect loop, safeYahooSearch
        ├── auth.ts          # JWT middleware & auth/user management routes
        ├── indianStocks.json
        └── models/          # Holding & User Mongoose schemas
```

## Getting Started

### 1. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

**Backend (`server/.env`):**
```env
PORT=3002
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/portfolio-db
JWT_SECRET=<your-strong-secret>
```

**Frontend (`client/.env` — optional for local dev):**
```env
VITE_API_URL=http://localhost:3002
```
*(If omitted, the frontend defaults to `https://portfolio-backend-6tqz.onrender.com`.)*

### 3. Run Development Servers
```bash
# Terminal 1 — Backend (http://localhost:3002)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

### 4. Production Build
```bash
# Backend (compiles TypeScript and copies indianStocks.json into dist/)
cd server
npm run build
npm start

# Frontend (outputs static bundle to client/dist/)
cd client
npm run build
```

## Key API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate user and return 7-day JWT |
| `POST` | `/api/auth/setup-admin` | Public* | Creates initial admin only if none exists |
| `GET` | `/api/auth/users` | Admin | List users (excluding password hashes) |
| `POST` | `/api/auth/register` | Admin | Create a new user mapped to an owner |
| `PUT` | `/api/auth/users/:id` | Admin | Update user password or portfolio owner |
| `GET` | `/api/holdings` | JWT | List holdings (scoped by owner for non-admin) |
| `POST` | `/api/holdings` | JWT | Add a new holding |
| `POST` | `/api/holdings/sell` | JWT | Sell shares using FIFO deduction |
| `PUT` | `/api/holdings/cache-prices` | JWT | Cache live quotes in MongoDB (registered before `/:id`) |
| `PUT` | `/api/holdings/:id` | JWT | Edit an existing holding |
| `DELETE` | `/api/holdings/:id` | JWT | Delete a holding |
| `GET` | `/api/quote/:ticker` | JWT | Fetch live quote with multi-method fallback |
| `GET` | `/api/history` | JWT | Fetch historical daily data via `chart()` |
| `GET` | `/api/search?q=` | JWT | Search Indian NSE/BSE stocks (local DB + Yahoo fallback) |

## Deployment & Troubleshooting
- **Frontend**: Deployed at `shares.nichecomp.in`.
- **Backend**: Deployed on Render (`portfolio-backend-6tqz.onrender.com`). Render free-tier services sleep after 15 minutes of inactivity; the login screen displays a cold-start message if sign-in takes longer than 3 seconds.
- **Database**: Hosted on MongoDB Atlas (M0 free tier).
  - **Login shows `Login failed` (HTTP 500) after ~10–11s**: Check `https://cloud.mongodb.com` — Atlas auto-pauses free M0 clusters after 60 days of inactivity (which removes their DNS SRV record). Click **Resume** on `Cluster0`; the backend will automatically reconnect within 10 seconds once Atlas comes back online.
  - Ensure Atlas **Network Access** allows `0.0.0.0/0` so Render can connect.
