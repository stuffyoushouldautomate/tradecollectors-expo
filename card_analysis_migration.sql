-- ============================================================
-- TradeCollectors: Card Analysis Pipeline Schema Migration
-- Adds AI analysis, eBay sales, PSA population columns to cards table
-- Also adds card_number, serial_number, parallel, notes, is_for_sale
-- ============================================================

-- 1. Add missing columns to cards table
ALTER TABLE public.cards
  ADD COLUMN IF NOT EXISTS card_number TEXT,
  ADD COLUMN IF NOT EXISTS serial_number TEXT,
  ADD COLUMN IF NOT EXISTS parallel TEXT,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS is_for_sale BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS front_image_url TEXT,
  ADD COLUMN IF NOT EXISTS back_image_url TEXT,
  ADD COLUMN IF NOT EXISTS analysis_status TEXT DEFAULT 'pending' CHECK (analysis_status IN ('pending','analyzing','complete','failed')),
  ADD COLUMN IF NOT EXISTS ai_analysis JSONB,
  ADD COLUMN IF NOT EXISTS ebay_sales JSONB,
  ADD COLUMN IF NOT EXISTS psa_population JSONB,
  ADD COLUMN IF NOT EXISTS estimated_grades JSONB,
  ADD COLUMN IF NOT EXISTS analyzed_at TIMESTAMPTZ;

-- 2. Create storage bucket for card images (idempotent via insert ignore)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'card-images',
  'card-images',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg','image/png','image/webp','image/heic']
)
ON CONFLICT (id) DO NOTHING;

-- 3. Storage RLS: authenticated users can upload to their own folder
DROP POLICY IF EXISTS "Users upload own card images" ON storage.objects;
CREATE POLICY "Users upload own card images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'card-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Public read card images" ON storage.objects;
CREATE POLICY "Public read card images"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'card-images');

DROP POLICY IF EXISTS "Users update own card images" ON storage.objects;
CREATE POLICY "Users update own card images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'card-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users delete own card images" ON storage.objects;
CREATE POLICY "Users delete own card images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'card-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- 4. RLS for cards table
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own cards" ON public.cards;
CREATE POLICY "Users manage own cards"
  ON public.cards FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Shop managers view collector cards" ON public.cards;
CREATE POLICY "Shop managers view collector cards"
  ON public.cards FOR SELECT
  TO authenticated
  USING (true); -- shop managers can view all for comp sessions

-- 5. Index for fast user card lookups
CREATE INDEX IF NOT EXISTS idx_cards_user_id ON public.cards(user_id);
CREATE INDEX IF NOT EXISTS idx_cards_analysis_status ON public.cards(analysis_status);
CREATE INDEX IF NOT EXISTS idx_cards_created_at ON public.cards(created_at DESC);

