# College ERP Dashboard

A full-stack institutional ERP system for managing student academics, attendance, fees, and faculty operations. Built as a DBMS project demonstrating advanced PostgreSQL features — partitioning, row-level security, PL/pgSQL functions, triggers, materialized views, and analytical queries.

## Role Architecture

| Role | Portal | Access |
|------|--------|--------|
| **Student** | `/` | Attendance, results, fees, re-exam, timetable, profile |
| **Faculty** | `/faculty` | Mark attendance, enter marks, post announcements, view analytics |
| **Admin** | `/admin` | Full dashboard — students, faculty, fees, analytics, audit logs |
| **Accounts** | `/admin` | Financial operations and reporting |

Each role is fully isolated with JWT authentication, server-side route guards, and PostgreSQL Row-Level Security.

---

## Tech Stack

### Backend
- **Runtime:** Node.js ≥ 18
- **Framework:** Express 4.18 + TypeScript 5.3
- **Database:** PostgreSQL ≥ 14 (pg 8.11)
- **Auth:** JWT (access 15 min / refresh 7 days) + bcrypt
- **Validation:** Zod 3.22

### Frontend
- **Framework:** Next.js 16 (App Router, Turbopack)
- **React:** 19
- **Styling:** Tailwind CSS 4
- **Animation:** Framer Motion
- **Icons:** Lucide React

---

## Features

### Student Portal
- **Dashboard** — Attendance %, CGPA, pending fees, recent announcements
- **Attendance** — Subject-wise breakdown with Healthy / Caution / At Risk badges
- **Results** — TEE + ICA component marks, grades, pass/fail, downloadable marksheet PDF
- **Re-Exam** — Eligibility check, online registration, payment tracking
- **Fees** — Semester-wise fee view, online payment, receipt download
- **Timetable** — Weekly class schedule grouped by day
- **Exam Schedule** — Upcoming/completed exams with venue and instructions
- **Profile** — Edit contact info, change password, upload photo
- **Notifications** — Auto-generated low-attendance and fee alerts

### Faculty Portal
- **Dashboard** — Subject overview with student count, average attendance, below-75% alerts
- **My Subjects** — Assigned subjects with semester details
- **Mark Attendance** — Date picker, per-student toggle, duplicate prevention
- **Attendance Overview** — Per-student percentage breakdown and status
- **ICA Marks Entry** — Bulk entry, auto-recomputation of final marks and grades
- **Announcements** — Post and manage institutional announcements (with category and priority)

### Admin Portal
- **Dashboard** — Total students, attendance defaulters, pending fees, re-exam count
- **Student Management** — Paginated list with search and delete
- **Faculty Management** — Paginated list with search and delete
- **Attendance Management** — View/update any student's attendance
- **Results Management** — Upload marksheet PDFs, manage component marks
- **Re-Exam Management** — View registrations and approval workflow
- **Fee Management** — Assign fees, track payments, run overdue checks
- **Analytics** — Charts with exportable CSV reports
- **Audit Logs** — Complete action trail with actor, entity, and timestamp
- **Academic Year** — Create and manage academic years and semesters

---

## Database Architecture

### Schema (25 tables)

```
students ──< subject_enrollments >── subjects ──< semester_timetable
         ──< attendance                       ──< exam_timetable
         ──< results                          ──< results
         ──< student_fees                     ──< re_exam_registrations
         ──< re_exam_registrations
         ──< notifications

faculty  ──< semester_timetable
         ──< news

users    ── (one per student/faculty, holds credentials)
```

### Migration Order

| File | Purpose |
|------|---------|
| `schema.sql` | All 25 core tables, ENUMs, constraints, indexes |
| `seed.sql` | Initial branch (COE), 20 students, 9 faculty, 1 semester |
| `002_notifications.sql` | Notification system |
| `003_fees_module.sql` | Fee types, student fees, payments |
| `004_audit_logs.sql` | Audit log table |
| `005_profile.sql` | Profile photo, contact number |
| `006_file_uploads.sql` | File upload metadata |
| `007_teacher_role.sql` | Teacher/faculty role, timetable tables |
| `008_faculty_subjects.sql` | Faculty-subject assignment |
| `009_attendance_marks.sql` | Duplicate attendance prevention |
| `seed_extended.sql` | Extended data — 4 branches, 115 students, 2550 results |
| `010_advanced_features.sql` | Functions, triggers, views, materialized views, indexes |
| `011_partitioning_rls.sql` | Table partitioning + Row-Level Security |

