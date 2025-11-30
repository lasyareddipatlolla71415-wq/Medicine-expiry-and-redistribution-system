import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type User = {
  id: string;
  email: string;
};

type Profile = {
  id: string;
  full_name: string;
  user_type: 'donor' | 'recipient' | 'ngo' | 'recycler';
  phone?: string;
  address?: string;
  language_preference: string;
  verified: boolean;
  points: number;
  created_at: string;
};

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, profileData: Partial<Profile>) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  addPoints: (points: number) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      // Check for existing session in localStorage
      const currentUser = localStorage.getItem('currentUser');
      if (currentUser) {
        const user = JSON.parse(currentUser);
        setUser({ id: user.id, email: user.email });
        setProfile({
          id: user.id,
          full_name: user.full_name || user.email.split('@')[0],
          user_type: user.user_type || 'recipient',
          phone: user.phone,
          address: user.address,
          language_preference: user.language_preference || 'en',
          verified: false,
          points: 0,
          created_at: user.created_at || new Date().toISOString()
        });
      }
      setLoading(false);
    };
    checkAuth();
  }, []);



  const signUp = async (email: string, password: string, profileData: Partial<Profile>) => {
    try {
      // Check if user already exists in localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      if (users.find((u: any) => u.email === email)) {
        throw new Error('User already exists');
      }
      
      const newUser = {
        id: Date.now().toString(),
        email,
        password,
        ...profileData
      };
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      // Set current session
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      
      setUser({ id: newUser.id, email });
      setProfile({
        id: newUser.id,
        full_name: profileData.full_name || email.split('@')[0],
        user_type: profileData.user_type || 'recipient',
        phone: profileData.phone,
        address: profileData.address,
        language_preference: profileData.language_preference || 'en',
        verified: false,
        points: 0,
        created_at: new Date().toISOString()
      });
    } catch (error: any) {
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Check localStorage for user
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find((u: any) => u.email === email && u.password === password);
      
      if (!user) {
        throw new Error('Invalid email or password');
      }
      
      // Set current session
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      setUser({ id: user.id, email: user.email });
      setProfile({
        id: user.id,
        full_name: user.full_name || email.split('@')[0],
        user_type: user.user_type || 'recipient',
        phone: user.phone,
        address: user.address,
        language_preference: user.language_preference || 'en',
        verified: false,
        points: 0,
        created_at: new Date().toISOString()
      });
    } catch (error: any) {
      throw error;
    }
  };

  const signOut = async () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userProfile');
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    // Mock implementation
  };

  const addPoints = (points: number) => {
    if (profile) {
      const newPoints = Math.max(0, profile.points + points); // Ensure points don't go below 0
      const updatedProfile = {
        ...profile,
        points: newPoints
      };
      setProfile(updatedProfile);
      
      // Update in localStorage for persistence
      localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
      
      // Also update the current user in localStorage
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const updatedUser = { ...currentUser, points: newPoints };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut, refreshProfile, addPoints }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}