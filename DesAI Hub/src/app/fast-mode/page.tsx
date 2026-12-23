
'use client';

import FastChat from '@/components/fast-chat';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Info, ShieldCheck, Clock } from 'lucide-react';

export default function FastModePage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-16 max-w-4xl">
      <header className="mb-12 text-center">
        <div className="flex justify-center mb-4">
            <div className="p-4 bg-primary/10 rounded-3xl border-2 border-primary/20 shadow-xl">
                <Zap className="h-12 w-12 text-primary" fill="currentColor" />
            </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-2">Neural Fast Mode</h1>
        <p className="text-muted-foreground font-medium max-w-2xl mx-auto">
            Bypass the multi-agent architect sequence for sub-second technical answers. Optimized for speed and integration.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <FastChat />
        </div>
        
        <div className="space-y-6">
            <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                        <Info className="h-4 w-4 text-primary" /> Logic Specs
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-[11px] text-muted-foreground space-y-4 font-medium leading-relaxed">
                    <div className="flex items-start gap-3">
                        <Clock className="h-4 w-4 text-primary shrink-0" />
                        <p><strong>Latency</strong>: Sub-second reasoning via Flash-optimized clusters.</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                        <p><strong>HITL Bridge</strong>: Automatic escalation to human experts if confidence drops below 70%.</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <Zap className="h-4 w-4 text-primary shrink-0" />
                        <p><strong>Cost Efficiency</strong>: Uses 5 credits per query. Atomic deduction only on success.</p>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-dashed border-2 bg-muted/5">
                <CardHeader>
                    <CardTitle className="text-xs font-black uppercase tracking-widest">Trial Credits</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                        All new Neural Hub accounts start with <strong>50 Trial Credits</strong>. Top up your balance in the <a href="/pricing" className="text-primary underline">Pricing Terminal</a>.
                    </p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
