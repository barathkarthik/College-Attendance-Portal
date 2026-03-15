-- =============================================================================
-- College ERP – Creative & Analytical Query Showcase
-- For DBMS Project Demonstration
-- Run AFTER schema.sql, migrations, seed_extended.sql, 010_advanced_features.sql
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 1: SGPA / CGPA USING CUSTOM FUNCTIONS
-- ─────────────────────────────────────────────────────────────────────────────

-- Q1. CGPA leaderboard across the entire college
SELECT
  b.branch_name,
  st.student_id,
  st.name,
  calculate_cgpa(st.student_id)  AS cgpa,
  RANK() OVER (ORDER BY calculate_cgpa(st.student_id) DESC) AS college_rank
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
ORDER BY cgpa DESC
LIMIT 20;

-- Q2. Topper of each branch (highest CGPA per branch)
SELECT DISTINCT ON (b.branch_name)
  b.branch_name,
  st.student_id,
  st.name,
  ROUND(calculate_cgpa(st.student_id), 2) AS cgpa
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
ORDER BY b.branch_name, calculate_cgpa(st.student_id) DESC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 2: GRADE PREDICTIONS  (using predict_final_grade function)
-- ─────────────────────────────────────────────────────────────────────────────

-- Q3. Predicted term-end grades for all AIML students in their current subjects
SELECT
  st.student_id,
  st.name,
  sub.subject_name,
  (pg).mt1_pct,
  (pg).mt2_pct,
  (pg).trend       AS improvement_trend,
  (pg).predicted_te_pct,
  (pg).predicted_grade
FROM students st
JOIN subject_enrollments se ON se.student_id = st.student_id
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN branches b ON b.branch_id = st.branch_id,
  LATERAL predict_final_grade(st.student_id, se.subject_id) AS pg
WHERE b.branch_code = 'AIML'
  AND se.batch_id IS NULL
ORDER BY st.student_id, sub.subject_name;

-- Q4. Students predicted to FAIL term-end (intervention needed)
SELECT
  st.student_id,
  st.name,
  b.branch_name,
  sub.subject_name,
  (pg).mt1_pct,
  (pg).mt2_pct,
  (pg).predicted_te_pct,
  (pg).trend
FROM students st
JOIN subject_enrollments se ON se.student_id = st.student_id
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN branches b ON b.branch_id = st.branch_id,
  LATERAL predict_final_grade(st.student_id, se.subject_id) AS pg
WHERE (pg).predicted_grade = 'F'
  AND se.batch_id IS NULL
ORDER BY (pg).predicted_te_pct ASC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 3: ATTENDANCE FORECASTING
-- ─────────────────────────────────────────────────────────────────────────────

-- Q5. Students who CANNOT recover to 75% even if they attend all 10 remaining classes
SELECT
  st.student_id,
  st.name,
  b.branch_name,
  sub.subject_name,
  (af).current_pct,
  (af).projected_pct,
  (af).can_recover
FROM students st
JOIN subject_enrollments se ON se.student_id = st.student_id
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN branches b ON b.branch_id = st.branch_id,
  LATERAL attendance_forecast(st.student_id, se.subject_id, 10) AS af
WHERE (af).can_recover = false
  AND se.batch_id IS NULL
ORDER BY (af).current_pct ASC;

-- Q6. Students on the 75% cliff – safe to miss exactly 0 or 1 more class
SELECT
  st.student_id,
  st.name,
  sub.subject_name,
  (af).current_pct,
  (af).safe_to_miss
FROM students st
JOIN subject_enrollments se ON se.student_id = st.student_id
JOIN subjects sub ON sub.subject_id = se.subject_id,
  LATERAL attendance_forecast(st.student_id, se.subject_id, 10) AS af
WHERE (af).safe_to_miss BETWEEN 0 AND 1
  AND (af).current_pct >= 75
  AND se.batch_id IS NULL
