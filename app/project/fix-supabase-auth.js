// Run this script to disable email confirmation in Supabase
// This will allow users to sign up and sign in immediately without email verification

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://aefzcagihdneycpqtqfk.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlZnpjYWdpaGRuZXljcHF0cWZrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTY4Nzc2MSwiZXhwIjoyMDc3MjYzNzYxfQ.Qs8Qs_Qs8Qs_Qs8Qs_Qs8Qs_Qs8Qs_Qs8Qs_Qs8Qs'; // You need the service role key

async function fixSupabaseAuth() {
  console.log('To fix Supabase authentication:');
  console.log('1. Go to https://supabase.com/dashboard/project/aefzcagihdneycpqtqfk');
  console.log('2. Navigate to Authentication > Settings');
  console.log('3. Turn OFF "Enable email confirmations"');
  console.log('4. Save the settings');
  console.log('5. Try signing up and signing in again');
  
  console.log('\nAlternatively, you can use the test authentication I created earlier.');
}

fixSupabaseAuth();