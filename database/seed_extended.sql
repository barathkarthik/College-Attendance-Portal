-- =============================================================================
-- College ERP – Extended Seed Data
-- 4 Branches | 3 Academic Years | ~120 Students | Full Historical Data
-- Run AFTER schema.sql and all migrations (002–009)
-- =============================================================================

BEGIN;

-- =============================================================================
-- ACADEMIC YEARS  (2025-26 already exists from seed.sql)
-- =============================================================================

INSERT INTO academic_years (year_label, start_date, end_date, is_current)
VALUES
  ('2023-24', '2023-07-01', '2024-06-30', false),
  ('2024-25', '2024-07-01', '2025-06-30', false)
ON CONFLICT (year_label) DO NOTHING;

-- =============================================================================
-- BRANCHES  (COE already exists from seed.sql)
-- =============================================================================

INSERT INTO branches (branch_code, branch_name)
VALUES
  ('AIML',    'BTech AI/ML'),
  ('BCE',     'BTech CE'),
  ('MBATECH', 'MBATech'),
  ('AIDS',    'BTech AI/DS')
ON CONFLICT (branch_code) DO NOTHING;

-- =============================================================================
-- SEMESTERS
-- 2023-24 → Sem 1 (odd) + Sem 2 (even)
-- 2024-25 → Sem 3 (odd) + Sem 4 (even)
-- 2025-26 → Sem 4 already exists; add Sem 1, Sem 2, Sem 3, Sem 5, Sem 6
-- =============================================================================

-- 2023-24
INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 1, '2023-07-10', '2023-11-30'
FROM academic_years ay WHERE ay.year_label = '2023-24'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 2, '2024-01-08', '2024-05-31'
FROM academic_years ay WHERE ay.year_label = '2023-24'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

-- 2024-25
INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 3, '2024-07-10', '2024-11-30'
FROM academic_years ay WHERE ay.year_label = '2024-25'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 4, '2025-01-06', '2025-05-31'
FROM academic_years ay WHERE ay.year_label = '2024-25'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

-- 2025-26 additional semesters
INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 1, '2025-07-14', '2025-11-28'
FROM academic_years ay WHERE ay.year_label = '2025-26'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 2, '2026-01-05', '2026-05-31'
FROM academic_years ay WHERE ay.year_label = '2025-26'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 3, '2025-07-14', '2025-11-28'
FROM academic_years ay WHERE ay.year_label = '2025-26'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 5, '2025-07-14', '2025-11-28'
FROM academic_years ay WHERE ay.year_label = '2025-26'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

INSERT INTO semesters (academic_year_id, semester_number, start_date, end_date)
SELECT ay.academic_year_id, 6, '2026-01-05', '2026-05-31'
FROM academic_years ay WHERE ay.year_label = '2025-26'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

-- =============================================================================
-- FACULTY – new members for 4 branches
-- =============================================================================

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP010', 'Dr. Ananya Sharma',   'ananya.sharma@college.edu',   'teacher'
FROM branches b WHERE b.branch_code = 'AIML'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP011', 'Prof. Rajan Mehta',   'rajan.mehta@college.edu',     'teacher'
FROM branches b WHERE b.branch_code = 'AIML'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP012', 'Dr. Kavita Iyer',     'kavita.iyer@college.edu',     'teacher'
FROM branches b WHERE b.branch_code = 'AIML'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP013', 'Prof. Sunita Rao',    'sunita.rao@college.edu',      'teacher'
FROM branches b WHERE b.branch_code = 'BCE'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP014', 'Dr. Vikram Nair',     'vikram.nair@college.edu',     'teacher'
FROM branches b WHERE b.branch_code = 'BCE'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP015', 'Prof. Deepa Pillai',  'deepa.pillai@college.edu',    'teacher'
FROM branches b WHERE b.branch_code = 'BCE'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP016', 'Dr. Harish Kulkarni', 'harish.kulkarni@college.edu', 'teacher'
FROM branches b WHERE b.branch_code = 'MBATECH'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP017', 'Prof. Meera Joshi',   'meera.joshi@college.edu',     'teacher'
FROM branches b WHERE b.branch_code = 'MBATECH'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP018', 'Dr. Sanjay Patil',    'sanjay.patil@college.edu',    'teacher'
FROM branches b WHERE b.branch_code = 'AIDS'
ON CONFLICT (email) DO NOTHING;

INSERT INTO faculty (branch_id, employee_id, name, email, role)
SELECT b.branch_id, 'EMP019', 'Prof. Nisha Gupta',   'nisha.gupta@college.edu',     'teacher'
FROM branches b WHERE b.branch_code = 'AIDS'
ON CONFLICT (email) DO NOTHING;