ORDER BY (af).safe_to_miss ASC, st.student_id;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 4: STUDENT RISK SCORING
-- ─────────────────────────────────────────────────────────────────────────────

-- Q7. Top 20 highest-risk students across all branches
SELECT
  st.student_id,
  st.name,
  b.branch_name,
  (rs).attendance_risk,
  (rs).academic_risk,
  (rs).fee_risk,
  (rs).total_risk_score,
  (rs).risk_level
FROM students st
JOIN branches b ON b.branch_id = st.branch_id,
  LATERAL get_student_risk_score(st.student_id) AS rs
ORDER BY (rs).total_risk_score DESC
LIMIT 20;

-- Q8. Risk distribution by branch
SELECT
  b.branch_name,
  (rs).risk_level,
  COUNT(*) AS student_count,
  ROUND(COUNT(*)::numeric / SUM(COUNT(*)) OVER (PARTITION BY b.branch_name) * 100, 1) AS pct_of_branch
FROM students st
JOIN branches b ON b.branch_id = st.branch_id,
  LATERAL get_student_risk_score(st.student_id) AS rs
GROUP BY b.branch_name, (rs).risk_level
ORDER BY b.branch_name, (rs).total_risk_score DESC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 5: WINDOW FUNCTIONS – RANKINGS & TRENDS
-- ─────────────────────────────────────────────────────────────────────────────

-- Q9. Semester-over-semester SGPA change per student (improvement or decline?)
WITH sgpa_by_semester AS (
  SELECT
    r.student_id,
    sub.semester_id,
    s.semester_number,
    ay.year_label,
    ROUND(
      SUM(grade_to_points(r.grade) * sub.credits) / NULLIF(SUM(sub.credits), 0)
    , 2) AS sgpa
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  JOIN subjects sub ON sub.subject_id = r.subject_id
  JOIN semesters s ON s.semester_id = sub.semester_id
  JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
  WHERE ec.component_name = 'term_end' AND r.grade IS NOT NULL
  GROUP BY r.student_id, sub.semester_id, s.semester_number, ay.year_label
)
SELECT
  student_id,
  semester_number,
  year_label,
  sgpa,
  LAG(sgpa) OVER (PARTITION BY student_id ORDER BY year_label, semester_number) AS prev_sgpa,
  ROUND(
    sgpa - LAG(sgpa) OVER (PARTITION BY student_id ORDER BY year_label, semester_number)
  , 2) AS sgpa_change,
  CASE
    WHEN sgpa > LAG(sgpa) OVER (PARTITION BY student_id ORDER BY year_label, semester_number) THEN 'Improving'
    WHEN sgpa < LAG(sgpa) OVER (PARTITION BY student_id ORDER BY year_label, semester_number) THEN 'Declining'
    WHEN LAG(sgpa) OVER (PARTITION BY student_id ORDER BY year_label, semester_number) IS NULL THEN 'First Semester'
    ELSE 'Stable'
  END AS trend
FROM sgpa_by_semester
ORDER BY student_id, year_label, semester_number;

-- Q10. Running total of fee revenue collected per month
SELECT
  DATE_TRUNC('month', fp.created_at)      AS month,
  COUNT(*)                                 AS payments_count,
  SUM(fp.amount)                           AS monthly_revenue,
  SUM(SUM(fp.amount)) OVER (
    ORDER BY DATE_TRUNC('month', fp.created_at)
  )                                        AS cumulative_revenue
FROM fee_payments fp
WHERE fp.status = 'success'
GROUP BY DATE_TRUNC('month', fp.created_at)
ORDER BY month;

