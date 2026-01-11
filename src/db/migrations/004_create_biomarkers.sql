-- Migration: 004_create_biomarkers
-- Description: Create biomarkers and biomarker_definitions tables for blood work tracking

-- Create biomarker_definitions table (reference data)
CREATE TABLE biomarker_definitions (
  name TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  reference_min DECIMAL,
  reference_max DECIMAL,
  description TEXT,
  related_peptides TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create biomarkers table (user data)
CREATE TABLE biomarkers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  marker_name TEXT NOT NULL REFERENCES biomarker_definitions(name),
  value DECIMAL NOT NULL,
  unit TEXT NOT NULL,
  reference_min DECIMAL,
  reference_max DECIMAL,
  lab_name TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for efficient queries
CREATE INDEX idx_biomarkers_user_id ON biomarkers(user_id);
CREATE INDEX idx_biomarkers_marker_name ON biomarkers(user_id, marker_name);
CREATE INDEX idx_biomarkers_recorded_at ON biomarkers(user_id, recorded_at DESC);
CREATE INDEX idx_biomarker_definitions_category ON biomarker_definitions(category);

-- Enable Row Level Security on biomarkers
ALTER TABLE biomarkers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for biomarkers (users can only access their own data)
CREATE POLICY "Users can view own biomarkers"
  ON biomarkers
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own biomarkers"
  ON biomarkers
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own biomarkers"
  ON biomarkers
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own biomarkers"
  ON biomarkers
  FOR DELETE
  USING (auth.uid() = user_id);

-- Biomarker definitions are public read (no RLS needed, or enable with public read)
-- No RLS on biomarker_definitions - it's reference data

-- Seed biomarker_definitions
INSERT INTO biomarker_definitions (name, category, unit, reference_min, reference_max, description, related_peptides) VALUES
-- Growth & Metabolism
('IGF-1', 'Growth & Metabolism', 'ng/mL', 115, 307, 'Insulin-like Growth Factor 1 - reflects growth hormone activity and is crucial for muscle growth, recovery, and overall metabolic health', ARRAY['Ipamorelin', 'CJC-1295', 'GHRP-6', 'GHRP-2', 'Sermorelin']),

-- Blood Sugar
('Fasting Glucose', 'Blood Sugar', 'mg/dL', 70, 99, 'Blood sugar level after 8+ hours of fasting - key indicator of metabolic health and diabetes risk', ARRAY['Semaglutide', 'Tirzepatide']),
('HbA1c', 'Blood Sugar', '%', 4.0, 5.6, 'Hemoglobin A1c - measures average blood sugar over past 2-3 months, important for diabetes management', ARRAY['Semaglutide', 'Tirzepatide']),

-- Cardiovascular
('Total Cholesterol', 'Cardiovascular', 'mg/dL', 0, 200, 'Total cholesterol level - elevated levels increase cardiovascular disease risk', ARRAY['AOD-9604', 'Semaglutide']),
('CRP', 'Inflammation', 'mg/L', 0, 3.0, 'C-Reactive Protein - marker of systemic inflammation, elevated in infection, autoimmune conditions, and cardiovascular risk', ARRAY['BPC-157', 'TB-500', 'Thymosin Alpha-1']),

-- Hormones
('Testosterone', 'Hormones', 'ng/dL', 300, 1000, 'Primary male sex hormone - important for muscle mass, bone density, mood, and energy. Reference range for adult males.', ARRAY['Ipamorelin', 'CJC-1295', 'Gonadorelin']),
('TSH', 'Thyroid', 'mIU/L', 0.4, 4.0, 'Thyroid Stimulating Hormone - regulates thyroid function, affects metabolism, energy, and weight', ARRAY[]),

-- Vitamins & Minerals
('Vitamin D', 'Vitamins', 'ng/mL', 30, 100, '25-hydroxy Vitamin D - essential for bone health, immune function, and mood. Many adults are deficient.', ARRAY['GHK-Cu']),

-- Liver Function
('ALT', 'Liver Function', 'U/L', 7, 56, 'Alanine Aminotransferase - liver enzyme, elevated in liver damage or disease', ARRAY['BPC-157']),
('AST', 'Liver Function', 'U/L', 10, 40, 'Aspartate Aminotransferase - liver and heart enzyme, elevated in liver or muscle damage', ARRAY['BPC-157']),

-- Kidney Function
('Creatinine', 'Kidney Function', 'mg/dL', 0.7, 1.3, 'Waste product filtered by kidneys - elevated levels may indicate kidney dysfunction', ARRAY['BPC-157']);