-- =============================================================================
-- SUBJECTS
-- Each branch gets subjects for Sem 1, 2, 3, 4 (mapped to academic years)
-- Sem 1 & 2 → 2023-24 academic year semesters
-- Sem 3 & 4 → 2024-25 academic year semesters
-- =============================================================================

-- ── BTech AI/ML subjects ──────────────────────────────────────────────────────

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('AIML101','Mathematics for AI',4,false),
    ('AIML102','Programming Fundamentals',4,false),
    ('AIML103','Programming Lab',2,true),
    ('AIML104','Data Structures',4,false),
    ('AIML105','Communication Skills',2,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'AIML'
  AND s.semester_number = 1
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('AIML201','Probability & Statistics',4,false),
    ('AIML202','Linear Algebra',4,false),
    ('AIML203','Python for AI',4,false),
    ('AIML204','Python Lab',2,true),
    ('AIML205','Digital Electronics',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'AIML'
  AND s.semester_number = 2
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('AIML301','Machine Learning',4,false),
    ('AIML302','Deep Learning',4,false),
    ('AIML303','ML Lab',2,true),
    ('AIML304','Database Systems',3,false),
    ('AIML305','Computer Vision',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'AIML'
  AND s.semester_number = 3
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('AIML401','Natural Language Processing',4,false),
    ('AIML402','Reinforcement Learning',4,false),
    ('AIML403','AI Ethics & Law',3,false),
    ('AIML404','NLP Lab',2,true),
    ('AIML405','Big Data Analytics',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'AIML'
  AND s.semester_number = 4
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

-- ── BTech CE subjects ─────────────────────────────────────────────────────────

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('BCE101','Engineering Mathematics I',4,false),
    ('BCE102','Basic Electronics',4,false),
    ('BCE103','C Programming',4,false),
    ('BCE104','C Programming Lab',2,true),
    ('BCE105','Physics',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'BCE'
  AND s.semester_number = 1
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('BCE201','Engineering Mathematics II',4,false),
    ('BCE202','Data Structures',4,false),
    ('BCE203','Digital Logic Design',4,false),
    ('BCE204','DS Lab',2,true),
    ('BCE205','Technical Communication',2,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'BCE'
  AND s.semester_number = 2
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('BCE301','Computer Architecture',4,false),
    ('BCE302','Operating Systems',4,false),
    ('BCE303','Computer Networks',4,false),
    ('BCE304','OS Lab',2,true),
    ('BCE305','Discrete Mathematics',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'BCE'
  AND s.semester_number = 3
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('BCE401','Software Engineering',4,false),
    ('BCE402','Database Management',4,false),
    ('BCE403','Web Technologies',4,false),
    ('BCE404','Web Tech Lab',2,true),
    ('BCE405','Theory of Computation',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'BCE'
  AND s.semester_number = 4
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

-- ── MBATech subjects ──────────────────────────────────────────────────────────

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('MBA101','Management Principles',4,false),
    ('MBA102','Business Statistics',4,false),
    ('MBA103','Financial Accounting',4,false),
    ('MBA104','Organizational Behavior',3,false),
    ('MBA105','Business Communication',2,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'MBATECH'
  AND s.semester_number = 1
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('MBA201','Marketing Management',4,false),
    ('MBA202','Operations Research',4,false),
    ('MBA203','Business Analytics',4,false),
    ('MBA204','Analytics Lab',2,true),
    ('MBA205','Corporate Finance',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'MBATECH'
  AND s.semester_number = 2
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('MBA301','Strategic Management',4,false),
    ('MBA302','Technology Management',4,false),
    ('MBA303','Project Management',4,false),
    ('MBA304','Supply Chain Management',3,false),
    ('MBA305','Entrepreneurship',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'MBATECH'
  AND s.semester_number = 3
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('MBA401','Digital Transformation',4,false),
    ('MBA402','Business Intelligence',4,false),
    ('MBA403','BI Lab',2,true),
    ('MBA404','Leadership & Ethics',3,false),
    ('MBA405','Innovation Management',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'MBATECH'
  AND s.semester_number = 4
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

-- ── BTech AI/DS subjects ──────────────────────────────────────────────────────

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('AIDS101','Calculus & Linear Algebra',4,false),
    ('AIDS102','Introduction to Data Science',4,false),
    ('AIDS103','Python Programming',4,false),
    ('AIDS104','Python Lab',2,true),
    ('AIDS105','Statistics Fundamentals',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'AIDS'
  AND s.semester_number = 1
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('AIDS201','Data Wrangling',4,false),
    ('AIDS202','Exploratory Data Analysis',4,false),
    ('AIDS203','EDA Lab',2,true),
    ('AIDS204','Databases for Data Science',4,false),
    ('AIDS205','Visualization Techniques',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'AIDS'
  AND s.semester_number = 2
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2023-24')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, 40.00
FROM branches b, semesters s,
  (VALUES
    ('AIDS301','Predictive Modelling',4,false),
    ('AIDS302','Time Series Analysis',4,false),
    ('AIDS303','Modelling Lab',2,true),
    ('AIDS304','Cloud Computing for DS',3,false),
    ('AIDS305','Statistical Inference',3,false)
  ) AS v(code,name,credits,is_practical)
WHERE b.branch_code = 'AIDS'
  AND s.semester_number = 3
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

INSERT INTO subjects (branch_id, semester_id, subject_code, subject_name, credits, is_practical, pass_percentage)
SELECT b.branch_id, s.semester_id,
  v.code, v.name, v.credits, v.is_practical, v.pass_pct
FROM branches b, semesters s,
  (VALUES
    ('AIDS401','Applied Machine Learning',4,false,40.00),
    ('AIDS402','Data Engineering',4,false,40.00),
    ('AIDS403','Capstone Project',6,true,50.00),
    ('AIDS404','Ethics in AI & Data',3,false,40.00),
    ('AIDS405','Deployment & MLOps',3,false,40.00)
  ) AS v(code,name,credits,is_practical,pass_pct)
WHERE b.branch_code = 'AIDS'
  AND s.semester_number = 4
  AND s.academic_year_id = (SELECT academic_year_id FROM academic_years WHERE year_label='2024-25')
ON CONFLICT (branch_id, semester_id, subject_code) DO NOTHING;

-- =============================================================================
-- STUDENTS  (25 per BTech branch, 20 for MBATech)
-- Current semester: Sem 4 of 2024-25 (batch 2022 → their 4th semester)
-- =============================================================================

-- ── BTech AI/ML students (AIML23001–AIML23025) ───────────────────────────────
INSERT INTO students (student_id, branch_id, name, email, admission_year, current_semester_id)
SELECT
  'AIML23' || LPAD(n::text, 3, '0'),
  b.branch_id,
  (ARRAY[
    'Aarav Singh','Aditya Kumar','Akash Mishra','Ananya Sharma','Anjali Rao',
    'Arjun Nair','Aryan Gupta','Ayesha Khan','Bhavya Patel','Chirag Verma',
    'Deepak Joshi','Divya Reddy','Farhan Ahmed','Gauri Desai','Harsh Trivedi',
    'Ishaan Roy','Jaya Mehta','Kabir Bose','Kavya Iyer','Krish Malhotra',
    'Lakshmi Pillai','Manav Tiwari','Mohit Sharma','Neha Agarwal','Nikhil Chandra'
  ])[n],
  'aiml23' || LPAD(n::text, 3, '0') || '@college.edu',
  2023,
  s.semester_id
FROM generate_series(1,25) AS n,
     branches b,
     semesters s
     JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE b.branch_code = 'AIML'
  AND s.semester_number = 4
  AND ay.year_label = '2024-25'
ON CONFLICT (student_id) DO NOTHING;

-- ── BTech CE students (BCE23001–BCE23025) ─────────────────────────────────────
INSERT INTO students (student_id, branch_id, name, email, admission_year, current_semester_id)
SELECT
  'BCE23' || LPAD(n::text, 3, '0'),
  b.branch_id,
  (ARRAY[
    'Abhishek Pandey','Aditi Jain','Aishwarya Nambiar','Amar Shetty','Amrita Kulkarni',
    'Ankit Dubey','Ankita Sinha','Anurag Pathak','Archana Pillai','Ashish Bajpai',
    'Ayush Dixit','Bijay Mohan','Chetan Rathore','Darshana Vyas','Devendra Tyagi',
    'Dhruv Kapoor','Esha Chatterjee','Gaurav Srivastava','Himani Bhatt','Hitesh Pandya',
    'Jayesh Parekh','Jyoti Saxena','Karan Bhardwaj','Keerthi Nair','Komal Agarwal'
  ])[n],
  'bce23' || LPAD(n::text, 3, '0') || '@college.edu',
  2023,
  s.semester_id
FROM generate_series(1,25) AS n,
     branches b,
     semesters s
     JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE b.branch_code = 'BCE'
  AND s.semester_number = 4
  AND ay.year_label = '2024-25'
ON CONFLICT (student_id) DO NOTHING;

-- ── MBATech students (MBA23001–MBA23020) ─────────────────────────────────────
INSERT INTO students (student_id, branch_id, name, email, admission_year, current_semester_id)
SELECT
  'MBA23' || LPAD(n::text, 3, '0'),
  b.branch_id,
  (ARRAY[
    'Lalit Sharma','Lavanya Reddy','Madhuri Patil','Mahesh Jha','Manisha Tiwari',
    'Mihir Desai','Namrata Mishra','Neeraj Pandey','Nilesh Bhosale','Nisha Kulkarni',
    'Omkar Jadhav','Pallavi Shinde','Pankaj Thakur','Pooja Wagh','Prachi Bane',
    'Pratik Gaikwad','Preeti Pawar','Priyal Shah','Rahul Kale','Rajesh Mane'
  ])[n],
  'mba23' || LPAD(n::text, 3, '0') || '@college.edu',
  2023,
  s.semester_id
FROM generate_series(1,20) AS n,
     branches b,
     semesters s
     JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE b.branch_code = 'MBATECH'
  AND s.semester_number = 4
  AND ay.year_label = '2024-25'
ON CONFLICT (student_id) DO NOTHING;

-- ── BTech AI/DS students (AIDS23001–AIDS23025) ────────────────────────────────
INSERT INTO students (student_id, branch_id, name, email, admission_year, current_semester_id)
SELECT
  'AIDS23' || LPAD(n::text, 3, '0'),
  b.branch_id,
  (ARRAY[
    'Rohan Das','Rohit Ghosh','Ruchika Tripathi','Sachin Yadav','Sakshi Mathur',
    'Sameer Bhat','Sandeep Rao','Sangeeta Nair','Sanjana Patel','Santosh Reddy',
    'Sapna Joshi','Saransh Verma','Shikha Agarwal','Shruti Kumar','Shubham Singh',
    'Siddharth Misra','Simran Arora','Sneha Pillai','Soham Chatterjee','Sonal Gupta',
    'Sonam Sharma','Sourav Bose','Srishti Mehta','Sumit Tiwari','Supriya Jain'
  ])[n],
  'aids23' || LPAD(n::text, 3, '0') || '@college.edu',
  2023,
  s.semester_id
FROM generate_series(1,25) AS n,
     branches b,
     semesters s
     JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE b.branch_code = 'AIDS'
  AND s.semester_number = 4
  AND ay.year_label = '2024-25'
ON CONFLICT (student_id) DO NOTHING;

-- =============================================================================
-- SUBJECT ENROLLMENTS  (all new students enrolled in all subjects for Sem 4)
-- =============================================================================

INSERT INTO subject_enrollments (student_id, subject_id)
SELECT st.student_id, sub.subject_id
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
JOIN subjects sub ON sub.branch_id = b.branch_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE b.branch_code IN ('AIML','BCE','MBATECH','AIDS')
  AND s.semester_number = 4
  AND ay.year_label = '2024-25'
  AND st.student_id LIKE b.branch_code || '%'
ON CONFLICT (student_id, subject_id) DO NOTHING;

-- =============================================================================
-- ATTENDANCE  (Sem 4, 2024-25)
-- Deterministic distribution based on student hash:
--   ~15% students: struggling (60-74%)
--   ~60% students: healthy (75-90%)
--   ~25% students: excellent (91-100%)
-- =============================================================================

INSERT INTO attendance (student_id, subject_id, total_conducted, total_attended)
SELECT
  se.student_id,
  se.subject_id,
  40 AS total_conducted,
  CASE
    WHEN ABS(hashtext(se.student_id)) % 10 < 2 THEN  -- ~20%: struggling (24-29 out of 40 = 60-74%)
      24 + (ABS(hashtext(se.student_id || se.subject_id::text)) % 6)
    WHEN ABS(hashtext(se.student_id)) % 10 < 7 THEN  -- ~50%: healthy (30-36 out of 40 = 75-90%)
      30 + (ABS(hashtext(se.student_id || se.subject_id::text)) % 7)
    ELSE                                              -- ~30%: excellent (37-40 out of 40)
      37 + (ABS(hashtext(se.student_id || se.subject_id::text)) % 4)
  END AS total_attended
FROM subject_enrollments se
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE ay.year_label = '2024-25'
  AND s.semester_number = 4
  AND se.batch_id IS NULL
ON CONFLICT DO NOTHING;

-- =============================================================================
-- RESULTS  (Sem 4, 2024-25)
-- mid_term_1, mid_term_2, term_end for each enrolled student
-- Grade distribution: bell curve with some failures
-- =============================================================================

-- mid_term_1 (out of 30)
INSERT INTO results (student_id, subject_id, component_id, marks_obtained, maximum_marks, grade, is_pass)
SELECT
  se.student_id,
  se.subject_id,
  ec.component_id,
  ROUND(LEAST(30, GREATEST(0,
    CASE
      WHEN ABS(hashtext(se.student_id)) % 10 < 2 THEN  -- weak students: 8-14
        8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 7)
      WHEN ABS(hashtext(se.student_id)) % 10 < 7 THEN  -- average: 15-22
        15 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 8)
      ELSE                                              -- strong: 23-30
        23 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 8)
    END
  ))::numeric, 2) AS marks_obtained,
  30 AS maximum_marks,
  CASE
    WHEN (8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 22)) >= 27 THEN 'O'
    WHEN (8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 22)) >= 24 THEN 'A+'
    WHEN (8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 22)) >= 21 THEN 'A'
    WHEN (8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 22)) >= 18 THEN 'B+'
    WHEN (8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 22)) >= 15 THEN 'B'
    WHEN (8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 22)) >= 12 THEN 'C'
    ELSE 'F'
  END AS grade,
  (8 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt1')) % 22)) >= 12 AS is_pass
FROM subject_enrollments se
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
JOIN exam_components ec ON ec.component_name = 'mid_term_1'
WHERE ay.year_label = '2024-25'
  AND s.semester_number = 4
  AND se.batch_id IS NULL
ON CONFLICT (student_id, subject_id, component_id) DO NOTHING;

-- mid_term_2 (out of 30) – slight improvement trend for most students
INSERT INTO results (student_id, subject_id, component_id, marks_obtained, maximum_marks, grade, is_pass)
SELECT
  se.student_id,
  se.subject_id,
  ec.component_id,
  ROUND(LEAST(30, GREATEST(0,
    CASE
      WHEN ABS(hashtext(se.student_id)) % 10 < 2 THEN
        10 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt2')) % 8)
      WHEN ABS(hashtext(se.student_id)) % 10 < 7 THEN
        16 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt2')) % 9)
      ELSE
        24 + (ABS(hashtext(se.student_id || se.subject_id::text || 'mt2')) % 7)
    END
  ))::numeric, 2) AS marks_obtained,
  30 AS maximum_marks,
  NULL AS grade,
  NULL AS is_pass
FROM subject_enrollments se
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
JOIN exam_components ec ON ec.component_name = 'mid_term_2'
WHERE ay.year_label = '2024-25'
  AND s.semester_number = 4
  AND se.batch_id IS NULL
ON CONFLICT (student_id, subject_id, component_id) DO NOTHING;

-- term_end (out of 60)
INSERT INTO results (student_id, subject_id, component_id, marks_obtained, maximum_marks, grade, is_pass)
SELECT
  se.student_id,
  se.subject_id,
  ec.component_id,
  ROUND(LEAST(60, GREATEST(0,
    CASE
      WHEN ABS(hashtext(se.student_id)) % 10 < 2 THEN
        18 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 12)
      WHEN ABS(hashtext(se.student_id)) % 10 < 7 THEN
        30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 18)
      ELSE
        46 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 15)
    END
  ))::numeric, 2) AS marks_obtained,
  60 AS maximum_marks,
  CASE
    WHEN LEAST(60, GREATEST(0, 30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 31))) >= 54 THEN 'O'
    WHEN LEAST(60, GREATEST(0, 30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 31))) >= 48 THEN 'A+'
    WHEN LEAST(60, GREATEST(0, 30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 31))) >= 42 THEN 'A'
    WHEN LEAST(60, GREATEST(0, 30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 31))) >= 36 THEN 'B+'
    WHEN LEAST(60, GREATEST(0, 30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 31))) >= 30 THEN 'B'
    WHEN LEAST(60, GREATEST(0, 30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 31))) >= 24 THEN 'C'
    ELSE 'F'
  END AS grade,
  LEAST(60, GREATEST(0, 30 + (ABS(hashtext(se.student_id || se.subject_id::text || 'te')) % 31))) >= 24 AS is_pass
