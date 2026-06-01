# DAB Enterprise — Full-Stack (React + Express + MongoDB)

A complete business management system for DAB Enterprise Ltd.

```
dab-enterprise/
  ├─ backend/    Node.js + Express + Mongoose  (REST API, MVC)
  └─ frontend/   React 18 + Vite + Tailwind v4 (consumes the API)
```

No Supabase, no TypeScript — pure JavaScript on both sides.

---

## Quick start (run both apps)

You need: **Node.js 18+** and **MongoDB** (local install OR a free MongoDB Atlas cluster).

### 1. Backend

```bash
cd backend
cp .env.example .env          # then edit MONGO_URI and JWT_SECRET
npm install
npm run dev                   # http://localhost:5000
```

`.env` example:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/dab_enterprise
JWT_SECRET=replace-this-with-a-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

### 2. Frontend

In a **second terminal**:

```bash
cd frontend
cp .env.example .env          # default points to http://localhost:5000/api
npm install
npm run dev                   # http://localhost:5173
```

Open <http://localhost:5173>.

---

## Using the app

1. Open the app and click **Get started** → you land on the auth page.
2. Click **Sign up**, fill in your name, email, password, and pick a **Role**:
   - **Administrator** — full access (users, products, sales, reports, everything)
   - **Sales Manager** — customers + sales
   - **Store Keeper** — products + categories + purchases (stock-in)
3. After "Account created — please sign in", switch to the **Sign in** tab and log in with the email + password you just used.
4. You arrive on the dashboard. The sidebar only shows pages your role is allowed to use.

There is **no pre-seeded data and no default accounts** — every user signs up with the details they choose.

> ℹ️ Anyone can sign up as Administrator from the public form. If you want to lock that down for a production deployment, edit `backend/src/controllers/authController.js` and restrict which role new signups may pick (e.g. force `store_keeper` and let an existing admin promote users from the Employees page).

---

## Backend overview (MVC)

```
backend/src/
  config/        db.js                    – MongoDB connection
  models/        Mongoose schemas         – User, Category, Product, Customer, Sale, Purchase
  controllers/   request handlers / logic – auth, user, category, product, customer, sale, purchase, report
  routes/        Express routers          – one file per resource, mapped to controllers
  middleware/    protect (JWT) + authorize(role…) + error handler
  utils/         JWT + reference-number helpers
  server.js      Express app entry
```

### REST endpoints

All routes except `/auth/register`, `/auth/login`, `/auth/roles`, and `/health` require:
```
Authorization: Bearer <token-returned-by-login>
```

| Method | Path | Who can call it |
|---|---|---|
| POST | `/api/auth/register` | public (does NOT log you in) |
| POST | `/api/auth/login` | public (returns JWT) |
| GET  | `/api/auth/me` | any logged-in user |
| GET  | `/api/auth/roles` | public (list of allowed roles) |
| CRUD | `/api/users` | administrator |
| CRUD | `/api/categories` | administrator / store_keeper |
| CRUD | `/api/products` | administrator / store_keeper |
| GET  | `/api/products/low-stock` | any logged-in |
| CRUD | `/api/customers` | administrator / sales_manager |
| GET/POST | `/api/sales` | administrator / sales_manager |
| GET/POST | `/api/purchases` | administrator / store_keeper |
| GET  | `/api/reports/overview` | any logged-in |
| GET  | `/api/reports/daily-revenue?days=30` | any logged-in |
| GET  | `/api/reports/top-products` | any logged-in |

Stock is decremented automatically when a sale is created, and incremented when a purchase is recorded.

---

## Frontend overview

```
frontend/src/
  pages/        Landing, Auth, DashboardLayout + Overview/Products/Categories/Customers/Sales/Purchases/Employees/Reports
  components/ui Button, Card, Field, Modal, Tabs, Table
  lib/          api.js (Axios + JWT interceptor), auth.jsx (AuthProvider, useAuth)
  styles.css    Tailwind v4 + design tokens (navy / emerald / gold theme)
  App.jsx       React Router v6 routes (public + protected)
  main.jsx      Entry point
```

The Axios client in `src/lib/api.js` reads the JWT from `localStorage` and attaches it to every request. On `401` it clears the token and bounces you back to `/auth`.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `DB connection failed` on `npm run dev` | Make sure MongoDB is running, or paste an Atlas connection string into `backend/.env`. |
| Frontend shows network errors | Confirm the backend is running on port 5000 and `frontend/.env` has `VITE_API_URL=http://localhost:5000/api`. |
| `CORS` error | Set `CLIENT_ORIGIN=http://localhost:5173` in `backend/.env` and restart the backend. |
| Want to reset everything | Drop the MongoDB database: `mongosh dab_enterprise --eval "db.dropDatabase()"`. |

---

## Tech stack

- **Backend**: Node.js, Express 4, Mongoose 8, JSON Web Tokens, bcryptjs, CORS, morgan
- **Frontend**: React 18 (JSX), Vite, Tailwind CSS v4, React Router v6, Axios, Recharts, lucide-react, sonner
- **Database**: MongoDB (local or Atlas)
