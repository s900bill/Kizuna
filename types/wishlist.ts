export interface WishlistItem {
    id: string
    trip_id: string
    user_id: string
    title: string
    type?: 'food' | 'spot' | 'shopping' | 'stay'
    location_name?: string
    link?: string
    notes?: string
    added_to_itinerary: boolean
    created_at: string
    // P3.5 New Fields
    google_place_id?: string
    lat?: number
    lng?: number
    phone?: string
    opening_hours?: string
    rating?: number
    photo_url?: string
    // Joins
    itinerary_items?: {
        id: string
        trip_days?: {
            day_index: number
        } | { day_index: number }[]
    }[]
}