FROM subject_enrollments se
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
JOIN exam_components ec ON ec.component_name = 'term_end'
WHERE ay.year_label = '2024-25'
  AND s.semester_number = 4
  AND se.batch_id IS NULL
ON CONFLICT (student_id, subject_id, component_id) DO NOTHING;

-- =============================================================================
-- HISTORICAL RESULTS  (Sem 1, 2, 3 for all new students)
-- Needed for semester-over-semester comparison queries
-- =============================================================================

-- Enroll students in their past semesters' subjects first
INSERT INTO subject_enrollments (student_id, subject_id)
SELECT DISTINCT st.student_id, sub.subject_id
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
JOIN subjects sub ON sub.branch_id = b.branch_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE b.branch_code IN ('AIML','BCE','MBATECH','AIDS')
  AND s.semester_number IN (1,2,3)
  AND ay.year_label IN ('2023-24','2024-25')
ON CONFLICT (student_id, subject_id) DO NOTHING;

-- Historical attendance (sem 1-3)
INSERT INTO attendance (student_id, subject_id, total_conducted, total_attended)
SELECT
  se.student_id,
  se.subject_id,
  38 AS total_conducted,
  CASE
    WHEN ABS(hashtext(se.student_id)) % 10 < 2 THEN
      22 + (ABS(hashtext(se.student_id || se.subject_id::text || 'hist')) % 6)
    WHEN ABS(hashtext(se.student_id)) % 10 < 7 THEN
      29 + (ABS(hashtext(se.student_id || se.subject_id::text || 'hist')) % 7)
    ELSE
      35 + (ABS(hashtext(se.student_id || se.subject_id::text || 'hist')) % 4)
  END AS total_attended
