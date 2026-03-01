-- =============================================================================
-- Notifications table - Run after schema.sql
-- =============================================================================

BEGIN;

CREATE TYPE notification_type AS ENUM ('attendance', 'fees', 'results', 'reexam', 'system');

CREATE TABLE notifications (
    id              SERIAL PRIMARY KEY,
    student_id      VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    message         TEXT NOT NULL,
    type            notification_type NOT NULL,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_student_id ON notifications(student_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

COMMIT;
