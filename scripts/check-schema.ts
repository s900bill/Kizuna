
import { supabase } from '../lib/supabase'

async function checkSchema() {
    console.log('Checking itinerary_items schema...')
    const { data, error } = await supabase
        .from('itinerary_items')
        .select('transport_mode')
        .limit(1)

    if (error) {
        console.error('Schema Error:', error.message)
    } else {
        console.log('Schema Check Passed: transport_mode column exists.')
    }
}

checkSchema()