### Advanced PostgreSQL Features (`010_advanced_features.sql`)

**PL/pgSQL Functions**

| Function | Description |
|----------|-------------|
| `grade_to_points(grade)` | Converts letter grade to GPA points |
| `calculate_sgpa(student_id, semester_id)` | Weighted SGPA on 10-point scale |
| `calculate_cgpa(student_id)` | Average SGPA across all completed semesters |
| `predict_final_grade(student_id, subject_id)` | Linear regression on mid-term scores → predicted term-end marks |
| `attendance_forecast(student_id, subject_id, remaining)` | Projects attendance % after N more classes |
| `get_student_risk_score(student_id)` | Composite 0–100 risk score from attendance + marks + fees |

**Triggers**

| Trigger | Event | Action |
|---------|-------|--------|
| `trg_low_attendance_alert` | AFTER UPDATE on `attendance` | Auto-inserts notification if % drops below 75 |
| `trg_auto_overdue_fees` | AFTER INSERT/UPDATE on `student_fees` | Flips status to `overdue` if due date passed |
| `trg_result_insert_reexam` | AFTER INSERT on `results` (term_end) | Auto-registers failed students as eligible for re-exam |
| `trg_audit_result_change` | AFTER UPDATE on `results` | Logs every mark modification to `audit_logs` |

**Views**

| View | Description |
|------|-------------|
| `student_performance_summary` | Per-student: SGPA, attendance %, fee status, re-exam count |
| `branch_leaderboard` | Students ranked by CGPA within each branch |
| `faculty_workload` | Weekly hours, subjects count, avg class performance per faculty |
| `semester_cohort_stats` | Per semester: avg SGPA, pass rate, fee collection rate |
| `mv_subject_difficulty` | Materialized — failure rate, avg marks, std dev per subject |
| `mv_branch_performance` | Materialized — cross-branch GPA and attendance comparison |

**Analytics Indexes**

| Index | Type | Purpose |
|-------|------|---------|
| `idx_news_fts` | GIN | Full-text search on news title + description |
| `idx_audit_logs_brin_created` | BRIN | Time-range scans on append-only audit log |
| `idx_results_student_subject_component` | Composite B-tree | Fast per-student result lookup |
| `idx_student_fees_overdue` | Partial | Instant defaulter queries (WHERE status = 'overdue') |
| `idx_results_grade` | B-tree | Grade distribution analytics |
| `idx_notifications_student_unread` | Partial | Unread notification count |

### Partitioning & RLS (`011_partitioning_rls.sql`)

**Table Partitioning** — LIST partitioning by `semester_id`:
- `results_by_semester` → 6 partitions (one per semester)
- `attendance_by_semester` → 6 partitions (one per semester)
- PostgreSQL automatically prunes irrelevant partitions at query time

**Row-Level Security** — 3 application roles:
- `app_student` — sees only their own rows in results, attendance, fees, notifications
- `app_faculty` — reads all rows, can write attendance and results
- `app_admin` — full access to all rows

Policies use `current_setting('app.current_student_id', true)` so isolation is enforced at the database level — even if the application layer has a bug.

### Showcase Queries (`creative_queries.sql` — 29 queries)

| Category | Highlights |
|----------|-----------|
| **SQL Regression** | `regr_slope`, `regr_intercept`, `regr_r2` to predict term-end marks from mid-term trend |
| **Window Functions** | `RANK()`, `LAG()`, `NTILE(10)`, `PERCENT_RANK()` for rankings and semester-over-semester SGPA change |
| **Crazy Comparisons** | Branch with most academically inconsistent students (high SGPA std dev); fee delay vs performance correlation using `CORR()` |
| **Risk Queries** | Triple-threat students (low attendance + low marks + overdue fees); students on the 75% attendance cliff |
| **Recursive CTE** | Full academic progression chain from admission semester to current |
| **JSONB** | Extract Razorpay payment method from metadata; count payments by gateway |
| **Full-Text Search** | `to_tsvector` + `plainto_tsquery` with GIN index |
| **Funnel Analysis** | Re-exam eligible → registered → paid conversion rate |

### EXPLAIN ANALYZE Demos (`explain_analysis.sql` — 10 demos)

