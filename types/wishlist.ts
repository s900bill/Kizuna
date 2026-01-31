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
}
