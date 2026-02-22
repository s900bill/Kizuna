import { useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { logger } from "@/lib/logger";
import { useUsage } from "@/hooks/useUsage";
import { aiService, AIResponse } from "@/services/ai";
import { tripEvents } from "@/utils/tripEvents";
import { supabase } from "@/lib/supabase";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  isThinking?: boolean;
}

// Timeout duration for AI requests (30 seconds)
const AI_TIMEOUT_MS = 30000;

export function useAIChat(tripId: string) {
  const { user } = useAuth();
  const { incrementUsage, checkQuota } = useUsage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  // Use ref to track latest messages for sendMessage closure
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;

  const toggleChat = useCallback(() => setVisible((prev) => !prev), []);

  // Build compact context with itinerary summary (token-optimized)
  const buildContext = useCallback(async () => {
    try {
      // Fetch trip details
      const { data: trip } = await supabase
        .from("trips")
        .select("*")
        .eq("id", tripId)
        .single();

      // Fetch trip days
      const { data: days } = await supabase
        .from("trip_days")
        .select("*")
        .eq("trip_id", tripId)
        .order("day_index", { ascending: true });

      // Fetch existing itinerary items for summary
      const { data: items } = await supabase
        .from("itinerary_items")
        .select("title, type, start_time, day_id")
        .eq("trip_id", tripId)
        .order("start_time", { ascending: true });

      // Build compact itinerary summary string (token-optimized)
      const dayList = days || [];
      let itinerarySummary = "";
      if (items && items.length > 0) {
        const lines = dayList.map((day: any, idx: number) => {
          const dayItems = items
            .filter((item: any) => item.day_id === day.id)
            .map(
              (item: any) =>
                `${item.start_time?.slice(0, 5) || "?"} ${item.title}`,
            );
          if (dayItems.length === 0) return `D${idx + 1}: (空)`;
          return `D${idx + 1}: ${dayItems.join(", ")}`;
        });
        itinerarySummary = lines.join("\n");
      }

      return {
        tripId,
        tripName: trip?.name || "Trip",
        startDate: trip?.start_date,
        endDate: trip?.end_date,
        itinerarySummary: itinerarySummary || undefined,
        days: dayList.map((d: any) => ({
          id: d.id,
          dayNumber: d.day_index + 1,
          date: d.date,
        })),
      };
    } catch (error) {
      logger.error("Failed to build AI context", error);
      return { tripId, tripName: "Trip", days: [] };
    }
  }, [tripId]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      // 1. Check Quota
      const hasQuota = await checkQuota("ai_chat");
      if (!hasQuota) {
        logger.warn("AI Quota exceeded");
        const quotaMsg: Message = {
          id: "quota-" + Date.now(),
          role: "assistant",
          content: "已達到今日使用上限，請明天再試。",
          createdAt: Date.now(),
        };
        setMessages((prev) => [...prev, quotaMsg]);
        return;
      }

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: text,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);

      // Add thinking placeholder
      const thinkingMsgId = "thinking-" + Date.now();
      setMessages((prev) => [
        ...prev,
        {
          id: thinkingMsgId,
          role: "assistant",
          content: "",
          createdAt: Date.now(),
          isThinking: true,
        },
      ]);

      try {
        // Build rich context (includes itinerary summary)
        const context = await buildContext();

        // Context Windowing: only send last 4 messages (2 conversation rounds)
        const currentMessages = messagesRef.current;
        const history = [...currentMessages, userMsg]
          .filter((m) => !m.isThinking)
          .slice(-4)
          .map((m) => ({ role: m.role, content: m.content }));

        // Add timeout wrapper
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error("AI 回應逾時，請稍後再試。")),
            AI_TIMEOUT_MS,
          ),
        );

        const result: AIResponse = await Promise.race([
          aiService.sendMessage(history, context),
          timeoutPromise,
        ]);

        logger.debug("AI Response received", {
          actionExecuted: result.actionExecuted,
          contentLength: result.content.length,
        });

        // Update usage
        await incrementUsage("ai_chat");

        // Replace thinking message with actual response
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === thinkingMsgId
              ? { ...msg, content: result.content, isThinking: false }
              : msg,
          ),
        );

        // If AI executed an action, refresh the timeline (non-blocking)
        if (result.actionExecuted) {
          logger.info("AI action executed, refreshing itinerary");
          // Use setTimeout to ensure state update completes before triggering refresh
          setTimeout(() => {
            tripEvents.emitItemUpdated();
          }, 300);
        }
      } catch (error) {
        logger.error("Send Message Failed", error);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === thinkingMsgId
              ? {
                  ...msg,
                  content: `抱歉，發生錯誤：${error instanceof Error ? error.message : String(error)}`,
                  isThinking: false,
                }
              : msg,
          ),
        );
      } finally {
        setLoading(false);
      }
    },
    [checkQuota, incrementUsage, buildContext],
  );

  return {
    messages,
    loading,
    visible,
    toggleChat,
    sendMessage,
  };
}
