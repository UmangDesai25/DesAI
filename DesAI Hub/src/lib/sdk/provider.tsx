'use client';

import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { SupabaseClient, User } from '@supabase/supabase-js';
import { BackendErrorListener } from '@/components/BackendErrorListener';

interface BackendProviderProps {
  children: ReactNode;
  supabase: SupabaseClient;
}

interface UserAuthState {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

export interface BackendContextState {
  isReady: boolean;
  supabase: SupabaseClient | null;
  desai: SupabaseClient | null; // desai alias for supabase
  auth: any | null; // auth service
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

export interface BackendServicesAndUser {
  supabase: SupabaseClient;
  desai: SupabaseClient;
  auth: any;
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

export const BackendContext = createContext<BackendContextState | undefined>(undefined);

export const BackendProvider: React.FC<BackendProviderProps> = ({
  children,
  supabase,
}) => {
  const [userAuthState, setUserAuthState] = useState<UserAuthState>({
    user: null,
    isUserLoading: true,
    userError: null,
  });

  useEffect(() => {
    if (!supabase) {
      setUserAuthState({ user: null, isUserLoading: false, userError: new Error("Supabase client not provided.") });
      return;
    }

    setUserAuthState({ user: null, isUserLoading: true, userError: null });

    // Initial session check
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      setUserAuthState({ 
        user: session?.user ?? null, 
        isUserLoading: false, 
        userError: error 
      });
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUserAuthState({ user: session?.user ?? null, isUserLoading: false, userError: null });
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  const contextValue = useMemo((): BackendContextState => {
    const ready = !!supabase;
    return {
      isReady: ready,
      supabase: ready ? supabase : null,
      desai: ready ? supabase : null,
      auth: ready ? supabase.auth : null,
      user: userAuthState.user,
      isUserLoading: userAuthState.isUserLoading,
      userError: userAuthState.userError,
    };
  }, [supabase, userAuthState]);

  return (
    <BackendContext.Provider value={contextValue}>
      <BackendErrorListener />
      {children}
    </BackendContext.Provider>
  );
};

export const useBackend = (): BackendContextState => {
  const context = useContext(BackendContext);

  if (context === undefined) {
    throw new Error('useBackend must be used within a BackendProvider.');
  }

  return context;
};

export const useAuth = () => {
  const { auth } = useBackend();
  return auth;
};

export const useDesAI = () => {
  const { desai } = useBackend();
  return desai;
};

export const useAppSDK = () => {
  const { supabase } = useBackend();
  return supabase;
};

type MemoBackend <T> = T & {__memo?: boolean};

export function useMemoBackend<T>(factory: () => T, deps: DependencyList): T | (MemoBackend<T>) {
  const memoized = useMemo(factory, deps);
  if(typeof memoized !== 'object' || memoized === null) return memoized;
  (memoized as MemoBackend<T>).__memo = true;
  return memoized;
}



