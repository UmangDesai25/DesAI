
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    Zap, 
    Bot, 
    BrainCircuit, 
    ArrowRightLeft, 
    ShieldAlert, 
    UserCheck, 
    Sparkles, 
    Code2, 
    PenTool, 
    Search,
    Loader2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { triggerHumanAuditAction } from '@/app/actions';
import { useUser } from '@/lib/sdk';
import { useToast } from '@/hooks/use-toast';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { cn } from '@/lib/utils';

interface FastModeResultDialogProps {
  result: {
    topic: string;
    text: string;
    confidenceScore: number;
    routedTo: string;
    routingReason: string;
    orchestratorAnalysis: string;
  } | null;
  onClose: () => void;
}

export default function FastModeResultDialog({ result, onClose }: FastModeResultDialogProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const [isEscalating, setIsEscalating] = useState(false);

  if (!result) return null;

  const getSpecialistIcon = (name: string) => {
    switch (name) {
        case 'CLAUDE': return <PenTool className="h-4 w-4" />;
        case 'CHATGPT': return <Code2 className="h-4 w-4" />;
        case 'PERPLEXITY': return <Search className="h-4 w-4" />;
        case 'DEEPSEEK': return <BrainCircuit className="h-4 w-4" />;
        default: return <Zap className="h-4 w-4" />;
    }
  };

  const handleEscalate = async () => {
    if (!user || !result) return;
    setIsEscalating(true);
    
    const auditResult = await triggerHumanAuditAction(user.id, result.topic, result.text);
    
    if (auditResult.success) {
        toast({ title: "Task Escalated!", description: "A human expert has been assigned to verify this reasoning." });
        onClose();
    } else {
        toast({ variant: 'destructive', title: "Escalation Failed", description: auditResult.error });
    }
    setIsEscalating(false);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 border-yellow-500/20 shadow-2xl shadow-yellow-500/10">
        <DialogHeader className="p-6 bg-yellow-500/5 border-b border-yellow-500/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500 rounded-lg text-white">
                    <Zap className="h-6 w-6 fill-current" />
                </div>
                <div>
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter">Fast Mode Execution</DialogTitle>
                    <DialogDescription className="text-xs font-bold uppercase tracking-widest text-yellow-600/60">Community Specialist Network</DialogDescription>
                </div>
            </div>
            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20 font-black text-[10px] uppercase px-3 py-1">
                Cost: 5 Credits
            </Badge>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Orchestrator Layer */}
            <div className="bg-muted/30 border border-dashed p-4 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <BrainCircuit className="h-12 w-12" />
                </div>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary mb-2">
                    <Bot className="h-3 w-3" /> DesAI Orchestrator Analysis
                </div>
                <p className="text-sm font-medium text-foreground/80 leading-relaxed italic">
                    "{result.orchestratorAnalysis}"
                </p>
            </div>

            {/* Neural Handoff */}
            <div className="flex items-center gap-4 p-3 bg-yellow-500/5 rounded-xl border border-yellow-500/20">
                <div className="flex -space-x-2 shrink-0">
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-[10px] text-white font-bold border-2 border-background shadow-sm">D</div>
                    <div className="h-8 w-8 rounded-full bg-yellow-500 flex items-center justify-center text-[10px] text-white font-bold border-2 border-background shadow-sm">
                        {result.routedTo.charAt(0)}
                    </div>
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-yellow-700">Neural Handoff: {result.routedTo}</span>
                        {getSpecialistIcon(result.routedTo)}
                    </div>
                    <p className="text-[10px] text-muted-foreground truncate">{result.routingReason}</p>
                </div>
                <ArrowRightLeft className="h-4 w-4 text-muted-foreground opacity-30" />
            </div>

            {/* Result Content */}
            <Card className="border-2 shadow-inner overflow-hidden">
                <CardContent className="p-6 prose prose-sm dark:prose-invert max-w-none leading-relaxed">
                    <ReactMarkdown>{result.text}</ReactMarkdown>
                </CardContent>
            </Card>

            {/* Confidence Metric */}
            <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">
                    <span>Neural Trust Verification</span>
                    <span className={result.confidenceScore < 0.7 ? "text-destructive" : "text-green-600"}>
                        {Math.round(result.confidenceScore * 100)}%
                    </span>
                </div>
                <Progress value={result.confidenceScore * 100} className="h-1.5" />
            </div>

            {/* Safety Bridge */}
            {result.confidenceScore < 0.7 && (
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
                                Escalate to Human Expert (50 Credits)
                            </Button>
                        </div>
                    </div>
                </Card>
            )}
        </div>

        <DialogFooter className="p-6 bg-muted/30 border-t flex flex-col sm:flex-row gap-3">
            <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-[10px] tracking-widest">Close Response</Button>
            <Button asChild className="flex-1 h-12 text-lg font-black uppercase tracking-tighter bg-yellow-500 hover:bg-yellow-600 shadow-xl shadow-yellow-500/20 rounded-xl">
                <button onClick={onClose}>
                    <Sparkles className="mr-2 h-5 w-5" /> Done
                </button>
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
