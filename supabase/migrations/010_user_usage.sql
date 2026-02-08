-- P6.1: Freemium User Usage System
-- Created: 2026-02-05

-- 1. Create user_usage table
CREATE TABLE public.user_usage (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    plan_type TEXT DEFAULT 'free' CHECK (plan_type IN ('free', 'pro')),
    ai_calls_count INTEGER DEFAULT 0,
    ai_quota_limit INTEGER DEFAULT 10, -- Default free limit
    reset_date TIMESTAMPTZ DEFAULT (NOW() + interval '1 month'),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.user_usage IS '紀錄用戶 API 使用量與額度';

-- 2. RLS Policies
ALTER TABLE public.user_usage ENABLE ROW LEVEL SECURITY;

-- Users can view their own usage
CREATE POLICY "Users can view own usage" ON public.user_usage
    FOR SELECT USING (auth.uid() = user_id);

-- Only system/functions can update usage (restrict update for users)
-- effectively readonly for client libraries, updates happen via RPC

-- 3. Trigger to create usage record for new users
CREATE OR REPLACE FUNCTION public.handle_new_user_usage() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_usage (user_id)
    VALUES (NEW.id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_created_usage
    AFTER INSERT ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user_usage();

-- Backfill existing users if any
INSERT INTO public.user_usage (user_id)
SELECT id FROM public.users
ON CONFLICT (user_id) DO NOTHING;

-- 4. RPC: Check Quota
CREATE OR REPLACE FUNCTION check_quota(feature_name TEXT) 
RETURNS BOOLEAN 
LANGUAGE plpgsql 
SECURITY DEFINER 
AS $$
DECLARE
    usage_record public.user_usage%ROWTYPE;
BEGIN
    SELECT * INTO usage_record FROM public.user_usage WHERE user_id = auth.uid();
    
    IF usage_record IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Check specific features
    IF feature_name = 'ai_chat' THEN
        RETURN usage_record.ai_calls_count < usage_record.ai_quota_limit;
    END IF;

    RETURN TRUE; -- Default allow if no limit defined
END;
$$;

-- 5. RPC: Increment Usage
CREATE OR REPLACE FUNCTION increment_usage(feature_name TEXT) 
RETURNS BOOLEAN 
LANGUAGE plpgsql 
SECURITY DEFINER 
AS $$
DECLARE
    current_usage INTEGER;
    current_limit INTEGER;
BEGIN
    -- Check limit first (double verification)
    SELECT ai_calls_count, ai_quota_limit INTO current_usage, current_limit
    FROM public.user_usage 
    WHERE user_id = auth.uid();

    IF current_usage >= current_limit THEN
        RETURN FALSE;
    END IF;

    IF feature_name = 'ai_chat' THEN
        UPDATE public.user_usage
        SET ai_calls_count = ai_calls_count + 1,
            updated_at = NOW()
        WHERE user_id = auth.uid();
        RETURN TRUE;
    END IF;

    RETURN FALSE;
END;
$$;
