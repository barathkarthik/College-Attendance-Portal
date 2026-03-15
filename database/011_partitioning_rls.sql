-- =============================================================================
-- College ERP – Advanced PostgreSQL: Partitioning & Row-Level Security
-- DBMS Project Demonstration File
-- Run AFTER all previous migrations and seed files
-- =============================================================================

-- =============================================================================
-- PART A: TABLE PARTITIONING
-- =============================================================================
-- Demonstrates LIST partitioning on results_by_semester
-- Each semester's results live in its own physical partition.
-- PostgreSQL automatically routes inserts and prunes partitions on queries.
-- =============================================================================

-- Drop if re-running
DROP TABLE IF EXISTS results_by_semester CASCADE;

-- ── Partitioned parent table ──────────────────────────────────────────────────
-- Partition key: semester_id (LIST partitioning — each partition = one semester)
CREATE TABLE results_by_semester (
  result_id       SERIAL,
  student_id      VARCHAR(20)    NOT NULL,
  subject_id      INT            NOT NULL,
  semester_id     INT            NOT NULL,   -- denormalized from subjects for partitioning
  component_id    INT            NOT NULL,
  marks_obtained  NUMERIC(5,2)   NOT NULL,
  maximum_marks   NUMERIC(5,2)   NOT NULL,
  grade           VARCHAR(5),
  is_pass         BOOLEAN,
  branch_name     VARCHAR(100),              -- denormalized for fast branch queries
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  PRIMARY KEY (result_id, semester_id)       -- partition key must be in PK
) PARTITION BY LIST (semester_id);

-- ── Create one partition per semester ────────────────────────────────────────
CREATE TABLE results_sem_1_2023 PARTITION OF results_by_semester
  FOR VALUES IN (39);   -- Sem 1, 2023-24

CREATE TABLE results_sem_2_2024 PARTITION OF results_by_semester
  FOR VALUES IN (40);   -- Sem 2, 2023-24

CREATE TABLE results_sem_3_2024 PARTITION OF results_by_semester
  FOR VALUES IN (41);   -- Sem 3, 2024-25

CREATE TABLE results_sem_4_2025 PARTITION OF results_by_semester
  FOR VALUES IN (42);   -- Sem 4, 2024-25  ← new branch data lives here

CREATE TABLE results_sem_4_2026 PARTITION OF results_by_semester
  FOR VALUES IN (1);    -- Sem 4, 2025-26  ← original COE students

CREATE TABLE results_sem_other PARTITION OF results_by_semester
  DEFAULT;              -- catch-all for any other semesters

-- ── Populate from existing results table ─────────────────────────────────────
INSERT INTO results_by_semester
  (student_id, subject_id, semester_id, component_id,
   marks_obtained, maximum_marks, grade, is_pass, branch_name, created_at)
SELECT
  r.student_id,
  r.subject_id,
  sub.semester_id,
  r.component_id,
  r.marks_obtained,
  r.maximum_marks,
  r.grade,
  r.is_pass,
  b.branch_name,
  r.created_at
FROM results r
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN branches b   ON b.branch_id    = sub.branch_id;

-- ── Indexes on partitions ─────────────────────────────────────────────────────
CREATE INDEX idx_rbs_student  ON results_by_semester (student_id);
CREATE INDEX idx_rbs_subject  ON results_by_semester (subject_id);
CREATE INDEX idx_rbs_branch   ON results_by_semester (branch_name);

-- ── Show partition stats ──────────────────────────────────────────────────────
-- Run this query to see how rows are distributed across partitions:
--
-- SELECT
--   c.relname      AS partition_name,
--   c.reltuples::bigint AS estimated_rows
-- FROM pg_inherits i
-- JOIN pg_class p ON p.oid = i.inhparent
-- JOIN pg_class c ON c.oid = i.inhrelid
-- WHERE p.relname = 'results_by_semester';


-- ── ALSO partition attendance_by_semester ────────────────────────────────────
DROP TABLE IF EXISTS attendance_by_semester CASCADE;

CREATE TABLE attendance_by_semester (
  attendance_id   SERIAL,
  student_id      VARCHAR(20)   NOT NULL,
  subject_id      INT           NOT NULL,
  semester_id     INT           NOT NULL,
  branch_name     VARCHAR(100),
  total_conducted INT           NOT NULL DEFAULT 0,
  total_attended  INT           NOT NULL DEFAULT 0,
  PRIMARY KEY (attendance_id, semester_id)
) PARTITION BY LIST (semester_id);

CREATE TABLE attendance_sem_1_2023 PARTITION OF attendance_by_semester FOR VALUES IN (39);
CREATE TABLE attendance_sem_2_2024 PARTITION OF attendance_by_semester FOR VALUES IN (40);
CREATE TABLE attendance_sem_3_2024 PARTITION OF attendance_by_semester FOR VALUES IN (41);
CREATE TABLE attendance_sem_4_2025 PARTITION OF attendance_by_semester FOR VALUES IN (42);
CREATE TABLE attendance_sem_4_2026 PARTITION OF attendance_by_semester FOR VALUES IN (1);
CREATE TABLE attendance_sem_other  PARTITION OF attendance_by_semester DEFAULT;

