-- =============================================================================
-- College Student Dashboard - Seed Data
-- Academic Year 2025-26 | Branch: Computer Engineering | Semester 4
-- Run AFTER schema.sql
-- =============================================================================

BEGIN;

-- =============================================================================
-- ACADEMIC YEAR
-- =============================================================================

INSERT INTO academic_years (year_label, start_date, end_date, is_current)
VALUES ('2025-26', '2025-07-01', '2026-06-30', true)
ON CONFLICT (year_label) DO NOTHING;

-- =============================================================================
-- BRANCH
-- =============================================================================

INSERT INTO branches (branch_code, branch_name)
VALUES ('COE', 'Computer Engineering')
ON CONFLICT (branch_code) DO NOTHING;

-- =============================================================================
-- SEMESTER
-- =============================================================================

INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 4, '2026-01-02', '2026-05-31'
FROM academic_years ay
WHERE ay.year_label = '2025-26'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

-- =============================================================================
-- FACULTY (from timetable)
-- =============================================================================

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP001', 'Dr. Jyoti Verma', 'jyoti.verma@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP002', 'Prof. Jaysheel Dabhade', 'jaysheel.dabhade@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP003', 'Prof. Variza Negi', 'variza.negi@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP004', 'Prof. Asha Rawat', 'asha.rawat@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP005', 'Dr. Toral Shah', 'toral.shah@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP006', 'Dr. Preeti Gupta', 'preeti.gupta@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP007', 'Prof. Preeti Agrawal', 'preeti.agrawal@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP008', 'Dr. Snehal Lohi', 'snehal.lohi@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'teacher';

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP009', 'Design Experience Coordinator', 'de.coordinator@college.edu', 'admin'
FROM branches b WHERE b.branch_code = 'COE'
ON CONFLICT (email) DO UPDATE SET role = 'admin';

-- =============================================================================
-- ROOMS (from timetable)
-- =============================================================================

INSERT INTO rooms (room_code, building, capacity) VALUES
('L-101', 'Lab Block', 30),
('L-102', 'Lab Block', 30),
('L-106', 'Lab Block', 30),
('L-110', 'Lab Block', 30),
('L-210', 'Lab Block', 30),
('C-001', 'Classroom Block', 60),
('C-005', 'Classroom Block', 60),
('C-307', 'Classroom Block', 60),
('C-308', 'Classroom Block', 60),
('CR-101-PH2', 'Conference Room', 100)
ON CONFLICT (room_code) DO NOTHING;

-- =============================================================================
-- SUBJECTS (from timetable - B.Tech Computer Engineering Sem 4)
-- =============================================================================

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702BS0C080', 'Complex Variables and Transforms', 4.0, false, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702C00C059', 'Computer Organization and Architecture', 3.0, false, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702C00C071', 'Design and Analysis of Algorithms', 4.0, true, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702A10C027', 'Database Management Systems', 4.0, true, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702C00C072', 'Microprocessor and Microcontroller', 4.0, true, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702C00C058', 'Theoretical Computer Science', 3.0, false, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702A10C028', 'Web Programming', 3.0, true, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702C00C073', 'Object Oriented Programming through JAVA', 2.0, true, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id, '702EE0C007', 'Design Experience 1', 2.0, true, 40.00
FROM branches b, semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

-- =============================================================================
-- SUBJECT BATCHES (B1, B2 for practical/tutorial subjects)
-- =============================================================================

-- CVT (tutorial batches)
INSERT INTO subject_batches (subject_id, batch_name, max_students)
SELECT sub.subject_id, batch, 30 FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id,
LATERAL (VALUES ('B1'), ('B2')) AS t(batch)
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
  AND sub.subject_code = '702BS0C080'
ON CONFLICT (subject_id, batch_name) DO NOTHING;

-- DAA, DBMS, MPMC, WP, OOPJ, DE1 (practical batches)
INSERT INTO subject_batches (subject_id, batch_name, max_students)
SELECT sub.subject_id, batch, 30 FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id,
LATERAL (VALUES ('B1'), ('B2')) AS t(batch)
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
  AND sub.subject_code IN ('702C00C071', '702A10C027', '702C00C072', '702A10C028', '702C00C073', '702EE0C007')
ON CONFLICT (subject_id, batch_name) DO NOTHING;

