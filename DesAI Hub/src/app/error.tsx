'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCcw, Home, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useNeuralMode } from '@/components/mode-context';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { mode } = useNeuralMode();

  useEffect(() => {
    // Log the error centrally but keep the UI branded
    console.error('Neural Core Crash:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-destructive/10 blur-[120px] rounded-full" />

      <div className="mb-10 relative flex flex-col items-center">
        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 160 60"
            className="h-24 w-auto relative z-10 drop-shadow-2xl"
        >
            <defs>
                <linearGradient id="logoGradientError" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor={mode === 'fast' ? "#eab308" : "#ef4444"} />
                    <stop offset="100%" stopColor={mode === 'fast' ? "#ca8a04" : "#991b1b"} />
                </linearGradient>
            </defs>
            <text
                x="50%"
                y="30"
                style={{ fontFamily: 'sans-serif' }}
                fontSize="28"
                fontWeight="bold"
                fill="url(#logoGradientError)"
                textAnchor="middle"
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

      <Card className="w-full max-w-lg border-2 border-destructive/20 shadow-2xl overflow-hidden bg-background/40 backdrop-blur-2xl ring-1 ring-white/10">
        <CardHeader className="text-center pb-4 border-b border-destructive/10 bg-destructive/5">
          <CardTitle className="text-2xl font-black uppercase tracking-tighter text-destructive flex items-center justify-center gap-3">
            <ShieldAlert className="h-7 w-7" />
            Logic Fragmentation
          </CardTitle>
          <CardDescription className="text-sm font-bold uppercase tracking-widest opacity-70">
            Critical Reasoning Layer Exception
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8 px-8">
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed text-center">
                The Neural Core encountered an unhandled sequence. This can happen during high-concurrency model routing or logic handoffs.
            </p>
            <div className="bg-destructive/5 p-5 rounded-2xl border border-dashed border-destructive/20 font-mono text-[11px] text-destructive/90 break-all leading-relaxed shadow-inner">
                <span className="font-bold uppercase mr-2 text-[9px] bg-destructive/10 px-1.5 py-0.5 rounded">Trace ID:</span>
                {error.message || "Unknown fragmentation in reasoning sequence."}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 p-8">
          <Button onClick={() => reset()} variant="destructive" className="w-full h-14 text-lg font-black uppercase tracking-widest gap-3 shadow-xl shadow-destructive/20 hover:scale-[1.02] transition-transform active:scale-[0.98]">
            <RefreshCcw className="h-5 w-5" /> Reboot Neural Core
          </Button>
          <Button variant="ghost" asChild className="w-full h-12 gap-2 font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground">
            <Link href="/">
              <Home className="h-4 w-4" /> Return to Hub
            </Link>
          </Button>
        </CardFooter>
      </Card>
      
      <p className="mt-8 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40">
        DesAI Autonomous Recovery Protocol v4.1
      </p>
    </div>
  );
}
