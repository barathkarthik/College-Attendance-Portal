# College Student Dashboard API

Express + TypeScript backend scaffold aligned with OpenAPI spec.

## Folder Structure

```
backend/
├── src/
│   ├── config/           # Configuration
│   │   ├── index.ts      # App config (env vars)
│   │   └── database.ts   # PostgreSQL connection pool
│   ├── middleware/       # Express middleware
│   │   ├── auth.ts       # JWT authentication
│   │   ├── rbac.ts       # Role-based access control
│   │   ├── errorHandler.ts
│   │   └── validate.ts   # Request validation (Zod)
│   ├── routes/           # API routes
│   ├── controllers/      # Request handlers
│   ├── services/         # Business logic
│   ├── repositories/     # Database access
│   ├── utils/
│   │   ├── errors.ts     # Custom error classes
│   │   ├── jwt.ts        # JWT helpers
│   │   └── validation/   # Zod schemas
│   ├── types/            # TypeScript types
│   ├── app.ts            # Express app setup
│   └── index.ts          # Entry point
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Prerequisites

- Node.js 18+
- PostgreSQL
- Database created and schema applied

## Setup

1. **Install dependencies**

   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   # Edit .env with your database URL and JWT secrets
   ```

3. **Create database and apply schema**

   ```bash
   createdb college_dashboard
   psql -U postgres -d college_dashboard -f ../database/schema.sql
   psql -U postgres -d college_dashboard -f ../database/seed.sql
   # For existing DBs created before teacher role: run 007_teacher_role.sql
   ```

## Running Locally

**Development (with hot reload)**

```bash
npm run dev
```

**Production build**

```bash
npm run build
npm start
```

Server runs at `http://localhost:3000` by default.

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/v1/auth/first-login` | No | First-time login (Student ID + Email) |
| POST | `/api/v1/auth/login` | No | Login |
| POST | `/api/v1/auth/forgot-password` | No | Request password reset |
| POST | `/api/v1/auth/reset-password` | No | Reset password |
| POST | `/api/v1/auth/refresh` | No | Refresh tokens |
| GET | `/api/v1/auth/me` | Yes | Current user |
| GET | `/api/v1/health` | No | Health check |

Other modules (attendance, timetable, results, re-exam, fees, news) are stubbed.

## Auth Flow

### First-time login

1. Student enters Student ID + College Email.
2. API verifies match, generates temp password, hashes with bcrypt, updates DB.
3. In development, temp password is logged; in production, send via email (TODO).

### Login

1. Student enters Student ID + Password.
2. API verifies credentials, returns JWT access + refresh tokens.
3. Include `Authorization: Bearer <token>` for protected routes.

### Refresh

1. Send `{ "refreshToken": "..." }` to `/api/v1/auth/refresh`.
2. Receive new access and refresh tokens.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | Access token secret | - |
| `JWT_ACCESS_EXPIRY` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRY` | Refresh token expiry | `7d` |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
