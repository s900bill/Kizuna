import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

export interface ChatMessage {
    role: 'user' | 'assistant'
    content: string
}

export interface ChatContext {
    tripId: string
    tripName: string
    days: any[]
}

class AIService {
    async sendMessage(messages: ChatMessage[], context?: ChatContext) {
        try {
            logger.debug('Sending AI Message', { messageCount: messages.length, context })

            const { data, error } = await supabase.functions.invoke('chat-ai', {
                body: {
                    messages,
                    context
                }
            })

            if (error) {
                // If function not found, fall back to mock for demo/dev if not deployed
                if (error.message.includes('Function not found')) {
                    logger.warn('AI Function not found, using mock response')
                    return this.getMockResponse(messages[messages.length - 1].content)
                }
                throw error
            }

            return data.content as string
        } catch (error) {
            logger.error('AI Service Error', error)
            throw error
        }
    }

    private getMockResponse(lastUserMessage: string): string {
        return `(Mock AI) 我收到了您的訊息：「${lastUserMessage}」。\n\n目前後端 Edge Function 尚未部署，請確認 ` +
            '`chat-ai` function 是否已上傳至 Supabase。'
    }
}

export const aiService = new AIService()
