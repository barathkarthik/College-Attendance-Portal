-- =============================================================================
-- College ERP – Advanced PostgreSQL Features
-- Functions | Triggers | Views | Materialized Views | Indexes
-- Run AFTER schema.sql, all migrations, and seed_extended.sql
-- =============================================================================

BEGIN;

-- =============================================================================
-- HELPER: grade points mapping
-- =============================================================================

CREATE OR REPLACE FUNCTION grade_to_points(p_grade VARCHAR)
RETURNS NUMERIC AS $$
BEGIN
  RETURN CASE p_grade
    WHEN 'O'  THEN 10
    WHEN 'A+' THEN 9
    WHEN 'A'  THEN 8
    WHEN 'B+' THEN 7
    WHEN 'B'  THEN 6
    WHEN 'C'  THEN 5
    WHEN 'D'  THEN 4
    ELSE 0  -- 'F' or NULL
  END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- =============================================================================
-- FUNCTION 1: calculate_sgpa
-- Returns SGPA (0–10) for a student in a specific semester
-- Uses credit-weighted average of grade points from term_end results
-- =============================================================================

CREATE OR REPLACE FUNCTION calculate_sgpa(
  p_student_id  VARCHAR,
  p_semester_id INT
)
RETURNS NUMERIC AS $$
DECLARE
  v_sgpa NUMERIC;
