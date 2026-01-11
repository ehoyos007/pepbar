-- Migration: 005_create_achievements
-- Description: Create achievement system tables for gamification

-- Create achievement_definitions table (reference data)
CREATE TABLE achievement_definitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL, -- Lucide icon name
  criteria_type TEXT NOT NULL, -- streak, total_doses, photos, blood_panels
  criteria_value INTEGER NOT NULL, -- threshold to unlock
  category TEXT NOT NULL, -- Streaks, Tracking, Milestones
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create user_achievements table (user-specific unlock records)
CREATE TABLE user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES achievement_definitions(id),
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  progress_value INTEGER DEFAULT 0, -- current progress (for tracking before unlock)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_id) -- prevent duplicate unlocks
);

-- Create indexes
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_achievement_id ON user_achievements(achievement_id);
CREATE INDEX idx_achievement_definitions_category ON achievement_definitions(category);

-- Enable Row Level Security on user_achievements
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_achievements
CREATE POLICY "Users can view own achievements"
  ON user_achievements
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON user_achievements
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own achievements"
  ON user_achievements
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- No RLS on achievement_definitions - they're public reference data

-- Seed achievement definitions
INSERT INTO achievement_definitions (id, name, description, icon, criteria_type, criteria_value, category) VALUES
-- Streak achievements
('first_dose', 'First Steps', 'Log your first peptide dose', 'Syringe', 'total_doses', 1, 'Milestones'),
('week_warrior', 'Week Warrior', 'Maintain a 7-day dosing streak', 'Flame', 'streak', 7, 'Streaks'),
('month_master', 'Month Master', 'Maintain a 30-day dosing streak', 'Crown', 'streak', 30, 'Streaks'),
('century_club', 'Century Club', 'Maintain a 100-day dosing streak', 'Trophy', 'streak', 100, 'Streaks'),

-- Tracking achievements
('documenter', 'Visual Documenter', 'Take 10 progress photos', 'Camera', 'photos', 10, 'Tracking'),
('lab_rat', 'Lab Rat', 'Log 5 blood work panels', 'Droplet', 'blood_panels', 5, 'Tracking'),

-- Dose milestones
('dedicated', 'Dedicated', 'Complete 50 total doses', 'Target', 'total_doses', 50, 'Milestones'),
('committed', 'Committed', 'Complete 100 total doses', 'Award', 'total_doses', 100, 'Milestones'),
('veteran', 'Peptide Veteran', 'Complete 500 total doses', 'Medal', 'total_doses', 500, 'Milestones'),

-- Exploration achievements
('scholar', 'Peptide Scholar', 'View 10 different peptides in Encyclopedia', 'BookOpen', 'encyclopedia_views', 10, 'Milestones'),
('safety_first', 'Safety First', 'Use the Interaction Checker 5 times', 'Shield', 'interaction_checks', 5, 'Milestones');
