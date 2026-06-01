# DAB Enterprise — Backend (Node.js · Express · MongoDB)

REST API for the DAB Enterprise business-management system, built with a clean MVC layout.

```
backend/src/
  config/        db.js                    – MongoDB connection
  models/        User, Category, Product, Customer, Sale, Purchase
  controllers/   auth, user, category, product, customer, sale, purchase, report
  routes/        one Express router per resource
  middleware/    protect (JWT) · authorize(role…) · error handler
  utils/         JWT + reference-number helpers
  server.js      Express app entry
```

## Setup

```bash
cd backend
cp .env.example .env       # edit MONGO_URI + JWT_SECRET
npm install
npm run dev                # http://localhost:5000  (auto-reload)
npm start                  # production
```

Required env vars (`.env`):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/dab_enterprise
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

## Authentication flow

1. `POST /api/auth/register` — body `{ fullName, email, password, role }` where role is one of:
   `administrator`, `sales_manager`, `store_keeper`.
   The server creates the account and returns a success message. **No token is returned** —
   the user must log in next.
2. `POST /api/auth/login` — body `{ email, password }`. Returns the user + a JWT.
3. Send the JWT on every protected request:
   ```
   Authorization: Bearer <token>
   ```

> The signup form is public, so any visitor can create an Administrator account. If you want
> stricter control in production, edit `controllers/authController.js` to force a default role
> (e.g. `store_keeper`) and promote users via the Employees screen instead.

## Endpoints

| Method | Endpoint                              | Allowed roles                  |
|--------|---------------------------------------|--------------------------------|
| POST   | `/api/auth/register`                  | public                         |
| POST   | `/api/auth/login`                     | public                         |
| GET    | `/api/auth/roles`                     | public                         |
| GET    | `/api/auth/me`                        | any auth                       |
| CRUD   | `/api/users[/:id]`                    | administrator                  |
| CRUD   | `/api/categories[/:id]`               | auth (write: admin/keeper)     |
| CRUD   | `/api/products[/:id]`                 | auth (write: admin/keeper)     |
| GET    | `/api/products/low-stock`             | any auth                       |
| CRUD   | `/api/customers[/:id]`                | auth (write: admin/sales)      |
| GET/POST | `/api/sales[/:id]`                  | auth (create: admin/sales)     |
| GET/POST | `/api/purchases[/:id]`              | auth (create: admin/keeper)    |
| GET    | `/api/reports/overview`               | any auth                       |
| GET    | `/api/reports/daily-revenue?days=30`  | any auth                       |
| GET    | `/api/reports/top-products`           | any auth                       |

### Example — create a sale

```http
POST /api/sales
Authorization: Bearer <token>
Content-Type: application/json

{
  "customer": "<customerId>",
  "paymentMethod": "cash",
  "items": [
    { "product": "<productId>", "quantity": 2 },
    { "product": "<productId>", "quantity": 1, "unitPrice": 12.5 }
  ]
}
```

Stock is decremented automatically on sale, and incremented on purchase.

## Connecting the frontend

In `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
```
The provided `frontend/src/lib/api.js` wraps Axios with the JWT and points at this backend.
