"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, PlusCircle, MinusCircle, CheckCircle2 } from "lucide-react";
import { LogicDelta } from "@/ai/logic-clash-debugger";

interface LogicDeltaProps {
  deltas: LogicDelta[];
  className?: string;
}

export function LogicDeltaView({ deltas, className }: LogicDeltaProps) {
  if (!deltas || deltas.length === 0) {
    return (
      <div className={cn("p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex items-center gap-3", className)}>
        <CheckCircle2 className="h-5 w-5 text-cyan-400" />
        <span className="text-zinc-300 text-sm">No logical discrepancies detected. Outputs align.</span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2 mb-2">
        <AlertCircle className="h-5 w-5 text-amber-500" />
        <h4 className="text-zinc-100 font-semibold tracking-wide">Logic Clash Detected</h4>
      </div>
      
      {deltas.map((delta, idx) => (
        <div 
          key={idx}
          className="relative overflow-hidden rounded-lg bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 p-4 shadow-xl"
        >
          {/* Subtle glow effect */}
          <div className={cn(
            "absolute inset-0 opacity-10 pointer-events-none",
            delta.severity === 'high' ? "bg-red-500" : "bg-cyan-500"
          )} />
          
          <div className="flex items-start gap-3 relative z-10">
            {delta.diff.startsWith('Added') ? (
              <PlusCircle className="h-5 w-5 text-cyan-400 mt-0.5 shrink-0" />
            ) : delta.diff.startsWith('Removed') ? (
              <MinusCircle className="h-5 w-5 text-rose-500 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />
            )}
            
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                  {delta.path}
                </span>
                <span className={cn(
                  "text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded",
                  delta.severity === 'high' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                )}>
                  {delta.severity}
                </span>
              </div>
              <p className="text-sm text-zinc-200 font-mono mt-2 break-all whitespace-pre-wrap bg-black/40 p-2 rounded">
                {delta.diff}
              </p>
              {delta.explanation && (
                <p className="text-xs text-zinc-400 mt-2 italic">
                  {delta.explanation}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