-- Q11. Student percentile within branch (NTILE 10 = top 10th is 10, bottom is 1)
SELECT
  b.branch_name,
  st.student_id,
  st.name,
  ROUND(calculate_cgpa(st.student_id), 2) AS cgpa,
  NTILE(10) OVER (
    PARTITION BY b.branch_id
    ORDER BY calculate_cgpa(st.student_id)
  ) AS decile,  -- 10 = top 10%, 1 = bottom 10%
  ROUND(
    PERCENT_RANK() OVER (
      PARTITION BY b.branch_id
      ORDER BY calculate_cgpa(st.student_id)
    ) * 100
  , 1) AS percentile_rank
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
ORDER BY b.branch_name, cgpa DESC;

-- Q12. Top scorer per subject (using FIRST_VALUE window function)
SELECT DISTINCT
  sub.subject_name,
  b.branch_name,
  FIRST_VALUE(r.student_id) OVER (
    PARTITION BY r.subject_id
    ORDER BY r.marks_obtained DESC
  ) AS top_student_id,
  FIRST_VALUE(st.name) OVER (
    PARTITION BY r.subject_id
    ORDER BY r.marks_obtained DESC
  ) AS top_student_name,
  FIRST_VALUE(r.marks_obtained) OVER (
    PARTITION BY r.subject_id
    ORDER BY r.marks_obtained DESC
  ) AS highest_marks,
  r.maximum_marks
FROM results r
JOIN exam_components ec ON ec.component_id = r.component_id
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN branches b ON b.branch_id = sub.branch_id
JOIN students st ON st.student_id = r.student_id
WHERE ec.component_name = 'term_end'
ORDER BY b.branch_name, sub.subject_name;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 6: CRAZY COMPARISONS
-- ─────────────────────────────────────────────────────────────────────────────

-- Q13. Which branch is most CONSISTENT? (lowest CGPA standard deviation)
SELECT
  b.branch_name,
  COUNT(DISTINCT st.student_id)                              AS students,
  ROUND(AVG(calculate_cgpa(st.student_id)), 2)               AS avg_cgpa,
  ROUND(STDDEV(calculate_cgpa(st.student_id)), 3)            AS cgpa_stddev,
  ROUND(AVG(calculate_cgpa(st.student_id)) /
    NULLIF(STDDEV(calculate_cgpa(st.student_id)), 0), 2)     AS consistency_ratio
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
GROUP BY b.branch_name
ORDER BY cgpa_stddev ASC;

-- Q14. "Conflicted students" – attendance improved but marks dropped semester-over-semester
WITH metrics AS (
  SELECT
    r.student_id,
    sub.semester_id,
    s.semester_number,
    ay.year_label,
    ROUND(AVG(r.marks_obtained/r.maximum_marks*100), 1) AS avg_marks_pct,
    ROUND(AVG(a.total_attended::numeric/NULLIF(a.total_conducted,0)*100), 1) AS avg_att_pct
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  JOIN subjects sub ON sub.subject_id = r.subject_id
  JOIN semesters s ON s.semester_id = sub.semester_id
  JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
  LEFT JOIN attendance a ON a.student_id = r.student_id AND a.subject_id = r.subject_id
  WHERE ec.component_name = 'term_end'
  GROUP BY r.student_id, sub.semester_id, s.semester_number, ay.year_label
)
SELECT
  m.student_id,
  st.name,
  b.branch_name,
  m.semester_number,
  m.avg_marks_pct    AS marks_this_sem,
  m.avg_att_pct      AS att_this_sem,
  LAG(m.avg_marks_pct) OVER (PARTITION BY m.student_id ORDER BY m.year_label, m.semester_number) AS marks_prev_sem,
  LAG(m.avg_att_pct)  OVER (PARTITION BY m.student_id ORDER BY m.year_label, m.semester_number) AS att_prev_sem
FROM metrics m
JOIN students st ON st.student_id = m.student_id
JOIN branches b ON b.branch_id = st.branch_id
WHERE
  -- Attendance went up but marks went down
  m.avg_att_pct > LAG(m.avg_att_pct)   OVER (PARTITION BY m.student_id ORDER BY m.year_label, m.semester_number)
  AND m.avg_marks_pct < LAG(m.avg_marks_pct) OVER (PARTITION BY m.student_id ORDER BY m.year_label, m.semester_number);

