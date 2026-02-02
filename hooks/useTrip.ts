
import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Trip, TripDay } from '@/types/trip'

export function useTrip(tripId: string) {
    const [trip, setTrip] = useState<Trip | null>(null)
    const [days, setDays] = useState<TripDay[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const loadTrip = useCallback(async () => {
        if (!tripId) return

        try {
            setLoading(true)
            setError(null)

            // 1. Fetch Trip Details
            const { data: tripData, error: tripError } = await supabase
                .from('trips')
                .select('*')
                .eq('id', tripId)
                .single()

            if (tripError) throw tripError
            setTrip(tripData)

            // 2. Fetch Trip Days
            const { data: daysData, error: daysError } = await supabase
                .from('trip_days')
                .select('*')
                .eq('trip_id', tripId)
                .order('day_index', { ascending: true })

            if (daysError) throw daysError
            setDays(daysData || [])

        } catch (err) {
            setError(err instanceof Error ? err.message : '載入行程詳細資料失敗')
            console.error('Error loading trip:', err)
        } finally {
            setLoading(false)
        }
    }, [tripId])

    useEffect(() => {
        loadTrip()
    }, [loadTrip])

    const deleteTrip = async () => {
        try {
            const { error } = await supabase
                .from('trips')
                .delete()
                .eq('id', tripId)

            if (error) throw error
            return { error: null }
        } catch (err) {
            console.error('Error deleting trip:', err)
            return { error: err as Error }
        }
    }

    return { trip, days, loading, error, refetch: loadTrip, deleteTrip }
}
