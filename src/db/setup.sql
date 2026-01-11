-- =====================================================
-- PEPBAR 2.0 - Complete Database Setup
-- Run this in Supabase SQL Editor
-- =====================================================

-- 1. USERS TABLE (extends auth.users)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  display_name TEXT,
  age INTEGER,
  weight_lbs NUMERIC,
  experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  has_seen_onboarding BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- 2. PEPTIDES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS peptides (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  amount_mg NUMERIC,
  water_ml NUMERIC,
  reconstituted_date DATE,
  expiration_date DATE,
  remaining_doses INTEGER,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'low', 'empty', 'paused')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_peptides_user_id ON peptides(user_id);

ALTER TABLE peptides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own peptides" ON peptides
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own peptides" ON peptides
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own peptides" ON peptides
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own peptides" ON peptides
  FOR DELETE USING (auth.uid() = user_id);

-- 3. DOSES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS doses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  peptide_id UUID REFERENCES peptides(id) ON DELETE CASCADE NOT NULL,
  scheduled_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  amount_mcg NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_doses_user_id ON doses(user_id);
CREATE INDEX idx_doses_peptide_id ON doses(peptide_id);
CREATE INDEX idx_doses_scheduled_at ON doses(scheduled_at);

ALTER TABLE doses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own doses" ON doses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own doses" ON doses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own doses" ON doses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own doses" ON doses
  FOR DELETE USING (auth.uid() = user_id);

-- 4. PEPTIDE ENCYCLOPEDIA TABLE
-- =====================================================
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

CREATE INDEX idx_peptide_encyclopedia_name ON peptide_encyclopedia(name);
CREATE INDEX idx_peptide_encyclopedia_category ON peptide_encyclopedia(category);

ALTER TABLE peptide_encyclopedia ENABLE ROW LEVEL SECURITY;

-- Anyone can read encyclopedia
CREATE POLICY "Public read access" ON peptide_encyclopedia
  FOR SELECT USING (true);

-- 5. PEPTIDE INTERACTIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS peptide_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  peptide_a TEXT NOT NULL,
  peptide_b TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('safe', 'caution', 'avoid')),
  description TEXT NOT NULL,
  mechanism TEXT,
  source TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(peptide_a, peptide_b)
);

ALTER TABLE peptide_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access" ON peptide_interactions
  FOR SELECT USING (true);

-- =====================================================
-- SEED DATA: PEPTIDE ENCYCLOPEDIA (15 peptides)
-- =====================================================

