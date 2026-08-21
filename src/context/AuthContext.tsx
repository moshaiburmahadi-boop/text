import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile } from '../types';
import { dataService, subscribeToDataChanges } from '../lib/dataService';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  currentUser: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { name: string; username: string; email: string; pass: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchUser: (profileId: string) => Promise<void>;
  updateCurrentProfile: (updates: Partial<Profile>) => Promise<void>;
  availableProfiles: Profile[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [availableProfiles, setAvailableProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = async () => {
    try {
      const profiles = await dataService.getProfiles();
      setAvailableProfiles(profiles);

      const savedUserId = localStorage.getItem('onyx_current_user_id');
      const active = profiles.find(p => p.id === savedUserId) || profiles[0] || null;
      setCurrentUser(active);
    } catch (err) {
      console.error('Failed to load user auth context', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToDataChanges(() => {
      loadData();
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, _pass: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password: _pass });
        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }
        if (data.user) {
          const profile = await dataService.getProfileById(data.user.id);
          if (profile) {
            setCurrentUser(profile);
            localStorage.setItem('onyx_current_user_id', profile.id);
            setIsLoading(false);
            return { success: true };
          }
        }
      }

      // Local fallback auth
      const profiles = await dataService.getProfiles();
      // Match by username or first part of email or default to first profile
      const usernameCandidate = email.split('@')[0].toLowerCase();
      const matched = profiles.find(p => 
        p.username.toLowerCase() === usernameCandidate || 
        p.displayName.toLowerCase().includes(usernameCandidate)
      ) || profiles[0];

      if (matched) {
        setCurrentUser(matched);
        localStorage.setItem('onyx_current_user_id', matched.id);
        setIsLoading(false);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, error: 'Incorrect email or password.' };
    } catch (e: unknown) {
      setIsLoading(false);
      const msg = e instanceof Error ? e.message : 'Authentication failed';
      return { success: false, error: msg };
    }
  };

  const register = async (data: { name: string; username: string; email: string; pass: string }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      const cleanUsername = data.username.replace('@', '').trim().toLowerCase();
      const existing = await dataService.getProfileByUsername(cleanUsername);
      if (existing) {
        setIsLoading(false);
        return { success: false, error: 'This username is already taken.' };
      }

      if (isSupabaseConfigured && supabase) {
        const { data: authData, error } = await supabase.auth.signUp({
          email: data.email,
          password: data.pass,
          options: {
            data: {
              name: data.name.trim(),
              username: cleanUsername,
            },
          },
        });
        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }
        if (authData.user) {
          const newProfile: Profile = {
            id: authData.user.id,
            username: cleanUsername,
            displayName: data.name.trim(),
            bio: 'Hey there, I just joined Onyx.',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
            bannerUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
            isVerified: false,
            followingCount: 0,
            followersCount: 0,
            postsCount: 0,
            isOnline: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          setCurrentUser(newProfile);
          localStorage.setItem('onyx_current_user_id', newProfile.id);
          setIsLoading(false);
          return { success: true };
        }
      }

      // Local Registration
      const newProfile: Profile = {
        id: `user-${Date.now()}`,
        username: cleanUsername,
        displayName: data.name.trim(),
        bio: 'Designing digital realities on Onyx.',
        avatarUrl: `https://images.unsplash.com/photo-${1534528741775 + (Math.floor(Math.random() * 1000))}?auto=format&fit=crop&w=400&q=80`,
        bannerUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
        isVerified: false,
        followingCount: 0,
        followersCount: 0,
        postsCount: 0,
        isOnline: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const profiles = await dataService.getProfiles();
      const updatedList = [...profiles, newProfile];
      localStorage.setItem('onyx_profiles_v1', JSON.stringify(updatedList));
      setCurrentUser(newProfile);
      localStorage.setItem('onyx_current_user_id', newProfile.id);
      setIsLoading(false);
      return { success: true };
    } catch (e: unknown) {
      setIsLoading(false);
      const msg = e instanceof Error ? e.message : 'Registration failed';
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    // Switch to guest view or first seeded profile
    const profiles = await dataService.getProfiles();
    const guest = profiles[0] || null;
    setCurrentUser(guest);
    if (guest) localStorage.setItem('onyx_current_user_id', guest.id);
  };

  const switchUser = async (profileId: string) => {
    const profile = availableProfiles.find(p => p.id === profileId);
    if (profile) {
      setCurrentUser(profile);
      localStorage.setItem('onyx_current_user_id', profile.id);
    }
  };

  const updateCurrentProfile = async (updates: Partial<Profile>) => {
    if (!currentUser) return;
    const updated = await dataService.updateProfile(currentUser.id, updates);
    setCurrentUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        isLoading,
        login,
        register,
        logout,
        switchUser,
        updateCurrentProfile,
        availableProfiles,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
