import {
    isValidUrl,
    isLocationLink,
    isShortUrl,
    parseGoogleMapsLink,
    parseAndroidShareText,
} from '@/lib/parsePlaceLink'
import { googlePlaces } from '@/services/googlePlaces'

// Mock the googlePlaces service
jest.mock('@/services/googlePlaces', () => ({
    googlePlaces: {
        textSearch: jest.fn(),
    },
}))

describe('parsePlaceLink', () => {
    describe('isValidUrl', () => {
        it('returns true for valid URLs', () => {
            expect(isValidUrl('https://google.com')).toBe(true)
            expect(isValidUrl('http://maps.google.com')).toBe(true)
        })

        it('returns false for invalid URLs', () => {
            expect(isValidUrl('not-a-url')).toBe(false)
            expect(isValidUrl('')).toBe(false)
        })
    })

    describe('isLocationLink', () => {
        it('returns true for known map domains', () => {
            expect(isLocationLink('https://google.com/maps/place/...')).toBe(true)
            expect(isLocationLink('https://goo.gl/maps/xyz')).toBe(true)
            expect(isLocationLink('https://maps.app.goo.gl/xyz')).toBe(true)
        })

        it('returns false for other links', () => {
            expect(isLocationLink('https://example.com')).toBe(false)
        })
    })

    describe('parseAndroidShareText', () => {
        it('parses typical Android share text (Name, Address, URL)', () => {
            const text = `
            Ramen Shop
            123 Ramen St, Tokyo
            https://maps.app.goo.gl/xyz
            `
            const result = parseAndroidShareText(text)
            expect(result).toEqual({
                title: 'Ramen Shop',
                address: '123 Ramen St, Tokyo',
                link: 'https://maps.app.goo.gl/xyz',
            })
        })

        it('parses text with only URL', () => {
            const text = 'https://maps.app.goo.gl/xyz'
            const result = parseAndroidShareText(text)
            expect(result).toEqual({
                link: 'https://maps.app.goo.gl/xyz',
            })
        })

        it('returns null for text without URL', () => {
            const text = 'Just some text'
            const result = parseAndroidShareText(text)
            expect(result).toBeNull()
        })
    })

    describe('parseGoogleMapsLink', () => {
        beforeEach(() => {
            jest.clearAllMocks()
        })

        it('calls googlePlaces.textSearch for valid links', async () => {
            const mockPlace = {
                id: 'place123',
                name: 'Test Place',
                formattedAddress: '123 Test St',
                location: { lat: 10, lng: 20 },
                primaryType: 'restaurant',
            }

                ; (googlePlaces.textSearch as jest.Mock).mockResolvedValue([mockPlace])

            const result = await parseGoogleMapsLink('https://maps.google.com/?q=Test+Place', 'API_KEY')

            expect(googlePlaces.textSearch).toHaveBeenCalled()
            expect(result).toEqual({
                link: 'https://maps.google.com/?q=Test+Place',
                title: 'Test Place',
                address: '123 Test St',
                placeId: 'place123',
                location: { lat: 10, lng: 20 },
                type: 'food',
            })
        })

        it('handles API errors gracefully', async () => {
            ; (googlePlaces.textSearch as jest.Mock).mockRejectedValue(new Error('API Error'))

            const result = await parseGoogleMapsLink('https://maps.google.com/?q=Test', 'API_KEY')

            // Should fall back to regex parsing or just return link
            expect(result).toMatchObject({
                link: 'https://maps.google.com/?q=Test',
            })
        })
    })
})
