import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

export interface ChatMessage {
    role: 'user' | 'assistant'
    content: string
}

export interface ChatContext {
    tripId: string
    tripName: string
    startDate?: string
    endDate?: string
    days: {
        id: string
        dayNumber: number
        date: string
    }[]
}

export interface AIResponse {
    content: string
    actionExecuted: boolean
}

class AIService {
    async sendMessage(messages: ChatMessage[], context?: ChatContext): Promise<AIResponse> {
        try {
            logger.debug('Sending AI Message', { messageCount: messages.length, context })

            const { data, error } = await supabase.functions.invoke('chat-ai', {
                body: {
                    messages,
                    context
                }
            })

            if (error) {
                // If function not found, fall back to mock
                if (error.message.includes('Function not found')) {
                    logger.warn('AI Function not found, using mock response')
                    return {
                        content: this.getMockResponse(messages[messages.length - 1].content),
                        actionExecuted: false,
                    }
                }
                // Try to extract actual error body from FunctionsHttpError
                let errorMsg = error.message
                try {
                    if (error.context && typeof error.context.json === 'function') {
                        const body = await error.context.json()
                        errorMsg = body?.error || JSON.stringify(body)
                    }
                } catch { /* ignore parse errors */ }
                logger.error('AI Edge Function Error:', errorMsg)
                throw new Error(errorMsg)
            }

            return {
                content: data.content as string,
                actionExecuted: data.actionExecuted === true,
            }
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
