import { renderHook, waitFor, act } from '@testing-library/react-native'
import { useUsage } from '@/hooks/useUsage'
import { supabase } from '@/lib/supabase'

// Mock useAuth
jest.mock('@/contexts/AuthContext', () => ({
    useAuth: jest.fn(),
}))

import { useAuth } from '@/contexts/AuthContext'

describe('useUsage', () => {
    const mockUser = { id: 'test-user-id' }

    beforeEach(() => {
        jest.clearAllMocks()
            // Default mock implementation
            ; (useAuth as jest.Mock).mockReturnValue({ user: mockUser })
    })

    it('fetches usage data on mount', async () => {
        const mockUsageData = {
            user_id: 'test-user-id',
            plan_type: 'free',
            ai_calls_count: 5,
            ai_quota_limit: 10,
            reset_date: '2026-03-01',
        }

        // Mock Supabase chain
        const mockSingle = jest.fn().mockResolvedValue({ data: mockUsageData, error: null })
        const mockEq = jest.fn().mockReturnValue({ single: mockSingle })
        const mockSelect = jest.fn().mockReturnValue({ eq: mockEq })
            ; (supabase.from as jest.Mock).mockReturnValue({ select: mockSelect })

        const { result } = renderHook(() => useUsage())

        // Initial state
        expect(result.current.loading).toBe(true)

        // Wait for effect
        await waitFor(() => expect(result.current.loading).toBe(false))

        expect(result.current.usage).toEqual(mockUsageData)
        expect(result.current.hasAiQuota).toBe(true) // 5 < 10
    })

    it('handles incrementUsage', async () => {
        const mockUsageData = {
            user_id: 'test-user-id',
            ai_calls_count: 5,
            ai_quota_limit: 10,
        }

            // Mock fetch usage
            ; (supabase.from as jest.Mock).mockReturnValue({
                select: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        single: jest.fn().mockResolvedValue({ data: mockUsageData, error: null })
                    })
                })
            })

            // Mock RPC
            ; (supabase.rpc as jest.Mock).mockResolvedValue({ data: true, error: null })

        const { result } = renderHook(() => useUsage())
        await waitFor(() => expect(result.current.loading).toBe(false))

        let success
        await act(async () => {
            success = await result.current.incrementUsage('ai_chat')
        })

        expect(success).toBe(true)
        expect(supabase.rpc).toHaveBeenCalledWith('increment_usage', { feature_name: 'ai_chat' })

        // Verify optimistic update
        expect(result.current.usage?.ai_calls_count).toBe(6)
    })

    it('returns false hasAiQuota when limit reached', async () => {
        const mockUsageData = {
            user_id: 'test-user-id',
            ai_calls_count: 10,
            ai_quota_limit: 10,
        }

            ; (supabase.from as jest.Mock).mockReturnValue({
                select: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        single: jest.fn().mockResolvedValue({ data: mockUsageData, error: null })
                    })
                })
            })

        const { result } = renderHook(() => useUsage())
        await waitFor(() => expect(result.current.loading).toBe(false))

        expect(result.current.hasAiQuota).toBe(false)
    })
})