FROM subject_enrollments se
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE s.semester_number IN (1,2,3)
  AND ay.year_label IN ('2023-24','2024-25')
  AND se.batch_id IS NULL
ON CONFLICT DO NOTHING;

-- Historical results – term_end only (for SGPA/CGPA calculation across semesters)
INSERT INTO results (student_id, subject_id, component_id, marks_obtained, maximum_marks, grade, is_pass)
SELECT
  se.student_id,
  se.subject_id,
  ec.component_id,
  ROUND(LEAST(100, GREATEST(0,
    CASE
      WHEN ABS(hashtext(se.student_id)) % 10 < 2 THEN
        35 + (ABS(hashtext(se.student_id || se.subject_id::text || 'hist_te')) % 15)
      WHEN ABS(hashtext(se.student_id)) % 10 < 7 THEN
        50 + (ABS(hashtext(se.student_id || se.subject_id::text || 'hist_te')) % 25)
      ELSE
        72 + (ABS(hashtext(se.student_id || se.subject_id::text || 'hist_te')) % 28)
    END
  ))::numeric, 2),
  100,
  CASE
    WHEN LEAST(100,GREATEST(0,50+(ABS(hashtext(se.student_id||se.subject_id::text||'hist_te'))%50))) >= 90 THEN 'O'
    WHEN LEAST(100,GREATEST(0,50+(ABS(hashtext(se.student_id||se.subject_id::text||'hist_te'))%50))) >= 80 THEN 'A+'
    WHEN LEAST(100,GREATEST(0,50+(ABS(hashtext(se.student_id||se.subject_id::text||'hist_te'))%50))) >= 70 THEN 'A'
    WHEN LEAST(100,GREATEST(0,50+(ABS(hashtext(se.student_id||se.subject_id::text||'hist_te'))%50))) >= 60 THEN 'B+'
    WHEN LEAST(100,GREATEST(0,50+(ABS(hashtext(se.student_id||se.subject_id::text||'hist_te'))%50))) >= 50 THEN 'B'
    WHEN LEAST(100,GREATEST(0,50+(ABS(hashtext(se.student_id||se.subject_id::text||'hist_te'))%50))) >= 40 THEN 'C'
    ELSE 'F'
  END,
  LEAST(100,GREATEST(0,50+(ABS(hashtext(se.student_id||se.subject_id::text||'hist_te'))%50))) >= 40
