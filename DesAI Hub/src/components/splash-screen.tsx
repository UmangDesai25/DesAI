'use client';

import { BrainCircuit } from 'lucide-react';

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090b] animate-in fade-out fill-mode-forwards duration-1000 delay-2000">
      <div className="relative flex flex-col items-center">
        {/* Pulsing Neural Logo */}
        <div className="relative mb-6">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl animate-pulse" />
          <BrainCircuit className="relative h-24 w-24 text-primary" style={{ animation: 'bounce-subtle 3s ease-in-out infinite' }} />
        </div>

        {/* Branding */}
        <h1 className="text-4xl font-extrabold tracking-tighter text-white">
          DesAI <span className="text-primary">Hub</span>
        </h1>
        <p className="mt-2 text-zinc-500 font-mono text-[10px] uppercase tracking-[0.5em] animate-pulse">
          Neural CPU Orchestrator
        </p>
      </div>

      {/* Loading Progress Bar */}
      <div className="absolute bottom-12 w-48 h-1 bg-zinc-900 rounded-full overflow-hidden">
        <div
          className="h-full bg-primary"
          style={{ animation: 'progress-fast 2.5s ease-in-out forwards' }}
        />
      </div>

      <style>{`
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes progress-fast {
          0% { width: 0; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
}
