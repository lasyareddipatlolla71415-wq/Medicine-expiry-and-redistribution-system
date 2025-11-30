import { useState } from 'react';
import { Dashboard } from './Dashboard';

// Demo user data
const demoUser = {
  id: 'demo-user-123',
  email: 'demo@medguardians.com',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  aud: 'authenticated',
  role: 'authenticated'
};

const demoProfile = {
  id: 'demo-user-123',
  full_name: 'Demo User',
  user_type: 'donor' as const,
  language_preference: 'en',
  verified: true,
  points: 150,
  created_at: new Date().toISOString()
};

// Mock AuthContext for demo
const DemoAuthContext = {
  user: demoUser,
  profile: demoProfile,
  loading: false,
  signUp: async () => {},
  signIn: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {}
};

export function DemoApp() {
  return (
    <div>
      {/* Inject demo auth context */}
      <Dashboard />
    </div>
  );
}