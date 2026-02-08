import { api } from './api'
import { logger } from '@/lib/logger'
import { Platform } from 'react-native'

// Using Expo's standard env way or ensure global process.env shim
const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
const BASE_URL = 'https://places.googleapis.com/v1'

export interface GooglePlace {
    id: string
    name: string
    formattedAddress: string
    location: {
        lat: number
        lng: number
    }
    primaryType?: string
    rating?: number
    websiteUri?: string
    internationalPhoneNumber?: string
    regularOpeningHours?: {
        weekdayDescriptions: string[]
    }
}

class GooglePlacesService {
    /**
     * Search for a place by text query using Places API (New)
     */
    async textSearch(query: string): Promise<GooglePlace[]> {
        if (!API_KEY) {
            logger.warn('Google Places API Key not configured')
            return []
        }

        try {
            const response = await api.post<{ places: any[] }>(
                `${BASE_URL}/places:searchText`,
                { textQuery: query },
                {
                    headers: {
                        'X-Goog-Api-Key': API_KEY,
                        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.primaryType,places.rating,places.websiteUri,places.internationalPhoneNumber,places.regularOpeningHours'
                    }
                }
            )

            if (!response.places) return []

            return response.places.map(place => ({
                id: place.id,
                name: place.displayName?.text || '',
                formattedAddress: place.formattedAddress,
                location: {
                    lat: place.location?.latitude || 0,
                    lng: place.location?.longitude || 0
                },
                primaryType: place.primaryType,
                rating: place.rating,
                websiteUri: place.websiteUri,
                internationalPhoneNumber: place.internationalPhoneNumber,
                regularOpeningHours: place.regularOpeningHours
            }))
        } catch (error) {
            logger.error('Google Places Search Failed', error)
            return []
        }
    }

    /**
     * Get details for a specific place_id
     */
    async getPlaceDetails(placeId: string): Promise<GooglePlace | null> {
        if (!API_KEY) return null

        try {
            const response = await api.get<any>(
                `${BASE_URL}/places/${placeId}`,
                {
                    headers: {
                        'X-Goog-Api-Key': API_KEY,
                        'X-Goog-FieldMask': 'id,displayName,formattedAddress,location,primaryType,rating,websiteUri,internationalPhoneNumber,regularOpeningHours'
                    }
                }
            )

            if (!response.id) return null

            return {
                id: response.id,
                name: response.displayName?.text || '',
                formattedAddress: response.formattedAddress,
                location: {
                    lat: response.location?.latitude || 0,
                    lng: response.location?.longitude || 0
                },
                primaryType: response.primaryType,
                rating: response.rating,
                websiteUri: response.websiteUri,
                internationalPhoneNumber: response.internationalPhoneNumber,
                regularOpeningHours: response.regularOpeningHours
            }
        } catch (error) {
            logger.error('Google Places Details Failed', error)
            return null
        }
    }
}

export const googlePlaces = new GooglePlacesService()
