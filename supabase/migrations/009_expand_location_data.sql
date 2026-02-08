-- P3.5: Expand data schema for location details
-- Created: 2026-02-05

-- 1. Add fields to wishlist_items
ALTER TABLE public.wishlist_items
ADD COLUMN IF NOT EXISTS google_place_id TEXT,
ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS opening_hours TEXT,
ADD COLUMN IF NOT EXISTS rating NUMERIC(3, 1),
ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- 2. Add fields to itinerary_items (google_place_id, lat, lng already exist)
ALTER TABLE public.itinerary_items
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS opening_hours TEXT,
ADD COLUMN IF NOT EXISTS rating NUMERIC(3, 1),
ADD COLUMN IF NOT EXISTS photo_url TEXT;

COMMENT ON COLUMN public.wishlist_items.google_place_id IS 'Google Places API ID';
COMMENT ON COLUMN public.wishlist_items.opening_hours IS '營業時間 (純文字或 JSON string)';