FROM subject_enrollments se
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
JOIN exam_components ec ON ec.component_name = 'term_end'
WHERE s.semester_number IN (1,2,3)
  AND ay.year_label IN ('2023-24','2024-25')
  AND se.batch_id IS NULL
ON CONFLICT (student_id, subject_id, component_id) DO NOTHING;

-- =============================================================================
-- STUDENT FEES  (current semester – Sem 4, 2024-25)
-- =============================================================================

INSERT INTO student_fees (student_id, fee_type_id, semester_id, due_date, amount, status)
SELECT
  st.student_id,
  ft.fee_type_id,
  s.semester_id,
  '2025-01-31',
  ft.amount,
  (CASE
    WHEN ABS(hashtext(st.student_id || ft.fee_name)) % 10 < 7 THEN 'paid'   -- 70% paid
    WHEN ABS(hashtext(st.student_id || ft.fee_name)) % 10 < 9 THEN 'overdue' -- 20% overdue
    ELSE 'pending'                                                              -- 10% pending
  END)::student_fee_status
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
JOIN semesters s ON s.semester_id = st.current_semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
JOIN fee_types ft ON ft.fee_name IN ('tuition','exam_fee')
WHERE b.branch_code IN ('AIML','BCE','MBATECH','AIDS')
  AND ay.year_label = '2024-25'
  AND ft.amount > 0
