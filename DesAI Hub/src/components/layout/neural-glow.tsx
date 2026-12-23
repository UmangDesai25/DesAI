'use client';

import React from 'react';
import { useNeuralMode } from '../mode-context';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function NeuralGlow() {
  const { mode } = useNeuralMode();

  const getGlowStyles = () => {
    switch (mode) {
      case 'expert':
        return "bg-[radial-gradient(circle_at_50%_50%,hsla(271,91%,65%,0.15),transparent_70%)]";
      case 'fast':
        return "bg-[radial-gradient(circle_at_50%_50%,hsla(45,93%,47%,0.15),transparent_70%)]";
      case 'trust':
        return "bg-[radial-gradient(circle_at_50%_50%,hsla(232,47%,48%,0.15),transparent_70%)]";
      default:
        return "bg-[radial-gradient(circle_at_50%_50%,hsla(232,47%,48%,0.1),transparent_70%)]";
    }
  };

  const getAnimationClass = () => {
    switch (mode) {
      case 'expert': return "animate-glow-expert";
      case 'fast': return "animate-glow-fast";
      case 'trust': return "animate-glow-trust";
      default: return "";
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className={cn(
            "absolute inset-0 transition-colors duration-1000",
            getGlowStyles(),
            getAnimationClass()
          )}
        />
      </AnimatePresence>
      
      {/* Secondary accent glow */}
      <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] bg-primary/5 blur-[120px] rounded-full" />
      <div className="absolute -bottom-[20%] -left-[10%] w-[60%] h-[60%] bg-primary/5 blur-[120px] rounded-full" />
    </div>
  );
}
