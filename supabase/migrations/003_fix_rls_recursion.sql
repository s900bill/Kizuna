-- Phase 0: Fix RLS Infinite Recursion
-- Created: 2026-01-27
-- Description: Fix infinite recursion in trip_members policy using SECURITY DEFINER function

-- 1. Create a security definer function to check membership
-- This function runs with the privileges of the creator (admin), bypassing RLS
-- to avoid the infinite recursion loop when querying trip_members within its own policy.
CREATE OR REPLACE FUNCTION public.is_member_of_trip(_trip_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public -- Secure search path
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.trip_members
    WHERE trip_id = _trip_id
    AND user_id = auth.uid()
  );
END;
$$;

-- 2. Drop the problematic policy
DROP POLICY IF EXISTS "Trip members can view members" ON public.trip_members;

-- 3. Create the new policy using the secure function
CREATE POLICY "Trip members can view members"
    ON public.trip_members FOR SELECT
    USING (
        public.is_member_of_trip(trip_id)
    );

-- 4. Also optimize other policies to use this function (Optional but recommended for consistency)
-- Example: Trips table
DROP POLICY IF EXISTS "Trip members can view trips" ON public.trips;
CREATE POLICY "Trip members can view trips"
    ON public.trips FOR SELECT
    USING (
        public.is_member_of_trip(id)
    );
