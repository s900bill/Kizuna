/**
 * Import Trip Data from JSON to Supabase
 * 
 * This script migrates existing trip.json data to the Supabase database.
 * It handles the conversion from the flat JSON structure to the normalized database schema.
 * 
 * Usage: npm run import-trip
 * 
 * Prerequisites:
 * 1. Create .env.local with Supabase credentials
 * 2. Run SQL migrations (001_initial_schema.sql, 002_enable_rls.sql)
 * 3. Place your trip.json file in the project root
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { join } from 'path'
import 'dotenv/config'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing environment variables!')
    console.error('Please create .env.local with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Types matching the JSON structure
interface TripJSON {
    name: string
    startDate?: string
    endDate?: string
    coverImage?: string
    settings?: {
        dietary_preferences?: string[]
        currency_base?: string
        accessibility_mode?: boolean
    }
    days: DayJSON[]
    lists?: SavedPlaceJSON[]
}

interface DayJSON {
    title: string
    date?: string
    plans: PlanJSON[]
}

interface PlanJSON {
    time?: string
    title: string
    slot?: string
    type?: string
    location?: string
    link?: string
    tags?: string[]
    costJPY?: number
    planGroup?: 'A' | 'B'
    booking?: string
    notes?: string
}

interface SavedPlaceJSON {
    name: string
    type?: string
    link?: string
    tags?: string[]
    notes?: string
}

/**
 * Parse Google Maps URL to extract lat/lng coordinates
 */
function parseGoogleMapsUrl(url: string): { lat: number; lng: number } | null {
    if (!url) return null

    // Try to match destination parameter with coordinates
    // Format: destination=33.5904,130.4017
    const destRegex = /destination=([-\d.]+),([-\d.]+)/
    const destMatch = url.match(destRegex)
    if (destMatch) {
        return {
            lat: parseFloat(destMatch[1]),
            lng: parseFloat(destMatch[2])
        }
    }

    // Try to match @coordinates format
    // Format: @33.5904,130.4017
    const atRegex = /@([-\d.]+),([-\d.]+)/
    const atMatch = url.match(atRegex)
    if (atMatch) {
        return {
            lat: parseFloat(atMatch[1]),
            lng: parseFloat(atMatch[2])
        }
    }

    return null
}

/**
 * Parse time string to extract start and end times
 */
function parseTime(timeStr?: string): { start: string | null; end: string | null } {
    if (!timeStr) return { start: null, end: null }

    // Format: "09:30-10:30" or "09:30"
    const rangeMatch = timeStr.match(/(\d{2}:\d{2})-(\d{2}:\d{2})/)
    if (rangeMatch) {
        return { start: rangeMatch[1], end: rangeMatch[2] }
    }

    const singleMatch = timeStr.match(/(\d{2}:\d{2})/)
    if (singleMatch) {
        return { start: singleMatch[1], end: null }
    }

    return { start: null, end: null }
}

/**
 * Convert booking string to status enum
 */
function parseBookingStatus(booking?: string): 'none' | 'booked' | 'pending' {
    if (!booking) return 'none'
    const lower = booking.toLowerCase()
    if (lower.includes('已訂') || lower.includes('booked')) return 'booked'
    if (lower.includes('待訂') || lower.includes('pending')) return 'pending'
    return 'none'
}

async function importTrip() {
    try {
        console.log('📦 Reading trip.json...\n')

        const tripJsonPath = join(process.cwd(), 'trip.json')
        const tripData: TripJSON = JSON.parse(readFileSync(tripJsonPath, 'utf-8'))

        console.log(`📝 Importing trip: ${tripData.name}`)
        console.log(`📅 Days: ${tripData.days.length}`)
        console.log('')

        // Step 1: Create Trip
        console.log('1️⃣  Creating trip record...')
        const { data: trip, error: tripError } = await supabase
            .from('trips')
            .insert({
                name: tripData.name,
                start_date: tripData.startDate || null,
                end_date: tripData.endDate || null,
                cover_image: tripData.coverImage || null,
                settings: tripData.settings || {}
            })
            .select()
            .single()

        if (tripError || !trip) {
            throw new Error(`Failed to create trip: ${tripError?.message}`)
        }

        console.log(`   ✅ Trip created: ${trip.id}`)
        console.log(`   🔑 Invite code: ${trip.invite_code}`)
        console.log('')

        // Step 2: Import Days and Itinerary Items
        console.log('2️⃣  Importing days and itinerary items...')

        for (const [dayIndex, day] of tripData.days.entries()) {
            // Create Trip Day
            const { data: tripDay, error: dayError } = await supabase
                .from('trip_days')
                .insert({
                    trip_id: trip.id,
                    day_index: dayIndex + 1,
                    date: day.date || null,
                    title: day.title
                })
                .select()
                .single()

            if (dayError || !tripDay) {
                console.error(`   ❌ Failed to create day ${dayIndex + 1}: ${dayError?.message}`)
                continue
            }

            console.log(`   📅 Day ${dayIndex + 1}: ${day.title}`)

            // Create Itinerary Items for this day
            for (const plan of day.plans) {
                const { start, end } = parseTime(plan.time)
                const coords = parseGoogleMapsUrl(plan.link || '')

                const { error: itemError } = await supabase
                    .from('itinerary_items')
                    .insert({
                        trip_id: trip.id,
                        day_id: tripDay.id,
                        start_time: start,
                        end_time: end,
                        title: plan.title,
                        subtitle: plan.slot || null,
                        type: plan.type || null,
                        location_name: plan.location || null,
                        lat: coords?.lat || null,
                        lng: coords?.lng || null,
                        plan_group: plan.planGroup || null,
                        tags: plan.tags || [],
                        cost_estimate: plan.costJPY || null,
                        link: plan.link || null,
                        booking_status: parseBookingStatus(plan.booking),
                        notes: plan.notes || null
                    })

                if (itemError) {
                    console.error(`      ❌ Failed to import: ${plan.title}`)
                    console.error(`         Error: ${itemError.message}`)
                } else {
                    console.log(`      ✅ ${plan.title}`)
                }
            }
        }

        console.log('')

        // Step 3: Import Saved Places (Lists)
        if (tripData.lists && tripData.lists.length > 0) {
            console.log('3️⃣  Importing saved places (口袋名單)...')

            for (const place of tripData.lists) {
                const { error: placeError } = await supabase
                    .from('saved_places')
                    .insert({
                        trip_id: trip.id,
                        name: place.name,
                        type: place.type || null,
                        link: place.link || null,
                        tags: place.tags || [],
                        notes: place.notes || null
                    })

                if (placeError) {
                    console.error(`   ❌ Failed to import: ${place.name}`)
                } else {
                    console.log(`   ✅ ${place.name}`)
                }
            }

            console.log('')
        }

        // Summary
        console.log('='.repeat(50))
        console.log('✅ Import completed successfully!')
        console.log('')
        console.log(`Trip ID: ${trip.id}`)
        console.log(`Invite Code: ${trip.invite_code}`)
        console.log('')
        console.log('Next steps:')
        console.log('1. Verify data in Supabase Dashboard > Table Editor')
        console.log('2. Create user accounts and add them as trip members')
        console.log('3. Test RLS policies by logging in as different users')

    } catch (error) {
        console.error('❌ Import failed:', error)
        process.exit(1)
    }
}

importTrip()
