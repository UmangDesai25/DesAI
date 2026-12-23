'use client';

/**
 * @fileOverview Trust Trace UI Component.
 * Displays parallel reasoning from the Trust Trinity (Models) and the synthesized Neural Trust verdict.
 */

import React from 'react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Sparkles, MessageSquareQuote, Zap, Network } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TrustTrinityItem {
  model: string;
  argument: string;
}

interface TrustTraceProps {
  debate: TrustTrinityItem[];
  synthesis: string;
  auditReport?: string;
  processingTimeMs?: number;
}

const modelGlows: Record<string, string> = {
  claude: "shadow-[0_0_20px_rgba(249,115,22,0.1)] border-orange-500/20 bg-orange-500/5 text-orange-400",
  chatgpt: "shadow-[0_0_20px_rgba(16,185,129,0.1)] border-emerald-500/20 bg-emerald-500/5 text-emerald-400",
  gemini: "shadow-[0_0_20px_rgba(59,130,246,0.1)] border-blue-500/20 bg-blue-500/5 text-blue-400",
};

export default function TrustTrace({ debate, synthesis, auditReport, processingTimeMs }: TrustTraceProps) {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      {/* The Trust Trinity: Parallel Verification */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center justify-center -z-10 opacity-20">
            <Network className="w-full h-full text-primary scale-150 rotate-12" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {debate.map((item, idx) => (
            <motion.div
              key={item.model}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2 }}
            >
              <Card 
                className={cn(
                    "p-5 border-2 transition-all hover:scale-[1.02] bg-zinc-950/40 backdrop-blur-xl rounded-2xl", 
                    modelGlows[item.model.toLowerCase()] || "border-muted"
                )}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full animate-pulse bg-current" />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                        {item.model}
                    </span>
                  </div>
                  <Zap className="h-4 w-4 opacity-30" />
                </div>
                <p className="text-[13px] leading-relaxed text-zinc-300 whitespace-pre-wrap italic font-medium">
                  "{item.argument}"
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Connection Lines (Visual Decor) */}
      <div className="flex flex-col items-center justify-center -my-6 h-12">
        <div className="w-px h-full bg-gradient-to-b from-primary/0 via-primary/50 to-primary" />
        <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary))]" />
      </div>

      {/* The Synthesis: Final Neural Trust Verdict */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8 }}
      >
        <Card className="relative overflow-hidden border-primary/20 bg-zinc-950/80 backdrop-blur-3xl p-8 md:p-10 shadow-[0_0_50px_rgba(var(--primary),0.15)] rounded-[2rem]">
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
            <ShieldCheck className="h-48 w-48 text-primary" />
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/40 animate-neural-pulse">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
                <h3 className="text-2xl font-black tracking-tighter uppercase text-primary">Neural Trust Verdict</h3>
                {processingTimeMs && (
                <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">
                    Trinity Analysis Complete in {processingTimeMs}ms
                </div>
                )}
            </div>
          </div>

          <div className="prose prose-sm dark:prose-invert max-w-none mb-10">
            <p className="text-xl font-bold leading-relaxed tracking-tight text-white italic">
              {synthesis}
            </p>
          </div>

          {auditReport && (
              <div className="mt-10 pt-8 border-t border-white/5">
                  <div className="flex items-center gap-3 mb-4 text-primary">
                      <MessageSquareQuote className="h-4 w-4" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Neural Moderator Audit</span>
                  </div>
                  <div className="relative">
                      <div className="absolute -left-4 top-0 bottom-0 w-1 bg-primary/20 rounded-full" />
                      <p className="text-[14px] text-zinc-400 leading-relaxed pl-4 italic">
                          {auditReport}
                      </p>
                  </div>
              </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
