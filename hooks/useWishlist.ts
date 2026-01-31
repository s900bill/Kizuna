import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { WishlistItem } from '@/types/wishlist'
import { useAuth } from '@/contexts/AuthContext'

export function useWishlist(tripId: string) {
    const { user } = useAuth()
    const [items, setItems] = useState<WishlistItem[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const loadItems = useCallback(async () => {
        if (!tripId) return

        try {
            setLoading(true)
            setError(null)

            const { data, error: fetchError } = await supabase
                .from('wishlist_items')
                .select('*')
                .eq('trip_id', tripId)
                .order('created_at', { ascending: false })

            if (fetchError) throw fetchError
            setItems(data || [])
        } catch (err) {
            setError(err instanceof Error ? err.message : '載入失敗')
            console.error('Error loading wishlist:', err)
        } finally {
            setLoading(false)
        }
    }, [tripId])

    const addItem = useCallback(async (item: Omit<WishlistItem, 'id' | 'trip_id' | 'user_id' | 'added_to_itinerary' | 'created_at'>) => {
        if (!user?.id || !tripId) return { error: new Error('未登入') }

        try {
            const { data, error } = await supabase
                .from('wishlist_items')
                .insert({
                    ...item,
                    trip_id: tripId,
                    user_id: user.id,
                })
                .select()
                .single()

            if (error) throw error

            setItems(prev => [data, ...prev])
            return { data, error: null }
        } catch (err) {
            console.error('Error adding wishlist item:', err)
            return { data: null, error: err }
        }
    }, [tripId, user?.id])

    const deleteItem = useCallback(async (itemId: string) => {
        try {
            const { error } = await supabase
                .from('wishlist_items')
                .delete()
                .eq('id', itemId)

            if (error) throw error

            setItems(prev => prev.filter(item => item.id !== itemId))
            return { error: null }
        } catch (err) {
            console.error('Error deleting wishlist item:', err)
            return { error: err }
        }
    }, [])

    const markAsAdded = useCallback(async (itemId: string) => {
        try {
            const { error } = await supabase
                .from('wishlist_items')
                .update({ added_to_itinerary: true })
                .eq('id', itemId)

            if (error) throw error

            setItems(prev => prev.map(item =>
                item.id === itemId ? { ...item, added_to_itinerary: true } : item
            ))
            return { error: null }
        } catch (err) {
            console.error('Error updating wishlist item:', err)
            return { error: err }
        }
    }, [])

    useEffect(() => {
        loadItems()
    }, [loadItems])

    return {
        items,
        loading,
        error,
        refetch: loadItems,
        addItem,
        deleteItem,
        markAsAdded,
    }
}
