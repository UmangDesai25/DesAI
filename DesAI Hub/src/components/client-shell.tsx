'use client';

import { useState, useEffect } from 'react';
import SplashScreen from '@/components/splash-screen';
import { cn } from '@/lib/utils';
import { MotionProvider, useMotion } from '@/components/spatial/motion-provider';
import { GestureManager } from '@/components/spatial/gesture-manager';
import { SpatialCursor } from '@/components/spatial/spatial-cursor';
import { Button } from '@/components/ui/button';
import { Hand, Waves } from 'lucide-react';

function SpatialToggle() {
  const { isEnabled, setIsEnabled, isReady } = useMotion();

  return (
    <div className="fixed bottom-6 right-6 z-[10000]">
      <Button
        onClick={() => setIsEnabled(!isEnabled)}
        variant={isEnabled ? "default" : "outline"}
        className={cn(
          "w-12 h-12 rounded-2xl shadow-2xl transition-all duration-500 p-0",
          isEnabled ? "bg-primary text-primary-foreground shadow-primary/20 scale-110" : "bg-black/50 backdrop-blur-xl border-white/10 text-white hover:border-primary/40"
        )}
      >
        {isEnabled ? <Waves className="h-5 w-5 animate-pulse" /> : <Hand className="h-5 w-5" />}
      </Button>
      
      {isEnabled && !isReady && (
        <div className="absolute bottom-full right-0 mb-4 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-xl border border-white/5 text-[10px] font-black text-primary uppercase tracking-[0.2em] whitespace-nowrap animate-pulse">
           Calibrating Neural Link...
        </div>
      )}
    </div>
  );
}

import { HandGuide } from '@/components/spatial/hand-guide';

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAppReady(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionProvider>
      {!isAppReady && <SplashScreen />}
      <div className={cn(
        'relative flex min-h-dvh flex-col bg-background transition-opacity duration-1000',
        !isAppReady ? 'opacity-0' : 'opacity-100'
      )}>
        {children}
        <GestureManager />
        <SpatialCursor />
        <SpatialToggle />
        <HandGuide />
      </div>
    </MotionProvider>
  );
}
