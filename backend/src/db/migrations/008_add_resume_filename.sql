-- Add resume_filename column to students table
ALTER TABLE students ADD COLUMN IF NOT EXISTS resume_filename VARCHAR(255);
