'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Send, Loader2, ShieldAlert, UserCheck, Sparkles, HelpCircle, ArrowRightLeft, Bot, BrainCircuit, Search, Code2, PenTool, CheckCircle2 } from 'lucide-react';
import { runFastModeAction, triggerHumanAuditAction } from '@/app/actions';
import { useUser } from '@/lib/sdk';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { StreamingText } from './ui/streaming-text';
import { NeuralPulse } from './ui/neural-pulse';

export default function FastChat() {
  const { user } = useUser();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState<{ 
    text: string; 
    confidenceScore: number;
    routedTo?: string;
    routingReason?: string;
    orchestratorAnalysis?: string;
    creditsDeducted?: number;
    speed?: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEscalating, setIsEscalating] = useState(false);

  const getSpecialistIcon = (name?: string) => {
    switch (name) {
        case 'CLAUDE': return <PenTool className="h-3 w-3" />;
        case 'CHATGPT': return <Code2 className="h-3 w-3" />;
        case 'PERPLEXITY': return <Search className="h-3 w-3" />;
        case 'DEEPSEEK': return <BrainCircuit className="h-3 w-3" />;
        default: return <Zap className="h-3 w-3" />;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({ variant: 'destructive', title: "Auth Required", description: "Sign in to use Fast Mode." });
        return;
    }
    if (!prompt.trim()) return;

    setIsLoading(true);
    setResponse(null);

    const result = await runFastModeAction(prompt, user.id);

    if (result.error) {
      toast({ variant: 'destructive', title: "Fast Mode Error", description: result.error });
    } else if ('text' in result) {
      // Dynamic Speed Calculation based on response length and prompt complexity
      const baseSpeed = 20;
      const lengthFactor = result.text.length > 800 ? 1.8 : (result.text.length > 300 ? 1.3 : 1);
      const finalSpeed = baseSpeed * lengthFactor;

      setResponse({ 
        text: result.text || '', 
        confidenceScore: result.confidenceScore || 0,
        routedTo: result.routedTo,
        routingReason: result.routingReason,
        orchestratorAnalysis: result.orchestratorAnalysis,
        creditsDeducted: result.creditsDeducted,
        speed: finalSpeed
      });
    }
    setIsLoading(false);
  };

  const handleEscalate = async () => {
    if (!user || !response) return;
    setIsEscalating(true);
    
    const result = await triggerHumanAuditAction(user.id, prompt, response.text);
    
    if (result.success) {
        toast({ title: "Task Escalated!", description: "A human expert has been assigned to verify this reasoning." });
        setResponse(null);
        setPrompt('');
    } else {
        toast({ variant: 'destructive', title: "Escalation Failed", description: result.error });
    }
    setIsEscalating(false);
  };

  return (
    <Card className="border-primary shadow-xl bg-background/50 backdrop-blur-md overflow-hidden">
      <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary rounded-lg text-white shadow-inner">
                    <Zap className="h-5 w-5 fill-current" />
                </div>
                <div>
                    <CardTitle className="text-lg font-black uppercase tracking-tighter">AI Community Hub</CardTitle>
                    <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-primary/60">Collaborative Specialist Network</CardDescription>
                </div>
            </div>
            {user && (
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-black text-[9px] uppercase tracking-widest px-3 py-1">
                    Balance: {user.profile?.credits ?? 0} Credits
                </Badge>
            )}
        </div>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6 min-h-[300px] flex flex-col">
        {response ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                {/* Billing Status */}
                <div className="flex justify-end">
                    {response.creditsDeducted === 0 ? (
                        <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20 font-black text-[8px] uppercase gap-1.5 px-2 py-0.5">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Covered by Subscription (Free)
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/20 font-black text-[8px] uppercase gap-1.5 px-2 py-0.5">
                            <Zap className="h-2.5 w-2.5 fill-current" /> 5 Credits Deducted
                        </Badge>
                    )}
                </div>

                {/* Decision Agent Analysis */}
                <div className="bg-primary/5 border border-primary/20 p-4 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <BrainCircuit className="h-16 w-16" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2 flex items-center gap-2">
                        <Bot className="h-3 w-3" /> Orchestrator Decision Agent
                    </p>
                    <p className="text-xs font-medium text-foreground/80 leading-relaxed italic">
                        "{response.orchestratorAnalysis}"
                    </p>
                </div>

                {/* Specialist Handoff */}
                <div className="bg-muted/50 p-3 rounded-xl border border-dashed flex items-center gap-3">
                    <div className="flex -space-x-2 shrink-0">
                        <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-[10px] text-white font-bold border-2 border-background shadow-sm">D</div>
                        <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-[10px] text-white font-bold border-2 border-background shadow-sm">
                            {response.routedTo?.charAt(0)}
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary leading-tight flex items-center gap-1.5">
                            {getSpecialistIcon(response.routedTo)}
                            Neural Handoff: {response.routedTo}
                        </p>
                        <p className="text-[9px] text-muted-foreground truncate font-medium">{response.routingReason}</p>
                    </div>
                    <ArrowRightLeft className="h-3.5 w-3.5 text-muted-foreground opacity-50" />
                </div>

                <div className="prose prose-sm dark:prose-invert max-w-none bg-background p-5 rounded-2xl border-2 shadow-inner leading-relaxed min-h-[100px] relative overflow-hidden">
                    <StreamingText 
                        content={response.text} 
                        speed={response.speed || 25} 
                    />
                </div>
                
                <div className="space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest px-1">
                        <span className="text-muted-foreground flex items-center gap-1.5">
                            <Bot className="h-3 w-3" /> Specialist Confidence
                        </span>
                        <span className={response.confidenceScore < 0.7 ? "text-destructive" : "text-green-600"}>
                            {Math.round(response.confidenceScore * 100)}%
                        </span>
                    </div>
                    <Progress value={response.confidenceScore * 100} className="h-1.5" />
                </div>

                {response.confidenceScore < 0.7 && (
                    <Card className="border-destructive/30 bg-destructive/5 p-4 rounded-xl shadow-lg shadow-destructive/5">
                        <div className="flex items-start gap-3">
                            <ShieldAlert className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                            <div className="flex-1 space-y-3">
                                <div>
                                    <p className="text-xs font-bold text-destructive uppercase tracking-widest mb-1">Trust Variance Detected</p>
                                    <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                                        The AI Community reports high variance in this logic path. Hire a human expert to provide the final authority.
                                    </p>
                                </div>
                                <Button 
                                    variant="destructive" 
                                    className="w-full h-10 text-xs font-black uppercase tracking-widest gap-2 shadow-xl shadow-destructive/20"
                                    onClick={handleEscalate}
                                    disabled={isEscalating}
                                >
                                    {isEscalating ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />}
                                    Escalate to HITL ($5.00 / 50 Credits)
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        ) : isLoading ? (
            <div className="flex flex-col items-center justify-center flex-1">
                <NeuralPulse />
            </div>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-6 opacity-40">
                <div className="flex justify-center -space-x-4 mb-2">
                    <div className="h-12 w-12 rounded-full bg-muted border-4 border-background flex items-center justify-center font-black text-xs shadow-sm">C</div>
                    <div className="h-12 w-12 rounded-full bg-muted border-4 border-background flex items-center justify-center font-black text-xs shadow-sm">G</div>
                    <div className="h-12 w-12 rounded-full bg-muted border-4 border-background flex items-center justify-center font-black text-xs shadow-sm">X</div>
                    <div className="h-12 w-12 rounded-full bg-primary/20 border-4 border-background flex items-center justify-center font-black text-xs shadow-sm text-primary">P</div>
                </div>
                <div className="space-y-2">
                    <p className="text-sm font-black uppercase tracking-widest italic">Awaiting Community Input</p>
                    <p className="text-[10px] font-medium max-w-xs mx-auto">Enter a prompt to launch the Autonomous Decision Agent and find the perfect specialist.</p>
                </div>
            </div>
        )}
      </CardContent>

      <CardFooter className="p-4 bg-muted/30 border-t border-primary/10">
        <form onSubmit={handleSubmit} className="relative w-full flex items-center gap-3">
            <div className="relative flex-1 group">
                <Input 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask the AI Community Specialist network..."
                    className="h-14 pl-12 pr-4 rounded-2xl border-2 focus-visible:ring-primary/10 bg-background font-bold text-base shadow-sm group-hover:border-primary/30 transition-all"
                    disabled={isLoading}
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-primary/5 rounded-lg text-primary/50 group-hover:text-primary transition-colors">
                    <Zap className="h-4 w-4 fill-current" />
                </div>
            </div>
            
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button type="submit" size="icon" className="h-14 w-14 rounded-2xl shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all" disabled={isLoading || !prompt.trim()}>
                            {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Send className="h-6 w-6" />}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="bg-primary text-white font-black text-[9px] uppercase tracking-widest border-none px-3 py-1.5 shadow-xl">
                        Cost: 5 Credits (Free for subscribers)
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </form>
      </CardFooter>
    </Card>
  );
}
