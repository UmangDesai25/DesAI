"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Shield, Play, XOctagon, Loader2 } from "lucide-react";

interface ActionPlan {
  action: string;
  target: string;
  payload: any;
  reasoning: string;
}

interface SandboxPanelProps {
  plan: ActionPlan;
  onApprove: () => Promise<void>;
  onReject: () => Promise<void>;
  className?: string;
}

export function AgenticSandboxPanel({ plan, onApprove, onReject, className }: SandboxPanelProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAction = async (action: 'approve' | 'reject') => {
    setIsProcessing(true);
    try {
      if (action === 'approve') await onApprove();
      else await onReject();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={cn("rounded-xl border border-cyan-500/30 bg-zinc-950/80 backdrop-blur-xl shadow-[0_0_40px_rgba(0,255,255,0.05)] overflow-hidden flex flex-col", className)}>
      {/* Header */}
      <div className="bg-gradient-to-r from-zinc-900 to-zinc-950 p-4 border-b border-zinc-800/50 flex items-center gap-3">
        <div className="p-2 rounded-full bg-cyan-500/10 border border-cyan-500/20">
          <Shield className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-zinc-100 font-semibold tracking-wide flex items-center gap-2">
            Sandbox Intercept
            <span className="text-[10px] uppercase tracking-widest bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full">
              Manual Verification
            </span>
          </h3>
          <p className="text-xs text-zinc-400">Agent attempted an external action. Approval required.</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Action</span>
          <div className="text-sm text-zinc-200 font-mono bg-black/40 px-3 py-2 rounded border border-zinc-800/50">
            <span className="text-cyan-400">{plan.action}</span> <span className="text-zinc-500">→</span> {plan.target}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Reasoning</span>
          <p className="text-sm text-zinc-300 bg-black/20 px-3 py-2 rounded">
            {plan.reasoning}
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Payload</span>
          <pre className="text-xs text-zinc-400 font-mono bg-black/60 p-3 rounded-lg border border-zinc-800 overflow-x-auto">
            {JSON.stringify(plan.payload, null, 2)}
          </pre>
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="p-4 bg-zinc-900/30 border-t border-zinc-800/50 flex gap-3">
        <button
          onClick={() => handleAction('reject')}
          disabled={isProcessing}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors disabled:opacity-50 text-sm font-medium tracking-wide"
        >
          <XOctagon className="h-4 w-4" />
          Reject & Rectify
        </button>
        <button
          onClick={() => handleAction('approve')}
          disabled={isProcessing}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 hover:shadow-[0_0_15px_rgba(0,255,255,0.3)] transition-all disabled:opacity-50 text-sm font-medium tracking-wide relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-cyan-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          Approve & Execute
        </button>
      </div>
    </div>
  );
}
