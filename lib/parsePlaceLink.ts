// Parse Google Maps and other location links to extract place info
import { Alert } from 'react-native'

export interface ParsedPlaceInfo {
    title?: string
    address?: string
    placeId?: string
    location?: {
        lat: number
        lng: number
    }
    type?: 'food' | 'spot' | 'shopping' | 'stay'
    link: string
    isShortUrl?: boolean
}

/**
 * Expand a short URL to get the full URL
 */
export async function expandShortUrl(shortUrl: string): Promise<string> {
    try {
        // Use GET instead of HEAD as some shorteners (like Google's) verify the request method
        // or return a 200 Page with JS redirect for HEAD requests.
        const response = await fetch(shortUrl, {
            method: 'GET',
            redirect: 'follow',
            headers: {
                // Use curl UA to encourage server-side 301/302 redirect instead of JS interstitial
                'User-Agent': 'curl/7.64.1'
            }
        })

        const finalUrl = response.url
        // If the URL already looks like a full maps link, return it
        if (finalUrl.includes('google.com/maps/place')) {
            return finalUrl
        }

        // If URL is still the short one or generic, parse body for JS redirect
        const text = await response.text()


        // 1. Try to find canonical link
        // <link rel="canonical" href="https://www.google.com/maps/place/..." />
        const canonicalMatch = text.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)
        if (canonicalMatch && canonicalMatch[1]) {

            return canonicalMatch[1]
        }

        // 2. Try to find OG URL
        // <meta property="og:url" content="https://www.google.com/maps/place/..." />
        const ogMatch = text.match(/<meta\s+property="og:url"\s+content="([^"]+)"/i)
        if (ogMatch && ogMatch[1]) {

            return ogMatch[1]
        }

        // 3. Fallback: Search for the full URL in the body
        // Match google.com/maps/place or google.com/maps/search
        const match = text.match(/https?:\/\/(www\.)?google\.com\/maps\/[^"'\s\\]+/)
        if (match) {

            return match[0]
        }

        return finalUrl
    } catch (e) {
        console.warn('Error expanding short URL:', e)
        return shortUrl
    }
}

/**
 * Parse a Google Maps link to extract place information via API
 */
export async function parseGoogleMapsLink(url: string, apiKey?: string): Promise<ParsedPlaceInfo | null> {
    if (!url) return null
    let currentUrl = url.trim()

    // 1. Expand standard short URLs
    if (isShortUrl(currentUrl)) {

        currentUrl = await expandShortUrl(currentUrl)

    }

    const result: ParsedPlaceInfo = { link: url }

    // 2. Try to extract Place ID from URL (data param or feature id)
    // Common pattern: data=!4m5!3m4!1s0x...:0x...!8m2...
    // But direct extraction is unreliable without Places API

    // 3. Use Google Places API (Text Search) if Key is available
    if (apiKey) {
        try {


            // Extract 'q' parameter if available, otherwise use the full URL
            let queryForApi = currentUrl
            try {
                const urlObj = new URL(currentUrl)
                const qParam = urlObj.searchParams.get('q')
                if (qParam) {
                    queryForApi = qParam

                }
            } catch (e) {
                // If URL parsing fails, stick to original string
            }


            // Just use textSearch with the URL as query
            const searchEndpoint = 'https://places.googleapis.com/v1/places:searchText'
            const response = await fetch(searchEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Goog-Api-Key': apiKey,
                    'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.primaryType'
                },
                body: JSON.stringify({
                    textQuery: queryForApi
                })
            })



            if (!response.ok) {
                const errorText = await response.text()
                console.error('Google Places API Error Response:', errorText)
                throw new Error(`API request failed with status ${response.status}: ${errorText}`)
            }

            const data = await response.json()


            if (data.places && data.places.length > 0) {
                const place = data.places[0]
                result.title = place.displayName?.text
                result.address = place.formattedAddress
                if (place.location) {
                    result.location = {
                        lat: place.location.latitude,
                        lng: place.location.longitude
                    }
                }

                // Map Google types to our types
                const pType = place.primaryType || ''
                if (pType.includes('restaurant') || pType.includes('food') || pType.includes('cafe')) {
                    result.type = 'food'
                } else if (pType.includes('store') || pType.includes('shopping')) {
                    result.type = 'shopping'
                } else if (pType.includes('lodging') || pType.includes('hotel')) {
                    result.type = 'stay'
                } else {
                    result.type = 'spot'
                }

                return result
            } else {
                console.warn('Google Places API returned no places')
            }
        } catch (e) {
            console.error('Google Places API Error:', e)
        }
    } else {
        console.warn('Google Maps API Key not provided. Falling back to basic regex.')
    }

    // 4. Fallback: Basic Regex extraction (Legacy)
    try {
        // Try to extract place name from URL path
        const placeMatch = currentUrl.match(/\/place\/([^\/\?]+)/)
        if (placeMatch) {
            result.title = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '))
        } else {
            const searchMatch = currentUrl.match(/\/search\/([^\/\?]+)/)
            if (searchMatch) {
                result.title = decodeURIComponent(searchMatch[1].replace(/\+/g, ' '))
            }
        }

        // Guess type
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
    } catch (e) {
        console.error('Regex parsing error', e)
    }

    return result
}

/**
 * Android Share Intent typically sends: "Name\nAddress\nURL"
 * This helper parses that specific payload.
 */
export function parseAndroidShareText(text: string): ParsedPlaceInfo | null {
    if (!text) return null

    // Split by newlines and filter empty
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean)

    // Look for a URL line
    const urlIndex = lines.findIndex(l => isLocationLink(l))

    if (urlIndex === -1) return null // No URL found, valid share? implies text only?

    const url = lines[urlIndex]
    const info: ParsedPlaceInfo = { link: url }

    // Heuristic:
    // If 3 lines and URL is last: 1=Name, 2=Address
    // If 2 lines and URL is last: 1=Name
    // If URL is mixed, we try to grab non-url lines

    const otherLines = lines.filter((_, i) => i !== urlIndex)

    if (otherLines.length > 0) {
        info.title = otherLines[0]
    }

    if (otherLines.length > 1) {
        info.address = otherLines[1]
    }

    return info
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
 * Detect if text contains a location link
 */
export function isLocationLink(text: string): boolean {
    if (!text) return false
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

export function extractInfoFromHtml(html: string): { title?: string, address?: string } {
    // Deprecated - retaining empty implementation if referenced elsewhere but recommending API use
    return {}
}
