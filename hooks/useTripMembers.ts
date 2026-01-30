import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export interface TripMember {
    userId: string
    displayName: string
    email: string
    role: 'owner' | 'editor' | 'viewer'
}

export function useTripMembers(tripId: string) {
    const [members, setMembers] = useState<TripMember[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchMembers = useCallback(async () => {
        if (!tripId) return

        try {
            setLoading(true)
            setError(null)

            const { data, error: fetchError } = await supabase
                .from('trip_members')
                .select(`
                    user_id,
                    role,
                    users (
                        id,
                        display_name,
                        email
                    )
                `)
                .eq('trip_id', tripId)

            if (fetchError) throw fetchError

            const formattedMembers: TripMember[] = (data || []).map((item: any) => ({
                userId: item.user_id,
                displayName: item.users?.display_name || item.users?.email?.split('@')[0] || '未知',
                email: item.users?.email || '',
                role: item.role,
            }))

            setMembers(formattedMembers)
        } catch (err) {
            console.error('Error fetching trip members:', err)
            setError(err instanceof Error ? err.message : '無法載入成員')
        } finally {
            setLoading(false)
        }
    }, [tripId])

    useEffect(() => {
        fetchMembers()
    }, [fetchMembers])

    return {
        members,
        loading,
        error,
        refetch: fetchMembers,
    }
}
