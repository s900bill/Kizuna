/**
 * Verify Supabase Database Schema
 * 
 * This script checks if all required tables exist and are accessible.
 * Run this after executing SQL migrations to ensure everything is set up correctly.
 * 
 * Usage: npm run verify-schema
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
  console.error('Please create .env.local with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  console.error('See .env.example for reference')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

const REQUIRED_TABLES = [
  'users',
  'trips',
  'trip_days',
  'trip_members',
  'itinerary_items',
  'saved_places',
  'expenses',
  'phrases'
]

async function verifyTable(tableName: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(0)

    if (error) {
      console.error(`❌ Table "${tableName}" check failed:`, error.message)
      return false
    }

    console.log(`✅ Table "${tableName}" exists and is accessible`)
    return true
  } catch (error) {
    console.error(`❌ Table "${tableName}" error:`, error)
    return false
  }
}

async function verifySchema() {
  console.log('🔍 Verifying Supabase Database Schema...\n')

  const results = await Promise.all(
    REQUIRED_TABLES.map(table => verifyTable(table))
  )

  const allSuccess = results.every(result => result)

  console.log('\n' + '='.repeat(50))

  if (allSuccess) {
    console.log('✅ All tables verified successfully!')
    console.log('\nYou can now run: npm run import-trip')
    process.exit(0)
  } else {
    console.log('❌ Some tables are missing or inaccessible')
    console.log('\nPlease run the SQL migrations in Supabase Dashboard:')
    console.log('1. Open your Supabase Dashboard > SQL Editor')
    console.log('2. Execute supabase/migrations/001_initial_schema.sql')
    console.log('3. Execute supabase/migrations/002_enable_rls.sql')
    console.log('4. Run this script again')
    process.exit(1)
  }
}

verifySchema()
