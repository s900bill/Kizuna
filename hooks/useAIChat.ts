import { useState, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import { logger } from '@/lib/logger'
import { useUsage } from '@/hooks/useUsage'
import { aiService } from '@/services/ai'

export interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    createdAt: number
    isThinking?: boolean
}

export function useAIChat(tripId: string) {
    const { user } = useAuth()
    const { incrementUsage, checkQuota } = useUsage()
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(false)
    const [visible, setVisible] = useState(false)

    const toggleChat = useCallback(() => setVisible(prev => !prev), [])

    const sendMessage = useCallback(async (text: string) => {
        if (!text.trim()) return

        // 1. Check Quota
        const hasQuota = await checkQuota('ai_chat')
        if (!hasQuota) {
            // Should be handled by UI showing limit reached, but double check here
            logger.warn('AI Quota exceeded')
            return
        }

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: text,
            createdAt: Date.now()
        }

        setMessages(prev => [...prev, userMsg])
        setLoading(true)

        // Add thinking placeholder
        const thinkingMsgId = 'thinking-' + Date.now()
        setMessages(prev => [...prev, {
            id: thinkingMsgId,
            role: 'assistant',
            content: '',
            createdAt: Date.now(),
            isThinking: true
        }])

        try {
            // Call AI Service
            // Prepare context (TODO: Get actual trip details here or in service)
            const context = { tripId, tripName: 'Current Trip', days: [] }

            // Format history for API (exclude thinking/error, last 10 messages)
            const history = [...messages, userMsg]
                .filter(m => !m.isThinking)
                .slice(-10) // Context window
                .map(m => ({ role: m.role, content: m.content }))

            // @ts-ignore - Ignore type check for now until context type is fixed
            const content = await aiService.sendMessage(history, context)

            // Update usage (Best practice: handle on server, but client side for immediate UI)
            await incrementUsage('ai_chat')

            setMessages(prev => prev.map(msg =>
                msg.id === thinkingMsgId
                    ? { ...msg, content, isThinking: false }
                    : msg
            ))

        } catch (error) {
            logger.error('Send Message Failed', error)
            setMessages(prev => prev.map(msg =>
                msg.id === thinkingMsgId
                    ? { ...msg, content: `抱歉，發生錯誤：${error instanceof Error ? error.message : String(error)}`, isThinking: false }
                    : msg
            ))
        } finally {
            setLoading(false)
        }
    }, [checkQuota, incrementUsage])

    return {
        messages,
        loading,
        visible,
        toggleChat,
        sendMessage
    }
}