-- TCS (tutorial batches)
INSERT INTO subject_batches (subject_id, batch_name, max_students)
SELECT sub.subject_id, batch, 30 FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id,
LATERAL (VALUES ('B1'), ('B2')) AS t(batch)
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
  AND sub.subject_code = '702C00C058'
ON CONFLICT (subject_id, batch_name) DO NOTHING;

-- =============================================================================
-- 20 SAMPLE STUDENTS (Division A - Semester 4)
-- =============================================================================

INSERT INTO students (student_id, branch_id, name, email, current_semester_id, admission_year)
SELECT 
    'COE24' || LPAD(n::text, 3, '0'),
    b.branch_id,
    'Student ' || n,
    'coe24' || LPAD(n::text, 3, '0') || '@college.edu',
    s.semester_id,
    2024
FROM branches b
CROSS JOIN semesters s
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
CROSS JOIN generate_series(1, 20) AS n
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
ON CONFLICT (student_id) DO NOTHING;

-- =============================================================================
-- SUBJECT ENROLLMENTS (all 20 students in all 9 subjects)
-- Students 1-10 in B1, Students 11-20 in B2 for batch subjects
-- =============================================================================

-- Theory-only subject (COA) - no batch
INSERT INTO subject_enrollments (student_id, subject_id)
SELECT st.student_id, sub.subject_id
FROM students st
JOIN branches b ON st.branch_id = b.branch_id
CROSS JOIN subjects sub
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
  AND sub.subject_code = '702C00C059'
  AND st.current_semester_id = s.semester_id
ON CONFLICT (student_id, subject_id) DO NOTHING;

-- CVT, TCS (tutorial batches) - students 1-10 -> B1, 11-20 -> B2
INSERT INTO subject_enrollments (student_id, subject_id, batch_id)
SELECT st.student_id, sub.subject_id,
    (SELECT sb.batch_id FROM subject_batches sb 
     WHERE sb.subject_id = sub.subject_id 
     AND sb.batch_name = CASE WHEN NULLIF(regexp_replace(st.student_id, '^COE24', ''), '')::int <= 10 THEN 'B1' ELSE 'B2' END)
FROM students st
JOIN branches b ON st.branch_id = b.branch_id
CROSS JOIN subjects sub
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
  AND sub.subject_code IN ('702BS0C080', '702C00C058')
  AND st.current_semester_id = s.semester_id
ON CONFLICT (student_id, subject_id) DO NOTHING;

-- Practical subjects (DAA, DBMS, MPMC, WP, OOPJ, DE1) - same batch logic
INSERT INTO subject_enrollments (student_id, subject_id, batch_id)
SELECT st.student_id, sub.subject_id,
    (SELECT sb.batch_id FROM subject_batches sb 
     WHERE sb.subject_id = sub.subject_id 
     AND sb.batch_name = CASE WHEN NULLIF(regexp_replace(st.student_id, '^COE24', ''), '')::int <= 10 THEN 'B1' ELSE 'B2' END)
FROM students st
JOIN branches b ON st.branch_id = b.branch_id
CROSS JOIN subjects sub
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4
  AND sub.subject_code IN ('702C00C071', '702A10C027', '702C00C072', '702A10C028', '702C00C073', '702EE0C007')
  AND st.current_semester_id = s.semester_id
ON CONFLICT (student_id, subject_id) DO NOTHING;

-- Theory subjects without batch (CVT theory, DAA theory, DBMS theory, MPMC theory, WP theory, TCS theory) - no enrollment batch needed
-- Actually, enrollment is per subject. For subjects with batches, we assign batch_id. For COA we don't.
-- For CVT, DAA, DBMS, etc. - they have batches for practical/tutorial. So we need batch_id in enrollment.
-- I already did CVT, TCS, and the practical subjects. What about subjects that are theory-only like CVT theory portion?
-- CVT has both theory (3 hrs) and tutorial (1 hr). The tutorial has batches. For theory, everyone attends together.
-- So for CVT enrollment, we still need a batch for the tutorial slot - so the enrollment has batch_id. Good.

-- WP and DAA etc have theory + practical. Same logic - enrollment needs batch_id for the practical/tutorial component.
-- We're good.

-- But wait - student_id format. We have COE24001, COE24002, ... COE24020. The regexp_replace for COE24 would leave 001, 002 etc. 
-- Casting to int gives 1, 2, ... 20. Good.

