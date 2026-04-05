# Zorvyn Finance API 🚀

A RESTful backend system for managing financial records with strict role-based access control. Built for a finance dashboard where different users interact with financial data based on their assigned role.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Node.js + TypeScript** | Runtime and type-safe application layer |
| **Express.js** | HTTP server and routing framework |
| **PostgreSQL** | Relational database for persistent storage |
| **Prisma ORM** | Type-safe database client and schema management |
| **JSON Web Tokens (JWT)** | Stateless authentication |
| **bcryptjs** | Secure password hashing |
| **Zod** | Runtime input validation and schema enforcement |

---

## 📁 Project Structure
```
zorvyn-finance-api/
├── prisma/
│   ├── schema.prisma          # Database schema and enums
│   └── seed.ts                # Database seeder with test accounts
├── src/
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── recordController.ts
│   │   ├── dashboardController.ts
│   │   └── userController.ts
│   ├── middlewares/
│   │   └── authMiddleware.ts  # JWT auth + role authorization
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── recordRoutes.ts
│   │   ├── dashboardRoutes.ts
│   │   └── userRoutes.ts
│   ├── services/
│   │   └── recordService.ts   # Business logic + Prisma calls
│   ├── types/                 
│   │   ├── index.ts           # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── db.ts              # Prisma client singleton
│   │   └── validators.ts      # Zod validation schemas
│   └── index.ts               # Entry point
├── .env
├── package.json
└── tsconfig.json

```

## 🚀 Getting Started

### Prerequisites
- Node.js v18 or higher
- PostgreSQL database (local or hosted)
- npm or yarn

### 1. Clone & Install
```bash
git clone https://github.com/Amitshah18/finance-backend
cd finance-backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/zorvyn_finance"
JWT_SECRET="your_super_secret_key_here"
PORT=3000
```

> ⚠️ Replace `DATABASE_URL` with your actual PostgreSQL connection string and use a strong random value for `JWT_SECRET`.

### 3. Database Setup & Seeding

Run these commands to apply the schema and populate the database with test accounts and sample financial records:
```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
```

### 4. Start the Server
```bash
# Development mode (with hot reload)
npm run dev
```

The server will start at: `http://localhost:3000`

### 5. Verify Health
GET http://localhost:3000/health

**Response:**
```json
{
  "status": "success",
  "message": "Zorvyn Finance API is up and running!"
}
```

---

## 🧪 Testing the API (Seeded Accounts)

The database seeder automatically creates three accounts to test Role-Based Access Control. All passwords are `password123`.

| Account | Email | Role | Access Level |
| :--- | :--- | :--- | :--- |
| Admin | `admin@zorvyn.com` | ADMIN | Full CRUD + User Management |
| Analyst | `analyst@zorvyn.com` | ANALYST | Read records + Dashboard |
| Viewer | `viewer@zorvyn.com` | VIEWER | Dashboard summary only |

---

## 🗄️ Data Model

### User

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary key, auto-generated |
| `email` | String (unique) | User login email |
| `passwordHash` | String | bcrypt hashed — never returned in responses |
| `role` | Enum | `VIEWER`, `ANALYST`, `ADMIN` — defaults to `VIEWER` |
| `status` | Enum | `ACTIVE`, `INACTIVE` — defaults to `ACTIVE` |
| `createdAt` / `updatedAt` | DateTime | Automatic timestamps |

### FinancialRecord

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary key, auto-generated |
| `amount` | Decimal(10,2) | Monetary value — must be positive |
| `type` | Enum | `INCOME` or `EXPENSE` |
| `category` | String | User-defined category (e.g. Salary, Rent) |
| `date` | DateTime | Date of the transaction |
| `notes` | String? | Optional memo or description |
| `createdBy` | UUID (FK → User) | ID of the Admin who created the record |
| `deletedAt` | DateTime? | Soft delete timestamp — `null` means active |
| `createdAt` / `updatedAt` | DateTime | Automatic timestamps |

---

## 🔐 Roles & Access Control

Authentication uses JWT tokens. Authorization is enforced at the route level via middleware.

| Action | VIEWER | ANALYST | ADMIN |
| :--- | :---: | :---: | :---: |
| Register / Login | ✅ | ✅ | ✅ |
| View dashboard summary & trends | ✅ | ✅ | ✅ |
| List & filter financial records | ❌ | ✅ | ✅ |
| Create financial records | ❌ | ❌ | ✅ |
| Update financial records | ❌ | ❌ | ✅ |
| Soft delete financial records | ❌ | ❌ | ✅ |
| List all users | ❌ | ❌ | ✅ |
| Update user role / status | ❌ | ❌ | ✅ |

> **Note:** `VIEWER` is the default role for all new registrations. An ADMIN must promote users to `ANALYST` or `ADMIN` via the user management endpoint.

---

## 📡 API Reference

**Base URL:** `http://localhost:3000/api`

**Authentication Header:** `Authorization: Bearer <your_jwt_token>`

---

### Auth — `/api/auth`

#### `POST /auth/register`
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "StrongPass123",
  "role": "ADMIN"
}
```
> `role` is optional — defaults to `VIEWER` if omitted or invalid.

**Response `201`:**
```json
{
  "message": "User registered successfully",
  "user": { "id": "uuid", "email": "user@example.com", "role": "ADMIN", "status": "ACTIVE" }
}
```

---

#### `POST /auth/login`
Login and receive a JWT token.

**Request Body:**
```json
{
  "email": "admin@zorvyn.com",
  "password": "password123"
}
```

**Response `200`:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOi...",
  "user": { "id": "uuid", "email": "admin@zorvyn.com", "role": "ADMIN", "status": "ACTIVE" }
}
```