-- Q15. Fee payment delay vs academic performance correlation
-- Do students who pay late also perform worse academically?
SELECT
  CASE
    WHEN AVG(EXTRACT(DAY FROM fp.created_at - sf.due_date)) < 0  THEN 'Paid Early'
    WHEN AVG(EXTRACT(DAY FROM fp.created_at - sf.due_date)) <= 7 THEN 'Paid On-Time (≤7 days late)'
    WHEN AVG(EXTRACT(DAY FROM fp.created_at - sf.due_date)) <= 30 THEN 'Paid Late (8–30 days)'
    ELSE 'Paid Very Late (>30 days)'
  END                                                   AS payment_behavior,
  COUNT(DISTINCT sf.student_id)                         AS student_count,
  ROUND(AVG(calculate_cgpa(sf.student_id)), 2)          AS avg_cgpa,
  ROUND(AVG(
    a.total_attended::numeric / NULLIF(a.total_conducted,0) * 100
  ), 1)                                                 AS avg_attendance_pct
FROM student_fees sf
JOIN fee_payments fp ON fp.student_fee_id = sf.id
LEFT JOIN attendance a ON a.student_id = sf.student_id
WHERE fp.status = 'success'
GROUP BY 1
ORDER BY avg_cgpa DESC;

-- Q16. Which subjects have the widest score gap between toppers and bottom students?
SELECT
  sub.subject_name,
  b.branch_name,
  ROUND(MAX(r.marks_obtained/r.maximum_marks*100), 1) AS top_score_pct,
  ROUND(MIN(r.marks_obtained/r.maximum_marks*100), 1) AS bottom_score_pct,
  ROUND(MAX(r.marks_obtained/r.maximum_marks*100) -
        MIN(r.marks_obtained/r.maximum_marks*100), 1) AS score_gap_pct,
  ROUND(AVG(r.marks_obtained/r.maximum_marks*100), 1) AS avg_score_pct
FROM results r
JOIN exam_components ec ON ec.component_id = r.component_id
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN branches b ON b.branch_id = sub.branch_id
WHERE ec.component_name = 'term_end'
  AND r.maximum_marks > 0
GROUP BY sub.subject_name, b.branch_name
ORDER BY score_gap_pct DESC;

-- Q17. Faculty performance: whose students score the highest on average?
SELECT
  f.name            AS faculty_name,
  b.branch_name,
  COUNT(DISTINCT r.student_id) AS students_taught,
  ROUND(AVG(r.marks_obtained / r.maximum_marks * 100), 1) AS avg_student_score_pct,
  ROUND(STDDEV(r.marks_obtained / r.maximum_marks * 100), 1) AS score_consistency,
  COUNT(*) FILTER (WHERE r.is_pass = false) AS total_failures
FROM faculty f
JOIN branches b ON b.branch_id = f.branch_id
JOIN semester_timetable t ON t.faculty_id = f.faculty_id
JOIN results r ON r.subject_id = t.subject_id
JOIN exam_components ec ON ec.component_id = r.component_id
WHERE ec.component_name = 'term_end'
GROUP BY f.faculty_id, f.name, b.branch_name
HAVING COUNT(DISTINCT r.student_id) > 5
ORDER BY avg_student_score_pct DESC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 7: TRIPLE-THREAT & COMPOUND RISK QUERIES
-- ─────────────────────────────────────────────────────────────────────────────

