'use client';

import React, { useEffect, useState } from 'react';
import { useMotion } from './motion-provider';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export function SpatialCursor() {
  const { cursorPos, lastGesture, isEnabled, isReady, isMagnetic } = useMotion();
  const [clickScale, setClickScale] = useState(1);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  useEffect(() => {
    if (lastGesture === 'Thumb_Up') {
      setClickScale(1.4);
      setRipples(prev => [...prev, { id: Date.now(), x: cursorPos.x * window.innerWidth, y: cursorPos.y * window.innerHeight }]);
      setTimeout(() => setClickScale(1), 300);
      setTimeout(() => setRipples(prev => prev.slice(1)), 1000);
    }
  }, [lastGesture]);

  if (!isEnabled || !isReady) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[99999]">
      <AnimatePresence>
        {ripples.map(r => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0.5, scale: 0 }}
            animate={{ opacity: 0, scale: 4 }}
            exit={{ opacity: 0 }}
            style={{ left: r.x, top: r.y }}
            className="absolute w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/40"
          />
        ))}
      </AnimatePresence>

      {/* Main Cursor Dot */}
      <motion.div
        animate={{
          x: cursorPos.x * window.innerWidth,
          y: cursorPos.y * window.innerHeight,
          scale: (lastGesture === 'Closed_Fist' ? 0.6 : clickScale) * (1 - cursorPos.z * 1.5),
        }}
        transition={{ type: "spring", damping: 30, stiffness: 500, mass: 0.4 }}
        className="relative w-8 h-8 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
      >
        {/* Glowing Rings & Magnetism */}
        <div className={cn(
            "absolute inset-0 rounded-full blur-xl transition-all duration-300",
            isMagnetic ? "bg-primary/60 scale-150" : "bg-primary/20 animate-pulse"
        )} />
        
        <div className={cn(
            "w-2.5 h-2.5 rounded-full transition-all duration-300",
            isMagnetic ? "bg-white shadow-[0_0_25px_white]" : "bg-primary shadow-[0_0_15px_hsl(var(--primary))]"
        )} />
        
        {/* Dynamic Label */}
        <AnimatePresence>
          {lastGesture && lastGesture !== 'None' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: -25 }}
              exit={{ opacity: 0, y: -15 }}
              className={cn(
                  "absolute whitespace-nowrap px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                  lastGesture === 'Closed_Fist' ? "bg-white text-black" : "bg-primary text-primary-foreground"
              )}
            >
              {lastGesture === 'Closed_Fist' ? 'GRABBED' : lastGesture.replace('_', ' ')}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Trail Effect */}
        <svg className={cn(
            "absolute w-12 h-12 transition-colors duration-300",
            isMagnetic ? "text-white/20" : "text-primary/10"
        )}>
            <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" className="animate-spin-slow" />
        </svg>
      </motion.div>
    </div>
  );
}
