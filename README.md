# College ERP Dashboard

A full-stack institutional ERP system for managing student academics, attendance, fees, and faculty operations. Built with modern web technologies and designed for real-world college administration.

## Role Architecture

| Role | Portal | Description |
|------|--------|-------------|
| **Student** | `/` | View attendance, results, fees, re-exam eligibility, profile |
| **Faculty** | `/faculty` | Mark attendance, enter ICA marks, view subject analytics |
| **Admin** | `/admin` | Full dashboard with analytics, audit logs, fee management, academic year control |
| **Accounts** | `/admin` | Same as Admin — financial operations and reporting |

Each role is fully isolated with JWT-based authentication, server-side route protection, and client-side role guards.

## Tech Stack

### Backend
- **Runtime:** Node.js (≥18)
- **Framework:** Express 4.18
- **Language:** TypeScript 5.3
- **Database:** PostgreSQL (pg 8.11)
- **Auth:** JWT (jsonwebtoken 9.0) + bcrypt
- **Validation:** Zod 3.22
- **File Upload:** Multer
- **PDF Generation:** Puppeteer

### Frontend
- **Framework:** Next.js 16 (App Router)
- **React:** 19
- **Styling:** Tailwind CSS 4
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **HTTP:** Axios

## Features

### Student Portal
- **Dashboard** — Attendance percentage, CGPA, pending fees, recent announcements
- **Attendance** — Subject-wise breakdown with status badges (Healthy / Caution / At Risk)
- **Results** — Component-wise marks (TEE + ICA), grades, pass/fail status, downloadable marksheet PDF
- **Re-Exam** — Eligibility check, online registration, payment tracking
- **Fees** — Semester-wise fee view, online payment, receipt download
- **Profile** — View/edit contact info, change password, upload photo
- **Notifications** — Real-time low-attendance and results alerts

### Faculty Portal
- **Dashboard** — Subject overview with student count, average attendance, below-75% alerts
- **My Subjects** — List of assigned subjects with quick actions
- **Mark Attendance** — Date picker, per-student toggle, duplicate prevention
- **Attendance Overview** — Per-student breakdown with percentage and status colors
- **ICA Marks Entry** — Bulk entry (0–50), auto-recomputation of final marks and grades

### Admin Portal
- **Dashboard** — Total students, attendance defaulters, pending fees, re-exam count
- **Attendance Management** — View/update any student's attendance records
- **Results Management** — Upload marksheet PDFs, manage component marks
- **Re-Exam Management** — View registrations, approval workflow
- **Fee Management** — Assign fees, track payments, run overdue checks
- **Analytics** — Exportable reports and data visualizations
- **Audit Logs** — Complete action trail with actor, entity, and timestamp
- **Academic Year** — Create/manage academic years and semesters

## Database Schema

Sequential migrations in `database/`:

| Migration | Purpose |
|-----------|---------|
| `schema.sql` | Core tables — students, subjects, semesters, attendance, results, exam components |
| `seed.sql` | Initial data — departments, subjects, academic years, semesters |
| `002_notifications.sql` | Notification system |
| `003_fees_module.sql` | Fee types, student fees, payments |
| `004_audit_logs.sql` | Audit log table and actor role enum |
| `005_profile.sql` | Profile columns (contact, photo) |
| `006_file_uploads.sql` | File upload metadata |
| `007_teacher_role.sql` | Teacher/faculty role and timetable |
| `008_faculty_subjects.sql` | Faculty-subject mapping with auto-population |
| `009_attendance_marks.sql` | Duplicate attendance prevention |

## API Structure

All endpoints are prefixed with `/api/v1`. Authentication via `Authorization: Bearer <token>`.

| Module | Base Path | Auth |
|--------|-----------|------|
| Auth | `/auth` | Public (login, register) / Protected (me, refresh) |
| Attendance | `/attendance` | Student, Admin, Faculty |
| Results | `/results` | Student, Admin, Faculty |
| Fees | `/fees` | Student, Admin, Accounts |
| Re-Exam | `/reexam` | Student, Admin |
| Faculty | `/faculty` | Faculty only |
| Admin | `/admin` | Admin, Accounts |
| Semesters | `/semesters` | All authenticated roles |
| Academic Years | `/academic-years` | Student, Admin, Accounts |
| Notifications | `/notifications` | Student |
| Profile | `/profile` | Student |
| File Upload | `/upload` | Role-specific |
| File Access | `/files` | Authenticated (ownership-verified) |

## Project Structure

```
Project/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, JWT, environment config
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/       # Auth, validation, upload, error handling
│   │   ├── repositories/    # Database query layer
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Errors, validation schemas
│   ├── uploads/             # File storage (receipts, marksheets, photos)
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── (student)/       # Student route group (/)
│   │   ├── (faculty)/       # Faculty route group (/faculty)
│   │   ├── (admin)/         # Admin route group (/admin)
│   │   ├── login/           # Login page
│   │   └── layout.tsx       # Root layout (html, body, fonts)
│   ├── hooks/               # useAuth, useUnreadCount
│   ├── lib/                 # API client (apiFetch)
│   └── package.json
├── database/
│   ├── schema.sql           # Base schema
│   ├── seed.sql             # Seed data
│   └── 002–009_*.sql        # Incremental migrations
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm or yarn

### 1. Database Setup

```bash
# Create the database
createdb college_dashboard

# Run migrations in order
psql -d college_dashboard -f database/schema.sql
psql -d college_dashboard -f database/seed.sql
psql -d college_dashboard -f database/002_notifications.sql
psql -d college_dashboard -f database/003_fees_module.sql
psql -d college_dashboard -f database/004_audit_logs.sql
psql -d college_dashboard -f database/005_profile.sql
psql -d college_dashboard -f database/006_file_uploads.sql
psql -d college_dashboard -f database/007_teacher_role.sql
psql -d college_dashboard -f database/008_faculty_subjects.sql
psql -d college_dashboard -f database/009_attendance_marks.sql
```

### 2. Backend Setup

```bash
cd backend

# Create .env file
cp .env.example .env
# Edit .env with your values:
#   DATABASE_URL=postgresql://user:password@localhost:5432/college_dashboard
#   JWT_SECRET=your-secret-key-at-least-32-chars
#   JWT_REFRESH_SECRET=your-refresh-secret-at-least-32-chars
#   PORT=3000

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3000" > .env.local

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend runs on `http://localhost:3001` by default.

### 4. First Login

Students and faculty use a two-step process:
1. **First Login** — Enter ID and registered email to receive a temporary password
2. **Login** — Use the temporary password, then change it from the Profile page

## Security

- JWT access tokens (15 min) + refresh tokens (7 days)
- Production requires strong secrets (≥32 characters) — startup fails otherwise
- All routes enforce authentication and role-based access
- Faculty routes verify subject ownership before any data mutation
- File access is ownership-verified (students see only their own files)
- Path traversal prevention on all file operations
- Parameterized SQL queries throughout (no injection risk)
- Audit logging for all sensitive operations

## Design System

- **Background:** White (`#FFFFFF`)
- **Accent:** Red (`#E50914`)
- **Cards:** `rounded-xl border border-gray-200 shadow-sm`
- **Typography:** Manrope font family
- **Status Colors:** Green (≥80%), Yellow (75–79%), Red (<75%)
- **Animations:** Subtle fade-in transitions via Framer Motion
