-- =============================================================================
-- College Student Dashboard - PostgreSQL Schema
-- Fully Normalized (3NF) with proper constraints, indexes, and cascading rules
-- =============================================================================
--
-- ENTITY RELATIONSHIP SUMMARY:
--
-- academic_years (1) ----< (N) semesters
-- branches (1) ----< (N) students, faculty, subjects
-- semesters (1) ----< (N) subjects
-- subjects (1) ----< (N) subject_batches, subject_enrollments, semester_timetable,
--                    exam_timetable, attendance, results, re_exam_registrations
-- students (1) ----< (N) subject_enrollments, attendance, results, payments,
--                    re_exam_registrations
-- faculty (1) ----< (N) semester_timetable, news
-- rooms (1) ----< (N) semester_timetable
-- payments (1) ----< (0..1) re_exam_registrations
--
-- =============================================================================

-- Drop existing objects (run in reverse dependency order for clean setup)
-- Uncomment below when recreating from scratch
-- DROP SCHEMA IF EXISTS college_dashboard CASCADE;
-- CREATE SCHEMA college_dashboard;
-- SET search_path TO college_dashboard;

BEGIN;

-- =============================================================================
-- ENUM TYPES
-- =============================================================================

CREATE TYPE user_role AS ENUM ('student', 'admin', 'accounts', 'teacher');
CREATE TYPE day_of_week AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday');
CREATE TYPE exam_type AS ENUM ('mid_term_1', 'mid_term_2', 'term_end', 're_exam');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded');
CREATE TYPE re_exam_status AS ENUM ('eligible', 'pending_confirmation', 'payment_pending', 'paid', 'rejected', 'expired');
CREATE TYPE news_priority AS ENUM ('low', 'normal', 'high', 'urgent');
CREATE TYPE news_category AS ENUM ('fee_reminder', 'event', 'exam_date', 'timetable', 'general');

-- =============================================================================
-- LOOKUP / REFERENCE TABLES
-- =============================================================================

-- Academic years (e.g., 2024-2025)
CREATE TABLE academic_years (
    academic_year_id   SERIAL PRIMARY KEY,
    year_label         VARCHAR(20) NOT NULL UNIQUE,
    start_date         DATE NOT NULL,
    end_date           DATE NOT NULL,
    is_current         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_academic_year_dates CHECK (end_date > start_date)
);

