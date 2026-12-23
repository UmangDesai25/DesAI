'use client';

import React, { useMemo, type ReactNode } from 'react';
import { BackendProvider } from './provider';
import { initSDK } from './init';

interface BackendClientProviderProps {
  children: ReactNode;
}

export function BackendClientProvider({ children }: BackendClientProviderProps) {
  const desaiServices = useMemo(() => {
    // Initialize Supabase on the client side, once per component mount.
    return initSDK();
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    <BackendProvider
      supabase={desaiServices.supabase}
    >
      {children}
    </BackendProvider>
  );
}