| Demo | What it shows |
|------|--------------|
| 1 | Index Scan on `idx_results_student_subject_component` vs sequential scan |
| 2 | Partition pruning — only 1 of 6 partitions scanned |
| 3 | Same query without partitioning — higher cost comparison |
| 4 | Hash Join on multi-table query with Sort + Limit nodes |
| 5 | Materialized view vs live view — no joins/aggregations in plan |
| 6 | GIN Bitmap Index Scan for full-text search |
| 7 | WindowAgg + Sort nodes for window function query |
| 8 | Correlated SubPlan vs Hash Join — cost comparison |
| 9 | BRIN Bitmap Index Scan on `audit_logs.created_at` |
| 10 | RLS filter injection — row count drops from 2550 to ~30 for student role |

---

## API Endpoints

All endpoints prefixed `/api/v1`. Auth via `Authorization: Bearer <token>`.

| Module | Path | Roles |
|--------|------|-------|
| Auth | `/auth` | Public (login, register) / Protected (me, refresh) |
| Attendance | `/attendance` | student, admin, faculty |
| Results | `/results` | student, admin, faculty |
| Fees | `/fees` | student, admin, accounts |
| Re-Exam | `/reexam` | student, admin |
| Timetable | `/timetable` | student, admin |
| News | `/news` | student (read), faculty/admin (read+write) |
| Faculty | `/faculty` | faculty |
| Teacher | `/teacher` | teacher |
| Admin | `/admin` | admin, accounts |
| Semesters | `/semesters` | all authenticated |
| Notifications | `/notifications` | student |
| Profile | `/profile` | student |
| File Upload | `/upload` | role-specific |
| File Access | `/files` | authenticated (ownership-verified) |

---

## Project Structure

```
Project/
├── backend/
│   ├── src/
│   │   ├── config/           # Database pool, JWT, environment config
│   │   ├── controllers/      # Request handlers
│   │   ├── middleware/        # Auth, role guards, upload, error handling
│   │   ├── repositories/     # SQL query layer (parameterized, typed)
│   │   ├── routes/           # Express route definitions
│   │   ├── services/         # Business logic
│   │   ├── types/            # TypeScript interfaces (AuthUser, AuthRequest)
│   │   └── utils/            # Custom errors, Zod validation schemas
│   ├── dist/                 # Compiled JS output
│   ├── uploads/              # File storage (receipts, marksheets, photos)
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── (student)/        # Student route group — /, /attendance, /results,
│   │   │                     #   /reexam, /fees, /timetable, /exam-timetable, /profile
│   │   ├── (faculty)/        # Faculty route group — /faculty, /faculty/subjects,
│   │   │                     #   /faculty/attendance, /faculty/results, /faculty/announcements
│   │   ├── (admin)/          # Admin route group — /admin, /admin/students,
│   │   │                     #   /admin/faculty, /admin/fees, /admin/analytics, etc.
│   │   ├── login/            # Login page with role selector
│   │   └── forgot-password/  # Password reset flow
│   ├── hooks/                # useAuth, useUnreadCount
│   ├── lib/                  # api.ts — typed fetch helpers for all endpoints
│   └── package.json
├── database/
│   ├── schema.sql            # Base schema (25 tables, ENUMs, FK constraints)
│   ├── seed.sql              # Initial seed data
│   ├── seed_extended.sql     # Extended data (4 branches, 115 students, 2550 results)
│   ├── 002–009_*.sql         # Incremental feature migrations
│   ├── 010_advanced_features.sql  # Functions, triggers, views, materialized views
│   ├── 011_partitioning_rls.sql   # Table partitioning + Row-Level Security
│   ├── creative_queries.sql       # 29 analytical showcase queries
│   └── explain_analysis.sql       # 10 EXPLAIN ANALYZE demonstrations
├── api/
│   ├── API_CONTRACTS.md      # Full endpoint documentation
│   └── openapi.yaml          # OpenAPI 3.0 spec
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm

### 1. Database Setup

```bash
# Create the database
createdb college_dashboard

# Run schema + base migrations in order
psql -U postgres -d college_dashboard -f database/schema.sql
psql -U postgres -d college_dashboard -f database/seed.sql
psql -U postgres -d college_dashboard -f database/002_notifications.sql
psql -U postgres -d college_dashboard -f database/003_fees_module.sql
psql -U postgres -d college_dashboard -f database/004_audit_logs.sql
psql -U postgres -d college_dashboard -f database/005_profile.sql
psql -U postgres -d college_dashboard -f database/006_file_uploads.sql
psql -U postgres -d college_dashboard -f database/007_teacher_role.sql
psql -U postgres -d college_dashboard -f database/008_faculty_subjects.sql
psql -U postgres -d college_dashboard -f database/009_attendance_marks.sql

