'use client';

import { useNeuralMode } from '@/components/mode-context';

/**
 * Global Loading UI for DesAI Hub.
 * Shows a centered, high-tech pulsing DesAI brand logo during page transitions.
 * Theme reactive: Blue for Trust, Yellow for Fast.
 */
export default function Loading() {
  const { mode } = useNeuralMode();

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/60 backdrop-blur-xl">
      <div className="relative">
        {/* Pulsing Outer Rings */}
        <div className="absolute inset-[-60px] animate-ping rounded-full bg-primary/5 duration-1000" />
        <div className="absolute inset-[-30px] animate-pulse rounded-full border-2 border-primary/20" />
        
        {/* DesAI Branded Logo */}
        <div className="relative flex flex-col items-center">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 160 60"
                className="h-24 w-auto drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]"
            >
                <defs>
                    <linearGradient id="logoGradientLoad" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor={mode === 'fast' ? "#eab308" : "#2563eb"}>
                            <animate attributeName="stop-color" values={mode === 'fast' ? "#eab308;#ca8a04;#eab308" : "#2563eb;#3b82f6;#2563eb"} dur="3s" repeatCount="indefinite" />
                        </stop>
                        <stop offset="100%" stopColor={mode === 'fast' ? "#ca8a04" : "#3b82f6"}>
                            <animate attributeName="stop-color" values={mode === 'fast' ? "#ca8a04;#eab308;#ca8a04" : "#3b82f6;#2563eb;#3b82f6"} dur="3s" repeatCount="indefinite" />
                        </stop>
                    </linearGradient>
                </defs>
                <text
                    x="50%"
                    y="30"
                    style={{ fontFamily: 'sans-serif' }}
                    fontSize="28"
                    fontWeight="bold"
                    fill="url(#logoGradientLoad)"
                    textAnchor="middle"
                    className="animate-pulse"
                >
                    DesAI
                </text>
                <text
                    x="50%"
                    y="48"
                    style={{ fontFamily: 'sans-serif' }}
                    fontSize="8"
                    fill="currentColor"
                    className="fill-foreground opacity-70"
                    textAnchor="middle"
                >
                    we making developers
                </text>
            </svg>
        </div>
      </div>
      
      <div className="mt-12 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
            <span className="h-2 w-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
            <span className="h-2 w-2 bg-primary rounded-full animate-bounce" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-40">
            Synchronizing Neural Layers
        </p>
      </div>
    </div>
  );
}
