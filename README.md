# Logistics Startup REST API

A REST API for customer registration, parcel booking and tracking, admin shipment management, rider assignment, and Cash on Delivery (COD) tracking.

## Tech stack

- Node.js 20+, Express.js
- MongoDB + Mongoose
- JWT authentication and bcryptjs password hashing
- Zod request validation
- Helmet, CORS, and express-rate-limit

## Setup

1. Install Node.js 20 or newer and MongoDB (local or Atlas).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and set `MONGODB_URI`, a unique `JWT_SECRET` of at least 32 characters, and demo credentials. Never commit `.env`.
4. Start the development server:

   ```bash
   npm run dev
   ```

5. Optional: create demo admin/customer accounts and a demo rider:

   ```bash
   npm run seed
   ```

The API defaults to `http://localhost:4000`. Check `/health`.

## Demo accounts

The seed script reads credentials from `.env`; it does not contain fixed production credentials. Defaults in `.env.example` are for local development only. Change them before sharing or deploying.

- Admin: `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- Customer: `CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD`

## Authentication

Register or log in to receive a JWT. Send it on private routes:

```http
Authorization: Bearer YOUR_TOKEN
```

Passwords are hashed before storage. The public tracking response intentionally excludes private phone numbers and email addresses.

## Shipping price

The server calculates price and ignores any client-supplied price:
`(BASE_SHIPPING_PRICE + weightKg * PRICE_PER_KG) * delivery multiplier`

The multiplier is `1` for Standard and `EXPRESS_MULTIPLIER` for Express. Defaults are 250 base, 80 per kg, and 1.5 for Express.

## API endpoints

Base URL: `http://localhost:4000`

### Health

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/` | Public | API welcome response |
| GET | `/health` | Public | Health check |

### Auth (`/api/auth`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/register` | Public | Register a customer and return JWT |
| POST | `/login` | Public | Login and return JWT |
| GET | `/me` | Customer/Admin | Current user's profile |

Register body:

```json
{ "name": "Ayesha Khan", "email": "ayesha@example.com", "password": "StrongPass123", "phone": "03001234567" }
```

### Shipments (`/api/shipments`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/track/:trackingId` | Public | Public parcel status and timeline |
| POST | `/` | Customer/Admin | Book a parcel; server generates tracking ID and price |
| GET | `/my-shipments` | Customer/Admin | List own shipments; optional `?status=Pending` |
| PATCH | `/:id/cancel` | Customer/Admin | Cancel own shipment only while Pending |

Booking body:

```json
{
  "sender": { "name": "Ali", "phone": "03001112222", "city": "Karachi", "address": "Clifton, Block 5" },
  "receiver": { "name": "Sara", "phone": "03003334444", "city": "Lahore", "address": "Gulberg III" },
  "packageDetails": { "category": "Documents", "weightKg": 0.5, "deliveryType": "Express" },
  "codAmount": 1500
}
```

Do not send `price`, `trackingId`, `user`, `status`, or `history`; these are controlled by the server.

### Admin (`/api/admin`) — admin role required

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/stats` | Shipment totals, status counts and delivered shipping revenue |
| GET | `/shipments` | All shipments; filters: `status`, `search`, `page`, `limit` |
| PATCH | `/shipments/:id/status` | Update status and append history note |
| DELETE | `/shipments/:id` | Delete a shipment |
| POST | `/riders` | Create a rider |
| GET | `/riders` | List riders |
| PATCH | `/shipments/:id/assign-rider` | Assign an active rider |
| PATCH | `/shipments/:id/cod` | Mark COD Collected or Remitted |

Status update body:

```json
{ "status": "In Transit", "note": "Arrived at regional hub" }
```

Create rider body:

```json
{ "name": "Usman", "phone": "03005556666", "vehicleType": "Bike" }
```

Assign rider body:

```json
{ "riderId": "64f000000000000000000001" }
```

COD body:

```json
{ "codStatus": "Collected" }
```

COD must be collected before it can be marked Remitted.

## Database design

- **User** stores account details, role and a bcrypt-hashed password.
- **Shipment** embeds sender/receiver addresses and a status history because these are shipment-specific snapshots. It references the booking user and optional rider.
- **Rider** is a separate collection so riders can be assigned to multiple shipments and managed independently.
- Shipment indexes support unique tracking lookup and common status/date filtering.

## Unique backend features

1. **Rider assignment:** Admins can create riders, list them and assign an active rider to a shipment.
2. **COD lifecycle:** COD amount is stored per shipment and payment can move from Pending to Collected to Remitted, with an audit entry in shipment history.

## Postman

Import `postman/Logistics-Startup-API.postman_collection.json`. Set collection variables:
- `baseUrl`: `http://localhost:4000`
- `customerToken`: token from Register/Login
- `adminToken`: token from admin Login
- `shipmentId`: ID returned by booking
- `trackingId`: tracking ID returned by booking
- `riderId`: ID returned by Create Rider

The collection includes requests for all routes and example request bodies.

## Deployment

Deploy to Render, Railway, or another Node.js host. Set all `.env` values as environment variables in the host dashboard, set `NODE_ENV=production`, and use a hosted MongoDB URI. Build command is not required; start command is `npm start`. Do not upload `.env` or expose real credentials in the repository.

## Notes

- Admin access is assigned only by the seed script or a trusted database administrator; public registration always creates a customer.
- This is a solid assignment-ready starter, but before real commercial use add automated tests, structured logging, monitoring, email/SMS notifications, and a more detailed delivery-status transition policy.