> Inactive accounts receive a `403` with: `"Account is deactivated. Contact an administrator."`

---

### Financial Records — `/api/records`

#### `GET /records` — Role: ANALYST, ADMIN
List records with optional filters and pagination.

**Query Parameters:**

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `type` | string | — | Filter by `INCOME` or `EXPENSE` |
| `category` | string | — | Filter by category name |
| `page` | number | `1` | Page number |
| `limit` | number | `10` | Records per page |

**Response `200`:**
```json
{
  "records": [{ "id": "uuid", "amount": "5000.00", "type": "INCOME", "category": "Salary", "date": "2025-06-01T00:00:00.000Z" }],
  "total": 42,
  "page": 1,
  "totalPages": 5
}
```

---

#### `POST /records` — Role: ADMIN
Create a new financial record.

**Request Body:**
```json
{
  "amount": 5000.00,
  "type": "INCOME",
  "category": "Salary",
  "date": "2025-06-01",
  "notes": "June salary"
}
```

---

#### `PUT /records/:id` — Role: ADMIN
Update an existing record. All fields are optional — only provided fields are updated.

---

#### `DELETE /records/:id` — Role: ADMIN
Soft deletes the record by setting `deletedAt` to the current timestamp. The record is excluded from all future queries and analytics.

---

### Dashboard — `/api/dashboard`

#### `GET /dashboard/summary` — Role: VIEWER, ANALYST, ADMIN
Returns aggregated financial totals and monthly trends for the last 6 months.

**Response `200`:**
```json
{
  "summary": {
    "totalIncome": 50000,
    "totalExpenses": 32000,
    "netBalance": 18000
  },
  "categoryBreakdown": [
    { "category": "Rent", "total": 12000 },
    { "category": "Utilities", "total": 5000 }
  ],
  "monthlyTrends": {
    "2025-01": { "income": 10000, "expense": 6000 },
    "2025-02": { "income": 12000, "expense": 7500 }
  },
  "recentActivity": [ ... ]
}
```

---

### User Management — `/api/users`

#### `GET /users` — Role: ADMIN
Returns a list of all users. Password hash is never included.

---

#### `PATCH /users/:id` — Role: ADMIN
Update a user's role and/or status.

**Request Body (all fields optional):**
```json
{
  "role": "ANALYST",
  "status": "INACTIVE"
}
```

> Setting status to `INACTIVE` immediately prevents the user from logging in.

---

## ⚠️ Error Handling

All error responses follow a consistent structure: `{ "error": "Description of the problem" }`

| Status Code | When It Occurs |
| :--- | :--- |
| `200 OK` | Successful request |
| `201 Created` | Resource successfully created |
| `400 Bad Request` | Missing fields or Zod validation failure |
| `401 Unauthorized` | No token, or token is invalid/expired |
| `403 Forbidden` | Insufficient role permissions or INACTIVE account |
| `404 Not Found` | Record or user ID does not exist (Prisma P2025) |
| `500 Internal Server Error` | Unexpected server-side failure |

---

## ✅ Input Validation

All input is validated via **Zod schemas** before reaching any controller or database layer.

**Financial Record Rules:**
- `amount` — must be a positive number greater than 0
- `type` — must be exactly `INCOME` or `EXPENSE`
- `category` — required, cannot be empty
- `date` — must be a valid parseable date string
- `notes` — optional

**User Update Rules:**
- `role` — optional; must be `VIEWER`, `ANALYST`, or `ADMIN` if provided
- `status` — optional; must be `ACTIVE` or `INACTIVE` if provided

---

## 📝 Assumptions & Design Decisions

| Area | Decision & Rationale |
| :--- | :--- |
| **Role on register** | Any role can be assigned at registration for development convenience. In production, this should be restricted so only ADMINs can elevate roles. |
| **VIEWER access** | VIEWERs can access the dashboard summary but not raw records — they represent users approved for read-only reporting. |
| **Soft Delete** | Records are never permanently deleted. `deletedAt` is set on delete and filtered out of all GET and analytics queries, preserving audit history. |
| **Decimal precision** | `Decimal(10, 2)` is used for `amount` to avoid floating-point errors common in JavaScript financial calculations. |
| **Monthly trends** | Grouped in JavaScript after fetching 6 months of records, keeping the approach portable across database providers. |
| **JWT & inactive users** | Status is enforced at login. A deactivated user with an existing token can still make requests until it expires (1-day TTL). A token blacklist would be needed for immediate revocation. |
| **Prisma 404 handling** | `P2025` errors are caught in the service layer and mapped to HTTP `404` instead of a generic `500`. |

---

## 🌟 Optional Enhancements Implemented

| Enhancement | Status |
| :--- | :--- |
| JWT Authentication | ✅ Implemented |
| Pagination on records | ✅ Implemented |
| Zod input validation | ✅ Implemented |
| Soft delete | ✅ Implemented |
| Proper 404 error handling | ✅ Implemented |
| Service layer separation | ✅ Implemented |
| User status enforcement | ✅ Implemented |
| Monthly trends in dashboard | ✅ Implemented |
| Database seeder | ✅ Implemented |

---

## 🔧 Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | Secret key for signing JWT tokens |
| `PORT` | ❌ | Server port (default: `3000`) |

---

## 📦 Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start in development mode with hot reload |
| `npm run build` | Compile TypeScript to `/dist` |
| `npm start` | Run the compiled production build |
| `npx prisma migrate dev` | Apply schema changes to the database |
| `npx prisma db seed` | Seed the database with test data |
| `npx prisma studio` | Open Prisma's visual database browser |