-- =============================================================================
-- INITIAL ATTENDANCE RECORDS (for enrolled students - optional, with 0 values)
-- =============================================================================

INSERT INTO attendance (student_id, subject_id, batch_id, total_conducted, total_attended)
SELECT se.student_id, se.subject_id, se.batch_id, 0, 0
FROM subject_enrollments se
ON CONFLICT DO NOTHING;
-- Note: May need to handle unique constraint - we have partial unique indexes. Let me remove this if it causes issues.
-- Actually the attendance table doesn't have ON CONFLICT - we'd need (student_id, subject_id) or (student_id, subject_id, batch_id).
-- The partial indexes mean we can't use ON CONFLICT. Let me just do INSERT and it should work if no duplicates.
-- Actually we might get duplicate key errors. Let me use ON CONFLICT - but the unique constraint is via partial indexes.
-- We need to insert one row per (student, subject, batch). For theory subjects (COA), batch_id is NULL.
-- So we'll get one row per student per subject. For subjects with batches, we need batch_id.
-- The attendance table - each student has one row per subject. For practical subjects, do we have one row per (student, subject, batch)?
-- Yes - a student in DAA B1 has attendance for (student, subject=DAA, batch=B1). So we need to insert that.
-- Our enrollments have batch_id for batch subjects. For COA, batch_id is NULL. So we're good.
-- Let me keep the attendance insert - it might fail on conflict. I'll use INSERT ... ON CONFLICT. But the conflict target 
-- for partial unique index is tricky. In PostgreSQL we can use ON CONFLICT (student_id, subject_id) WHERE batch_id IS NULL
-- and ON CONFLICT (student_id, subject_id, batch_id) WHERE batch_id IS NOT NULL. We can't specify both in one INSERT.
-- Better to skip attendance seed or do it in two separate inserts. Actually, the simplest is to just insert - if a student
-- has enrollment, we create attendance. First run will succeed. Re-run might fail. Let me add ON CONFLICT DO NOTHING
-- but we need a conflict target. For tables with unique constraint we can use that. Our unique is via partial indexes.
-- I'll remove the attendance seed to keep it simple - the app can create attendance when first needed. Or we can use
-- INSERT ... WHERE NOT EXISTS. Let me do that.

INSERT INTO attendance (student_id, subject_id, batch_id, total_conducted, total_attended)
SELECT se.student_id, se.subject_id, se.batch_id, 0, 0
FROM subject_enrollments se
WHERE NOT EXISTS (
    SELECT 1 FROM attendance a 
    WHERE a.student_id = se.student_id AND a.subject_id = se.subject_id 
    AND ((se.batch_id IS NULL AND a.batch_id IS NULL) OR (se.batch_id IS NOT NULL AND se.batch_id = a.batch_id))
);

-- =============================================================================
-- SEMESTER TIMETABLE (from uploaded image - Division A, effective 02.01.2026)
-- =============================================================================

-- Helper: Insert timetable entry
-- Format: subject_code, batch_name (NULL for theory), faculty_email, room_code, day, start_time, end_time

-- MONDAY
INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'monday'::day_of_week, '09:00', '10:00'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.agrawal@college.edu'
JOIN rooms r ON r.room_code = 'L-210'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702A10C028';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'monday'::day_of_week, '10:05', '11:05'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.agrawal@college.edu'
JOIN rooms r ON r.room_code = 'L-210'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702A10C028';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'monday'::day_of_week, '11:15', '12:15'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'toral.shah@college.edu'
JOIN rooms r ON r.room_code = 'C-005'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C072';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'monday'::day_of_week, '12:20', '13:20'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'variza.negi@college.edu'
JOIN rooms r ON r.room_code = 'C-005'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C071';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'monday'::day_of_week, '14:00', '15:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B1'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jyoti.verma@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702BS0C080';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'monday'::day_of_week, '15:05', '16:05'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B1'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.gupta@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C058';

