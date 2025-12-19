-- =====================================================
-- SEED DATA FOR TESTING
-- =====================================================
-- Run this after the main migration
-- Password for all test users: "password123"
-- =====================================================

-- Insert common skills
INSERT INTO skills (name, category) VALUES
  ('JavaScript', 'Programming'),
  ('Python', 'Programming'),
  ('Java', 'Programming'),
  ('React', 'Frontend'),
  ('Node.js', 'Backend'),
  ('SQL', 'Database'),
  ('MongoDB', 'Database'),
  ('Git', 'Tools'),
  ('Docker', 'DevOps'),
  ('AWS', 'Cloud'),
  ('Communication', 'Soft Skills'),
  ('Teamwork', 'Soft Skills'),
  ('Problem Solving', 'Soft Skills'),
  ('Time Management', 'Soft Skills'),
  ('Leadership', 'Soft Skills');

-- Note: In production, you'll create users through the API
-- The password_hash shown here is bcrypt hash of "password123"
-- In real implementation, these will be created via Supabase Auth

COMMENT ON TABLE skills IS 'Seed data inserted successfully. Create users via the registration API endpoints.';