ON CONFLICT (student_id, fee_type_id, semester_id) DO NOTHING;

-- =============================================================================
-- FEE PAYMENTS  (for students marked 'paid')
-- =============================================================================

INSERT INTO fee_payments (student_fee_id, amount, payment_method, transaction_id, status)
SELECT
  sf.id,
  sf.amount,
  CASE ABS(hashtext(sf.student_id)) % 3
    WHEN 0 THEN 'UPI'
    WHEN 1 THEN 'Net Banking'
    ELSE       'Credit Card'
  END,
  'TXN' || UPPER(SUBSTRING(md5(sf.student_id || sf.fee_type_id::text), 1, 10)),
  'success'
FROM student_fees sf
WHERE sf.status = 'paid'
  AND (sf.student_id LIKE 'AIML%'
    OR sf.student_id LIKE 'BCE%'
    OR sf.student_id LIKE 'MBA%'
    OR sf.student_id LIKE 'AIDS%');

-- =============================================================================
-- RE-EXAM REGISTRATIONS  (for students who failed term_end)
-- =============================================================================

INSERT INTO re_exam_registrations (student_id, subject_id, semester_id, status, window_opens_at, window_closes_at)
SELECT DISTINCT
  r.student_id,
  r.subject_id,
  sub.semester_id,
  CASE ABS(hashtext(r.student_id || r.subject_id::text)) % 4
    WHEN 0 THEN 'eligible'
    WHEN 1 THEN 'payment_pending'
    WHEN 2 THEN 'paid'
    ELSE       'expired'
  END::re_exam_status,
  '2025-06-01 09:00:00+05:30'::timestamptz,
  '2025-06-15 23:59:00+05:30'::timestamptz
