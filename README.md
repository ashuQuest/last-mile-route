## Last Mile Delivery System (MERN + Leaflet)

Modern Onfleet-style last mile delivery demo built with **React + Vite**, **Node.js + Express**, **MongoDB (Mongoose)** and **Leaflet + OpenStreetMap**.

### Tech stack

- **Frontend**: React 18, Vite, Tailwind CSS, react-router, react-leaflet
- **Backend**: Node.js, Express, JWT auth, Mongoose
- **Database**: MongoDB
- **Maps & routing**: Leaflet, OpenStreetMap tiles, OSRM public routing API

---

### 1. Getting started

#### 1.1. Prerequisites

- Node.js 18+
- MongoDB running locally (or a connection string to Atlas)

#### 1.2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend` (same folder as `package.json`):

```bash
MONGO_URI=mongodb://127.0.0.1:27017/last_mile_delivery
PORT=5000
JWT_SECRET=supersecretjwtkey
```

Seed sample data (admin, partner, customer, and a few stores):

```bash
npm run seed
```

Run the API:

```bash
npm run dev
```

Backend will be available at `http://localhost:5000`.

#### 1.3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Vite dev server will start on `http://localhost:5173` and proxy `/api` to the backend.

---

### 2. Core features

- **User roles**
  - `customer`, `delivery_partner`, `admin`
- **Authentication**
  - JWT-based login and registration (`/api/auth/login`, `/api/auth/register`)
  - Role-based access control via middleware
- **Map + Location**
  - Leaflet map backed by OpenStreetMap tiles
  - Browser **Geolocation API** to detect current location
  - Nearby stores (from `/api/stores`) shown as **green markers**
  - Customer location as **blue marker**
  - Delivery partner location as **red marker**
  - Blue polyline route from **nearest store → customer** using OSRM routing API
  - Partner map shows **driver → store → customer** polyline
- **Delivery flow**
  - Customer creates quick orders from nearest store
  - Orders stored in MongoDB (`Order` model)
  - Admin assigns delivery partner
  - Partner dashboard shows assigned orders + allows status progression:
    - `pending → accepted → picked → out_for_delivery → delivered`
  - Live partner location updates (polling Geolocation API and sending to `/api/users/location`)

---

### 3. API overview

- **Auth**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Users**
  - `GET /api/users/me` – current user
  - `GET /api/users` – admin only
  - `PUT /api/users/location` – update current user location (partner or customer)
- **Stores**
  - `GET /api/stores` – list all stores
  - `POST /api/stores` – admin create store
  - `PUT /api/stores/:id` – admin update
  - `DELETE /api/stores/:id` – admin delete
- **Orders**
  - `POST /api/orders` – customer create order
  - `GET /api/orders/my` – customer orders
  - `GET /api/orders` – admin orders
- **Delivery**
  - `GET /api/delivery/assigned` – partner assigned orders
  - `POST /api/delivery/:orderId/assign/:partnerId` – admin assign partner
  - `PATCH /api/delivery/:orderId/status` – partner update status
  - `GET /api/delivery/:orderId/tracking` – tracking info for a single order

---

### 4. Database models

- **User**
  - `name`, `email`, `passwordHash`
  - `role`: `customer` | `delivery_partner` | `admin`
  - `location`: `{ lat, lng }`
- **Store**
  - `name`, `address`
  - `coordinates`: `{ lat, lng }`
- **Order**
  - `items`: `{ name, quantity }[]`
  - `status`: `pending` | `accepted` | `picked` | `out_for_delivery` | `delivered`
  - `user` (customer)
  - `store`
  - `deliveryPartner`
  - `customerLocation`: `{ lat, lng }`

---

### 5. Using the app

1. **Seed** the database and start backend + frontend.
2. Sign in with one of the seeded users:
   - Admin: `admin@example.com` / `password123`
   - Partner: `partner@example.com` / `password123`
   - Customer: `customer@example.com` / `password123`
3. As **customer**:
   - Go to `/login`, log in as customer.
   - The system will detect your browser location, find nearest store, draw blue route, and let you create an order.
4. As **admin**:
   - Log in as admin.
   - Use the admin dashboard to see all orders, view map of routes, and assign orders to delivery partners.
5. As **delivery partner**:
   - Log in as partner.
   - See assigned deliveries on the map, track your live position, and advance status through the delivery flow.

---

### 6. Notes

- Routing uses the public `router.project-osrm.org` service; for production, you should host your own OSRM instance or another routing API.
- The UI is intentionally lightweight but uses Tailwind to resemble a clean, modern Onfleet-style layout.