BEGIN
  SELECT
    ROUND(
      SUM(grade_to_points(r.grade) * sub.credits) /
      NULLIF(SUM(sub.credits), 0)
    , 2)
  INTO v_sgpa
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  JOIN subjects sub ON sub.subject_id = r.subject_id
  WHERE r.student_id  = p_student_id
    AND sub.semester_id = p_semester_id
    AND ec.component_name = 'term_end'
    AND r.grade IS NOT NULL;

  RETURN COALESCE(v_sgpa, 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- FUNCTION 2: calculate_cgpa
-- Returns CGPA across all semesters where the student has term_end results
-- =============================================================================

CREATE OR REPLACE FUNCTION calculate_cgpa(p_student_id VARCHAR)
RETURNS NUMERIC AS $$
DECLARE
  v_cgpa NUMERIC;
BEGIN
  SELECT ROUND(AVG(semester_gpa), 2)
  INTO v_cgpa
  FROM (
    SELECT
      sub.semester_id,
      SUM(grade_to_points(r.grade) * sub.credits) /
      NULLIF(SUM(sub.credits), 0) AS semester_gpa
    FROM results r
    JOIN exam_components ec ON ec.component_id = r.component_id
    JOIN subjects sub ON sub.subject_id = r.subject_id
    WHERE r.student_id = p_student_id
      AND ec.component_name = 'term_end'
      AND r.grade IS NOT NULL
    GROUP BY sub.semester_id
    HAVING SUM(sub.credits) > 0
  ) sem_gpas;

  RETURN COALESCE(v_cgpa, 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- FUNCTION 3: predict_final_grade
-- Uses linear regression on mid_term_1 and mid_term_2 percentage scores
-- to project the term_end percentage. Returns predicted marks (out of 100).
-- =============================================================================

CREATE OR REPLACE FUNCTION predict_final_grade(
  p_student_id VARCHAR,
  p_subject_id INT
)
RETURNS TABLE(
  mt1_pct          NUMERIC,
  mt2_pct          NUMERIC,
  trend            NUMERIC,
  predicted_te_pct NUMERIC,
  predicted_grade  VARCHAR
) AS $$
DECLARE
  v_mt1 NUMERIC;
  v_mt2 NUMERIC;
  v_trend NUMERIC;
  v_pred NUMERIC;
BEGIN
  -- Get mid-term percentages
  SELECT ROUND((r.marks_obtained / r.maximum_marks) * 100, 1)
  INTO v_mt1
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  WHERE r.student_id = p_student_id
    AND r.subject_id = p_subject_id
    AND ec.component_name = 'mid_term_1';

  SELECT ROUND((r.marks_obtained / r.maximum_marks) * 100, 1)
  INTO v_mt2
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  WHERE r.student_id = p_student_id
    AND r.subject_id = p_subject_id
    AND ec.component_name = 'mid_term_2';

  IF v_mt1 IS NULL OR v_mt2 IS NULL THEN
    RETURN;
  END IF;

  -- Trend = change per exam period (simple linear: mt2 - mt1)
  v_trend := v_mt2 - v_mt1;
  -- Predict term_end: extrapolate one more step, capped 0–100
  v_pred  := GREATEST(0, LEAST(100, ROUND(v_mt2 + v_trend * 1.5, 1)));

  mt1_pct          := v_mt1;
  mt2_pct          := v_mt2;
  trend            := ROUND(v_trend, 1);
  predicted_te_pct := v_pred;
  predicted_grade  := CASE
    WHEN v_pred >= 90 THEN 'O'
    WHEN v_pred >= 80 THEN 'A+'
    WHEN v_pred >= 70 THEN 'A'
    WHEN v_pred >= 60 THEN 'B+'
    WHEN v_pred >= 50 THEN 'B'
    WHEN v_pred >= 40 THEN 'C'
    ELSE 'F'
  END;
  RETURN NEXT;
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- FUNCTION 4: attendance_forecast
-- Given remaining_classes more lectures, returns:
--   projected_pct   – what % will be if student attends all remaining
--   safe_to_miss    – how many they can still safely miss (stay ≥75%)
--   can_recover     – whether it's still possible to reach 75%
-- =============================================================================

CREATE OR REPLACE FUNCTION attendance_forecast(
  p_student_id       VARCHAR,
  p_subject_id       INT,
  p_remaining_classes INT DEFAULT 10
)
RETURNS TABLE(
  current_pct      NUMERIC,
  projected_pct    NUMERIC,
  safe_to_miss     INT,
  can_recover      BOOLEAN
) AS $$
DECLARE
  v_attended INT;
  v_conducted INT;
BEGIN
  SELECT total_attended, total_conducted
  INTO v_attended, v_conducted
  FROM attendance
  WHERE student_id = p_student_id AND subject_id = p_subject_id;

  IF NOT FOUND OR v_conducted = 0 THEN RETURN; END IF;

  current_pct   := ROUND(v_attended::numeric / v_conducted * 100, 1);
  projected_pct := ROUND(
    (v_attended + p_remaining_classes)::numeric /
    (v_conducted + p_remaining_classes) * 100
  , 1);
  -- Max classes can miss = floor(attended / 0.75 - conducted)
  safe_to_miss  := GREATEST(0,
    FLOOR(v_attended::numeric / 0.75 - v_conducted)::int
  );
  -- Can the student recover to 75% if they attend all remaining?
  can_recover   := (v_attended + p_remaining_classes)::numeric /
                   (v_conducted + p_remaining_classes) >= 0.75;
  RETURN NEXT;
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- FUNCTION 5: get_student_risk_score
-- Composite 0–100 risk score (higher = more at risk):
--   40 pts from attendance (below 75% average → full 40 pts)
--   40 pts from academics  (below 50% avg marks → full 40 pts)
--   20 pts from fees       (any overdue fee → 20 pts)
-- =============================================================================

CREATE OR REPLACE FUNCTION get_student_risk_score(p_student_id VARCHAR)
RETURNS TABLE(
  attendance_risk  INT,
  academic_risk    INT,
  fee_risk         INT,
  total_risk_score INT,
  risk_level       VARCHAR
) AS $$
DECLARE
  v_avg_att  NUMERIC;
  v_avg_mark NUMERIC;
  v_fee_risk INT := 0;
BEGIN
  -- Attendance component
  SELECT ROUND(AVG(total_attended::numeric / NULLIF(total_conducted,0) * 100), 1)
  INTO v_avg_att
  FROM attendance WHERE student_id = p_student_id AND total_conducted > 0;

  -- Academic component (avg % across all results)
  SELECT ROUND(AVG(marks_obtained / maximum_marks * 100), 1)
  INTO v_avg_mark
  FROM results WHERE student_id = p_student_id AND maximum_marks > 0;

  -- Fee component
  IF EXISTS (SELECT 1 FROM student_fees WHERE student_id = p_student_id AND status = 'overdue') THEN
    v_fee_risk := 20;
  END IF;

  attendance_risk := GREATEST(0, LEAST(40, ROUND((1 - COALESCE(v_avg_att,75)/100) * 80)::int));
  academic_risk   := GREATEST(0, LEAST(40, ROUND((1 - COALESCE(v_avg_mark,50)/100) * 80)::int));
  fee_risk        := v_fee_risk;
  total_risk_score := attendance_risk + academic_risk + fee_risk;
  risk_level      := CASE
    WHEN total_risk_score >= 70 THEN 'CRITICAL'
    WHEN total_risk_score >= 45 THEN 'HIGH'
    WHEN total_risk_score >= 20 THEN 'MEDIUM'
    ELSE                             'LOW'
  END;
  RETURN NEXT;
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- TRIGGER 1: trg_low_attendance_alert
-- After any UPDATE on attendance: if new % < 75%, insert a notification
-- (avoids duplicates with ON CONFLICT on student+subject+type if we add a key,
--  so we use a simple re-insert approach that creates a fresh alert)
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_low_attendance_alert()
RETURNS TRIGGER AS $$
DECLARE
  v_pct  NUMERIC;
  v_name VARCHAR;
BEGIN
  IF NEW.total_conducted = 0 THEN RETURN NEW; END IF;

  v_pct := ROUND(NEW.total_attended::numeric / NEW.total_conducted * 100, 1);

  IF v_pct < 75 THEN
    SELECT subject_name INTO v_name FROM subjects WHERE subject_id = NEW.subject_id;

    INSERT INTO notifications (student_id, title, message, type, is_read)
    VALUES (
      NEW.student_id,
      'Low Attendance Warning: ' || v_name,
      'Your attendance in ' || v_name || ' has dropped to ' || v_pct ||
        '%. Minimum required is 75%. Attend all remaining classes.',
      'attendance',
      false
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_low_attendance_alert ON attendance;
CREATE TRIGGER trg_low_attendance_alert
  AFTER UPDATE ON attendance
  FOR EACH ROW
  EXECUTE FUNCTION fn_low_attendance_alert();

-- =============================================================================
-- TRIGGER 2: trg_result_insert_reexam
-- After a term_end result INSERT where is_pass = false,
-- automatically create an eligible re_exam_registration
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_result_insert_reexam()
RETURNS TRIGGER AS $$
DECLARE
  v_sem_id INT;
BEGIN
  -- Only act on term_end failures
  IF NEW.is_pass = true OR NEW.is_pass IS NULL THEN RETURN NEW; END IF;

  SELECT component_name INTO STRICT v_sem_id
  FROM exam_components WHERE component_id = NEW.component_id;
  -- (re-use variable name for brevity; actually get component name)
  EXCEPTION WHEN OTHERS THEN RETURN NEW;

  -- Check it's a term_end component
  IF (SELECT component_name FROM exam_components WHERE component_id = NEW.component_id) <> 'term_end' THEN
    RETURN NEW;
  END IF;

  SELECT semester_id INTO v_sem_id FROM subjects WHERE subject_id = NEW.subject_id;

  INSERT INTO re_exam_registrations (
    student_id, subject_id, semester_id, status, window_opens_at, window_closes_at
  )
  VALUES (
    NEW.student_id, NEW.subject_id, v_sem_id,
    'eligible',
    NOW() + INTERVAL '30 days',
    NOW() + INTERVAL '45 days'
  )
  ON CONFLICT (student_id, subject_id, semester_id) DO NOTHING;

  -- Also notify the student
  INSERT INTO notifications (student_id, title, message, type, is_read)
  SELECT
    NEW.student_id,
    'Re-Exam Eligibility: ' || sub.subject_name,
    'You are eligible to register for re-exam in ' || sub.subject_name ||
      '. Registration window will open in 30 days.',
    'reexam', false
  FROM subjects sub WHERE sub.subject_id = NEW.subject_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_result_insert_reexam ON results;
CREATE TRIGGER trg_result_insert_reexam
  AFTER INSERT ON results
  FOR EACH ROW
  EXECUTE FUNCTION fn_result_insert_reexam();

-- =============================================================================
-- TRIGGER 3: trg_audit_result_change
-- After any UPDATE to marks_obtained in results, log to audit_logs
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_audit_result_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.marks_obtained IS DISTINCT FROM NEW.marks_obtained THEN
    INSERT INTO audit_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
    VALUES (
      'system',
      'admin',
      'MARKS_UPDATED',
      'result',
      NEW.result_id::text,
      jsonb_build_object(
        'student_id',    NEW.student_id,
        'subject_id',    NEW.subject_id,
        'component_id',  NEW.component_id,
        'old_marks',     OLD.marks_obtained,
        'new_marks',     NEW.marks_obtained,
        'changed_at',    NOW()
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_result_change ON results;
CREATE TRIGGER trg_audit_result_change
  AFTER UPDATE ON results
  FOR EACH ROW
  EXECUTE FUNCTION fn_audit_result_change();

-- =============================================================================
-- TRIGGER 4: trg_auto_overdue_fees
-- When a student_fee row is inserted or updated,
-- if due_date < NOW() and status = 'pending', flip to 'overdue'
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_auto_overdue_fees()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'pending' AND NEW.due_date < CURRENT_DATE THEN
    NEW.status := 'overdue';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_auto_overdue_fees ON student_fees;
CREATE TRIGGER trg_auto_overdue_fees
  BEFORE INSERT OR UPDATE ON student_fees
  FOR EACH ROW
  EXECUTE FUNCTION fn_auto_overdue_fees();

-- =============================================================================
-- VIEW 1: student_performance_summary
-- One row per student per semester with SGPA, avg attendance, fee status
-- =============================================================================

CREATE OR REPLACE VIEW student_performance_summary AS
SELECT
  st.student_id,
  st.name                              AS student_name,
  b.branch_name,
  s.semester_number,
  ay.year_label                        AS academic_year,
  -- SGPA for this semester
  calculate_sgpa(st.student_id, s.semester_id)  AS sgpa,
  -- CGPA overall
  calculate_cgpa(st.student_id)                 AS cgpa,
  -- Average attendance across all subjects in this semester
  ROUND(
    AVG(a.total_attended::numeric / NULLIF(a.total_conducted,0) * 100)
  , 1)                                           AS avg_attendance_pct,
  -- Count subjects below 75%
  COUNT(a.*) FILTER (
    WHERE a.total_conducted > 0
      AND (a.total_attended::numeric/a.total_conducted) < 0.75
  )                                              AS subjects_below_75,
  -- Fee status summary
  COUNT(sf.*) FILTER (WHERE sf.status = 'overdue')  AS overdue_fees_count,
  COUNT(sf.*) FILTER (WHERE sf.status = 'pending')  AS pending_fees_count,
  -- Re-exam count
  COUNT(rr.*) FILTER (WHERE rr.status IN ('eligible','payment_pending','paid')) AS reexam_registrations
FROM students st
JOIN branches b ON b.branch_id = st.branch_id
JOIN subject_enrollments se ON se.student_id = st.student_id
JOIN subjects sub ON sub.subject_id = se.subject_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
LEFT JOIN attendance a
  ON a.student_id = st.student_id AND a.subject_id = se.subject_id
LEFT JOIN student_fees sf
  ON sf.student_id = st.student_id AND sf.semester_id = s.semester_id
LEFT JOIN re_exam_registrations rr
  ON rr.student_id = st.student_id AND rr.semester_id = s.semester_id
WHERE se.batch_id IS NULL
GROUP BY st.student_id, st.name, b.branch_name, s.semester_id,
         s.semester_number, ay.year_label;

-- =============================================================================
-- VIEW 2: branch_leaderboard
-- Students ranked by CGPA within each branch
-- =============================================================================

CREATE OR REPLACE VIEW branch_leaderboard AS
SELECT
  b.branch_name,
  st.student_id,
  st.name                                             AS student_name,
  ROUND(calculate_cgpa(st.student_id), 2)             AS cgpa,
  RANK() OVER (
    PARTITION BY b.branch_id
    ORDER BY calculate_cgpa(st.student_id) DESC
  )                                                   AS branch_rank,
  RANK() OVER (
    ORDER BY calculate_cgpa(st.student_id) DESC
  )                                                   AS college_rank
FROM students st
JOIN branches b ON b.branch_id = st.branch_id;

-- =============================================================================
-- VIEW 3: faculty_workload
-- Weekly teaching hours, number of subjects, and avg student performance
-- =============================================================================

CREATE OR REPLACE VIEW faculty_workload AS
SELECT
  f.faculty_id,
  f.name                                          AS faculty_name,
  f.employee_id,
  b.branch_name,
  COUNT(DISTINCT t.subject_id)                    AS subjects_count,
  COUNT(DISTINCT t.timetable_id)                  AS weekly_sessions,
  ROUND(SUM(
    EXTRACT(EPOCH FROM (t.end_time - t.start_time)) / 3600
  ), 1)                                           AS weekly_teaching_hours,
  ROUND(AVG(r.marks_obtained / NULLIF(r.maximum_marks,0) * 100), 1) AS avg_student_score_pct
FROM faculty f
JOIN branches b ON b.branch_id = f.branch_id
LEFT JOIN semester_timetable t ON t.faculty_id = f.faculty_id
LEFT JOIN results r ON r.subject_id = t.subject_id
GROUP BY f.faculty_id, f.name, f.employee_id, b.branch_name;

-- =============================================================================
-- VIEW 4: semester_cohort_stats
-- Per branch + semester: avg SGPA, pass rate, attendance rate, fee collection
-- =============================================================================

CREATE OR REPLACE VIEW semester_cohort_stats AS
WITH term_results AS (
  SELECT
    sub.branch_id,
    sub.semester_id,
    r.student_id,
    SUM(grade_to_points(r.grade) * sub.credits) /
      NULLIF(SUM(sub.credits), 0)                AS student_sgpa,
    AVG(r.is_pass::int) * 100                    AS pass_rate_pct
  FROM results r
  JOIN exam_components ec ON ec.component_id = r.component_id
  JOIN subjects sub ON sub.subject_id = r.subject_id
  WHERE ec.component_name = 'term_end'
    AND r.grade IS NOT NULL
  GROUP BY sub.branch_id, sub.semester_id, r.student_id
)
SELECT
  b.branch_name,
  s.semester_number,
  ay.year_label                        AS academic_year,
  COUNT(DISTINCT tr.student_id)        AS total_students,
  ROUND(AVG(tr.student_sgpa), 2)       AS avg_sgpa,
  ROUND(AVG(tr.pass_rate_pct), 1)      AS pass_rate_pct,
  ROUND(AVG(
    a.total_attended::numeric / NULLIF(a.total_conducted,0) * 100
  ), 1)                                AS avg_attendance_pct,
  ROUND(
    COUNT(sf.*) FILTER (WHERE sf.status='paid')::numeric /
    NULLIF(COUNT(sf.*), 0) * 100
  , 1)                                 AS fee_collection_rate_pct
FROM term_results tr
JOIN branches b ON b.branch_id = tr.branch_id
JOIN semesters s ON s.semester_id = tr.semester_id
JOIN academic_years ay ON ay.academic_year_id = s.academic_year_id
LEFT JOIN attendance a
  ON a.student_id = tr.student_id
LEFT JOIN student_fees sf
  ON sf.student_id = tr.student_id AND sf.semester_id = tr.semester_id
GROUP BY b.branch_name, s.semester_number, ay.year_label;

-- =============================================================================
-- MATERIALIZED VIEW 1: mv_subject_difficulty
-- Failure rate, avg marks, std deviation per subject
-- Refresh with: REFRESH MATERIALIZED VIEW mv_subject_difficulty;
-- =============================================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_subject_difficulty AS
SELECT
  sub.subject_id,
  sub.subject_code,
  sub.subject_name,
  b.branch_name,
  s.semester_number,
  ec.component_name                             AS exam_component,
  COUNT(r.result_id)                            AS total_students,
  ROUND(AVG(r.marks_obtained / r.maximum_marks * 100), 2) AS avg_score_pct,
  ROUND(STDDEV(r.marks_obtained / r.maximum_marks * 100), 2) AS stddev_score_pct,
  ROUND(MIN(r.marks_obtained / r.maximum_marks * 100), 2) AS min_score_pct,
  ROUND(MAX(r.marks_obtained / r.maximum_marks * 100), 2) AS max_score_pct,
  COUNT(r.*) FILTER (WHERE r.is_pass = false)   AS failure_count,
  ROUND(
    COUNT(r.*) FILTER (WHERE r.is_pass = false)::numeric /
    NULLIF(COUNT(r.*), 0) * 100
  , 1)                                          AS failure_rate_pct
FROM results r
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN branches b ON b.branch_id = sub.branch_id
JOIN semesters s ON s.semester_id = sub.semester_id
JOIN exam_components ec ON ec.component_id = r.component_id
WHERE r.maximum_marks > 0
GROUP BY sub.subject_id, sub.subject_code, sub.subject_name,
         b.branch_name, s.semester_number, ec.component_name
WITH DATA;

CREATE UNIQUE INDEX IF NOT EXISTS uidx_mv_subject_difficulty
  ON mv_subject_difficulty (subject_id, exam_component);

-- =============================================================================
-- MATERIALIZED VIEW 2: mv_branch_performance
-- Cross-branch GPA and attendance summary
-- =============================================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_branch_performance AS
WITH student_cgpa AS (
  -- Inline CGPA: average of per-semester credit-weighted grade points
  SELECT
    st.student_id,
    st.branch_id,
    ROUND(AVG(sem_gpa.sgpa), 2) AS cgpa
  FROM students st
  JOIN (
    SELECT
      r.student_id,
      sub.semester_id,
      SUM(
        CASE r.grade
          WHEN 'O'  THEN 10 WHEN 'A+' THEN 9 WHEN 'A' THEN 8
          WHEN 'B+' THEN 7  WHEN 'B'  THEN 6 WHEN 'C' THEN 5
          WHEN 'D'  THEN 4  ELSE 0
        END * sub.credits
      ) / NULLIF(SUM(sub.credits), 0) AS sgpa
    FROM results r
    JOIN exam_components ec ON ec.component_id = r.component_id
    JOIN subjects sub ON sub.subject_id = r.subject_id
    WHERE ec.component_name = 'term_end' AND r.grade IS NOT NULL
    GROUP BY r.student_id, sub.semester_id
  ) sem_gpa ON sem_gpa.student_id = st.student_id
  GROUP BY st.student_id, st.branch_id
)
SELECT
  b.branch_id,
  b.branch_name,
  b.branch_code,
  COUNT(DISTINCT sc.student_id)                AS total_students,
  ROUND(AVG(sc.cgpa), 2)                       AS avg_cgpa,
  ROUND(STDDEV(sc.cgpa)::numeric, 2)           AS cgpa_stddev,
  ROUND(AVG(
    a.total_attended::numeric / NULLIF(a.total_conducted,0) * 100
  ), 1)                                        AS avg_attendance_pct,
  COUNT(DISTINCT sc.student_id) FILTER (WHERE sc.cgpa >= 8.5) AS students_distinction,
  COUNT(DISTINCT sc.student_id) FILTER (WHERE sc.cgpa < 5.0)  AS students_at_risk
FROM branches b
JOIN student_cgpa sc ON sc.branch_id = b.branch_id
LEFT JOIN attendance a ON a.student_id = sc.student_id
GROUP BY b.branch_id, b.branch_name, b.branch_code
WITH DATA;

CREATE UNIQUE INDEX IF NOT EXISTS uidx_mv_branch_performance
  ON mv_branch_performance (branch_id);

-- =============================================================================
-- ADDITIONAL INDEXES FOR ANALYTICS
-- =============================================================================

-- Full-text search index on news
CREATE INDEX IF NOT EXISTS idx_news_fts
  ON news USING GIN (to_tsvector('english', title || ' ' || description));

-- BRIN index on audit_logs for fast time-range scans on large tables
CREATE INDEX IF NOT EXISTS idx_audit_logs_brin_created
  ON audit_logs USING BRIN (created_at);

-- Partial index: only overdue fees (fastest way to query defaulters)
CREATE INDEX IF NOT EXISTS idx_student_fees_overdue
  ON student_fees (student_id, semester_id)
  WHERE status = 'overdue';

-- Partial index: unread notifications per student
CREATE INDEX IF NOT EXISTS idx_notifications_unread
  ON notifications (student_id, type)
  WHERE is_read = false;

-- Composite index for SGPA calculation queries
CREATE INDEX IF NOT EXISTS idx_results_student_subject_component
  ON results (student_id, subject_id, component_id)
  INCLUDE (marks_obtained, maximum_marks, grade, is_pass);

COMMIT;
