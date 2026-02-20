import { useState, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { logger } from '@/lib/logger'
import { useUsage } from '@/hooks/useUsage'
import { aiService, AIResponse } from '@/services/ai'
import { tripEvents } from '@/utils/tripEvents'
import { supabase } from '@/lib/supabase'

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

    // Build rich context for AI
    const buildContext = useCallback(async () => {
        try {
            // Fetch trip details
            const { data: trip } = await supabase
                .from('trips')
                .select('*')
                .eq('id', tripId)
                .single()

            // Fetch trip days
            const { data: days } = await supabase
                .from('trip_days')
                .select('*')
                .eq('trip_id', tripId)
                .order('day_index', { ascending: true })

            return {
                tripId,
                tripName: trip?.name || 'Trip',
                startDate: trip?.start_date,
                endDate: trip?.end_date,
                days: (days || []).map((d: any) => ({
                    id: d.id,
                    dayNumber: d.day_index + 1,
                    date: d.date,
                })),
            }
        } catch (error) {
            logger.error('Failed to build AI context', error)
            return { tripId, tripName: 'Trip', days: [] }
        }
    }, [tripId])

    const sendMessage = useCallback(async (text: string) => {
        if (!text.trim()) return

        // 1. Check Quota
        const hasQuota = await checkQuota('ai_chat')
        if (!hasQuota) {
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
            // Build rich context
            const context = await buildContext()

            // Format history for API (exclude thinking, last 10 messages)
            const history = [...messages, userMsg]
                .filter(m => !m.isThinking)
                .slice(-10)
                .map(m => ({ role: m.role, content: m.content }))

            const result: AIResponse = await aiService.sendMessage(history, context)

            logger.debug('AI Response received', { actionExecuted: result.actionExecuted, contentLength: result.content.length })

            // Update usage
            await incrementUsage('ai_chat')

            // Update message
            setMessages(prev => prev.map(msg =>
                msg.id === thinkingMsgId
                    ? { ...msg, content: result.content, isThinking: false }
                    : msg
            ))

            // If AI executed an action (e.g. added an item), refresh the timeline
            if (result.actionExecuted) {
                logger.info('AI action executed, refreshing itinerary')
                tripEvents.emitItemUpdated()
            }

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
    }, [messages, checkQuota, incrementUsage, buildContext])

    return {
        messages,
        loading,
        visible,
        toggleChat,
        sendMessage
    }
}