-- Branches/Departments (CSE, ECE, Mechanical, etc.)
CREATE TABLE branches (
    branch_id          SERIAL PRIMARY KEY,
    branch_code        VARCHAR(10) NOT NULL UNIQUE,
    branch_name        VARCHAR(100) NOT NULL,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Semesters (1-8, linked to academic year)
CREATE TABLE semesters (
    semester_id        SERIAL PRIMARY KEY,
    academic_year_id   INT NOT NULL REFERENCES academic_years(academic_year_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    semester_number    SMALLINT NOT NULL,
    start_date         DATE NOT NULL,
    end_date           DATE NOT NULL,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_semester_number CHECK (semester_number >= 1 AND semester_number <= 8),
    CONSTRAINT chk_semester_dates CHECK (end_date > start_date),
    UNIQUE (academic_year_id, semester_number)
);

-- =============================================================================
-- FACULTY
-- =============================================================================

CREATE TABLE faculty (
    faculty_id         SERIAL PRIMARY KEY,
    branch_id          INT NOT NULL REFERENCES branches(branch_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    employee_id        VARCHAR(20) NOT NULL UNIQUE,
    name               VARCHAR(100) NOT NULL,
    email              VARCHAR(255) NOT NULL UNIQUE,
    password_hash      VARCHAR(255),
    role               user_role NOT NULL DEFAULT 'admin',
    is_active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- STUDENTS
-- =============================================================================

CREATE TABLE students (
    student_id         VARCHAR(20) PRIMARY KEY,
    branch_id          INT NOT NULL REFERENCES branches(branch_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    name               VARCHAR(100) NOT NULL,
    email              VARCHAR(255) NOT NULL UNIQUE,
    password_hash      VARCHAR(255),
    current_semester_id INT REFERENCES semesters(semester_id) ON DELETE SET NULL ON UPDATE CASCADE,
    admission_year     SMALLINT NOT NULL,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_admission_year CHECK (admission_year >= 2000 AND admission_year <= 2100)
);

-- =============================================================================
-- SUBJECTS (with batch support for practicals)
-- =============================================================================

CREATE TABLE subjects (
    subject_id         SERIAL PRIMARY KEY,
    branch_id          INT NOT NULL REFERENCES branches(branch_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    semester_id        INT NOT NULL REFERENCES semesters(semester_id) ON DELETE CASCADE ON UPDATE CASCADE,
    subject_code       VARCHAR(20) NOT NULL,
    subject_name       VARCHAR(150) NOT NULL,
    credits            NUMERIC(3,1) NOT NULL,
    is_practical       BOOLEAN NOT NULL DEFAULT FALSE,
    pass_percentage    NUMERIC(4,2) NOT NULL DEFAULT 40.00,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_credits CHECK (credits > 0 AND credits <= 10),
    CONSTRAINT chk_pass_percentage CHECK (pass_percentage >= 0 AND pass_percentage <= 100),
    UNIQUE (branch_id, semester_id, subject_code)
);

-- Batches for practical subjects (e.g., Physics Lab - Batch A, Batch B)
CREATE TABLE subject_batches (
    batch_id           SERIAL PRIMARY KEY,
    subject_id         INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    batch_name         VARCHAR(50) NOT NULL,
    max_students       SMALLINT NOT NULL DEFAULT 30,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_max_students CHECK (max_students > 0 AND max_students <= 100),
    UNIQUE (subject_id, batch_name)
);

-- Student enrollment in subjects (and batch for practicals)
CREATE TABLE subject_enrollments (
    enrollment_id      SERIAL PRIMARY KEY,
    student_id         VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
    subject_id         INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    batch_id           INT REFERENCES subject_batches(batch_id) ON DELETE SET NULL ON UPDATE CASCADE,
    enrolled_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, subject_id)
);

-- =============================================================================
-- ROOMS (for timetable)
-- =============================================================================

CREATE TABLE rooms (
    room_id            SERIAL PRIMARY KEY,
    room_code          VARCHAR(20) NOT NULL UNIQUE,
    building           VARCHAR(50),
    capacity           SMALLINT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_capacity CHECK (capacity IS NULL OR capacity > 0)
);

-- =============================================================================
-- SEMESTER TIMETABLE (weekly recurring)
-- =============================================================================

CREATE TABLE semester_timetable (
    timetable_id       SERIAL PRIMARY KEY,
    subject_id         INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    batch_id           INT REFERENCES subject_batches(batch_id) ON DELETE CASCADE ON UPDATE CASCADE,
    faculty_id         INT NOT NULL REFERENCES faculty(faculty_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    room_id            INT REFERENCES rooms(room_id) ON DELETE SET NULL ON UPDATE CASCADE,
    day_of_week        day_of_week NOT NULL,
    start_time         TIME NOT NULL,
    end_time           TIME NOT NULL,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_timetable_time CHECK (end_time > start_time)
);

-- =============================================================================
-- EXAM TIMETABLE
-- =============================================================================

CREATE TABLE exam_timetable (
    exam_id            SERIAL PRIMARY KEY,
    subject_id         INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    exam_type          exam_type NOT NULL,
    exam_date          DATE NOT NULL,
    start_time         TIME NOT NULL,
    duration_minutes   SMALLINT NOT NULL,
    venue              VARCHAR(100) NOT NULL,
    instructions       TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_duration CHECK (duration_minutes > 0 AND duration_minutes <= 180)
);

-- =============================================================================
-- ATTENDANCE
-- =============================================================================

CREATE TABLE attendance (
    attendance_id      SERIAL PRIMARY KEY,
    student_id         VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
    subject_id         INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    batch_id           INT REFERENCES subject_batches(batch_id) ON DELETE SET NULL ON UPDATE CASCADE,
    total_conducted    INT NOT NULL DEFAULT 0,
    total_attended     INT NOT NULL DEFAULT 0,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_attendance_conducted CHECK (total_conducted >= 0),
    CONSTRAINT chk_attendance_attended CHECK (total_attended >= 0 AND total_attended <= total_conducted)
);

-- Partial unique indexes (PostgreSQL treats NULLs as distinct in UNIQUE, so we need partial indexes)
CREATE UNIQUE INDEX idx_attendance_unique_theory
    ON attendance (student_id, subject_id) WHERE batch_id IS NULL;
CREATE UNIQUE INDEX idx_attendance_unique_practical
    ON attendance (student_id, subject_id, batch_id) WHERE batch_id IS NOT NULL;

-- =============================================================================
-- RESULTS (Mid1, Mid2, Term End, ICA)
-- =============================================================================

CREATE TABLE exam_components (
    component_id       SERIAL PRIMARY KEY,
    component_name     VARCHAR(50) NOT NULL UNIQUE
);

-- Insert default exam components
INSERT INTO exam_components (component_name) VALUES 
    ('mid_term_1'), ('mid_term_2'), ('term_end'), ('ica');

CREATE TABLE results (
    result_id          SERIAL PRIMARY KEY,
    student_id         VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
    subject_id         INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    component_id       INT NOT NULL REFERENCES exam_components(component_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    marks_obtained     NUMERIC(5,2) NOT NULL,
    maximum_marks      NUMERIC(5,2) NOT NULL,
    grade              VARCHAR(5),
    is_pass            BOOLEAN,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_marks_obtained CHECK (marks_obtained >= 0 AND marks_obtained <= maximum_marks),
    CONSTRAINT chk_maximum_marks CHECK (maximum_marks > 0),
    UNIQUE (student_id, subject_id, component_id)
);

-- =============================================================================
-- FEE TYPES & PAYMENTS
-- =============================================================================

CREATE TABLE fee_types (
    fee_type_id        SERIAL PRIMARY KEY,
    fee_name           VARCHAR(50) NOT NULL UNIQUE,
    description        VARCHAR(255)
);

INSERT INTO fee_types (fee_name, description) VALUES 
    ('tuition', 'Semester tuition fee'),
    ('exam_fee', 'Examination fee'),
    ('re_exam_fee', 'Re-examination registration fee'),
    ('other', 'Miscellaneous fee');

CREATE TABLE payments (
    payment_id         SERIAL PRIMARY KEY,
    student_id         VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    semester_id        INT NOT NULL REFERENCES semesters(semester_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    fee_type_id        INT NOT NULL REFERENCES fee_types(fee_type_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    amount             NUMERIC(10,2) NOT NULL,
    currency           VARCHAR(3) NOT NULL DEFAULT 'INR',
    payment_status     payment_status NOT NULL DEFAULT 'pending',
    payment_date       TIMESTAMPTZ,
    receipt_url        VARCHAR(500),
    razorpay_order_id  VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    razorpay_signature VARCHAR(255),
    metadata           JSONB,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_amount CHECK (amount > 0)
);

-- =============================================================================
-- RE-EXAM REGISTRATIONS
-- =============================================================================

CREATE TABLE re_exam_registrations (
    registration_id    SERIAL PRIMARY KEY,
    student_id         VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
    subject_id         INT NOT NULL REFERENCES subjects(subject_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    semester_id        INT NOT NULL REFERENCES semesters(semester_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    status             re_exam_status NOT NULL DEFAULT 'eligible',
    payment_id         INT REFERENCES payments(payment_id) ON DELETE SET NULL ON UPDATE CASCADE,
    confirmation_sent_at TIMESTAMPTZ,
    registered_at      TIMESTAMPTZ,
    window_opens_at    TIMESTAMPTZ NOT NULL,
    window_closes_at   TIMESTAMPTZ NOT NULL,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_re_exam_window CHECK (window_closes_at > window_opens_at),
    UNIQUE (student_id, subject_id, semester_id)
);

-- =============================================================================
-- NEWS & ANNOUNCEMENTS
-- =============================================================================

CREATE TABLE news (
    news_id            SERIAL PRIMARY KEY,
    faculty_id         INT REFERENCES faculty(faculty_id) ON DELETE SET NULL ON UPDATE CASCADE,
    title              VARCHAR(255) NOT NULL,
    description        TEXT NOT NULL,
    category           news_category NOT NULL DEFAULT 'general',
    priority           news_priority NOT NULL DEFAULT 'normal',
    is_published       BOOLEAN NOT NULL DEFAULT FALSE,
    published_at       TIMESTAMPTZ,
    expires_at         TIMESTAMPTZ,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- INDEXES (frequently queried fields)
-- =============================================================================

-- Students
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_branch ON students(branch_id);
CREATE INDEX idx_students_current_semester ON students(current_semester_id);

-- Faculty
CREATE INDEX idx_faculty_email ON faculty(email);
CREATE INDEX idx_faculty_branch ON faculty(branch_id);

-- Subjects
CREATE INDEX idx_subjects_semester ON subjects(semester_id);
CREATE INDEX idx_subjects_branch_semester ON subjects(branch_id, semester_id);

-- Subject enrollments
CREATE INDEX idx_enrollments_student ON subject_enrollments(student_id);
CREATE INDEX idx_enrollments_subject ON subject_enrollments(subject_id);

-- Attendance
CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_subject ON attendance(subject_id);
CREATE INDEX idx_attendance_student_semester ON attendance(student_id) 
    INCLUDE (subject_id, total_conducted, total_attended);

-- Results
CREATE INDEX idx_results_student ON results(student_id);
CREATE INDEX idx_results_subject ON results(subject_id);
CREATE INDEX idx_results_student_subject ON results(student_id, subject_id);

-- Payments
CREATE INDEX idx_payments_student ON payments(student_id);
CREATE INDEX idx_payments_semester ON payments(semester_id);
CREATE INDEX idx_payments_status ON payments(payment_status);
CREATE INDEX idx_payments_date ON payments(payment_date) WHERE payment_date IS NOT NULL;
CREATE INDEX idx_payments_razorpay_order ON payments(razorpay_order_id) WHERE razorpay_order_id IS NOT NULL;

-- Re-exam registrations
CREATE INDEX idx_re_exam_student ON re_exam_registrations(student_id);
CREATE INDEX idx_re_exam_status ON re_exam_registrations(status);
CREATE INDEX idx_re_exam_window ON re_exam_registrations(window_opens_at, window_closes_at);

-- News
CREATE INDEX idx_news_published ON news(is_published, published_at) WHERE is_published = TRUE;
CREATE INDEX idx_news_priority ON news(priority);
CREATE INDEX idx_news_category ON news(category);
CREATE INDEX idx_news_created ON news(created_at DESC);

-- Semester timetable
CREATE INDEX idx_semester_timetable_subject ON semester_timetable(subject_id);
CREATE INDEX idx_semester_timetable_day ON semester_timetable(day_of_week);
CREATE INDEX idx_semester_timetable_faculty ON semester_timetable(faculty_id);

-- Exam timetable
CREATE INDEX idx_exam_timetable_subject ON exam_timetable(subject_id);
CREATE INDEX idx_exam_timetable_date ON exam_timetable(exam_date);
CREATE INDEX idx_exam_timetable_type ON exam_timetable(exam_type);

-- =============================================================================
-- UPDATED_AT TRIGGER
-- =============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON academic_years
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON branches
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON semesters
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON faculty
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON subjects
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON subject_batches
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON subject_enrollments
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON rooms
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON semester_timetable
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON exam_timetable
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON attendance
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON results
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON re_exam_registrations
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trigger_updated_at BEFORE UPDATE ON news
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =============================================================================
-- HELPER VIEWS (PRD business logic)
-- =============================================================================

-- Attendance dashboard view: percentage, color indicator, "can miss" (75% rule)
-- Can Miss = Floor((Attended / 0.75) - Total Conducted)
CREATE OR REPLACE VIEW attendance_dashboard AS
SELECT
    a.attendance_id,
    a.student_id,
    s.name AS student_name,
    a.subject_id,
    sub.subject_name,
    sub.semester_id,
    a.total_conducted,
    a.total_attended,
    a.total_conducted - a.total_attended AS total_missed,
    CASE
        WHEN a.total_conducted = 0 THEN 0
        ELSE ROUND((a.total_attended::NUMERIC / a.total_conducted) * 100, 2)
    END AS attendance_percentage,
    CASE
        WHEN a.total_conducted = 0 THEN NULL
        ELSE GREATEST(0, FLOOR((a.total_attended / 0.75) - a.total_conducted)::INT)
    END AS can_miss_count,
    CASE
        WHEN a.total_conducted = 0 THEN 'unknown'
        WHEN (a.total_attended::NUMERIC / a.total_conducted) * 100 <= 79 THEN 'red'
        WHEN (a.total_attended::NUMERIC / a.total_conducted) * 100 = 80 THEN 'yellow'
        ELSE 'green'
    END AS status_color,
    sub.pass_percentage AS attendance_threshold
FROM attendance a
JOIN students s ON a.student_id = s.student_id
JOIN subjects sub ON a.subject_id = sub.subject_id;

COMMIT;
