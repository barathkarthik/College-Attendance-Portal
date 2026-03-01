-- =============================================================================
-- Fees Module - Run after schema.sql and 002_notifications.sql
-- =============================================================================

BEGIN;

-- Add amount to fee_types
ALTER TABLE fee_types ADD COLUMN IF NOT EXISTS amount NUMERIC(10,2) DEFAULT 0;
UPDATE fee_types SET amount = 5000 WHERE fee_name = 'tuition';
UPDATE fee_types SET amount = 1000 WHERE fee_name = 'exam_fee';
UPDATE fee_types SET amount = 500 WHERE fee_name = 're_exam_fee';
UPDATE fee_types SET amount = 0 WHERE fee_name = 'other';

-- Student fee status
CREATE TYPE student_fee_status AS ENUM ('pending', 'paid', 'overdue');

-- Fee payment transaction status
CREATE TYPE fee_payment_status AS ENUM ('success', 'failed');

-- Student fee assignments (what a student owes)
CREATE TABLE student_fees (
    id              SERIAL PRIMARY KEY,
    student_id      VARCHAR(20) NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    fee_type_id     INT NOT NULL REFERENCES fee_types(fee_type_id) ON DELETE RESTRICT,
    semester_id     INT NOT NULL REFERENCES semesters(semester_id) ON DELETE RESTRICT,
    due_date        DATE NOT NULL,
    amount          NUMERIC(10,2) NOT NULL,
    status          student_fee_status NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_student_fee_amount CHECK (amount > 0),
    UNIQUE (student_id, fee_type_id, semester_id)
);

-- Fee payment transactions (records of payments made)
CREATE TABLE fee_payments (
    id              SERIAL PRIMARY KEY,
    student_fee_id  INT NOT NULL REFERENCES student_fees(id) ON DELETE RESTRICT,
    amount          NUMERIC(10,2) NOT NULL,
    payment_method  VARCHAR(50) NOT NULL DEFAULT 'online',
    transaction_id  VARCHAR(100),
    status          fee_payment_status NOT NULL DEFAULT 'success',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_fee_payment_amount CHECK (amount > 0)
);

CREATE INDEX idx_student_fees_student_id ON student_fees(student_id);
CREATE INDEX idx_student_fees_status ON student_fees(status);
CREATE INDEX idx_student_fees_semester_id ON student_fees(semester_id);
CREATE INDEX idx_student_fees_due_date ON student_fees(due_date);

CREATE INDEX idx_fee_payments_student_fee_id ON fee_payments(student_fee_id);
CREATE INDEX idx_fee_payments_created_at ON fee_payments(created_at DESC);

COMMIT;
