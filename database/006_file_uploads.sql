-- =============================================================================
-- File Uploads - receipt_file_path, marksheet_files, hall_ticket_url
-- =============================================================================

BEGIN;

-- Fee payments: receipt file path
ALTER TABLE fee_payments ADD COLUMN IF NOT EXISTS receipt_file_path VARCHAR(500);

-- Marksheet uploads (admin uploads PDF per student per semester)
CREATE TABLE IF NOT EXISTS marksheet_files (
    id              SERIAL PRIMARY KEY,
    student_id      VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    semester_id     INT NOT NULL REFERENCES semesters(semester_id) ON DELETE CASCADE,
    file_path       VARCHAR(500) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, semester_id)
);

-- Re-exam: hall ticket
ALTER TABLE re_exam_registrations ADD COLUMN IF NOT EXISTS hall_ticket_url VARCHAR(500);

COMMIT;
