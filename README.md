# Ordni by Ridi Sidi — Ecommerce Platform

A full-stack ecommerce site for an ethnic-wear brand (kurtas, sarees, suit sets, dresses, bottoms),
styled after the **Ordni by Ridi Sidi** logo palette — deep pink/magenta (`#B0125F`) and gold
(`#EDA52E`) on a warm cream background, paired with Playfair Display (headings), Sacramento
(script accent) and Poppins (body copy).

The UX (sticky header with search, category nav, filterable shop grid, product detail with size/color
selection, cart, checkout, account & order history, and an admin dashboard) follows the structure
common to Indian ethnic-wear storefronts such as lakshita.com.

## Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt password hashing
- **Frontend**: React 19 + Vite, React Router, Context API (auth + cart), Axios, plain CSS with a
  themeable design-token stylesheet (no UI framework, fully custom brand styling)

## Project structure

```
backend/
  src/
    config/db.js            MongoDB connection
    models/                 User, Product, Category, Cart, Order (Mongoose schemas)
    controllers/             Route handlers (auth, products, categories, cart, orders)
    routes/                  Express routers
    middleware/               JWT auth guard, admin guard, error handler
    seed/seed.js              Seeds demo categories, products, admin & customer accounts
    app.js / server.js
frontend/
  src/
    api/                     Axios client + typed endpoint helpers
    context/                 AuthContext, CartContext (guest cart merges into account on login)
    components/              Header, Footer, ProductCard, AdminLayout, etc.
    pages/                   Home, Shop, ProductDetail, Cart, Checkout, Login/Register,
                              Account, Order pages, and pages/admin/* (dashboard, products,
                              categories, orders management)
    styles/theme.css          Brand color tokens, typography, shared UI classes
```

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env      # then edit MONGODB_URI / JWT_SECRET as needed
npm install
npm run seed               # populates categories, products, and demo accounts
npm run dev                 # starts the API on http://localhost:5000
```

You need a running MongoDB instance — either local (`mongodb://127.0.0.1:27017/ordni`) or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster (paste its connection string into
`MONGODB_URI`).

Demo accounts created by the seed script:

| Role     | Email                | Password      |
|----------|-----------------------|---------------|
| Admin    | admin@ordni.com       | Admin@123     |
| Customer | customer@ordni.com    | Customer@123  |

### 2. Frontend

```bash
cd frontend
cp .env.example .env       # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev                 # starts the app on http://localhost:5173
```

Open http://localhost:5173. Browsing and adding to cart work without logging in (a guest cart is
kept in `localStorage` and merged into your account the moment you log in); checkout requires an
account.

### 3. Admin dashboard

Log in with the admin demo account, then visit `/admin` for a dashboard with product/category
management (create, edit stock-by-size, delete) and order status updates.

## API overview

All endpoints are namespaced under `/api`.

| Resource   | Endpoints |
|------------|-----------|
| Auth       | `POST /auth/register`, `POST /auth/login`, `GET/PUT /auth/me`, `POST/DELETE /auth/me/addresses/:id` |
| Categories | `GET /categories`, `GET /categories/:slug`, admin `POST/PUT/DELETE` |
| Products   | `GET /products` (search/filter/sort/paginate), `GET /products/:slug`, `GET /products/:slug/related`, admin `POST/PUT/DELETE`, `GET /products/id/:id` (admin), `POST /products/:id/reviews` |
| Cart       | `GET /cart`, `POST /cart/items`, `PUT/DELETE /cart/items/:itemId`, `DELETE /cart` (all require login) |
| Orders     | `POST /orders`, `GET /orders/mine`, `GET /orders/:id`, admin `GET /orders`, `PUT /orders/:id/status` |

## Notes on this build

- Product stock is tracked per size; adding to cart and checkout validate against live stock and
  decrement it on order placement.
- Shipping is free above ₹1,999 (flat ₹99 otherwise) and tax is a flat 5%, computed both client-side
  (for display) and server-side (source of truth) in `orderController.js`.
- The backend was verified with static syntax checks and a full route/controller review; a live
  MongoDB connection wasn't reachable from the build sandbox (outbound access to MongoDB's binary
  download host is blocked here), so run `npm run seed` and exercise the API locally/in CI before
  deploying.
- Product images in the seed data are placeholder photos (picsum.photos) — swap `images` arrays in
  `backend/src/seed/seed.js` or via the admin panel for real product photography.
