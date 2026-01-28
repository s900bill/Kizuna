import { useState, useCallback, useEffect } from 'react'
import { useFocusEffect } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { ItineraryItem } from '@/types/trip'
import { tripEvents } from '@/utils/tripEvents'

export function useItineraryItems(tripId: string, dayId: string | undefined) {
    const [items, setItems] = useState<ItineraryItem[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isInitialLoad, setIsInitialLoad] = useState(true)

    const loadItems = useCallback(async (silent = false) => {
        // If no dayId is selected yet, we might want to wait or return empty
        if (!tripId || !dayId) {
            setItems([])
            return
        }

        try {
            if (!silent) setLoading(true)
            setError(null)

            const { data, error: fetchError } = await supabase
                .from('itinerary_items')
                .select('*')
                .eq('trip_id', tripId)
                .eq('day_id', dayId)
                .order('start_time', { ascending: true })

            if (fetchError) throw fetchError
            setItems(data || [])

        } catch (err) {
            setError(err instanceof Error ? err.message : '載入行程項目失敗')
            console.error('Error loading itinerary items:', err)
        } finally {
            if (!silent) setLoading(false)
            setIsInitialLoad(false)
        }
    }, [tripId, dayId])

    useEffect(() => {
        loadItems()

        const unsubscribe = tripEvents.onItemUpdated(() => {
            loadItems(true) // Silent refresh
        })

        return unsubscribe
    }, [loadItems])

    // Removed useFocusEffect to prevent spinner on every focus


    return { items, loading, error, refetch: loadItems }
}