INSERT INTO peptide_encyclopedia (name, category, description, mechanism, mechanism_eli5, typical_dose_min_mcg, typical_dose_max_mcg, frequency, half_life_hours, administration_route, common_stacks, contraindications, research_links)
VALUES
-- Healing Peptides
('BPC-157', 'Healing', 'Body Protection Compound-157 is a pentadecapeptide derived from human gastric juice. Known for its remarkable healing properties on tendons, ligaments, and the GI tract.',
'BPC-157 promotes angiogenesis, increases VEGF and NO production, and modulates the nitric oxide system. It also interacts with the dopamine and serotonin systems, providing neuroprotective effects.',
'Think of BPC-157 as a repair crew for your body. It helps grow new blood vessels to damaged areas and tells your cells to speed up their healing process.',
250, 500, '1-2x daily', 4, 'Subcutaneous or oral',
ARRAY['TB-500', 'GHK-Cu'],
ARRAY['Pregnancy', 'Active cancer'],
'[{"title": "BPC-157 Overview", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

('TB-500', 'Healing', 'Thymosin Beta-4 is a naturally occurring peptide that promotes tissue repair, reduces inflammation, and accelerates wound healing.',
'TB-500 upregulates actin, a cell-building protein, and promotes cell migration and blood vessel growth. It also reduces inflammation by downregulating inflammatory cytokines.',
'TB-500 is like a construction foreman that helps your cells move to where they are needed and build new tissue faster.',
2500, 5000, '2x per week', 24, 'Subcutaneous',
ARRAY['BPC-157', 'GHK-Cu'],
ARRAY['Active cancer', 'Pregnancy'],
'[{"title": "TB-500 Research", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

-- GH Secretagogues
('Ipamorelin', 'GH Secretagogue', 'A selective growth hormone secretagogue that stimulates GH release without significantly affecting cortisol or prolactin levels.',
'Ipamorelin binds to the ghrelin receptor (GHS-R) in the pituitary, triggering GH release. Unlike other GHRPs, it has minimal effect on cortisol, ACTH, and prolactin.',
'Ipamorelin is like a gentle alarm clock for your growth hormone. It wakes it up without causing stress hormones to spike.',
100, 300, '2-3x daily', 2, 'Subcutaneous',
ARRAY['CJC-1295', 'GHRP-6', 'GHRP-2'],
ARRAY['Active cancer', 'Diabetes (monitor closely)'],
'[{"title": "Ipamorelin Studies", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

('CJC-1295', 'GH Secretagogue', 'A synthetic GHRH analog that increases GH and IGF-1 levels. The DAC (Drug Affinity Complex) version has an extended half-life.',
'CJC-1295 mimics GHRH (Growth Hormone Releasing Hormone), binding to GHRH receptors in the pituitary to stimulate sustained GH release.',
'CJC-1295 acts like a volume knob for your growth hormone production, turning it up and keeping it elevated for longer.',
100, 300, '1-2x daily (no DAC) or 2x weekly (with DAC)', 8, 'Subcutaneous',
ARRAY['Ipamorelin', 'GHRP-6', 'GHRP-2'],
ARRAY['Active cancer', 'Diabetes'],
'[{"title": "CJC-1295 Research", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

('GHRP-6', 'GH Secretagogue', 'Growth Hormone Releasing Peptide-6 is a potent GH secretagogue that also stimulates appetite through ghrelin pathway activation.',
'GHRP-6 binds to ghrelin receptors, causing strong GH release. It also increases hunger hormones and can elevate cortisol slightly.',
'GHRP-6 is like pressing the turbo button for growth hormone, but it also makes you hungry because it activates the same pathways as the hunger hormone.',
100, 300, '2-3x daily', 2, 'Subcutaneous',
ARRAY['CJC-1295', 'Ipamorelin'],
ARRAY['Obesity (increases appetite)', 'Diabetes', 'Active cancer'],
'[{"title": "GHRP-6 Overview", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

('GHRP-2', 'GH Secretagogue', 'A more potent GH secretagogue than GHRP-6 with less appetite stimulation. Provides strong GH release with moderate cortisol increase.',
'GHRP-2 is a synthetic agonist of ghrelin receptors, causing robust GH secretion from the pituitary. It has less ghrelin-like appetite effects than GHRP-6.',
'GHRP-2 is like GHRP-6s more focused cousin - it still boosts growth hormone strongly but does not make you as hungry.',
100, 300, '2-3x daily', 2, 'Subcutaneous',
ARRAY['CJC-1295', 'Ipamorelin'],
ARRAY['Diabetes', 'Active cancer'],
'[{"title": "GHRP-2 Studies", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

-- Fat Loss
('Semaglutide', 'Fat Loss', 'A GLP-1 receptor agonist originally developed for diabetes. Highly effective for weight loss through appetite suppression and metabolic effects.',
'Semaglutide mimics GLP-1, a hormone that regulates appetite and insulin secretion. It slows gastric emptying, increases satiety, and improves insulin sensitivity.',
'Semaglutide tricks your brain into thinking you are full after eating less food. It also helps your body use insulin better.',
250, 2500, '1x weekly', 168, 'Subcutaneous',
ARRAY['AOD-9604'],
ARRAY['Personal/family history of medullary thyroid cancer', 'MEN 2 syndrome', 'Pancreatitis history'],
'[{"title": "Semaglutide Weight Loss Trials", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

('AOD-9604', 'Fat Loss', 'Anti-Obesity Drug 9604 is a modified fragment of human growth hormone that promotes fat burning without the growth effects.',
'AOD-9604 is the fat-burning fragment of HGH (amino acids 177-191). It stimulates lipolysis and inhibits lipogenesis without affecting blood sugar or growth.',
'AOD-9604 is like extracting just the fat-burning part of growth hormone, so you get weight loss benefits without the other effects.',
300, 500, '1x daily', 4, 'Subcutaneous',
ARRAY['Semaglutide', 'Ipamorelin'],
ARRAY['Pregnancy', 'Breastfeeding'],
'[{"title": "AOD-9604 Research", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

-- Anti-Aging
('GHK-Cu', 'Anti-Aging', 'Copper peptide GHK-Cu is a naturally occurring tripeptide that promotes skin healing, collagen synthesis, and has anti-aging properties.',
'GHK-Cu stimulates collagen, elastin, and glycosaminoglycan synthesis. It also has anti-inflammatory effects and promotes wound healing through multiple pathways.',
'GHK-Cu is like a renovation team for your skin - it helps rebuild the structural proteins that keep skin firm and youthful.',
1000, 2000, '1x daily', 12, 'Subcutaneous or topical',
ARRAY['BPC-157', 'Epithalon'],
ARRAY['Copper sensitivity', 'Wilsons disease'],
'[{"title": "GHK-Cu Skin Studies", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

('Epithalon', 'Anti-Aging', 'A synthetic tetrapeptide that activates telomerase, potentially extending cellular lifespan and providing anti-aging effects.',
'Epithalon stimulates telomerase production, which helps maintain telomere length. Shorter telomeres are associated with aging and cellular senescence.',
'Epithalon helps protect the caps on your DNA (telomeres) from getting shorter, which is like keeping the protective tips on your shoelaces from fraying.',
5000, 10000, '1x daily for 10-20 days, then cycle off', 6, 'Subcutaneous',
ARRAY['GHK-Cu'],
ARRAY['Active cancer (theoretical concern with telomerase activation)'],
'[{"title": "Epithalon Telomere Research", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

-- Sleep
('DSIP', 'Sleep', 'Delta Sleep-Inducing Peptide promotes deep, restorative delta wave sleep and has stress-reducing properties.',
'DSIP modulates the sleep-wake cycle by affecting various neurotransmitter systems. It promotes delta wave sleep without causing drowsiness during waking hours.',
'DSIP is like a sleep coach that helps your brain get into deeper, more restful sleep patterns without making you groggy.',
100, 300, '1x before bed', 8, 'Subcutaneous or intranasal',
ARRAY[]::TEXT[],
ARRAY['Sleep apnea (untreated)', 'Respiratory depression risk'],
'[{"title": "DSIP Sleep Studies", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

-- Cognitive
('Semax', 'Cognitive', 'A synthetic peptide derived from ACTH that enhances cognitive function, memory, and provides neuroprotective effects.',
'Semax modulates BDNF expression and affects dopamine, serotonin, and acetylcholine systems. It enhances neuroplasticity and has anxiolytic properties.',
'Semax helps your brain grow new connections and protects existing ones, like fertilizer for your neurons.',
200, 600, '1-2x daily', 4, 'Intranasal',
ARRAY['Selank'],
ARRAY['Bipolar disorder (may affect mood cycling)'],
'[{"title": "Semax Cognitive Research", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

('Selank', 'Cognitive', 'An anxiolytic peptide that reduces anxiety and enhances cognitive function without sedation or addiction potential.',
'Selank modulates GABA and influences serotonin metabolism. It stabilizes enkephalins in the blood and has immunomodulatory effects.',
'Selank is like a calm-down signal for your brain that reduces anxiety without making you sleepy or foggy.',
200, 600, '1-2x daily', 4, 'Intranasal',
ARRAY['Semax'],
ARRAY['Severe bleeding disorders (affects coagulation factors)'],
'[{"title": "Selank Anxiety Studies", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

-- Sexual Health
('PT-141', 'Sexual Health', 'Bremelanotide (PT-141) is a melanocortin receptor agonist that treats sexual dysfunction by acting on the central nervous system.',
'PT-141 activates melanocortin receptors (MC3R and MC4R) in the brain, which are involved in sexual arousal pathways, independent of the vascular system.',
'PT-141 works in your brain to increase sexual desire and arousal, unlike other treatments that just increase blood flow.',
500, 2000, 'As needed, 45 min before activity', 2, 'Subcutaneous',
ARRAY[]::TEXT[],
ARRAY['Uncontrolled hypertension', 'Cardiovascular disease', 'Not for use with erectile dysfunction drugs'],
'[{"title": "PT-141 Clinical Trials", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb),

-- Tanning
('Melanotan II', 'Tanning', 'A synthetic melanocortin that stimulates melanin production for skin tanning and has secondary effects on libido and appetite.',
'Melanotan II binds to melanocortin receptors, primarily MC1R, stimulating melanocytes to produce melanin. It also affects MC3R and MC4R, influencing appetite and sexual function.',
'Melanotan II tells your skin cells to produce more of the pigment that makes you tan, like pressing fast-forward on natural tanning.',
100, 500, 'Loading: daily for 1-2 weeks, then maintenance 1-2x weekly', 1, 'Subcutaneous',
ARRAY[]::TEXT[],
ARRAY['History of melanoma', 'Many moles/atypical moles', 'Autoimmune conditions'],
'[{"title": "Melanotan Research", "url": "https://pubmed.ncbi.nlm.nih.gov/"}]'::jsonb)

ON CONFLICT (name) DO UPDATE SET
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  mechanism = EXCLUDED.mechanism,
  mechanism_eli5 = EXCLUDED.mechanism_eli5,
  typical_dose_min_mcg = EXCLUDED.typical_dose_min_mcg,
  typical_dose_max_mcg = EXCLUDED.typical_dose_max_mcg,
  frequency = EXCLUDED.frequency,
  half_life_hours = EXCLUDED.half_life_hours,
  administration_route = EXCLUDED.administration_route,
  common_stacks = EXCLUDED.common_stacks,
  contraindications = EXCLUDED.contraindications,
  research_links = EXCLUDED.research_links,
  updated_at = NOW();

-- =====================================================
-- SEED DATA: PEPTIDE INTERACTIONS
-- =====================================================

INSERT INTO peptide_interactions (peptide_a, peptide_b, severity, description, mechanism)
VALUES
('BPC-157', 'TB-500', 'safe', 'Synergistic healing combination commonly used together for injury recovery.', 'Both promote tissue repair through complementary mechanisms.'),
('CJC-1295', 'Ipamorelin', 'safe', 'Synergistic GH release - the most popular GH secretagogue stack.', 'GHRH + GHRP synergy maximizes GH pulse amplitude and duration.'),
('GHRP-2', 'GHRP-6', 'caution', 'Redundant mechanisms - choose one or the other.', 'Both are ghrelin mimetics competing for the same receptors.'),
('Semaglutide', 'Metformin', 'caution', 'GI side effects may compound. Monitor blood glucose closely.', 'Both affect glucose metabolism and GI motility.'),
('Ipamorelin', 'GHRP-6', 'caution', 'Redundant mechanisms - using both provides diminishing returns.', 'Both stimulate GH through ghrelin receptor activation.'),
('GHK-Cu', 'BPC-157', 'safe', 'Complementary healing and anti-aging combination.', 'GHK-Cu supports collagen while BPC-157 promotes vascular healing.')
ON CONFLICT (peptide_a, peptide_b) DO NOTHING;

-- =====================================================
-- VERIFY SETUP
-- =====================================================
SELECT 'Tables created:' as status;
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

SELECT 'Encyclopedia peptides:' as status, count(*) as count FROM peptide_encyclopedia;
SELECT 'Interactions:' as status, count(*) as count FROM peptide_interactions;