-- TUESDAY
INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'tuesday'::day_of_week, '09:00', '10:00'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jaysheel.dabhade@college.edu'
JOIN rooms r ON r.room_code = 'CR-101-PH2'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C059';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'tuesday'::day_of_week, '10:05', '11:05'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jaysheel.dabhade@college.edu'
JOIN rooms r ON r.room_code = 'CR-101-PH2'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C059';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'tuesday'::day_of_week, '11:15', '12:15'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'toral.shah@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C072';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'tuesday'::day_of_week, '12:20', '13:20'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'asha.rawat@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702A10C027';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'tuesday'::day_of_week, '14:00', '15:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'asha.rawat@college.edu'
JOIN rooms r ON r.room_code = 'L-110'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702A10C027';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'tuesday'::day_of_week, '15:05', '16:05'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.agrawal@college.edu'
JOIN rooms r ON r.room_code = 'L-210'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702A10C028';

-- WEDNESDAY
INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'wednesday'::day_of_week, '09:00', '10:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B1'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'variza.negi@college.edu'
JOIN rooms r ON r.room_code = 'L-106'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C071';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'wednesday'::day_of_week, '10:05', '11:05'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jyoti.verma@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702BS0C080';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'wednesday'::day_of_week, '11:15', '12:15'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jyoti.verma@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702BS0C080';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'wednesday'::day_of_week, '12:20', '13:20'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'variza.negi@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C071';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'wednesday'::day_of_week, '14:00', '15:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B1'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'snehal.lohi@college.edu'
JOIN rooms r ON r.room_code = 'L-110'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C073';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'wednesday'::day_of_week, '15:05', '16:05'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jyoti.verma@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702BS0C080';

-- THURSDAY
INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'thursday'::day_of_week, '09:00', '10:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'toral.shah@college.edu'
JOIN rooms r ON r.room_code = 'L-102'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C072';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'thursday'::day_of_week, '10:05', '11:05'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jyoti.verma@college.edu'
JOIN rooms r ON r.room_code = 'L-101'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702BS0C080';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'thursday'::day_of_week, '11:15', '12:15'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'toral.shah@college.edu'
JOIN rooms r ON r.room_code = 'C-001'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C072';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'thursday'::day_of_week, '12:20', '13:20'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.gupta@college.edu'
JOIN rooms r ON r.room_code = 'C-001'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C058';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'thursday'::day_of_week, '14:00', '15:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.gupta@college.edu'
JOIN rooms r ON r.room_code = 'C-307'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C058';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'thursday'::day_of_week, '15:05', '16:05'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B1'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'asha.rawat@college.edu'
JOIN rooms r ON r.room_code = 'L-102'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702A10C027';

-- FRIDAY
INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'friday'::day_of_week, '09:00', '10:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B1'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'toral.shah@college.edu'
JOIN rooms r ON r.room_code = 'L-101'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C072';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'friday'::day_of_week, '10:05', '11:05'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.agrawal@college.edu'
JOIN rooms r ON r.room_code = 'L-210'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702A10C028';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'friday'::day_of_week, '11:15', '12:15'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'jyoti.verma@college.edu'
JOIN rooms r ON r.room_code = 'C-308'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702BS0C080';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, NULL, f.faculty_id, r.room_id, 'friday'::day_of_week, '12:20', '13:20'
FROM subjects sub
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'preeti.gupta@college.edu'
JOIN rooms r ON r.room_code = 'C-308'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C058';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'friday'::day_of_week, '14:00', '15:00'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'variza.negi@college.edu'
JOIN rooms r ON r.room_code = 'C-308'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702C00C071';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'friday'::day_of_week, '15:05', '16:05'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B1'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'de.coordinator@college.edu'
JOIN rooms r ON r.room_code = 'L-110'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702EE0C007';

INSERT INTO semester_timetable (subject_id, batch_id, faculty_id, room_id, day_of_week, start_time, end_time)
SELECT sub.subject_id, sb.batch_id, f.faculty_id, r.room_id, 'friday'::day_of_week, '16:10', '17:10'
FROM subjects sub
JOIN subject_batches sb ON sb.subject_id = sub.subject_id AND sb.batch_name = 'B2'
JOIN branches b ON sub.branch_id = b.branch_id
JOIN semesters s ON sub.semester_id = s.semester_id
JOIN academic_years ay ON s.academic_year_id = ay.academic_year_id
JOIN faculty f ON f.branch_id = b.branch_id AND f.email = 'de.coordinator@college.edu'
JOIN rooms r ON r.room_code = 'L-110'
WHERE b.branch_code = 'COE' AND ay.year_label = '2025-26' AND s.semester_number = 4 AND sub.subject_code = '702EE0C007';

COMMIT;
