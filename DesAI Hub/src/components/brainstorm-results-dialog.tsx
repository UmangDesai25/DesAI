'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Wand2, UserCheck, ShieldAlert, ArrowDown, Info, BrainCircuit, CheckCircle2, ChevronRight, History, Layers, Microscope } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type { BrainstormState } from '@/app/actions';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';

interface BrainstormResultsDialogProps {
  result: BrainstormState | null;
  onClose: () => void;
}

export default function BrainstormResultsDialog({ result, onClose }: BrainstormResultsDialogProps) {
  const [activeTab, setActiveTab] = useState('step-1');

  useEffect(() => {
    if (result?.error) {
      onClose();
    }
  }, [result?.error, onClose]);

  if (!result || (!result.initialIdeas && !result.simpleResult && !result.error) || result.error) {
    return null;
  }

  const isChain = !result.isSimple;

  const verificationContent = `AI BRAINSTORM SESSION
  
TYPE: ${isChain ? 'Multi-Agent Chain' : 'Simple Query'}

${isChain ? `
STEP 1: INITIAL IDEAS (Gemini 2.5 Flash - Brainstormer)
${result.initialIdeas?.map((idea: string, i: number) => `${i + 1}. ${idea}`).join('\n')}

STEP 2: ANALYSIS (Gemini 2.5 Flash - Analyst)
${result.analysis}

STEP 3: CRITIQUE (Gemini 2.5 Flash - Critic)
${result.critique}
` : `DIRECT RESULT: ${result.simpleResult}`}

REQUEST: Human Expert review required. Please verify if this AI output is accurate and viable.`;

  const verificationUrl = `/community/ask?type=verification&title=${encodeURIComponent('Verify Output: ' + (result.simpleResult?.substring(0, 30) || result.initialIdeas?.[0]?.substring(0, 30) || 'AI Result'))}&content=${encodeURIComponent(verificationContent)}`;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0 border-primary/20 shadow-2xl">
        <DialogHeader className="p-6 pb-2 border-b bg-muted/30">
          <div className="flex justify-between items-start">
            <div>
                <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
                    <BrainCircuit className="text-primary h-6 w-6" />
                    AI Reasoning Trace
                </DialogTitle>
                <DialogDescription className="mt-1">
                    Powered by <strong>Gemini 2.5 Flash</strong> reasoning cluster.
                </DialogDescription>
            </div>
            {isChain && (
                <div className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-3 py-1.5 rounded-full text-xs font-bold border border-blue-200 dark:border-blue-800">
                    <Microscope className="h-3.5 w-3.5" />
                    Multi-Agent Inspection
                </div>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* HERO SECTION for Simple Result */}
            {!isChain && result.simpleResult && (
                <Card className="bg-primary/5 border-2 border-primary shadow-lg overflow-hidden animate-in fade-in zoom-in duration-300">
                    <CardHeader className="bg-primary text-white py-3">
                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            Direct Logic Result
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 flex flex-col items-center text-center">
                        <div className="text-3xl md:text-5xl font-extrabold tracking-tight text-primary mb-4 leading-tight">
                            {result.simpleResult}
                        </div>
                        <p className="text-sm text-muted-foreground max-w-md">
                            Generated instantly via Gemini 2.5 Flash optimization for simple queries.
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* INTERACTIVE EVOLUTION TRACE for Chains */}
            {isChain && (
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <div className="mb-8 overflow-x-auto no-scrollbar">
                        <TabsList className="h-auto p-1 bg-muted/50 rounded-2xl border flex items-center gap-1 w-fit min-w-full sm:min-w-0">
                            <TabsTrigger 
                                value="step-1" 
                                className="rounded-xl px-4 py-2 flex flex-col items-start gap-0.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                            >
                                <span className="text-[10px] uppercase font-bold text-muted-foreground">(1) Gemini</span>
                                <span className="text-sm font-bold">Brainstorm</span>
                            </TabsTrigger>
                            <div className="text-muted-foreground/30"><ChevronRight className="h-4 w-4" /></div>
                            <TabsTrigger 
                                value="step-2" 
                                className="rounded-xl px-4 py-2 flex flex-col items-start gap-0.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                            >
                                <span className="text-[10px] uppercase font-bold text-muted-foreground">(2) Gemini</span>
                                <span className="text-sm font-bold">Analyze</span>
                            </TabsTrigger>
                            <div className="text-muted-foreground/30"><ChevronRight className="h-4 w-4" /></div>
                            <TabsTrigger 
                                value="step-3" 
                                className="rounded-xl px-4 py-2 flex flex-col items-start gap-0.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                            >
                                <span className="text-[10px] uppercase font-bold text-muted-foreground">(3) Gemini</span>
                                <span className="text-sm font-bold">Refine</span>
                            </TabsTrigger>
                            <div className="text-muted-foreground/30 ml-2 border-l h-8" />
                            <TabsTrigger 
                                value="summary" 
                                className="rounded-xl px-4 py-2 flex flex-col items-start gap-0.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                            >
                                <span className="text-[10px] uppercase font-bold opacity-70">Final</span>
                                <span className="text-sm font-bold">Plan</span>
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {/* Step 1 Content */}
                        <TabsContent value="step-1" className="m-0">
                            <Card className="border-2 border-primary/10">
                                <CardHeader className="bg-primary/5 py-4 border-b flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-lg">Agent 1: Ideation Phase</CardTitle>
                                        <CardDescription>Initial exploration of the problem space.</CardDescription>
                                    </div>
                                    <Badge variant="outline" className="bg-background">Gemini 2.5 Flash</Badge>
                                </CardHeader>
                                <CardContent className="py-6">
                                    <ul className="space-y-4">
                                        {result.initialIdeas?.map((idea: string, index: number) => (
                                        <li key={index} className="flex items-start gap-3 p-3 rounded-lg border bg-muted/20">
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold shrink-0">
                                                {index + 1}
                                            </span>
                                            <span className="text-sm font-medium leading-relaxed">{idea}</span>
                                        </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Step 2 Content */}
                        <TabsContent value="step-2" className="m-0">
                            <Card className="border-2 border-blue-500/10">
                                <CardHeader className="bg-blue-500/5 py-4 border-b flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-lg">Agent 2: Analytical Depth</CardTitle>
                                        <CardDescription>Deconstructing the winning idea for strengths and weaknesses.</CardDescription>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-blue-600">Strategic Modification</Badge>
                                        <Badge variant="outline" className="bg-background">Gemini 2.5 Flash</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="py-6">
                                    <div className="prose prose-sm dark:prose-invert max-w-none bg-background p-6 rounded-xl border border-blue-500/20">
                                        <ReactMarkdown>{result.analysis}</ReactMarkdown>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Step 3 Content */}
                        <TabsContent value="step-3" className="m-0">
                            <Card className="border-2 border-emerald-500/10">
                                <CardHeader className="bg-emerald-500/5 py-4 border-b flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-lg">Agent 3: Skeptical Refinement</CardTitle>
                                        <CardDescription>Hardening the logic against real-world failure points.</CardDescription>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-emerald-600">Final Logic Pass</Badge>
                                        <Badge variant="outline" className="bg-background">Gemini 2.5 Flash</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="py-6">
                                    <div className="prose prose-sm dark:prose-invert max-w-none bg-background p-6 rounded-xl border border-emerald-500/20 shadow-inner">
                                        <ReactMarkdown>{result.critique}</ReactMarkdown>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Summary View */}
                        <TabsContent value="summary" className="m-0">
                            <Card className="border-2 border-primary bg-primary/5 shadow-xl overflow-hidden">
                                <div className="bg-primary p-4 flex justify-between items-center">
                                    <h3 className="font-bold text-lg text-white">Consolidated Winning Plan</h3>
                                    <Badge variant="secondary">Neural Trust Verified</Badge>
                                </div>
                                <CardContent className="p-8 space-y-8 bg-background">
                                    <div>
                                        <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Target Blueprint</h4>
                                        <div className="text-xl font-bold text-foreground p-4 bg-muted/30 rounded-xl border border-dashed border-primary/30 leading-tight">
                                            {result.initialIdeas?.[0]}
                                        </div>
                                    </div>
                                    <div className="prose dark:prose-invert max-w-none grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div>
                                            <h4 className="text-primary font-bold flex items-center gap-2">
                                                <Layers className="h-4 w-4" /> Logic Evolution
                                            </h4>
                                            <div className="text-sm text-muted-foreground leading-relaxed">
                                                <ReactMarkdown>{result.analysis || ''}</ReactMarkdown>
                                            </div>
                                        </div>
                                        <div className="border-l pl-8">
                                            <h4 className="text-primary font-bold flex items-center gap-2">
                                                <History className="h-4 w-4" /> Strategic Hardening
                                            </h4>
                                            <div className="text-sm text-muted-foreground leading-relaxed">
                                                <ReactMarkdown>{result.critique || ''}</ReactMarkdown>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </div>
                </Tabs>
            )}

            {/* HUMAN EXPERT TRUST LAYER */}
            <div className="pt-4">
                <Card className={cn(
                    "border-2",
                    isChain ? "border-blue-500/30 bg-blue-50/20 dark:bg-blue-950/10" : "border-dashed border-muted bg-muted/10"
                )}>
                    <CardHeader className="py-4 flex flex-row items-center gap-4">
                        <div className={cn(
                            "h-12 w-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg",
                            isChain ? "bg-blue-600 shadow-blue-500/20" : "bg-muted-foreground shadow-muted/20"
                        )}>
                            <UserCheck className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <CardTitle className="text-lg">Human Expert Verification</CardTitle>
                                {isChain && (
                                    <Badge className="bg-amber-500 hover:bg-amber-600 animate-pulse border-none">
                                        <ShieldAlert className="h-3 w-3 mr-1" />
                                        Recommended
                                    </Badge>
                                )}
                            </div>
                            <CardDescription className="text-sm">
                                {isChain ? "Multi-agent chains are high-probability but require professional commercial validation." : "Direct result. Human review optional."}
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="pb-6">
                        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                            {isChain 
                                ? "This concept has been refined through 3 logic layers. To ensure production readiness, we suggest hiring a verified Rent-a-Human expert to verify these claims."
                                : "The AI has provided a direct answer. For simple logic or math, human verification is generally not required unless mission-critical."}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Button variant="outline" asChild className="flex-1 border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 group h-12">
                                <Link href={verificationUrl} className="flex items-center justify-center w-full gap-2">
                                    <span>Assign Expert Task ($5)</span>
                                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                            {!isChain && (
                                <Button variant="ghost" onClick={onClose} className="flex-1 h-12">No Review Needed</Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
        
        <DialogFooter className="p-6 bg-muted/30 border-t border-primary/10">
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button variant="default" asChild className="flex-1 h-12 text-lg font-bold shadow-xl shadow-primary/20">
                <Link href={verificationUrl}>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Approve & Launch Verification
                </Link>
            </Button>
            <Button variant="outline" onClick={onClose} className="h-12 px-8">Close Trace</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