INSERT INTO attendance_by_semester
  (student_id, subject_id, semester_id, branch_name, total_conducted, total_attended)
SELECT
  a.student_id,
  a.subject_id,
  sub.semester_id,
  b.branch_name,
  a.total_conducted,
  a.total_attended
FROM attendance a
JOIN subjects sub ON sub.subject_id = a.subject_id
JOIN branches b   ON b.branch_id    = sub.branch_id;

CREATE INDEX idx_abs_student ON attendance_by_semester (student_id);
CREATE INDEX idx_abs_branch  ON attendance_by_semester (branch_name);


-- =============================================================================
-- PART B: ROW-LEVEL SECURITY (RLS)
-- =============================================================================
-- Creates 3 application roles with restricted DB-level access.
-- Even if the application layer has a bug, the database enforces data isolation.
-- =============================================================================

-- ── Create application roles ──────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_student') THEN
    CREATE ROLE app_student;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_faculty') THEN
    CREATE ROLE app_faculty;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_admin') THEN
    CREATE ROLE app_admin;
  END IF;
END $$;

-- ── Grant schema and table access ────────────────────────────────────────────
GRANT USAGE ON SCHEMA public TO app_student, app_faculty, app_admin;

-- Students: read-only on their own data tables
GRANT SELECT ON students, results, attendance, student_fees,
               fee_payments, re_exam_registrations, notifications,
               subjects, semesters, academic_years, branches,
               exam_components, news, subject_enrollments
  TO app_student;

-- Faculty: read on academic data, write on attendance and results
GRANT SELECT ON ALL TABLES IN SCHEMA public TO app_faculty;
GRANT INSERT, UPDATE ON attendance, results, news, attendance_marks TO app_faculty;

-- Admin: full access
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO app_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO app_admin;

-- ── Enable RLS on sensitive tables ───────────────────────────────────────────
ALTER TABLE results              ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance           ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_fees         ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications        ENABLE ROW LEVEL SECURITY;
ALTER TABLE re_exam_registrations ENABLE ROW LEVEL SECURITY;

-- ── RLS Policies: results ─────────────────────────────────────────────────────
-- Students see ONLY their own rows
CREATE POLICY student_own_results
  ON results FOR SELECT TO app_student
  USING (student_id = current_setting('app.current_student_id', true));

-- Faculty see ALL results (to grade / review)
CREATE POLICY faculty_all_results
  ON results FOR ALL TO app_faculty
  USING (true);

-- Admin sees and modifies everything
CREATE POLICY admin_all_results
  ON results FOR ALL TO app_admin
  USING (true);

-- ── RLS Policies: attendance ──────────────────────────────────────────────────
CREATE POLICY student_own_attendance
  ON attendance FOR SELECT TO app_student
  USING (student_id = current_setting('app.current_student_id', true));

CREATE POLICY faculty_all_attendance
  ON attendance FOR ALL TO app_faculty
  USING (true);

CREATE POLICY admin_all_attendance
  ON attendance FOR ALL TO app_admin
  USING (true);

-- ── RLS Policies: student_fees ────────────────────────────────────────────────
CREATE POLICY student_own_fees
  ON student_fees FOR SELECT TO app_student
  USING (student_id = current_setting('app.current_student_id', true));

CREATE POLICY admin_all_fees
  ON student_fees FOR ALL TO app_admin
  USING (true);

-- ── RLS Policies: notifications ───────────────────────────────────────────────
CREATE POLICY student_own_notifications
  ON notifications FOR SELECT TO app_student
  USING (student_id = current_setting('app.current_student_id', true));

CREATE POLICY admin_all_notifications
  ON notifications FOR ALL TO app_admin
  USING (true);

-- ── RLS Policies: re_exam_registrations ──────────────────────────────────────
CREATE POLICY student_own_reexam
  ON re_exam_registrations FOR SELECT TO app_student
  USING (student_id = current_setting('app.current_student_id', true));

CREATE POLICY admin_all_reexam
  ON re_exam_registrations FOR ALL TO app_admin
  USING (true);


-- =============================================================================
-- HOW TO DEMONSTRATE RLS IN pgAdmin
-- =============================================================================
-- Run these queries one by one in pgAdmin to show RLS in action:
--
-- Step 1: Switch to student role and set student context
--   SET ROLE app_student;
--   SET app.current_student_id = 'AIML23001';
--
-- Step 2: Query results — only AIML23001's rows appear
--   SELECT student_id, grade, marks_obtained FROM results LIMIT 10;
--
-- Step 3: Try to access another student's data — returns 0 rows (blocked!)
--   SELECT * FROM results WHERE student_id = 'AIML23002';
--
-- Step 4: Switch to admin — sees everything
--   RESET ROLE;
--   SELECT student_id, grade FROM results LIMIT 10;
-- =============================================================================
