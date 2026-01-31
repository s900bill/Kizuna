// Parse Google Maps and other location links to extract place info

export interface ParsedPlaceInfo {
    title?: string
    address?: string
    placeId?: string
    lat?: number
    lng?: number
    type?: 'food' | 'spot' | 'shopping' | 'stay'
    link: string
    isShortUrl?: boolean
}

/**
 * Parse a Google Maps link to extract place information
 * Supports formats:
 * - https://maps.google.com/...
 * - https://www.google.com/maps/...
 * - https://goo.gl/maps/...
 * - https://maps.app.goo.gl/...
 */
export function parseGoogleMapsLink(url: string): ParsedPlaceInfo | null {
    if (!url) return null

    const link = url.trim()

    // Check if it's a Google Maps link
    const isGoogleMaps =
        link.includes('google.com/maps') ||
        link.includes('maps.google.com') ||
        link.includes('goo.gl/maps') ||
        link.includes('maps.app.goo.gl')

    if (!isGoogleMaps) return null

    const result: ParsedPlaceInfo = { link }

    // Check if it's a short URL (can't extract name directly)
    if (link.includes('goo.gl/maps') || link.includes('maps.app.goo.gl')) {
        result.isShortUrl = true
        // For short URLs, we can't extract the name without expanding
        // Just mark it as a valid link
        return result
    }

    try {
        // Try to extract place name from URL
        // Format: /place/Place+Name/ or /place/Place%20Name/
        const placeMatch = link.match(/\/place\/([^\/\?]+)/)
        if (placeMatch) {
            result.title = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '))
        }

        // Try to extract from search query
        // Format: /search/query/ or ?q=query
        if (!result.title) {
            const searchMatch = link.match(/\/search\/([^\/\?]+)/)
            if (searchMatch) {
                result.title = decodeURIComponent(searchMatch[1].replace(/\+/g, ' '))
            }
        }

        if (!result.title) {
            const queryMatch = link.match(/[?&]q=([^&]+)/)
            if (queryMatch) {
                result.title = decodeURIComponent(queryMatch[1].replace(/\+/g, ' '))
            }
        }

        // Try to extract coordinates
        // Format: @lat,lng,zoom or !3d{lat}!4d{lng}
        const coordMatch = link.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
        if (coordMatch) {
            result.lat = parseFloat(coordMatch[1])
            result.lng = parseFloat(coordMatch[2])
        }

        // Alternative coordinate format
        const altCoordMatch = link.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)
        if (altCoordMatch) {
            result.lat = parseFloat(altCoordMatch[1])
            result.lng = parseFloat(altCoordMatch[2])
        }

        // Try to extract place ID
        const placeIdMatch = link.match(/place_id[:=]([A-Za-z0-9_-]+)/)
        if (placeIdMatch) {
            result.placeId = placeIdMatch[1]
        }

        // Try to guess type from keywords in title
        if (result.title) {
            const titleLower = result.title.toLowerCase()
            if (titleLower.match(/restaurant|ramen|sushi|cafe|coffee|麺|ラーメン|寿司|レストラン|カフェ|食堂|居酒屋|焼肉|うどん|そば/)) {
                result.type = 'food'
            } else if (titleLower.match(/hotel|hostel|inn|ryokan|ホテル|旅館|民宿|ゲストハウス/)) {
                result.type = 'stay'
            } else if (titleLower.match(/mall|shop|store|market|outlet|百貨|商店|モール|マート|ドラッグ|薬局/)) {
                result.type = 'shopping'
            } else {
                result.type = 'spot'
            }
        }

        return result
    } catch (e) {
        console.error('Error parsing Google Maps link:', e)
        return { link }
    }
}

/**
 * Try to expand a short Google Maps URL by following redirects
 * Note: This requires a backend or proxy to work due to CORS
 */
export async function expandShortUrl(shortUrl: string): Promise<string | null> {
    try {
        // Use HEAD request to get redirect location
        const response = await fetch(shortUrl, {
            method: 'HEAD',
            redirect: 'follow'
        })
        return response.url
    } catch (e) {
        console.error('Error expanding short URL:', e)
        return null
    }
}

/**
 * Check if a string is a valid URL
 */
export function isValidUrl(str: string): boolean {
    try {
        new URL(str)
        return true
    } catch {
        return false
    }
}

/**
 * Detect if clipboard content is a location link
 */
export function isLocationLink(text: string): boolean {
    if (!text || !isValidUrl(text)) return false

    return (
        text.includes('google.com/maps') ||
        text.includes('maps.google.com') ||
        text.includes('goo.gl/maps') ||
        text.includes('maps.app.goo.gl')
    )
}

/**
 * Check if URL is a short URL that needs expansion
 */
export function isShortUrl(url: string): boolean {
    return url.includes('goo.gl/maps') || url.includes('maps.app.goo.gl')
}
