import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile, UserRole, VolunteerProfile, NgoProfile } from '../types';
import { dataService } from '../services/dataService';
import { localDb } from '../lib/localDatabase';

interface AuthContextType {
  user: UserProfile | null;
  volunteerProfile: VolunteerProfile | null;
  ngoProfile: NgoProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLocalDb: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signup: (params: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    organizationName?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (roleForNewUser?: UserRole) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: (roleForNewUser?: UserRole) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  logout: () => Promise<void>;
  switchDemoUser: (role: UserRole, email?: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'vc_auth_session_user_v2';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [volunteerProfile, setVolunteerProfile] = useState<VolunteerProfile | null>(null);
  const [ngoProfile, setNgoProfile] = useState<NgoProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load existing session on initial load
  useEffect(() => {
    async function initAuth() {
      setIsLoading(true);

      const savedUser = localStorage.getItem(AUTH_STORAGE_KEY);
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          const fullData = await dataService.getProfile(parsed.id);
          if (fullData) {
            setUser(fullData.profile);
            setVolunteerProfile(fullData.volunteer || null);
            setNgoProfile(fullData.ngo || null);
          } else {
            setUser(parsed);
          }
        } catch (e) {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    }

    initAuth();
  }, []);

  const refreshProfile = async () => {
    if (!user) return;
    const fullData = await dataService.getProfile(user.id);
    if (fullData) {
      setUser(fullData.profile);
      setVolunteerProfile(fullData.volunteer || null);
      setNgoProfile(fullData.ngo || null);
    }
  };

  const login = async (email: string, _pass: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const existing = localDb.findProfileByEmail(cleanEmail);

    if (existing) {
      const fullData = await dataService.getProfile(existing.id);
      if (fullData) {
        setUser(fullData.profile);
        setVolunteerProfile(fullData.volunteer || null);
        setNgoProfile(fullData.ngo || null);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(fullData.profile));
        setIsLoading(false);
        return { success: true };
      }
    }

    // Known demo profiles shortcut
    let matchedId = 'user-vol-1';
    if (cleanEmail.includes('greenroots') || cleanEmail.includes('ngo')) {
      matchedId = 'user-ngo-1';
    } else if (cleanEmail.includes('helpinghands')) {
      matchedId = 'user-ngo-2';
    } else if (cleanEmail.includes('communitycare')) {
      matchedId = 'user-ngo-3';
    }

    const demoData = await dataService.getProfile(matchedId);
    if (demoData) {
      setUser(demoData.profile);
      setVolunteerProfile(demoData.volunteer || null);
      setNgoProfile(demoData.ngo || null);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoData.profile));
      setIsLoading(false);
      return { success: true };
    }

    setIsLoading(false);
    return { success: false, error: 'Invalid email or password' };
  };

  const signup = async (params: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    organizationName?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    try {
      const cleanEmail = params.email.trim().toLowerCase();
      const existing = localDb.findProfileByEmail(cleanEmail);
      if (existing) {
        setIsLoading(false);
        return { success: false, error: 'An account with this email address already exists.' };
      }

      const created = localDb.createProfile({
        fullName: params.fullName,
        email: cleanEmail,
        role: params.role,
        organizationName: params.organizationName,
      });

      setUser(created.profile);
      setVolunteerProfile(created.volunteer || null);
      setNgoProfile(created.ngo || null);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(created.profile));
      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'Signup failed' };
    }
  };

  const loginWithGoogle = async (roleForNewUser: UserRole = 'VOLUNTEER'): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    
    // Seamless Instant Google Account Simulation with realistic local identity
    const googleId = `user-google-${Date.now().toString(36)}`;
    const googleProfile = localDb.createProfile({
      fullName: 'Google Authenticated User',
      email: `user.${Math.random().toString(36).substring(2, 6)}@gmail.com`,
      role: roleForNewUser,
      organizationName: roleForNewUser === 'NGO' ? 'Community Impact Foundation' : undefined,
    });

    setUser(googleProfile.profile);
    setVolunteerProfile(googleProfile.volunteer || null);
    setNgoProfile(googleProfile.ngo || null);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(googleProfile.profile));
    setIsLoading(false);
    return { success: true };
  };

  const signInWithGoogle = loginWithGoogle;

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string; message?: string }> => {
    return {
      success: true,
      message: `Password reset link simulated and generated for ${email}. Check your inbox.`,
    };
  };

  const logout = async () => {
    setUser(null);
    setVolunteerProfile(null);
    setNgoProfile(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const switchDemoUser = async (role: UserRole, email: string = '') => {
    setIsLoading(true);
    let targetId = 'user-vol-1';
    if (role === 'NGO') {
      if (email.includes('helpinghands')) targetId = 'user-ngo-2';
      else if (email.includes('communitycare')) targetId = 'user-ngo-3';
      else targetId = 'user-ngo-1';
    } else {
      targetId = 'user-vol-1';
    }

    const fullData = await dataService.getProfile(targetId);
    if (fullData) {
      setUser(fullData.profile);
      setVolunteerProfile(fullData.volunteer || null);
      setNgoProfile(fullData.ngo || null);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(fullData.profile));
    }
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        volunteerProfile,
        ngoProfile,
        role: user?.role || null,
        isAuthenticated: user !== null,
        isLoading,
        isLocalDb: true,
        login,
        signup,
        loginWithGoogle,
        signInWithGoogle,
        resetPassword,
        logout,
        switchDemoUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
