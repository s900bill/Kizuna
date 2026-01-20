-- Phase 0: Row Level Security (RLS) Policies
-- Created: 2026-01-20
-- Description: Enable RLS and define access policies for all tables

-- =============================================
-- Enable RLS on all tables
-- =============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.phrases ENABLE ROW LEVEL SECURITY;

-- =============================================
-- Users Table Policies
-- =============================================
-- Everyone can view all users (for member selection in UI)
CREATE POLICY "Users are viewable by everyone"
    ON public.users FOR SELECT
    USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON public.users FOR UPDATE
    USING (auth.uid() = id);

-- Auto-create user record on signup (handled by trigger)

-- =============================================
-- Trips Table Policies
-- =============================================
-- Trip members can view their trips
CREATE POLICY "Trip members can view trips"
    ON public.trips FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trips.id AND user_id = auth.uid()
        )
    );

-- Authenticated users can create trips (they become owner automatically)
CREATE POLICY "Authenticated users can create trips"
    ON public.trips FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Trip owners can update trips
CREATE POLICY "Trip owners can update trips"
    ON public.trips FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trips.id AND user_id = auth.uid() AND role = 'owner'
        )
    );

-- Trip owners can delete trips
CREATE POLICY "Trip owners can delete trips"
    ON public.trips FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trips.id AND user_id = auth.uid() AND role = 'owner'
        )
    );

-- =============================================
-- Trip Days Table Policies
-- =============================================
-- Trip members can view trip days
CREATE POLICY "Trip members can view trip days"
    ON public.trip_days FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trip_days.trip_id AND user_id = auth.uid()
        )
    );

-- Trip editors can insert trip days
CREATE POLICY "Trip editors can insert trip days"
    ON public.trip_days FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trip_days.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

-- Trip editors can update trip days
CREATE POLICY "Trip editors can update trip days"
    ON public.trip_days FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trip_days.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

-- Trip editors can delete trip days
CREATE POLICY "Trip editors can delete trip days"
    ON public.trip_days FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trip_days.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

-- =============================================
-- Trip Members Table Policies
-- =============================================
-- Trip members can view members
CREATE POLICY "Trip members can view members"
    ON public.trip_members FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members tm
            WHERE tm.trip_id = trip_members.trip_id AND tm.user_id = auth.uid()
        )
    );

-- Trip owners can add members
CREATE POLICY "Trip owners can add members"
    ON public.trip_members FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = trip_members.trip_id AND user_id = auth.uid() AND role = 'owner'
        )
    );

-- Trip owners can update member roles
CREATE POLICY "Trip owners can update member roles"
    ON public.trip_members FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members tm
            WHERE tm.trip_id = trip_members.trip_id AND tm.user_id = auth.uid() AND tm.role = 'owner'
        )
    );

-- Trip owners can remove members
CREATE POLICY "Trip owners can remove members"
    ON public.trip_members FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members tm
            WHERE tm.trip_id = trip_members.trip_id AND tm.user_id = auth.uid() AND tm.role = 'owner'
        )
    );

-- =============================================
-- Itinerary Items Table Policies
-- =============================================
CREATE POLICY "Trip members can view itinerary items"
    ON public.itinerary_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = itinerary_items.trip_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Trip editors can insert itinerary items"
    ON public.itinerary_items FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = itinerary_items.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

CREATE POLICY "Trip editors can update itinerary items"
    ON public.itinerary_items FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = itinerary_items.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

CREATE POLICY "Trip editors can delete itinerary items"
    ON public.itinerary_items FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = itinerary_items.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

-- =============================================
-- Saved Places Table Policies
-- =============================================
CREATE POLICY "Trip members can view saved places"
    ON public.saved_places FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = saved_places.trip_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Trip editors can insert saved places"
    ON public.saved_places FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = saved_places.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

CREATE POLICY "Trip editors can update saved places"
    ON public.saved_places FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = saved_places.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

CREATE POLICY "Trip editors can delete saved places"
    ON public.saved_places FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = saved_places.trip_id AND user_id = auth.uid()
            AND role IN ('owner', 'editor')
        )
    );

-- =============================================
-- Expenses Table Policies
-- =============================================
CREATE POLICY "Trip members can view expenses"
    ON public.expenses FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = expenses.trip_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Trip members can insert expenses"
    ON public.expenses FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.trip_members
            WHERE trip_id = expenses.trip_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Expense payer can update own expenses"
    ON public.expenses FOR UPDATE
    USING (payer_id = auth.uid());

CREATE POLICY "Expense payer can delete own expenses"
    ON public.expenses FOR DELETE
    USING (payer_id = auth.uid());

-- =============================================
-- Phrases Table Policies (Public Read)
-- =============================================
-- Everyone can read phrases (public phrasebook)
CREATE POLICY "Phrases are viewable by everyone"
    ON public.phrases FOR SELECT
    USING (true);

-- Only authenticated users can add phrases (optional, can be admin-only)
CREATE POLICY "Authenticated users can insert phrases"
    ON public.phrases FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');