-- Q18. "Triple threat" students: low attendance + failing marks + overdue fees
SELECT
  st.student_id,
  st.name,
  b.branch_name,
  ROUND(AVG(a.total_attended::numeric/NULLIF(a.total_conducted,0)*100), 1) AS avg_attendance,
  ROUND(AVG(r.marks_obtained/r.maximum_marks*100), 1)                      AS avg_marks_pct,
  COUNT(sf.*) FILTER (WHERE sf.status='overdue')                           AS overdue_fees
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
LEFT JOIN attendance a ON a.student_id = st.student_id
LEFT JOIN results r ON r.student_id = st.student_id
LEFT JOIN student_fees sf ON sf.student_id = st.student_id
GROUP BY st.student_id, st.name, b.branch_name
HAVING
  AVG(a.total_attended::numeric/NULLIF(a.total_conducted,0)*100) < 75
  AND AVG(r.marks_obtained/r.maximum_marks*100) < 40
  AND COUNT(sf.*) FILTER (WHERE sf.status='overdue') > 0
ORDER BY avg_marks_pct ASC;

-- Q19. Re-exam funnel: conversion rates across stages
SELECT
  COUNT(*) FILTER (WHERE status = 'eligible')            AS stage_1_eligible,
  COUNT(*) FILTER (WHERE status = 'payment_pending')     AS stage_2_payment_pending,
  COUNT(*) FILTER (WHERE status = 'paid')                AS stage_3_paid,
  COUNT(*) FILTER (WHERE status = 'expired')             AS dropped_off,
  COUNT(*) FILTER (WHERE status = 'rejected')            AS rejected,
  ROUND(
    COUNT(*) FILTER (WHERE status IN ('paid','payment_pending'))::numeric /
    NULLIF(COUNT(*) FILTER (WHERE status != 'eligible'), 0) * 100
  , 1) AS initiated_conversion_pct,
  ROUND(
    COUNT(*) FILTER (WHERE status = 'paid')::numeric /
    NULLIF(COUNT(*), 0) * 100
  , 1) AS final_conversion_pct
FROM re_exam_registrations;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 8: ADVANCED STATISTICS (SQL Linear Regression)
-- ─────────────────────────────────────────────────────────────────────────────

-- Q20. SQL Linear Regression: predict term_end from mid_term scores per subject
-- Uses PostgreSQL built-in regr_slope / regr_intercept aggregate functions
WITH combined AS (
  SELECT
    r.student_id,
    r.subject_id,
    MAX(CASE WHEN ec.component_name='mid_term_1' THEN r.marks_obtained/r.maximum_marks*100 END) AS mt1_pct,
    MAX(CASE WHEN ec.component_name='mid_term_2' THEN r.marks_obtained/r.maximum_marks*100 END) AS mt2_pct,
    MAX(CASE WHEN ec.component_name='term_end'   THEN r.marks_obtained/r.maximum_marks*100 END) AS te_pct
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  GROUP BY r.student_id, r.subject_id
  HAVING
    MAX(CASE WHEN ec.component_name='mid_term_1' THEN 1 END) = 1 AND
    MAX(CASE WHEN ec.component_name='term_end'   THEN 1 END) = 1
)
SELECT
  sub.subject_name,
  b.branch_name,
  COUNT(*)                                          AS data_points,
  ROUND(regr_slope(te_pct, mt1_pct)::numeric, 3)   AS slope_mt1_vs_te,
  ROUND(regr_intercept(te_pct, mt1_pct)::numeric, 2) AS intercept_mt1,
  ROUND(regr_r2(te_pct, mt1_pct)::numeric, 3)      AS r_squared_mt1,
  -- Interpretation: if r² > 0.7, mid_term_1 is a strong predictor of term_end
  CASE WHEN regr_r2(te_pct, mt1_pct) > 0.7 THEN 'Strong predictor'
       WHEN regr_r2(te_pct, mt1_pct) > 0.4 THEN 'Moderate predictor'
       ELSE 'Weak predictor'
  END AS mt1_predictive_power
FROM combined c
JOIN subjects sub ON sub.subject_id = c.subject_id
JOIN branches b ON b.branch_id = sub.branch_id
GROUP BY sub.subject_name, b.branch_name
ORDER BY r_squared_mt1 DESC NULLS LAST;

