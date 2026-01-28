
export interface Trip {
    id: string
    name: string
    start_date: string
    end_date: string
    invite_code: string
    cover_image?: string
    created_at: string
}

export interface TripDay {
    id: string
    trip_id: string
    day_index: number
    date: string
    title?: string
}

export interface ItineraryItem {
    id: string
    trip_id: string
    day_id: string
    start_time?: string // HH:mm:ss
    end_time?: string // HH:mm:ss
    title: string
    subtitle?: string
    type: 'transport' | 'food' | 'spot' | 'shopping' | 'flight' | 'stay'
    location_name?: string
    cost_estimate?: number
    link?: string
    notes?: string
}
