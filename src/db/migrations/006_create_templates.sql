-- Migration: Create protocol templates tables
-- Description: Tables for protocol templates and ratings

-- Create difficulty enum
CREATE TYPE template_difficulty AS ENUM ('beginner', 'intermediate', 'advanced');

-- Create protocol_templates table
CREATE TABLE IF NOT EXISTS protocol_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT NOT NULL,
  peptides_json JSONB NOT NULL DEFAULT '[]',
  schedule_json JSONB NOT NULL DEFAULT '{}',
  duration_weeks INTEGER NOT NULL DEFAULT 8,
  difficulty template_difficulty NOT NULL DEFAULT 'beginner',
  goals TEXT[] DEFAULT '{}',
  is_public BOOLEAN DEFAULT true,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  usage_count INTEGER DEFAULT 0,
  rating_avg NUMERIC(2,1) DEFAULT 0.0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create template_ratings table
CREATE TABLE IF NOT EXISTS template_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES protocol_templates(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(template_id, user_id)
);

-- Enable RLS
ALTER TABLE protocol_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_ratings ENABLE ROW LEVEL SECURITY;

-- RLS policies for protocol_templates
-- Everyone can read public templates
CREATE POLICY "Public templates readable by all"
  ON protocol_templates FOR SELECT
  USING (is_public = true);

-- Authors can manage their own templates
CREATE POLICY "Authors can manage own templates"
  ON protocol_templates FOR ALL
  USING (auth.uid() = author_id);

-- RLS policies for template_ratings
-- Everyone can read ratings
CREATE POLICY "Ratings readable by all"
  ON template_ratings FOR SELECT
  USING (true);

-- Users can manage their own ratings
CREATE POLICY "Users can manage own ratings"
  ON template_ratings FOR ALL
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_protocol_templates_category ON protocol_templates(category);
CREATE INDEX idx_protocol_templates_difficulty ON protocol_templates(difficulty);
CREATE INDEX idx_protocol_templates_is_public ON protocol_templates(is_public);
CREATE INDEX idx_template_ratings_template ON template_ratings(template_id);

-- Trigger to update rating_avg when ratings change
CREATE OR REPLACE FUNCTION update_template_rating_avg()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE protocol_templates
  SET rating_avg = (
    SELECT COALESCE(AVG(rating)::NUMERIC(2,1), 0.0)
    FROM template_ratings
    WHERE template_id = COALESCE(NEW.template_id, OLD.template_id)
  )
  WHERE id = COALESCE(NEW.template_id, OLD.template_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_template_rating
AFTER INSERT OR UPDATE OR DELETE ON template_ratings
FOR EACH ROW
EXECUTE FUNCTION update_template_rating_avg();

-- Seed official templates
INSERT INTO protocol_templates (name, description, category, peptides_json, schedule_json, duration_weeks, difficulty, goals, is_public, usage_count, rating_avg)
VALUES
(
  'Beginner Fat Loss',
  'A gentle introduction to peptide-assisted fat loss. This template combines appetite regulation with mild growth hormone support for sustainable results.',
  'Fat Loss',
  '[
    {"name": "Semaglutide", "dose_mcg": 250, "frequency": "weekly", "notes": "Start low, increase gradually over 4 weeks to 500mcg"},
    {"name": "Ipamorelin", "dose_mcg": 200, "frequency": "daily", "timing": "before bed", "notes": "Take on empty stomach"}
  ]'::jsonb,
  '{
    "week1_2": "Semaglutide 250mcg weekly, Ipamorelin 200mcg nightly",
    "week3_4": "Semaglutide 500mcg weekly, Ipamorelin 200mcg nightly",
    "week5_8": "Maintain doses, assess progress"
  }'::jsonb,
  8,
  'beginner',
  ARRAY['Fat Loss', 'Metabolism'],
  true,
  156,
  4.5
),
(
  'Injury Recovery Stack',
  'Comprehensive healing protocol combining the two most effective repair peptides. Ideal for recovering from injuries, surgery, or chronic issues.',
  'Healing',
  '[
    {"name": "BPC-157", "dose_mcg": 250, "frequency": "2x daily", "timing": "morning and evening", "notes": "Can inject near injury site or subcutaneous"},
    {"name": "TB-500", "dose_mcg": 2500, "frequency": "2x weekly", "notes": "Loading phase first 4 weeks, then maintenance"}
  ]'::jsonb,
  '{
    "week1_4": "BPC-157 250mcg 2x daily, TB-500 2500mcg 2x weekly (loading)",
    "week5_8": "BPC-157 250mcg 2x daily, TB-500 2500mcg weekly (maintenance)"
  }'::jsonb,
  8,
  'intermediate',
  ARRAY['Recovery', 'Joint Health', 'Healing'],
  true,
  234,
  4.8
),
(
  'GH Optimization Protocol',
  'Maximize natural growth hormone release without suppressing your own production. Great for anti-aging, body composition, and recovery.',
  'GH Secretagogue',
  '[
    {"name": "CJC-1295", "dose_mcg": 100, "frequency": "daily", "timing": "before bed", "notes": "No DAC version recommended"},
    {"name": "Ipamorelin", "dose_mcg": 200, "frequency": "daily", "timing": "before bed", "notes": "Stack with CJC-1295"},
    {"name": "GHRP-2", "dose_mcg": 100, "frequency": "morning", "notes": "Optional for enhanced pulsatile release"}
  ]'::jsonb,
  '{
    "daily": "CJC-1295 100mcg + Ipamorelin 200mcg before bed",
    "optional": "GHRP-2 100mcg in morning for additional GH pulse",
    "cycling": "Run 5 days on, 2 days off to prevent desensitization"
  }'::jsonb,
  12,
  'intermediate',
  ARRAY['Anti-Aging', 'Muscle Gain', 'Recovery', 'Sleep Quality'],
  true,
  312,
  4.7
),
(
  'Anti-Aging Starter',
  'Entry-level longevity protocol focusing on skin health, cellular repair, and overall vitality. Gentle peptides with strong research backing.',
  'Anti-Aging',
  '[
    {"name": "GHK-Cu", "dose_mcg": 200, "frequency": "daily", "notes": "Can be used topically or injected"},
    {"name": "Epithalon", "dose_mcg": 5000, "frequency": "daily for 20 days", "notes": "Telomerase activation - cycle 20 days on, 6 months off"}
  ]'::jsonb,
  '{
    "phase1": "GHK-Cu 200mcg daily (ongoing), Epithalon 5mg daily for 20 days",
    "maintenance": "GHK-Cu 200mcg daily, repeat Epithalon cycle every 6 months"
  }'::jsonb,
  4,
  'beginner',
  ARRAY['Anti-Aging', 'Skin Health'],
  true,
  189,
  4.6
),
(
  'Sleep Reset Protocol',
  'Restore natural sleep patterns and improve sleep quality. Combines peptides that promote delta wave sleep and regulate circadian rhythm.',
  'Sleep',
  '[
    {"name": "DSIP", "dose_mcg": 100, "frequency": "nightly", "timing": "30 min before bed", "notes": "Delta sleep inducing peptide"},
    {"name": "Ipamorelin", "dose_mcg": 100, "frequency": "nightly", "timing": "before bed", "notes": "Lower dose for sleep focus"}
  ]'::jsonb,
  '{
    "nightly": "DSIP 100mcg + Ipamorelin 100mcg 30 minutes before bed",
    "tips": "Avoid blue light 2 hours before bed, maintain consistent sleep schedule"
  }'::jsonb,
  4,
  'beginner',
  ARRAY['Sleep Quality', 'Recovery'],
  true,
  145,
  4.4
);
