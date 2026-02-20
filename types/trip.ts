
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
    wishlist_item_id?: string
    location_name?: string
    cost_estimate?: number
    link?: string
    notes?: string
    // P3.5 New Fields
    google_place_id?: string
    lat?: number
    lng?: number
    phone?: string
    opening_hours?: string
    rating?: number
    photo_url?: string
    // P3.6 Traffic Time
    transport_mode?: 'walking' | 'driving' | 'transit' | 'bicycle' | string
    duration_minutes?: number
    distance_meters?: number
    from_place_id?: string
    to_place_id?: string
}
