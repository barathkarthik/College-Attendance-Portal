-- =============================================================================
-- Migration 008: Faculty-Subject mapping table + 'faculty' role
-- Run AFTER 007_teacher_role.sql
-- =============================================================================

BEGIN;

-- 1) Add 'faculty' to the user_role enum
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'faculty';

COMMIT;

-- Enum value additions cannot run inside the same transaction as DML that
-- uses them, so we commit first, then proceed.

BEGIN;

-- 2) Update existing 'teacher' roles to 'faculty'
UPDATE faculty SET role = 'faculty' WHERE role = 'teacher';

-- 3) Create faculty_subjects mapping table
CREATE TABLE IF NOT EXISTS faculty_subjects (
    id          SERIAL PRIMARY KEY,
    faculty_id  INT NOT NULL REFERENCES faculty(faculty_id) ON DELETE CASCADE ON UPDATE CASCADE,
    subject_id  INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    semester_id INT NOT NULL REFERENCES semesters(semester_id) ON DELETE CASCADE ON UPDATE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (faculty_id, subject_id, semester_id)
);

CREATE INDEX IF NOT EXISTS idx_faculty_subjects_faculty ON faculty_subjects(faculty_id);
CREATE INDEX IF NOT EXISTS idx_faculty_subjects_subject ON faculty_subjects(subject_id);

-- 4) Populate faculty_subjects from existing semester_timetable data
INSERT INTO faculty_subjects (faculty_id, subject_id, semester_id)
SELECT DISTINCT st.faculty_id, st.subject_id, sub.semester_id
FROM semester_timetable st
JOIN subjects sub ON st.subject_id = sub.subject_id
WHERE st.faculty_id IS NOT NULL
ON CONFLICT (faculty_id, subject_id, semester_id) DO NOTHING;

COMMIT;
