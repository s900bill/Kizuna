-- P3.1: Wishlist Items
-- Created: 2026-01-31
-- Description: Add wishlist/pocket list functionality

CREATE TABLE public.wishlist_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT CHECK (type IN ('food', 'spot', 'shopping', 'stay')),
    location_name TEXT,
    link TEXT,
    notes TEXT,
    added_to_itinerary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.wishlist_items IS '口袋名單 - 想去的地點暫存';

-- Indexes
CREATE INDEX idx_wishlist_items_trip_id ON public.wishlist_items(trip_id);
CREATE INDEX idx_wishlist_items_user_id ON public.wishlist_items(user_id);

-- RLS Policies
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;

-- Trip members can view wishlist items
CREATE POLICY "Trip members can view wishlist" ON public.wishlist_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_members.trip_id = wishlist_items.trip_id
            AND trip_members.user_id = auth.uid()
        )
    );

-- Users can insert their own wishlist items
CREATE POLICY "Users can insert wishlist items" ON public.wishlist_items
    FOR INSERT WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_members.trip_id = wishlist_items.trip_id
            AND trip_members.user_id = auth.uid()
        )
    );

-- Users can update their own wishlist items
CREATE POLICY "Users can update own wishlist items" ON public.wishlist_items
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can delete their own wishlist items
CREATE POLICY "Users can delete own wishlist items" ON public.wishlist_items
    FOR DELETE USING (auth.uid() = user_id);