-- Q21. Attendance vs. academic performance correlation per branch
-- Does higher attendance actually lead to better grades in this college?
SELECT
  b.branch_name,
  ROUND(CORR(
    a.total_attended::numeric / NULLIF(a.total_conducted,0),
    r.marks_obtained / NULLIF(r.maximum_marks,0)
  )::numeric, 3)                       AS attendance_marks_correlation,
  CASE
    WHEN ABS(CORR(
      a.total_attended::numeric / NULLIF(a.total_conducted,0),
      r.marks_obtained / NULLIF(r.maximum_marks,0)
    )) > 0.7 THEN 'Strong correlation'
    WHEN ABS(CORR(
      a.total_attended::numeric / NULLIF(a.total_conducted,0),
      r.marks_obtained / NULLIF(r.maximum_marks,0)
    )) > 0.4 THEN 'Moderate correlation'
    ELSE 'Weak/No correlation'
  END AS interpretation,
  COUNT(DISTINCT r.student_id)         AS sample_size
FROM results r
JOIN exam_components ec ON ec.component_id = r.component_id
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN branches b ON b.branch_id = sub.branch_id
JOIN attendance a
  ON a.student_id = r.student_id AND a.subject_id = r.subject_id
WHERE ec.component_name = 'term_end'
  AND a.total_conducted > 0
  AND r.maximum_marks > 0
GROUP BY b.branch_name
ORDER BY attendance_marks_correlation DESC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 9: RECURSIVE CTE – ACADEMIC PROGRESSION PATH
-- ─────────────────────────────────────────────────────────────────────────────

-- Q22. Trace each student's semester-by-semester academic journey
WITH RECURSIVE sem_chain AS (
  -- Base case: semester 1 records for each student
  SELECT
    r.student_id,
    sub.semester_id,
    s.semester_number,
    ay.year_label,
    1 AS depth,
    ARRAY[s.semester_number] AS path,
    ROUND(
      SUM(grade_to_points(r.grade) * sub.credits) / NULLIF(SUM(sub.credits),0)
    , 2) AS sgpa
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  JOIN subjects sub ON sub.subject_id = r.subject_id
  JOIN semesters s ON s.semester_id = sub.semester_id
  JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
  WHERE ec.component_name = 'term_end'
    AND s.semester_number = 1
    AND r.grade IS NOT NULL
  GROUP BY r.student_id, sub.semester_id, s.semester_number, ay.year_label

  UNION ALL

  -- Recursive: next semester for same student
  SELECT
    sc.student_id,
    sub2.semester_id,
    s2.semester_number,
    ay2.year_label,
    sc.depth + 1,
    sc.path || s2.semester_number,
    ROUND(
      SUM(grade_to_points(r2.grade) * sub2.credits) / NULLIF(SUM(sub2.credits),0)
    , 2)
  FROM sem_chain sc
  JOIN results r2 ON r2.student_id = sc.student_id
  JOIN exam_components ec2 ON ec2.component_id = r2.component_id
  JOIN subjects sub2 ON sub2.subject_id = r2.subject_id
  JOIN semesters s2 ON s2.semester_id = sub2.semester_id
  JOIN academic_years ay2 ON ay2.academic_year_id = s2.academic_year_id
  WHERE ec2.component_name = 'term_end'
    AND s2.semester_number = sc.depth + 1
    AND r2.grade IS NOT NULL
    AND sc.depth < 8
  GROUP BY sc.student_id, sub2.semester_id, s2.semester_number, ay2.year_label,
           sc.depth, sc.path
)
SELECT
  sc.student_id,
  st.name,
  b.branch_name,
  sc.semester_number,
  sc.year_label,
  sc.sgpa,
  sc.path AS journey_so_far
