import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export interface UserUsage {
  user_id: string;
  plan_type: "free" | "pro";
  ai_calls_count: number;
  ai_quota_limit: number;
  reset_date: string;
}

export function useUsage() {
  const { user } = useAuth();
  const [usage, setUsage] = useState<UserUsage | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchUsage = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("user_usage")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error) throw error;
      setUsage(data);
    } catch (err) {
      console.error("Error fetching usage:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const checkQuota = useCallback(async (feature: "ai_chat") => {
    try {
      const { data, error } = await supabase.rpc("check_quota", {
        feature_name: feature,
      });
      if (error) {
        // If the RPC function doesn't exist or DB error, fail-open (allow usage)
        console.warn("Quota check failed (allowing usage):", error.message);
        return true;
      }
      return data as boolean;
    } catch (err) {
      // Network error or unexpected failure - fail-open to not block users
      console.warn("Quota check exception (allowing usage):", err);
      return true;
    }
  }, []);

  const incrementUsage = useCallback(async (feature: "ai_chat") => {
    try {
      const { data, error } = await supabase.rpc("increment_usage", {
        feature_name: feature,
      });
      if (error) throw error;
      if (data) {
        // Determine optimistic update logic
        setUsage((prev) =>
          prev ? { ...prev, ai_calls_count: prev.ai_calls_count + 1 } : null,
        );
      }
      return data as boolean;
    } catch (err) {
      console.error("Error incrementing usage:", err);
      return false;
    }
  }, []);

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  return {
    usage,
    loading,
    refetch: fetchUsage,
    checkQuota,
    incrementUsage,
    hasAiQuota: (usage?.ai_calls_count ?? 0) < (usage?.ai_quota_limit ?? 0),
  };
}
