-- Create peptide_encyclopedia table
-- Run this in Supabase SQL Editor or via CLI

CREATE TABLE IF NOT EXISTS peptide_encyclopedia (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  mechanism TEXT NOT NULL,
  mechanism_eli5 TEXT NOT NULL,
  typical_dose_min_mcg INTEGER,
  typical_dose_max_mcg INTEGER,
  frequency TEXT,
  half_life_hours NUMERIC,
  administration_route TEXT,
  common_stacks TEXT[] DEFAULT '{}',
  contraindications TEXT[] DEFAULT '{}',
  research_links JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for search
CREATE INDEX IF NOT EXISTS idx_peptide_encyclopedia_name ON peptide_encyclopedia(name);
CREATE INDEX IF NOT EXISTS idx_peptide_encyclopedia_category ON peptide_encyclopedia(category);

-- Enable RLS but allow public reads
ALTER TABLE peptide_encyclopedia ENABLE ROW LEVEL SECURITY;

-- Anyone can read encyclopedia entries
CREATE POLICY "Public read access" ON peptide_encyclopedia
  FOR SELECT USING (true);

-- Only authenticated users with admin role can modify (future implementation)
-- For now, data is managed via Supabase dashboard or migrations
