-- 1. Add fields for Transport items
ALTER TABLE public.itinerary_items
ADD COLUMN IF NOT EXISTS transport_mode TEXT,   -- walking, driving, transit, bicycle
ADD COLUMN IF NOT EXISTS duration_minutes INTEGER,
ADD COLUMN IF NOT EXISTS distance_meters INTEGER,
ADD COLUMN IF NOT EXISTS from_place_id TEXT,    -- Optional: distinct start point
ADD COLUMN IF NOT EXISTS to_place_id TEXT;      -- Optional: distinct end point

-- 2. Add comments
COMMENT ON COLUMN public.itinerary_items.transport_mode IS '交通方式 (walking, driving, transit, bicycle)';
COMMENT ON COLUMN public.itinerary_items.duration_minutes IS '預估交通時間 (分鐘)';
COMMENT ON COLUMN public.itinerary_items.distance_meters IS '預估距離 (公尺)';
