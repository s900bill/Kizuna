-- Phase 1: Join Trip RPC
-- Created: 2026-01-27
-- Description: RPC function to join a trip using an invite code
-- Note: Must be SECURITY DEFINER to query trips by invite_code which are otherwise hidden by RLS

CREATE OR REPLACE FUNCTION public.join_trip(_invite_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Bypass RLS to find the trip by code
SET search_path = public
AS $$
DECLARE
    _trip_id UUID;
    _trip_name TEXT;
    _exists BOOLEAN;
BEGIN
    -- 1. Find Trip ID by Invite Code
    -- Note: invite_code is case-insensitive if we want, but let's stick to exact match for now
    -- Or upper() if we standardize
    SELECT id, name INTO _trip_id, _trip_name
    FROM public.trips
    WHERE invite_code = _invite_code;

    IF _trip_id IS NULL THEN
        RAISE EXCEPTION '無效的邀請碼';
    END IF;

    -- 2. Check if already a member
    SELECT EXISTS (
        SELECT 1 FROM public.trip_members
        WHERE trip_id = _trip_id AND user_id = auth.uid()
    ) INTO _exists;

    IF _exists THEN
        RAISE EXCEPTION '你已經是這個行程的成員了';
    END IF;

    -- 3. Insert new member
    INSERT INTO public.trip_members (trip_id, user_id, role)
    VALUES (_trip_id, auth.uid(), 'editor'); -- Default role is editor

    -- 4. Return trip info
    RETURN jsonb_build_object(
        'id', _trip_id,
        'name', _trip_name
    );
END;
$$;
