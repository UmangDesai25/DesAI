'use client';

import { useState, useEffect, useMemo, useRef, useContext } from 'react';
import { BackendContext } from '../provider';
import { useTheme } from 'next-themes';
import { User as SupabaseUser } from '@supabase/supabase-js';

export interface User extends SupabaseUser {
  id: string; // Map uid to id for consistency with Prisma
  profile?: any | null; // Placeholder for additional profile data
  publicKey?: string;
  image?: string;
  name?: string;
  credits?: number;
  points?: number;
  subscriptionTier?: string;
  billingAddress?: any;
  paymentMethodDetails?: any;
  paymentPin?: string | null;
  paymentMethodSet?: boolean;
  hasCreditLine?: boolean;
  creditLineLimit?: number;
  country?: string;
  isExpert?: boolean;
  expertBio?: string;
}

export function useUser() {
  const context = useContext(BackendContext);
  const { setTheme } = useTheme();
  
  const [userState, setUserState] = useState<User | null>(null);
  const [isUserLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const supabase = context?.supabase;
  const lastThemeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!supabase) return;

    const fetchProfile = async (sUser: SupabaseUser) => {
      const { data: profile, error: pError } = await supabase
        .from('User')
        .select('*')
        .eq('id', sUser.id)
        .single();

      if (pError && pError.code === 'PGRST116') {
        // Create profile if missing
        const { data: newProfile, error: cError } = await supabase
          .from('User')
          .insert({
            id: sUser.id,
            email: sUser.email,
            name: sUser.user_metadata?.full_name || sUser.email?.split('@')[0],
            image: sUser.user_metadata?.avatar_url,
          })
          .select()
          .single();
        
        if (cError) {
          console.error("Profile creation error:", cError);
        } else {
          return newProfile;
        }
      }
      return profile;
    };

    const handleAuthChange = async (sUser: SupabaseUser | null) => {
      if (sUser) {
        const profile = await fetchProfile(sUser);
        const mappedUser = {
          ...sUser,
          id: sUser.id,
          ...profile,
          profile // for backward compatibility
        };
        setUserState(mappedUser);

        if (profile?.theme && profile.theme !== lastThemeRef.current) {
          setTheme(profile.theme);
          lastThemeRef.current = profile.theme;
        }
      } else {
        setUserState(null);
      }
      setIsLoading(false);
    };

    // Initial check
    supabase.auth.getSession().then(({ data: { session } }) => {
      handleAuthChange(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      handleAuthChange(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase, context?.isReady, setTheme]);

  const result = useMemo(() => ({
    user: userState,
    loading: isUserLoading,
    isUserLoading,
    error,
    supabase,
    auth: supabase?.auth,
    desai: supabase
  }), [userState, isUserLoading, error, supabase]);

  return result;
}
