-- =============================================================================
-- Audit Logs - Run after schema.sql
-- =============================================================================

BEGIN;

CREATE TYPE audit_actor_role AS ENUM ('student', 'admin', 'accounts');

CREATE TABLE audit_logs (
    id              SERIAL PRIMARY KEY,
    actor_id        VARCHAR(50) NOT NULL,
    actor_role      audit_actor_role NOT NULL,
    action          VARCHAR(100) NOT NULL,
    entity_type     VARCHAR(50) NOT NULL,
    entity_id       VARCHAR(50) NOT NULL,
    metadata        JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_actor_id ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

COMMIT;
