-- =============================================================================
-- Migration 007: Add 'teacher' role and assign faculty roles
-- Run on existing databases after schema + seed
-- =============================================================================

-- Add 'teacher' to user_role enum (PostgreSQL)
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'teacher';

-- Update faculty: subject-teaching faculty -> teacher, coordinator -> admin
UPDATE faculty SET role = 'teacher' WHERE employee_id IN ('EMP001','EMP002','EMP003','EMP004','EMP005','EMP006','EMP007','EMP008');
UPDATE faculty SET role = 'admin' WHERE employee_id = 'EMP009';
