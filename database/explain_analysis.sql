-- =============================================================================
-- College ERP – EXPLAIN ANALYZE Showcase
-- DBMS Project Demonstration: Query Plans, Index Usage, Partition Pruning
-- Paste each block into pgAdmin Query Tool and run with F5
-- =============================================================================


-- =============================================================================
-- DEMO 1: Index Scan vs Sequential Scan
-- Shows PostgreSQL choosing the index on student_id
-- =============================================================================

EXPLAIN ANALYZE
SELECT r.student_id, sub.subject_name, r.marks_obtained, r.grade
FROM results r
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN exam_components ec ON ec.component_id = r.component_id
WHERE r.student_id = 'AIML23001'
  AND ec.component_name = 'term_end';

-- ► What to point out:
--   "Index Scan using idx_results_student_subject_component"
--   → Planner picked the composite index, not a full table scan
--   → Rows returned is small; cost is low


-- =============================================================================
-- DEMO 2: Partition Pruning in action
-- Shows PostgreSQL scanning ONLY the relevant partition
-- =============================================================================

EXPLAIN ANALYZE
SELECT student_id, branch_name, marks_obtained, grade
FROM results_by_semester
WHERE semester_id = 42       -- Sem 4, 2024-25
  AND grade = 'O';

-- ► What to point out:
--   "Seq Scan on results_sem_4_2025"  — only ONE partition scanned
--   All other partitions show "never executed" — this is partition pruning
--   Without partitioning, PostgreSQL would scan ALL 2550 rows


-- =============================================================================
-- DEMO 3: Same query WITHOUT partitioning (compare costs)
-- =============================================================================

EXPLAIN ANALYZE
SELECT r.student_id, r.grade
FROM results r
JOIN subjects sub ON sub.subject_id = r.subject_id
WHERE sub.semester_id = 42
  AND r.grade = 'O';

-- ► Compare the total cost and actual time with DEMO 2
--   Partitioned version is faster because it scans fewer rows


-- =============================================================================
-- DEMO 4: Hash Join vs Nested Loop on a complex multi-table query
-- =============================================================================

EXPLAIN ANALYZE
SELECT
  st.student_id,
  st.name,
  b.branch_name,
  ROUND(AVG(r.marks_obtained / r.maximum_marks * 100), 1) AS avg_score
FROM results r
JOIN subjects sub ON sub.subject_id = r.subject_id
JOIN students st  ON st.student_id  = r.student_id
JOIN branches b   ON b.branch_id    = st.branch_id
JOIN exam_components ec ON ec.component_id = r.component_id
WHERE ec.component_name = 'term_end'
GROUP BY st.student_id, st.name, b.branch_name
ORDER BY avg_score DESC
LIMIT 10;

-- ► What to point out:
--   "Hash Join" between students and results (large sets joined via hash table)
--   "Sort" node for ORDER BY — shows sort cost separately
--   "Limit" node at top — stops early after 10 rows


-- =============================================================================
-- DEMO 5: Materialized View vs live query — performance comparison
-- =============================================================================

-- 5a. Query the LIVE view (recalculates every time)
EXPLAIN ANALYZE
SELECT * FROM semester_cohort_stats
ORDER BY avg_sgpa DESC;

-- 5b. Query the pre-computed materialized view (instant read)
EXPLAIN ANALYZE
SELECT * FROM mv_subject_difficulty
WHERE failure_rate_pct > 20
ORDER BY failure_rate_pct DESC;

-- ► What to point out:
--   mv_subject_difficulty: "Seq Scan on mv_subject_difficulty" — reads cached data
--   No joins, no aggregations in the plan — all pre-computed
--   Dramatically lower cost than the live view


-- =============================================================================
-- DEMO 6: Full-Text Search — GIN index usage
-- =============================================================================

EXPLAIN ANALYZE
SELECT title, priority, published_at
FROM news
WHERE is_published = true
  AND to_tsvector('english', title || ' ' || description)
      @@ plainto_tsquery('english', 'exam timetable fee');

-- ► What to point out:
--   "Bitmap Index Scan on idx_news_fts" — GIN index used
--   Without GIN index this would be a sequential scan + per-row tsvector computation


-- =============================================================================
-- DEMO 7: Window function query plan
-- Shows Sort + WindowAgg nodes
-- =============================================================================

EXPLAIN ANALYZE
SELECT
  b.branch_name,
  st.student_id,
  st.name,
  ROUND(AVG(r.marks_obtained / r.maximum_marks * 100), 1) AS avg_pct,
  RANK() OVER (
    PARTITION BY b.branch_id
    ORDER BY AVG(r.marks_obtained / r.maximum_marks * 100) DESC
  ) AS branch_rank
FROM results r
JOIN students st  ON st.student_id = r.student_id
JOIN branches b   ON b.branch_id   = st.branch_id
JOIN exam_components ec ON ec.component_id = r.component_id
WHERE ec.component_name = 'term_end'
GROUP BY b.branch_id, b.branch_name, st.student_id, st.name
ORDER BY b.branch_name, branch_rank;

-- ► What to point out:
--   "WindowAgg" node — shows the window function execution step
--   "Sort" before WindowAgg — data must be sorted by PARTITION/ORDER keys first


-- =============================================================================
-- DEMO 8: Correlated subquery vs JOIN — cost comparison
-- =============================================================================

-- 8a. Using correlated subquery (less efficient)
EXPLAIN ANALYZE
SELECT student_id, name
FROM students s
WHERE (
  SELECT AVG(marks_obtained / maximum_marks * 100)
  FROM results r WHERE r.student_id = s.student_id
) > 75;

-- 8b. Same result using JOIN (more efficient)
EXPLAIN ANALYZE
SELECT s.student_id, s.name
FROM students s
JOIN (
  SELECT student_id, AVG(marks_obtained / maximum_marks * 100) AS avg_pct
  FROM results
  GROUP BY student_id
) agg ON agg.student_id = s.student_id
WHERE agg.avg_pct > 75;

-- ► What to point out:
--   8a shows "SubPlan" node — correlated, runs once per outer row
--   8b shows "Hash Join" — aggregation done once, then joined
--   8b is significantly cheaper (lower total cost)


-- =============================================================================
-- DEMO 9: BRIN index on audit_logs for time-range scan
-- =============================================================================

EXPLAIN ANALYZE
SELECT actor_id, action, entity_type, created_at
FROM audit_logs
WHERE created_at >= NOW() - INTERVAL '30 days'
ORDER BY created_at DESC;

-- ► What to point out:
--   "Bitmap Index Scan on idx_audit_logs_brin_created"
--   BRIN stores min/max per block — very small index, ideal for append-only tables
--   Perfect for audit logs which are always inserted chronologically


-- =============================================================================
-- DEMO 10: RLS policy enforcement — partition + security together
-- =============================================================================

-- As superuser — sees all 2550 rows
EXPLAIN ANALYZE
SELECT COUNT(*) FROM results;

-- Now simulate student role (RLS kicks in):
SET ROLE app_student;
SET app.current_student_id = 'AIML23001';

EXPLAIN ANALYZE
SELECT COUNT(*) FROM results;
-- ► "Filter: (student_id = current_setting(...))" — RLS condition injected by planner
-- ► Row count drops from 2550 to just that student's rows

RESET ROLE;
