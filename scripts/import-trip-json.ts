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
import { config } from 'dotenv'

// Load environment variables from .env.local
config({ path: join(process.cwd(), '.env.local') })

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing environment variables!')
    console.error('Please create .env.local with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

//  Types matching the actual JSON structure
interface TripJSON {
    meta: {
        destination?: string
        title: string
        dateRange?: {
            start: string
            end: string
        }
        foodLimit?: any
        [key: string]: any
    }
    days: DayJSON[]
    lists?: {
        restaurants?: SavedPlaceJSON[]
        [key: string]: any
    }
}

interface DayJSON {
    day: number
    date: string
    title: string
    plans: {
        A?: PlanJSON[]
        B?: PlanJSON[]
    }
}

interface PlanJSON {
    timeStart?: string
    timeEnd?: string
    slot?: string
    type?: string
    name: string
    link?: string
    area?: string
    transport?: string
    costJPY?: number
    booking?: string
    notes?: string
    backup?: string
    tags?: string[]
}

interface SavedPlaceJSON {
    name: string
    type?: string
    link?: string
    tags?: string[]
    notes?: string
    [key: string]: any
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
 * Convert booking string to status enum
 */
function parseBookingStatus(booking?: string): 'none' | 'booked' | 'pending' {
    if (!booking) return 'none'
    const lower = booking.toLowerCase()
    if (lower.includes('已訂') || lower.includes('booked') || lower.includes('booking id')) return 'booked'
    if (lower.includes('待訂') || lower.includes('pending') || lower.includes('需預約')) return 'pending'
    return 'none'
}

async function importTrip() {
    try {
        console.log('📦 Reading trip.json...\n')

        const tripJsonPath = join(process.cwd(), 'trip.json')
        const tripData: TripJSON = JSON.parse(readFileSync(tripJsonPath, 'utf-8'))

        const tripName = tripData.meta?.title || tripData.meta?.destination || 'Untitled Trip'
        const startDate = tripData.meta?.dateRange?.start || null
        const endDate = tripData.meta?.dateRange?.end || null

        console.log(`📝 Importing trip: ${tripName}`)
        console.log(`📅 Days: ${tripData.days.length}`)
        console.log(`📅 Date Range: ${startDate} ~ ${endDate}`)
        console.log('')

        // Step 1: Create Trip
        console.log('1️⃣  Creating trip record...')
        const { data: trip, error: tripError } = await supabase
            .from('trips')
            .insert({
                name: tripName,
                start_date: startDate,
                end_date: endDate,
                settings: {
                    dietary_preferences: tripData.meta?.foodLimit?.noRawFood ? ['不吃生食'] : [],
                    currency_base: 'JPY'
                }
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

        for (const day of tripData.days) {
            // Create Trip Day
            const { data: tripDay, error: dayError } = await supabase
                .from('trip_days')
                .insert({
                    trip_id: trip.id,
                    day_index: day.day,
                    date: day.date || null,
                    title: day.title
                })
                .select()
                .single()

            if (dayError || !tripDay) {
                console.error(`   ❌ Failed to create day ${day.day}: ${dayError?.message}`)
                continue
            }

            console.log(`   📅 Day ${day.day}: ${day.title}`)

            // Import Plan A items
            const plansA = day.plans.A || []
            for (const plan of plansA) {
                const coords = parseGoogleMapsUrl(plan.link || '')

                const { error: itemError } = await supabase
                    .from('itinerary_items')
                    .insert({
                        trip_id: trip.id,
                        day_id: tripDay.id,
                        start_time: plan.timeStart || null,
                        end_time: plan.timeEnd || null,
                        title: plan.name,
                        subtitle: plan.slot || null,
                        type: plan.type || null,
                        location_name: plan.area || null,
                        lat: coords?.lat || null,
                        lng: coords?.lng || null,
                        plan_group: 'A',
                        tags: plan.tags || [],
                        cost_estimate: plan.costJPY || null,
                        link: plan.link || null,
                        booking_status: parseBookingStatus(plan.booking),
                        notes: [plan.notes, plan.backup].filter(Boolean).join(' | ')
                    })

                if (itemError) {
                    console.error(`      ❌ Failed to import: ${plan.name}`)
                    console.error(`         Error: ${itemError.message}`)
                } else {
                    console.log(`      ✅ ${plan.name}`)
                }
            }

            // Import Plan B items (if exist)
            const plansB = day.plans.B || []
            for (const plan of plansB) {
                const coords = parseGoogleMapsUrl(plan.link || '')

                const { error: itemError } = await supabase
                    .from('itinerary_items')
                    .insert({
                        trip_id: trip.id,
                        day_id: tripDay.id,
                        start_time: plan.timeStart || null,
                        end_time: plan.timeEnd || null,
                        title: plan.name,
                        subtitle: plan.slot || null,
                        type: plan.type || null,
                        location_name: plan.area || null,
                        lat: coords?.lat || null,
                        lng: coords?.lng || null,
                        plan_group: 'B',
                        tags: plan.tags || [],
                        cost_estimate: plan.costJPY || null,
                        link: plan.link || null,
                        booking_status: parseBookingStatus(plan.booking),
                        notes: [plan.notes, plan.backup].filter(Boolean).join(' | ')
                    })

                if (itemError) {
                    console.error(`      ❌ [Plan B] Failed to import: ${plan.name}`)
                } else {
                    console.log(`      ✅ [Plan B] ${plan.name}`)
                }
            }
        }

        console.log('')

        // Step 3: Import Saved Places (Lists)
        if (tripData.lists) {
            console.log('3️⃣  Importing saved places (口袋名單)...')

            // Import all lists (restaurants, etc.)
            for (const [category, items] of Object.entries(tripData.lists)) {
                if (!Array.isArray(items)) continue

                console.log(`   📁 Category: ${category}`)

                for (const place of items as SavedPlaceJSON[]) {
                    const { error: placeError } = await supabase
                        .from('saved_places')
                        .insert({
                            trip_id: trip.id,
                            name: place.name,
                            type: place.type || category,
                            link: place.link || null,
                            tags: place.tags || [],
                            notes: place.notes || null
                        })

                    if (placeError) {
                        console.error(`      ❌ Failed to import: ${place.name}`)
                    } else {
                        console.log(`      ✅ ${place.name}`)
                    }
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
