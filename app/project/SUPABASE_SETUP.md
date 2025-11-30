# Supabase Setup Guide

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login and create a new project
3. Wait for the project to be ready (usually takes 2-3 minutes)

## 2. Get Your Credentials

1. Go to Project Settings > API
2. Copy your Project URL and anon/public key
3. Update the `.env` file with your credentials:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 3. Set Up Database Schema

1. Go to SQL Editor in your Supabase dashboard
2. Copy and paste the contents of `supabase-schema.sql`
3. Run the SQL to create all tables and policies

## 4. Configure Authentication

1. Go to Authentication > Settings
2. Enable Email authentication
3. Optionally configure other providers (Google, GitHub, etc.)

## 5. Install Dependencies and Run

```bash
# Install frontend dependencies
npm install

# Start the development server
npm run dev
```

## 6. Test the Connection

The app should now work without the backend server. All API calls will go directly to Supabase.

## Key Changes Made

- ✅ Removed MongoDB dependency
- ✅ Added Supabase client
- ✅ Created type-safe database schema
- ✅ Implemented authentication with Supabase Auth
- ✅ Created service layer for all API operations
- ✅ Removed proxy configuration from Vite
- ✅ Added Row Level Security policies

## Benefits of Supabase

- 🚀 No backend server needed
- 🔐 Built-in authentication
- 📊 Real-time subscriptions
- 🛡️ Row Level Security
- 📈 Auto-scaling
- 🌐 Global CDN
- 📱 Works great with mobile apps