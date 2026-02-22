import { supabase } from "@/lib/supabase";
import { logger } from "@/lib/logger";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatContext {
  tripId: string;
  tripName: string;
  startDate?: string;
  endDate?: string;
  itinerarySummary?: string;
  days: {
    id: string;
    dayNumber: number;
    date: string;
  }[];
}

export interface AIActionItem {
  action: "add" | "update" | "delete";
  itemId?: string;
  originalData?: any; // for update undo
  deletedItem?: any; // for delete undo
}

export interface AIResponse {
  content: string;
  actionExecuted: boolean;
  actionItems: AIActionItem[];
}

class AIService {
  async sendMessage(
    messages: ChatMessage[],
    context?: ChatContext,
  ): Promise<AIResponse> {
    try {
      logger.debug("Sending AI Message", {
        messageCount: messages.length,
        context,
      });

      // Use anon key for Edge Function auth (bypasses JWT validation issues)
      // The Edge Function uses SERVICE_ROLE_KEY internally for DB operations
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
      const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

      const response = await fetch(`${supabaseUrl}/functions/v1/chat-ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseAnonKey}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({ messages, context }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data?.error || `HTTP ${response.status}`;
        throw new Error(errorMsg);
      }

      return {
        content: data.content as string,
        actionExecuted: data.actionExecuted === true,
        actionItems: (data.actionItems || []) as AIActionItem[],
      };
    } catch (error) {
      logger.error("AI Service Error", error);
      throw error;
    }
  }

  private getMockResponse(lastUserMessage: string): string {
    return (
      `(Mock AI) 我收到了您的訊息：「${lastUserMessage}」。\n\n目前後端 Edge Function 尚未部署，請確認 ` +
      "`chat-ai` function 是否已上傳至 Supabase。"
    );
  }
}

export const aiService = new AIService();
