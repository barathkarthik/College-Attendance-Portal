-- =============================================================================
-- Profile - contact_number, profile_photo_url for students
-- =============================================================================

BEGIN;

ALTER TABLE students ADD COLUMN IF NOT EXISTS contact_number VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS profile_photo_url VARCHAR(500);

COMMIT;