FROM results r
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
JOIN exam_components ec ON ec.component_id = r.component_id
WHERE r.is_pass = false
  AND ec.component_name = 'term_end'
  AND ay.year_label = '2024-25'
  AND s.semester_number = 4
ON CONFLICT (student_id, subject_id, semester_id) DO NOTHING;

-- =============================================================================
-- NEWS / ANNOUNCEMENTS
-- =============================================================================

INSERT INTO news (faculty_id, title, description, category, priority, is_published, published_at, expires_at)
VALUES
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP010'),
    'Mid-Term 1 Results Declared – BTech AI/ML Sem 4',
    'Results for Mid-Term 1 examination have been uploaded to the portal. Students can view their scores under Results → Sem 4. Any discrepancies must be reported within 5 working days.',
    'exam_date', 'high', true, NOW() - INTERVAL '20 days', NOW() + INTERVAL '30 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP013'),
    'Term-End Examination Schedule Released',
    'The term-end examination timetable for all branches (Sem 4, 2024-25) has been published. Please check your respective schedules and download hall tickets from the portal.',
    'exam_date', 'urgent', true, NOW() - INTERVAL '15 days', NOW() + INTERVAL '45 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP009'),
    'Tuition Fee Due Date Reminder',
    'This is a reminder that the tuition fee for Sem 4 (2024-25) was due on 31st January 2025. Students with outstanding dues are requested to clear payments immediately to avoid a late fine.',
    'fee_reminder', 'urgent', true, NOW() - INTERVAL '10 days', NOW() + INTERVAL '10 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP016'),
    'Re-Exam Registration Window Open',
    'Students eligible for re-examination (those who failed one or more subjects in Sem 4) can now register via the portal under Re-Exam section. Window closes 15th June 2025.',
    'general', 'high', true, NOW() - INTERVAL '5 days', NOW() + INTERVAL '20 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP010'),
    'Annual Technical Fest – TechSurge 2025',
    'College Annual Technical Fest "TechSurge 2025" will be held on 20–22 March 2025. All students are encouraged to participate in hackathons, paper presentations, and cultural events.',
    'event', 'normal', true, NOW() - INTERVAL '30 days', NOW() + INTERVAL '5 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP018'),
    'AI/DS Capstone Project Submission Guidelines',
    'Final semester BTech AI/DS students must submit their Capstone Project proposals by 28th February 2025. Detailed guidelines have been shared on the student portal.',
    'general', 'high', true, NOW() - INTERVAL '25 days', NOW() + INTERVAL '15 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP017'),
    'MBATech Industry Connect Session',
    'A guest lecture series "Industry Connect" featuring senior executives from top MNCs is scheduled for 10th March 2025. Attendance is mandatory for all MBATech students.',
    'event', 'high', true, NOW() - INTERVAL '8 days', NOW() + INTERVAL '25 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP009'),
    'Semester Attendance Shortage Warning',
    'Students with attendance below 75% in any subject have been notified individually. Please check your attendance dashboard. Shortage condonation applications must be submitted with valid medical/official documents.',
    'general', 'urgent', true, NOW() - INTERVAL '3 days', NOW() + INTERVAL '30 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP014'),
    'Updated Timetable – BTech CE Sem 4',
    'The timetable for BTech CE Sem 4 has been revised due to faculty scheduling changes. The new timetable is effective from 3rd February 2025. Please download the updated version from the portal.',
    'timetable', 'high', true, NOW() - INTERVAL '40 days', NOW() - INTERVAL '5 days'
  ),
  (
    (SELECT faculty_id FROM faculty WHERE employee_id = 'EMP019'),
    'Workshop on Data Visualization Tools',
    'A hands-on workshop on Tableau and Power BI will be conducted on 8th March 2025 for BTech AI/DS students. Registration is free. Limited seats available.',
    'event', 'normal', true, NOW() - INTERVAL '2 days', NOW() + INTERVAL '20 days'
  );

