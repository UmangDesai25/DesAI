'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMotion } from './motion-provider';
import { Hand, Waves, Send, Zap, MousePointer2 } from 'lucide-react';

export function HandGuide() {
  const { isEnabled, isReady } = useMotion();

  const guides = [
    { icon: <MousePointer2 className="h-4 w-4" />, label: "Point", desc: "Move Cursor", color: "text-blue-400" },
    { icon: <Hand className="h-4 w-4" />, label: "Pinch", desc: "Click / Tap", color: "text-primary" },
    { icon: <Send className="h-4 w-4" />, label: "Thumbs Up", desc: "Send Prompt", color: "text-green-400" },
    { icon: <Zap className="h-4 w-4" />, label: "Victory", desc: "Switch AI Models", color: "text-yellow-400" },
    { icon: <Waves className="h-4 w-4" />, label: "Palm Close", desc: "Calibration", color: "text-purple-400" },
  ];

  return (
    <AnimatePresence>
      {isEnabled && isReady && (
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="fixed left-6 top-1/2 -translate-y-1/2 z-[9999] hidden lg:flex flex-col gap-3"
        >
          <div className="mb-2">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Neural Gestures</h3>
            <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Active Link Detected</p>
          </div>
          
          {guides.map((guide, i) => (
            <motion.div
              key={guide.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 bg-black/60 backdrop-blur-2xl border border-white/5 p-3 rounded-2xl group hover:border-primary/40 transition-colors"
            >
              <div className={`p-2 rounded-xl bg-white/5 ${guide.color}`}>
                {guide.icon}
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-black uppercase tracking-widest text-white">{guide.label}</span>
                <span className="text-[8px] text-zinc-500 uppercase tracking-tighter">{guide.desc}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