FROM sem_chain sc
JOIN students st ON st.student_id = sc.student_id
JOIN branches b ON b.branch_id = st.branch_id
ORDER BY sc.student_id, sc.semester_number;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 10: JSONB QUERIES ON AUDIT LOGS
-- ─────────────────────────────────────────────────────────────────────────────

-- Q23. All bulk operations from audit logs with affected counts
SELECT
  actor_id,
  action,
  entity_type,
  metadata ->> 'branch'              AS branch,
  (metadata ->> 'count')::int        AS students_affected,
  (metadata ->> 'records_uploaded')::int AS records_uploaded,
  created_at
FROM audit_logs
WHERE metadata ? 'count' OR metadata ? 'records_uploaded'
ORDER BY created_at DESC;

-- Q24. Result corrections – show what changed and why
SELECT
  actor_id,
  entity_id                               AS student_affected,
  metadata ->> 'subject_id'              AS subject,
  (metadata ->> 'old_marks')::numeric    AS old_marks,
  (metadata ->> 'new_marks')::numeric    AS new_marks,
  (metadata ->> 'new_marks')::numeric -
  (metadata ->> 'old_marks')::numeric    AS marks_delta,
  metadata ->> 'reason'                  AS reason,
  created_at
FROM audit_logs
WHERE action = 'MARKS_UPDATED' OR action = 'RESULT_CORRECT'
ORDER BY created_at DESC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 11: FULL-TEXT SEARCH ON ANNOUNCEMENTS
-- ─────────────────────────────────────────────────────────────────────────────

-- Q25. Full-text search: find all exam-related announcements
SELECT
  title,
  category,
  priority,
  published_at,
  ts_headline('english',
    title || '. ' || description,
    plainto_tsquery('english', 'exam timetable results')
  ) AS highlighted_excerpt
FROM news
WHERE is_published = true
  AND to_tsvector('english', title || ' ' || description)
      @@ plainto_tsquery('english', 'exam timetable results')
ORDER BY published_at DESC;

-- Q26. Announcement relevance ranking with text search score
SELECT
  title,
  priority,
  ts_rank(
    to_tsvector('english', title || ' ' || description),
    plainto_tsquery('english', 'fee payment overdue')
  ) AS relevance_score
FROM news
WHERE is_published = true
ORDER BY relevance_score DESC
LIMIT 5;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 12: USE PRE-BUILT VIEWS & MATERIALIZED VIEWS
-- ─────────────────────────────────────────────────────────────────────────────

-- Q27. Full student performance dashboard (uses student_performance_summary view)
SELECT *
FROM student_performance_summary
WHERE branch_name = 'BTech AI/ML'
ORDER BY sgpa DESC;

-- Q28. Cross-branch comparison (uses mv_branch_performance materialized view)
SELECT
  branch_name,
  total_students,
  avg_cgpa,
  cgpa_stddev,
  avg_attendance_pct,
  students_distinction,
  students_at_risk,
  ROUND(students_distinction::numeric / total_students * 100, 1) AS distinction_rate_pct,
  ROUND(students_at_risk::numeric / total_students * 100, 1)     AS at_risk_rate_pct
FROM mv_branch_performance
ORDER BY avg_cgpa DESC;

-- Q29. Subject difficulty ranking (uses mv_subject_difficulty materialized view)
SELECT
  subject_name,
  branch_name,
  exam_component,
  avg_score_pct,
  stddev_score_pct,
  failure_rate_pct,
  total_students,
  RANK() OVER (ORDER BY failure_rate_pct DESC) AS difficulty_rank
FROM mv_subject_difficulty
WHERE exam_component = 'term_end'
ORDER BY failure_rate_pct DESC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 13: REFRESH MATERIALIZED VIEWS (run when data changes)
-- ─────────────────────────────────────────────────────────────────────────────

-- REFRESH MATERIALIZED VIEW mv_subject_difficulty;
-- REFRESH MATERIALIZED VIEW mv_branch_performance;
