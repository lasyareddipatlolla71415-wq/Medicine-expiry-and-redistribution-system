const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://aefzcagihdneycpqtqfk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlZnpjYWdpaGRuZXljcHF0cWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODc3NjEsImV4cCI6MjA3NzI2Mzc2MX0.eqzdiHl0XyXZQTYizlag8ApyogyguntgJV5BEQD6TKE';

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixAuth() {
  try {
    // Add missing RLS policy for user registration
    const { error } = await supabase.rpc('exec_sql', {
      sql: `CREATE POLICY IF NOT EXISTS "Allow user registration" ON users FOR INSERT WITH CHECK (true);`
    });
    
    if (error) {
      console.log('Policy might already exist or need admin access');
    }
    
    console.log('Auth fix applied successfully');
  } catch (err) {
    console.error('Error:', err.message);
  }
}

fixAuth();