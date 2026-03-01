-- =============================================================================
-- Migration 009: Attendance marks tracking (duplicate prevention)
-- Tracks which (subject, date) combos have already been marked
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS attendance_marks (
    id          SERIAL PRIMARY KEY,
    subject_id  INT NOT NULL REFERENCES subjects(subject_id) ON DELETE CASCADE ON UPDATE CASCADE,
    mark_date   DATE NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (subject_id, mark_date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_marks_subject ON attendance_marks(subject_id);

COMMIT;
