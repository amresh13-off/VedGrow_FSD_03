# E-Commerce Product Catalog

A production-quality full-stack e-commerce product catalog with a public storefront and a hardcoded admin route. Built as a 12-phase internship project and delivered phase-by-phase.

> **Status:** ✅ All 12 phases complete — production-ready.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Getting Cloudinary + Atlas Credentials](#getting-cloudinary--atlas-credentials)
- [API Endpoints](#api-endpoints)
- [Running Tests](#running-tests)
- [Available Scripts](#available-scripts)
- [Project Highlights](#project-highlights)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Features

**Public storefront**
- Home page with featured products
- Product listing with debounced search, category filter with live counts, pagination, sort
- Product details page
- Persistent cart (localStorage, survives reload)
- Responsive navbar with live cart-item badge

**Admin (hardcoded `/admin` route, no auth)**
- Dashboard with at-a-glance stats (total products, total stock, low stock, out of stock)
- Create / edit products with image upload (Cloudinary)
- Delete with confirmation dialog
- Inline server-side validation errors

**Cross-cutting**
- Centralised axios error broadcasting (5xx + network errors → toast)
- Top-level React `ErrorBoundary` with a "Something went wrong" fallback
- Online/offline indicator banner
- Toast notifications + modal confirm dialogs (replaces native `alert()` / `confirm()`)
- Search-result highlighting (`<mark>`)
- CORS configurable via env

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite 8 |
| Styling | Tailwind CSS 3 |
| Routing | React Router DOM 7 |
| HTTP | Axios |
| State | React Context + `useReducer` (cart) + `useState` (local) |
| Backend | Node.js + Express 5 |
| Database | MongoDB Atlas + Mongoose 9 |
| File Uploads | Multer (memory storage) + Cloudinary SDK |
| Testing | `mongodb-memory-server` + native `node:test` (backend); plain ESM scripts (frontend) |
| Version Control | Git |

---

## Folder Structure

```
ecommerce-catalog/
├── backend/                  # Express + Mongoose API
│   ├── src/
│   │   ├── config/           # db.js, cloudinary.js, constants.js
│   │   ├── controllers/      # HTTP layer (thin, delegates to services)
│   │   ├── middleware/       # validate, errorHandler, notFound, upload
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express Router definitions
│   │   ├── services/         # Business logic (product, upload)
│   │   ├── utils/            # ApiError, ApiResponse, asyncHandler
│   │   └── app.js            # Express app setup
│   ├── scripts/
│   │   └── smokeTest.js      # 79-assertion integration test
│   ├── server.js             # Entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/                 # React + Vite client
│   ├── src/
│   │   ├── components/       # Reusable UI: Button, Input, ToastContainer, etc.
│   │   ├── pages/            # Route-level pages
│   │   │   ├── admin/        # AdminDashboard, AddProduct, EditProduct
│   │   │   └── ...           # Home, ProductListing, ProductDetails, Cart, NotFound
│   │   ├── layouts/          # MainLayout, AdminLayout
│   │   ├── services/         # api.js (axios), productService.js, storage.js
│   │   ├── context/          # CartContext, ToastContext, ConfirmContext
│   │   ├── hooks/            # useCart, useToast, useConfirm, useDebounce, useNetworkStatus
│   │   ├── routes/           # AppRoutes.jsx
│   │   ├── utils/            # highlight.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css         # Tailwind directives
│   ├── scripts/
│   │   ├── cartLogic.test.mjs    # 22 unit tests
│   │   └── highlight.test.mjs    # 13 unit tests
│   ├── .env.example
│   └── package.json
│
├── .env.example              # Pointer template (see backend/ and frontend/)
├── .gitignore
├── PROGRESS.txt              # Phase-by-phase development log
└── README.md                 # ← you are here
```

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) account
- A free [Cloudinary](https://cloudinary.com/) account

### 1. Clone & install
```bash
git clone <your-repo-url> ecommerce-catalog
cd ecommerce-catalog

# Backend
cd backend
npm install
cp .env.example .env       # then edit .env (see "Environment Variables")

# Frontend
cd ../frontend
npm install
cp .env.example .env       # usually no edits needed for local dev
```

### 2. Configure environment
See **[Environment Variables](#environment-variables)** below for the full list and see **[Getting Cloudinary + Atlas Credentials](#getting-cloudinary--atlas-credentials)** for step-by-step setup.

### 3. Run
```bash
# Terminal 1 — backend on http://localhost:5000
cd backend
npm run dev

# Terminal 2 — frontend on http://localhost:5173
cd frontend
npm run dev
```

Open <http://localhost:5173> for the storefront and <http://localhost:5173/admin> for the admin dashboard.

---

## Environment Variables

### `backend/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | no | `5000` | HTTP port |
| `NODE_ENV` | no | `development` | `development` \| `production` |
| `MONGODB_URI` | **yes** | — | MongoDB Atlas connection string (see below) |
| `CLOUDINARY_CLOUD_NAME` | yes (for uploads) | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | yes (for uploads) | — | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | yes (for uploads) | — | Cloudinary API secret |
| `CORS_ORIGIN` | no | `http://localhost:5173` | Comma-separated list of allowed origins |

### `frontend/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | no | `/api` (uses Vite proxy) | Base URL for API calls. Set to e.g. `http://localhost:5000/api` if you skip the proxy. |

> ⚠️ Vite only exposes env vars prefixed with `VITE_` to the browser. Other names are silently dropped.

### Root `.env.example`
The file at the repo root is a **pointer** — real env files live in `backend/.env` and `frontend/.env`. Each is already on `.gitignore`.

---

## Getting Cloudinary + Atlas Credentials

### MongoDB Atlas (free tier, ~3 min)
1. Sign up at <https://www.mongodb.com/atlas> and create a **free M0 cluster**.
2. **Database Access** → *Add New Database User* → pick a username & password (save them).
3. **Network Access** → *Add IP Address* → *Allow Access from Anywhere* (`0.0.0.0/0`) for development.
4. **Database** → *Connect* → *Drivers* → copy the connection string. It looks like:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<user>` and `<password>` with the credentials from step 2. Optionally append a database name before the `?`:
   ```
   mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/ecommerce_catalog?retryWrites=true&w=majority
   ```
6. Paste it into `backend/.env` as `MONGODB_URI`.

### Cloudinary (free tier, ~2 min)
1. Sign up at <https://cloudinary.com/> and open the **Console** (Dashboard).
2. Copy the three values shown:
   - **Cloud name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET`
3. Paste them into `backend/.env`. The upload middleware will auto-resize uploaded images to a 1200px-wide web-friendly version (`q_auto`, `f_auto`).

> Without Cloudinary creds, the server still boots and the smoke tests pass (Cloudinary is mocked), but real image uploads will fail.

---

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Path | Description | Query params |
|---|---|---|---|
| GET | `/health` | Liveness probe | — |
| GET | `/products` | List products (paginated) | `search`, `category`, `page`, `limit`, `sort` |
| GET | `/products/categories` | List distinct categories | — |
| GET | `/products/categories/stats` | Per-category product counts | — |
| GET | `/products/:id` | Get one product | — |
| POST | `/products` | Create product (`multipart/form-data` with `image`) | — |
| PUT | `/products/:id` | Update product (optional `image` to replace) | — |
| DELETE | `/products/:id` | Delete product (also removes Cloudinary asset) | — |

### Response shape
**Success**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "OK",
  "data": { /* payload */ },
  "pagination": { "page": 1, "limit": 12, "total": 42, "totalPages": 4 }
}
```

**Error**
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "price", "message": "Price must be ≥ 0" }
  ],
  "data": null
}
```

### Example requests
```bash
# List, search, filter, sort, paginate
curl "http://localhost:5000/api/products?search=mouse&category=Electronics&page=1&limit=12&sort=-createdAt"

# Get category counts
curl http://localhost:5000/api/products/categories/stats

# Create
curl -X POST http://localhost:5000/api/products \
  -F "name=Wireless Mouse" \
  -F "description=Ergonomic 2.4GHz wireless mouse with USB-C charging." \
  -F "price=29.99" \
  -F "category=Electronics" \
  -F "stock=15" \
  -F "image=@./mouse.jpg"
```

---

## Running Tests

### Backend smoke tests (79 assertions)
Spin up an in-memory MongoDB + a mocked Cloudinary — **no real credentials required**.
```bash
cd backend
npm run test:smoke
```

### Frontend unit tests (35 assertions: 22 cart + 13 highlight)
```bash
cd frontend
npm test
```

### Lint
```bash
cd frontend
npm run lint
```

---

## Available Scripts

| Where | Script | What it does |
|---|---|---|
| backend | `npm run dev` | Start server with nodemon on `:5000` |
| backend | `npm start` | Start server (production) |
| backend | `npm run test:smoke` | Run 79-assertion integration test |
| frontend | `npm run dev` | Start Vite dev server on `:5173` (proxies `/api` → `:5000`) |
| frontend | `npm run build` | Production build to `dist/` |
| frontend | `npm run preview` | Preview the production build |
| frontend | `npm test` | Run all frontend unit tests (cart + highlight) |
| frontend | `npm run test:cart` | Run only cart tests |
| frontend | `npm run test:highlight` | Run only highlight tests |
| frontend | `npm run lint` | Run ESLint (React 19 rules) |

---

## Project Highlights

- **Layered backend** — controllers stay thin, services hold business logic, models own validation. Express 5 with `asyncHandler` for clean async error propagation.
- **Case-insensitive category enum** — pre-validate hook normalises user input (`"electronics"` → `"Electronics"`) so the stored values match the schema enum exactly.
- **Regex metachar escaping** in the search filter — user input is escaped before being compiled into a `RegExp`, so a query like `(USD)` doesn't crash the server.
- **Cloudinary side-effect cleanup** — updating or deleting a product fire-and-forget removes the old Cloudinary asset so the storage account doesn't leak.
- **Pure cart logic** — `cartLogic.js` is a set of pure functions covered by 22 unit tests; the React context just wires them to `useReducer` + `localStorage`.
- **Defensive localStorage hydration** — `sanitiseCart` drops malformed entries, clamps negative quantities, and caps insanely large values before the cart ever renders.
- **No global state library** — Context is used for genuinely cross-cutting concerns (cart, toasts, confirm dialog) and `useState` handles the rest.
- **Toast + Confirm replace `alert` / `confirm`** — context-based providers with auto-dismiss and keyboard accessibility (Esc to cancel).

---

## Roadmap

- [x] **Phase 1**  — Project Architecture
- [x] **Phase 2**  — Database Design (Product Model)
- [x] **Phase 3**  — Backend REST API
- [x] **Phase 4**  — Image Upload (Multer + Cloudinary)
- [x] **Phase 5**  — Cart System (React Context)
- [x] **Phase 6**  — Frontend UI (pages + components)
- [x] **Phase 7**  — Product Search (real-time, highlight)
- [x] **Phase 8**  — Category Filter (with live counts)
- [x] **Phase 9**  — Admin CRUD (toasts, confirms, stats)
- [x] **Phase 10** — Error Handling (ErrorBoundary, offline, axios)
- [x] **Phase 11** — README
- [x] **Phase 12** — Environment Variables

See `PROGRESS.txt` for the full phase-by-phase development log.

---

## Author

Built as a 12-phase internship project. Feel free to fork and adapt.
