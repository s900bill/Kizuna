-- Phase 1: Create Trip RPC
-- Created: 2026-01-27
-- Description: RPC function to handle atomic trip creation (Trip + Member + Days)

CREATE OR REPLACE FUNCTION public.create_trip(
    _name TEXT,
    _start_date DATE,
    _end_date DATE,
    _currency TEXT DEFAULT 'JPY'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Run as owner to bypass RLS during creation steps if needed
SET search_path = public
AS $$
DECLARE
    _trip_id UUID;
    _trip_day_count INT;
    _i INT;
    _new_trip JSONB;
BEGIN
    -- 1. Insert Trip
    INSERT INTO public.trips (
        name, 
        start_date, 
        end_date, 
        settings
    )
    VALUES (
        _name, 
        _start_date, 
        _end_date, 
        jsonb_build_object('currency_base', _currency)
    )
    RETURNING id INTO _trip_id;

    -- 2. Insert Trip Member (Current User as Owner)
    INSERT INTO public.trip_members (trip_id, user_id, role)
    VALUES (_trip_id, auth.uid(), 'owner');

    -- 3. Generate Trip Days
    IF _start_date IS NOT NULL AND _end_date IS NOT NULL THEN
        _trip_day_count := (_end_date - _start_date) + 1;
        
        FOR _i IN 0..(_trip_day_count - 1) LOOP
            INSERT INTO public.trip_days (trip_id, day_index, date, title)
            VALUES (
                _trip_id, 
                _i + 1, 
                _start_date + _i, 
                'Day ' || (_i + 1)
            );
        END LOOP;
    END IF;

    -- 4. Return the created trip data
    SELECT jsonb_build_object(
        'id', id,
        'name', name,
        'invite_code', invite_code
    ) INTO _new_trip
    FROM public.trips
    WHERE id = _trip_id;

    RETURN _new_trip;
END;
$$;
