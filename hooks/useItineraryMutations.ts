import { useCallback, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { ItineraryItem } from '@/types/trip'
import { Alert } from 'react-native'
import { tripEvents } from '@/utils/tripEvents'

type CreateItemParams = Omit<ItineraryItem, 'id' | 'created_at' | 'updated_at'> & {
    wishlist_item_id?: string
}

export function useItineraryMutations() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const createItem = useCallback(async (item: CreateItemParams) => {
        try {
            setLoading(true)
            setError(null)

            const { data, error: insertError } = await supabase
                .from('itinerary_items')
                .insert([{
                    trip_id: item.trip_id,
                    day_id: item.day_id,
                    title: item.title,
                    type: item.type,
                    start_time: item.start_time,
                    end_time: item.end_time,
                    location_name: item.location_name,
                    link: item.link,
                    notes: item.notes,
                    wishlist_item_id: item.wishlist_item_id,
                    // New fields
                    google_place_id: item.google_place_id,
                    lat: item.lat,
                    lng: item.lng,
                    phone: item.phone,
                    opening_hours: item.opening_hours,
                    rating: item.rating,
                    photo_url: item.photo_url,
                    // P3.6 Traffic Time
                    transport_mode: item.transport_mode,
                    duration_minutes: item.duration_minutes,
                    distance_meters: item.distance_meters,
                    from_place_id: item.from_place_id,
                    to_place_id: item.to_place_id,
                }])
                .select()
                .single()

            if (insertError) throw insertError
            tripEvents.emitItemUpdated()
            return data
        } catch (err) {
            console.error('Error creating item:', err)
            setError(err instanceof Error ? err.message : '新增行程失敗')
            Alert.alert('錯誤', '無法新增行程，請稍後再試')
            return null
        } finally {
            setLoading(false)
        }
    }, [])

    const updateItem = useCallback(async (id: string, updates: Partial<ItineraryItem>) => {
        try {
            setLoading(true)
            setError(null)

            const { data, error: updateError } = await supabase
                .from('itinerary_items')
                .update(updates)
                .eq('id', id)
                .select()
                .single()

            if (updateError) throw updateError
            tripEvents.emitItemUpdated()
            return data
        } catch (err) {
            console.error('Error updating item:', err)
            setError(err instanceof Error ? err.message : '更新行程失敗')
            Alert.alert('錯誤', '無法更新行程，請稍後再試')
            return null
        } finally {
            setLoading(false)
        }
    }, [])

    const deleteItem = useCallback(async (id: string) => {
        try {
            setLoading(true)
            setError(null)

            const { error: deleteError } = await supabase
                .from('itinerary_items')
                .delete()
                .eq('id', id)

            if (deleteError) throw deleteError
            tripEvents.emitItemUpdated()
            return true
        } catch (err) {
            console.error('Error deleting item:', err)
            setError(err instanceof Error ? err.message : '刪除行程失敗')
            Alert.alert('錯誤', '無法刪除行程，請稍後再試')
            return false
        } finally {
            setLoading(false)
        }
    }, [])

    return { createItem, updateItem, deleteItem, loading, error }
}
