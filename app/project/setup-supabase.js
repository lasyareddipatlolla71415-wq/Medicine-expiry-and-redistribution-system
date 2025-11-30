import { createClient } from '@supabase/supabase-js'
import fs from 'fs'

const supabaseUrl = 'https://aefzcagihdneycpqtqfk.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlZnpjYWdpaGRuZXljcHF0cWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODc3NjEsImV4cCI6MjA3NzI2Mzc2MX0.eqzdiHl0XyXZQTYizlag8ApyogyguntgJV5BEQD6TKE'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
  try {
    console.log('Testing Supabase connection...')
    
    // Test connection
    const { data, error } = await supabase.from('users').select('count').limit(1)
    
    if (error) {
      console.log('Connection successful, but tables may not exist yet.')
      console.log('Error:', error.message)
      return false
    } else {
      console.log('✅ Connection successful! Tables exist.')
      return true
    }
  } catch (err) {
    console.error('❌ Connection failed:', err.message)
    return false
  }
}

async function main() {
  const connected = await testConnection()
  
  if (!connected) {
    console.log('\n📝 Next steps:')
    console.log('1. Go to your Supabase dashboard: https://supabase.com/dashboard')
    console.log('2. Select your project')
    console.log('3. Go to SQL Editor')
    console.log('4. Copy and paste the contents of supabase-schema.sql')
    console.log('5. Run the SQL to create your tables')
  } else {
    console.log('\n🎉 Your Supabase backend is ready!')
  }
}

main()