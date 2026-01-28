
import { useCallback, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { ItineraryItem } from '@/types/trip'
import { Alert } from 'react-native'
import { tripEvents } from '@/utils/tripEvents'

export function useItineraryMutations() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const createItem = useCallback(async (item: Omit<ItineraryItem, 'id' | 'created_at' | 'updated_at'>) => {
        try {
            setLoading(true)
            setError(null)

            const { data, error: insertError } = await supabase
                .from('itinerary_items')
                .insert([item])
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
