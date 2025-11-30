const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function updateSchema() {
  try {
    console.log('Creating user_sessions table...');
    
    const { error } = await supabase.rpc('exec_sql', {
      sql: `
        -- Create user_sessions table to track login data
        CREATE TABLE IF NOT EXISTS user_sessions (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          email VARCHAR(255) NOT NULL,
          login_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          ip_address INET,
          user_agent TEXT,
          session_duration INTERVAL,
          logout_time TIMESTAMP WITH TIME ZONE
        );

        -- Create indexes
        CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_sessions_email ON user_sessions(email);
        CREATE INDEX IF NOT EXISTS idx_user_sessions_login_time ON user_sessions(login_time);

        -- Enable RLS
        ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

        -- Create policies
        CREATE POLICY "Users can view their own sessions" ON user_sessions
          FOR SELECT USING (auth.uid() = user_id);

        CREATE POLICY "System can insert sessions" ON user_sessions
          FOR INSERT WITH CHECK (true);

        CREATE POLICY "System can update sessions" ON user_sessions
          FOR UPDATE USING (true);
      `
    });

    if (error) {
      console.error('Error updating schema:', error);
    } else {
      console.log('Schema updated successfully!');
    }
  } catch (err) {
    console.error('Error:', err);
  }
}

updateSchema();