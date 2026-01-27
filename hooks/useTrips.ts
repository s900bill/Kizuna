import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

type Trip = {
    id: string
    name: string
    start_date: string
    end_date: string
    created_at: string
}

export function useTrips() {
    const { user } = useAuth()
    const [trips, setTrips] = useState<Trip[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!user) {
            setTrips([])
            setLoading(false)
            return
        }

        loadTrips()
    }, [user])

    const loadTrips = async () => {
        try {
            setLoading(true)
            setError(null)

            // Query trips through trip_members table
            const { data, error: fetchError } = await supabase
                .from('trip_members')
                .select('trips(*)')
                .eq('user_id', user!.id)

            if (fetchError) throw fetchError

            // Extract trips from the nested result
            const trips = data?.map((item: any) => item.trips).filter(Boolean) || []
            setTrips(trips)
        } catch (err) {
            setError(err instanceof Error ? err.message : '載入行程失敗')
            console.error('Error loading trips:', err)
        } finally {
            setLoading(false)
        }
    }

    const refetch = () => {
        loadTrips()
    }

    return { trips, loading, error, refetch }
}
