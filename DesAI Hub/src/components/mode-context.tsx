
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export type NeuralMode = 'expert' | 'fast' | 'trust';

interface ModeContextType {
  mode: NeuralMode;
  setMode: (mode: NeuralMode) => void;
  toggleMode: () => void;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setInternalMode] = useState<NeuralMode>('expert');
  const router = useRouter();
  const pathname = usePathname();

  // Apply the theme class to the body for global CSS variable overrides
  useEffect(() => {
    document.body.classList.remove('mode-fast', 'mode-trust');
    if (mode === 'fast') {
      document.body.classList.add('mode-fast');
    } else if (mode === 'trust') {
      document.body.classList.add('mode-trust');
    }
  }, [mode]);

  const setMode = (newMode: NeuralMode) => {
    setInternalMode(newMode);
    // User requested redirect to dashboard on toggle
    if (pathname !== '/') {
        router.push('/');
    }
  };

  const toggleMode = () => {
    const modes: NeuralMode[] = ['expert', 'fast', 'trust'];
    const currentIndex = modes.indexOf(mode);
    const newMode = modes[(currentIndex + 1) % modes.length];
    setMode(newMode);
  };

  return (
    <ModeContext.Provider value={{ mode, setMode, toggleMode }}>
      <div key={mode} className="ripple-overlay ripple-active" />
      {children}
    </ModeContext.Provider>
  );
}

export function useNeuralMode() {
  const context = useContext(ModeContext);
  if (context === undefined) {
    throw new Error('useNeuralMode must be used within a ModeProvider');
  }
  return context;
}
