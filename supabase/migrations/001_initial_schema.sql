-- Phase 0: Initial Database Schema
-- Created: 2026-01-20
-- Description: Create all tables for Kizuna Travel App

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. Users Table (linked to auth.users)
-- =============================================
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.users IS '使用者公開資料，與 Supabase Auth 連動';

-- =============================================
-- 2. Trips Table
-- =============================================
CREATE TABLE public.trips (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    start_date DATE,
    end_date DATE,
    invite_code TEXT UNIQUE NOT NULL,
    cover_image TEXT,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.trips IS '旅遊活動主表';
COMMENT ON COLUMN public.trips.settings IS 'JSON: dietary_preferences, currency_base, accessibility_mode';

-- Generate unique invite code function
CREATE OR REPLACE FUNCTION generate_invite_code() RETURNS TEXT AS $$
DECLARE
    chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- 避免混淆字元 (I, O, 0, 1)
    result TEXT := '';
    i INTEGER;
BEGIN
    FOR i IN 1..8 LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Default invite code trigger
CREATE OR REPLACE FUNCTION set_default_invite_code() RETURNS TRIGGER AS $$
BEGIN
    IF NEW.invite_code IS NULL THEN
        NEW.invite_code := generate_invite_code();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trips_invite_code_trigger
    BEFORE INSERT ON public.trips
    FOR EACH ROW
    EXECUTE FUNCTION set_default_invite_code();

-- =============================================
-- 3. Trip Days Table
-- =============================================
CREATE TABLE public.trip_days (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
    day_index INTEGER NOT NULL,
    date DATE,
    title TEXT,
    meta JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(trip_id, day_index)
);

COMMENT ON TABLE public.trip_days IS '每日行程 metadata，支援單日主題編輯';

CREATE INDEX idx_trip_days_trip_id ON public.trip_days(trip_id);
CREATE INDEX idx_trip_days_day_index ON public.trip_days(trip_id, day_index);

-- =============================================
-- 4. Trip Members Table
-- =============================================
CREATE TABLE public.trip_members (
    trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('owner', 'editor', 'viewer')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (trip_id, user_id)
);

COMMENT ON TABLE public.trip_members IS '連結 User 與 Trip';

CREATE INDEX idx_trip_members_user_id ON public.trip_members(user_id);

-- =============================================
-- 5. Itinerary Items Table
-- =============================================
CREATE TABLE public.itinerary_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
    day_id UUID REFERENCES public.trip_days(id) ON DELETE SET NULL,
    start_time TIME,
    end_time TIME,
    title TEXT NOT NULL,
    subtitle TEXT,
    type TEXT CHECK (type IN ('transport', 'food', 'spot', 'shopping', 'flight', 'stay')),
    location_name TEXT,
    google_place_id TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    plan_group TEXT CHECK (plan_group IN ('A', 'B')),
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    cost_estimate INTEGER,
    link TEXT,
    booking_status TEXT DEFAULT 'none' CHECK (booking_status IN ('none', 'booked', 'pending')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.itinerary_items IS '行程表核心資料';

CREATE INDEX idx_itinerary_trip_id ON public.itinerary_items(trip_id);
CREATE INDEX idx_itinerary_day_id ON public.itinerary_items(day_id);

-- =============================================
-- 6. Saved Places Table
-- =============================================
CREATE TABLE public.saved_places (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT,
    link TEXT,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    notes TEXT,
    is_visited BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.saved_places IS '口袋名單（對應原 lists）';

CREATE INDEX idx_saved_places_trip_id ON public.saved_places(trip_id);

-- =============================================
-- 7. Expenses Table
-- =============================================
CREATE TABLE public.expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
    payer_id UUID NOT NULL REFERENCES public.users(id),
    amount NUMERIC(12, 2) NOT NULL,
    currency TEXT NOT NULL CHECK (currency IN ('JPY', 'TWD', 'USD', 'EUR')),
    title TEXT NOT NULL,
    split_method TEXT DEFAULT 'equal' CHECK (split_method IN ('equal', 'shares', 'exact')),
    split_details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.expenses IS '費用記錄與分攤';

CREATE INDEX idx_expenses_trip_id ON public.expenses(trip_id);
CREATE INDEX idx_expenses_payer_id ON public.expenses(payer_id);

-- =============================================
-- 8. Phrases Table
-- =============================================
CREATE TABLE public.phrases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category TEXT,
    language TEXT NOT NULL CHECK (language IN ('jp', 'en', 'es', 'kr', 'th', 'zh')),
    text_origin TEXT NOT NULL,
    text_target TEXT NOT NULL,
    pronunciation TEXT,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.phrases IS '多國語言會話包';

CREATE INDEX idx_phrases_language ON public.phrases(language);
CREATE INDEX idx_phrases_category ON public.phrases(category);

-- =============================================
-- Triggers: Auto-update timestamps
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trips_updated_at
    BEFORE UPDATE ON public.trips
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER itinerary_items_updated_at
    BEFORE UPDATE ON public.itinerary_items
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- =============================================
-- Trigger: Auto-create user on signup
-- =============================================
CREATE OR REPLACE FUNCTION handle_new_user() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, display_name)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();
