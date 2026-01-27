/**
 * Assign Current User to Fukuoka Trip
 * 
 * This script adds the first registered user as owner of the imported Fukuoka trip.
 * Run this once to fix the missing trip_members relationship.
 * 
 * Usage: npm run assign-user-to-trip
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { join } from 'path'

// Load environment variables from .env.local
config({ path: join(process.cwd(), '.env.local') })

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing environment variables!')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function assignUserToTrip() {
    try {
        console.log('🔍 Finding Fukuoka trip...\n')

        // Find the Fukuoka trip
        const { data: trip, error: tripError } = await supabase
            .from('trips')
            .select('*')
            .ilike('name', '%福岡%')
            .single()

        if (tripError || !trip) {
            throw new Error('Fukuoka trip not found. Make sure you ran import-trip first.')
        }

        console.log(`✅ Found trip: ${trip.name}`)
        console.log(`   ID: ${trip.id}`)
        console.log(`   Invite Code: ${trip.invite_code}`)
        console.log('')

        // Get the first user (should be you)
        console.log('🔍 Finding user...\n')
        const { data: users, error: userError } = await supabase
            .from('users')
            .select('*')
            .limit(1)

        if (userError || !users || users.length === 0) {
            throw new Error('No users found. Please sign up in the app first.')
        }

        const user = users[0]
        console.log(`✅ Found user: ${user.display_name || user.email}`)
        console.log(`   ID: ${user.id}`)
        console.log('')

        // Check if already a member
        const { data: existingMember } = await supabase
            .from('trip_members')
            .select('*')
            .eq('trip_id', trip.id)
            .eq('user_id', user.id)
            .single()

        if (existingMember) {
            console.log('ℹ️  User is already a member of this trip!')
            console.log(`   Role: ${existingMember.role}`)
            return
        }

        // Add user as owner
        console.log('➕ Adding user as trip owner...\n')
        const { error: memberError } = await supabase
            .from('trip_members')
            .insert({
                trip_id: trip.id,
                user_id: user.id,
                role: 'owner'
            })

        if (memberError) {
            throw memberError
        }

        console.log('='.repeat(50))
        console.log('✅ Success! User added to trip as owner')
        console.log('')
        console.log('Next steps:')
        console.log('1. Reload the app in Expo Go')
        console.log('2. You should now see the Fukuoka trip in your trip list')
        console.log('3. Click on it to view details')

    } catch (error) {
        console.error('❌ Failed:', error)
        process.exit(1)
    }
}

assignUserToTrip()