-- =============================================================================
-- NOTIFICATIONS  (auto alerts for attendance-deficient students)
-- =============================================================================

INSERT INTO notifications (student_id, title, message, type, is_read)
SELECT
  a.student_id,
  'Attendance Alert: ' || sub.subject_name,
  'Your attendance in ' || sub.subject_name || ' is ' ||
    ROUND(a.total_attended::numeric / NULLIF(a.total_conducted,0) * 100, 1) ||
    '%. Minimum required: 75%. You must attend all remaining classes.',
  'attendance'::notification_type,
  ABS(hashtext(a.student_id || a.subject_id::text)) % 2 = 0  -- 50% read
FROM attendance a
JOIN subjects sub ON sub.subject_id = a.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
WHERE a.total_conducted > 0
  AND (a.total_attended::numeric / a.total_conducted) < 0.75
  AND ay.year_label = '2024-25'
  AND s.semester_number = 4;

INSERT INTO notifications (student_id, title, message, type, is_read)
SELECT
  sf.student_id,
  'Fee Overdue: ' || ft.fee_name,
  'Your ' || ft.fee_name || ' of ₹' || sf.amount || ' for Sem 4 is overdue. Please clear dues immediately to avoid penalty.',
  'fees'::notification_type,
  false
FROM student_fees sf
JOIN fee_types ft ON ft.fee_type_id = sf.fee_type_id
WHERE sf.status = 'overdue';

INSERT INTO notifications (student_id, title, message, type, is_read)
SELECT DISTINCT
  r.student_id,
  'Re-exam Eligibility: ' || sub.subject_name,
  'You are eligible to register for re-examination in ' || sub.subject_name || '. Registration window: 1–15 June 2025.',
  'reexam'::notification_type,
  false
FROM re_exam_registrations r
JOIN subjects sub ON sub.subject_id = r.subject_id
WHERE r.status = 'eligible';

-- =============================================================================
-- AUDIT LOGS  (sample admin activity)
-- =============================================================================

INSERT INTO audit_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
VALUES
  ('EMP009', 'admin', 'RESULT_UPLOAD',    'result',   'batch_sem4_2024', '{"branch":"AIML","semester":4,"records_uploaded":125}'::jsonb),
  ('EMP009', 'admin', 'RESULT_UPLOAD',    'result',   'batch_sem4_2024', '{"branch":"BCE","semester":4,"records_uploaded":125}'::jsonb),
  ('EMP009', 'admin', 'FEE_OVERDUE_MARK', 'student_fees', 'bulk',        '{"affected_students":28,"fee_type":"tuition"}'::jsonb),
  ('EMP009', 'admin', 'REEXAM_WINDOW_SET','re_exam',  'sem4_2024_25',    '{"opens":"2025-06-01","closes":"2025-06-15"}'::jsonb),
  ('EMP009', 'admin', 'ANNOUNCEMENT_POST','news',     '1',               '{"title":"Mid-Term 1 Results Declared"}'::jsonb),
  ('EMP009', 'admin', 'STUDENT_BULK_ADD', 'student',  'aiml_batch_2023', '{"count":25,"branch":"AIML"}'::jsonb),
  ('EMP009', 'admin', 'STUDENT_BULK_ADD', 'student',  'bce_batch_2023',  '{"count":25,"branch":"BCE"}'::jsonb),
  ('EMP009', 'admin', 'STUDENT_BULK_ADD', 'student',  'mba_batch_2023',  '{"count":20,"branch":"MBATECH"}'::jsonb),
  ('EMP009', 'admin', 'STUDENT_BULK_ADD', 'student',  'aids_batch_2023', '{"count":25,"branch":"AIDS"}'::jsonb),
  ('EMP009', 'admin', 'RESULT_CORRECT',   'result',   'AIML23012',       '{"subject":"AIML401","old_marks":18,"new_marks":22,"reason":"Paper recheck"}'::jsonb),
  ('EMP009', 'admin', 'RESULT_CORRECT',   'result',   'BCE23007',        '{"subject":"BCE401","old_marks":22,"new_marks":26,"reason":"Totalling error"}'::jsonb),
  ('EMP009', 'admin', 'FEE_WAIVER',       'student_fees','MBA23003',      '{"amount":5000,"reason":"Merit scholarship","approved_by":"Principal"}'::jsonb);

COMMIT;