# Run extended data + advanced features
psql -U postgres -d college_dashboard -f database/seed_extended.sql
psql -U postgres -d college_dashboard -f database/010_advanced_features.sql
psql -U postgres -d college_dashboard -f database/011_partitioning_rls.sql
```

After setup the database contains:
- **5 branches**, **115 students**, **19 faculty**, **2550 results**, **1980 attendance records**
- **190 fee records**, **134 payments**, **135 notifications**, **10 news items**
- **6 partitions** (results_by_semester, attendance_by_semester)
- **3 RLS roles** (app_student, app_faculty, app_admin)

### 2. Backend Setup

```bash
cd backend

# Create environment file
cp .env.example .env
# Set values in .env:
#   DATABASE_URL=postgresql://postgres:2004@localhost:5432/college_dashboard
#   JWT_SECRET=<at-least-32-character-secret>
#   JWT_REFRESH_SECRET=<different-32-character-secret>
#   PORT=3001

npm install
npm run build
npm start
# Backend runs on http://localhost:3001
```

### 3. Frontend Setup

```bash
cd frontend

# Create environment file
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local

npm install
npm run dev
# Frontend runs on http://localhost:3000
```

### 4. First Login

Students and faculty use a two-step flow:
1. **First Login** — Enter your ID + registered email → receive a temporary password
2. **Login** — Sign in with the temporary password, then change it from Profile

Default admin credentials are set during seeding (see `seed.sql`).

---

## Security

- JWT access tokens (15 min) + refresh tokens (7 days) — startup fails without strong secrets (≥32 chars)
- Role-based route guards on every endpoint (`requireRoles` middleware)
- PostgreSQL Row-Level Security — data isolation enforced at DB level independent of application code
- Faculty routes verify subject ownership before any data mutation
- File access is ownership-verified — students can only access their own files
- Path traversal prevention on all file operations
- Parameterized SQL queries throughout — no injection risk
- Audit logging for all result and fee modifications

---

## Design System

| Token | Value |
|-------|-------|
| Background | `#FFFFFF` / `gray-50` |
| Accent | `#E50914` (red) |
| Sidebar | `#111111` (near-black) |
| Cards | `rounded-xl border border-gray-200 shadow-sm` |
| Font | Manrope |
| Status — Safe | `≥ 85%` → emerald |
| Status — Caution | `75–84%` → amber |
| Status — At Risk | `< 75%` → red |
| Animations | Framer Motion fade + slide-up |

---

## DBMS Demonstration Guide

### Live Trigger Demo
```sql
-- Trigger 1: Low attendance alert
UPDATE attendance
SET total_attended = 5, total_conducted = 20
WHERE student_id = 'AIML23001' AND subject_id = 1;

-- Verify auto-inserted notification:
SELECT * FROM notifications
WHERE student_id = 'AIML23001'
ORDER BY created_at DESC LIMIT 1;
```

### RLS Demo
```sql
-- As superuser — sees all 2550 rows
SELECT COUNT(*) FROM results;

-- As student role — sees only their own rows
SET ROLE app_student;
SET app.current_student_id = 'AIML23001';
SELECT COUNT(*) FROM results;  -- returns ~30

RESET ROLE;
```

### Partition Pruning Demo
```sql
-- Run in pgAdmin with EXPLAIN ANALYZE:
EXPLAIN ANALYZE
SELECT student_id, grade FROM results_by_semester
WHERE semester_id = 42 AND grade = 'O';
-- Output: "Seq Scan on results_sem_4_2025"
-- All other partitions show "never executed"
```

### SQL Prediction Demo
```sql
-- Predict term-end marks using mid-term regression:
SELECT student_id, subject_id,
  ROUND(regr_slope(marks_pct, comp_order)::numeric, 2) AS trend_per_exam,
  ROUND((regr_intercept(marks_pct, comp_order)
    + 3 * regr_slope(marks_pct, comp_order))::numeric, 1) AS predicted_term_end
FROM (
  SELECT r.student_id, r.subject_id,
    ec.component_name,
    CASE ec.component_name WHEN 'mid_term_1' THEN 1 WHEN 'mid_term_2' THEN 2 END AS comp_order,
    r.marks_obtained / r.maximum_marks * 100 AS marks_pct
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  WHERE ec.component_name IN ('mid_term_1', 'mid_term_2')
) t
GROUP BY student_id, subject_id
HAVING COUNT(*) = 2
ORDER BY predicted_term_end DESC
LIMIT 10;
```
