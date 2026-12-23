'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    ShieldCheck, 
    Sword, 
    Zap, 
    Network, 
    MessageSquareQuote, 
    Activity,
    CheckCircle2,
    Box
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import dynamic from 'next/dynamic';

const WarRoom3D = dynamic(() => import('./war-room-3d'), {
    ssr: false,
    loading: () => <div className="h-[600px] bg-zinc-950/20 animate-pulse rounded-[3rem]" />
});

interface WarRoomAgent {
  model: string;
  argument: string;
}

interface WarRoomTraceProps {
  debate: WarRoomAgent[];
  synthesis: string;
  auditReport?: string;
  processingTimeMs?: number;
}

export default function WarRoomTrace({ debate, synthesis, auditReport, processingTimeMs }: WarRoomTraceProps) {
  const [activeAgent, setActiveAgent] = useState<number | null>(null);
  const [isImmersive, setIsImmersive] = useState(false);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      {/* War Room Header */}
      <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary shadow-[0_0_20px_rgba(var(--primary),0.2)]">
                  <Sword className="h-5 w-5" />
              </div>
              <div>
                  <h2 className="text-sm font-black uppercase tracking-[0.3em] text-primary">Neural War Room</h2>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">{debate.length} Agents Assigned · {processingTimeMs}ms Latency</p>
              </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsImmersive(!isImmersive)} 
                className={cn(
                    "h-6 text-[9px] font-black uppercase tracking-widest gap-2 transition-all",
                    isImmersive ? "bg-primary text-primary-foreground border-primary" : "border-primary/20 text-primary"
                )}
            >
                <Box className="h-3 w-3" /> {isImmersive ? "Exit Immersive" : "Neural Immersive View"}
            </Button>
            <Badge variant="outline" className="border-primary/20 text-primary gap-1.5 h-6">
                <Activity className="h-3 w-3 animate-pulse" /> Live Synthesis
            </Badge>
          </div>
      </div>

      {/* Immersive 3D Space */}
      <AnimatePresence>
          {isImmersive && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                  <WarRoom3D debate={debate} />
              </motion.div>
          )}
      </AnimatePresence>

      {/* High-Density Agent Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {debate.map((agent, idx) => (
             <motion.div
                key={`${agent.model}-${idx}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative"
                onMouseEnter={() => setActiveAgent(idx)}
                onMouseLeave={() => setActiveAgent(null)}
             >
                <Card className={cn(
                    "h-full p-4 bg-zinc-950/40 border-primary/10 hover:border-primary/40 transition-all duration-300 cursor-help flex flex-col gap-3 backdrop-blur-md",
                    activeAgent === idx && "ring-2 ring-primary/20 scale-[1.02] shadow-2xl"
                )}>
                    <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                            {agent.model}
                        </span>
                        <Zap className="h-3 w-3 opacity-20" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className={cn(
                            "text-[11px] leading-relaxed text-zinc-400 line-clamp-3 transition-all",
                            activeAgent === idx && "text-zinc-200 line-clamp-none"
                        )}>
                            {agent.argument}
                        </p>
                    </div>
                </Card>
             </motion.div>
          ))}
      </div>

      {/* Consensus Heatmap */}
      <div className="bg-muted/10 rounded-2xl p-6 border border-dashed border-primary/10">
          <div className="flex items-center gap-3 mb-6">
              <Network className="h-4 w-4 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Neural Convergence Map</span>
          </div>
          <div className="flex flex-wrap gap-2">
              {Array.from({ length: Math.ceil(debate.length * 1.5) }).map((_, i) => (
                  <div 
                    key={i} 
                    className={cn(
                        "w-4 h-4 rounded-sm transition-all duration-500",
                        i % 3 === 0 ? "bg-primary animate-pulse shadow-[0_0_10px_rgba(var(--primary),0.5)]" : "bg-muted shrink-0 opacity-20"
                    )} 
                    style={{ animationDelay: `${i * 100}ms` }}
                  />
              ))}
          </div>
      </div>

      {/* The Unified Synthesis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="relative overflow-hidden border-primary/20 bg-zinc-950/90 p-8 md:p-12 shadow-3xl rounded-[2.5rem]">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <ShieldCheck className="h-64 w-64 text-primary" />
          </div>

          <div className="flex items-center gap-5 mb-10">
            <div className="w-16 h-16 rounded-3xl bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/50 animate-neural-pulse">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
                <h3 className="text-3xl font-black tracking-tighter uppercase text-white">Final War Room Verdict</h3>
                <div className="flex items-center gap-2 mt-2">
                    <Badge className="bg-green-500/20 text-green-400 border-none text-[8px] h-5 hover:bg-green-500/30">Verified Accuracy</Badge>
                    <Badge className="bg-blue-500/20 text-blue-400 border-none text-[8px] h-5 hover:bg-blue-500/30">Multi-Agent Resolved</Badge>
                </div>
            </div>
          </div>

          <div className="prose prose-lg dark:prose-invert max-w-none mb-12">
            <p className="text-xl font-medium leading-relaxed text-zinc-100 italic">
              {synthesis}
            </p>
          </div>

          {auditReport && (
              <div className="mt-12 pt-10 border-t border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent p-8 rounded-b-3xl -mx-12 -mb-12">
                  <div className="flex items-center gap-4 mb-6 text-primary">
                      <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                          <MessageSquareQuote className="h-4 w-4" />
                      </div>
                      <span className="text-[11px] font-black uppercase tracking-[0.3em]">War Room Moderator Audit</span>
                  </div>
                  <div className="relative pl-6">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-transparent rounded-full" />
                      <p className="text-[15px] text-zinc-400 leading-relaxed italic font-medium">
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
