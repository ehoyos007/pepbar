-- Migration: 003_create_progress_photos
-- Description: Create progress_photos table for tracking visual progress
--
-- SUPABASE STORAGE REQUIREMENTS:
-- Before running this migration, create a Storage bucket in Supabase Dashboard:
-- 1. Go to Storage in Supabase Dashboard
-- 2. Create new bucket named 'progress-photos'
-- 3. Set bucket to private (not public)
-- 4. Add Storage policy to allow authenticated users to upload/read their own files:
--    - Policy name: "Users can upload own photos"
--    - For INSERT: (bucket_id = 'progress-photos') AND (auth.uid() = owner)
--    - Policy name: "Users can view own photos"
--    - For SELECT: (bucket_id = 'progress-photos') AND (auth.uid() = owner)
--    - Policy name: "Users can delete own photos"
--    - For DELETE: (bucket_id = 'progress-photos') AND (auth.uid() = owner)

-- Create pose enum type
CREATE TYPE photo_pose AS ENUM ('front', 'side', 'back');

-- Create progress_photos table
CREATE TABLE progress_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  protocol_id UUID REFERENCES protocols(id) ON DELETE SET NULL, -- nullable, links to optional protocol
  image_path TEXT NOT NULL, -- path in Supabase Storage bucket
  pose photo_pose NOT NULL DEFAULT 'front',
  notes TEXT,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for efficient user queries
CREATE INDEX idx_progress_photos_user_id ON progress_photos(user_id);
CREATE INDEX idx_progress_photos_taken_at ON progress_photos(user_id, taken_at DESC);
CREATE INDEX idx_progress_photos_pose ON progress_photos(user_id, pose);

-- Enable Row Level Security
ALTER TABLE progress_photos ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only view their own photos
CREATE POLICY "Users can view own photos"
  ON progress_photos
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: Users can only insert their own photos
CREATE POLICY "Users can insert own photos"
  ON progress_photos
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only update their own photos
CREATE POLICY "Users can update own photos"
  ON progress_photos
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only delete their own photos
CREATE POLICY "Users can delete own photos"
  ON progress_photos
  FOR DELETE
  USING (auth.uid() = user_id);

-- Note: The protocols table referenced above should be created if implementing
-- protocol tracking. If not using protocols yet, you can modify the FK to be:
-- protocol_id UUID -- removed FK constraint for now
-- Or create a simple protocols table first.
