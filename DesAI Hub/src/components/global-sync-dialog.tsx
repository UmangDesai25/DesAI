'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
    Globe, 
    Send, 
    Loader2, 
    CheckCircle2, 
    ExternalLink, 
    Wifi, 
    Server, 
    Terminal,
    Code2,
    Github,
    MessageSquare,
    Zap,
    ShieldCheck
} from 'lucide-react';
import { useUser } from '@/lib/sdk';
import { syncExternalAnswerAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface GlobalSyncDialogProps {
  question: {
    id: string;
    title: string;
    source: string;
    author: string;
    href: string;
  };
  onClose: () => void;
}

export default function GlobalSyncDialog({ question, onClose }: GlobalSyncDialogProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'TRANSMITTING' | 'VERIFYING' | 'SUCCESS'>('IDLE');
  const [error, setError] = useState<string | null>(null);

  const handleSync = async () => {
    if (!user) {
        toast({ variant: 'destructive', title: "Auth Required", description: "Sign in to contribute to the neural network." });
        return;
    }
    if (answer.length < 20) {
        toast({ variant: 'destructive', title: "Low Fidelity", description: "Your answer must be at least 20 characters for API validation." });
        return;
    }

    setStatus('TRANSMITTING');
    setError(null);

    const result = await syncExternalAnswerAction(user.id, question.source, answer);

    if (result.success) {
        setStatus('VERIFYING');
        setTimeout(() => setStatus('SUCCESS'), 1500);
    } else {
        setError(result.error || "Neural link failure.");
        setStatus('IDLE');
    }
  };

  if (status === 'SUCCESS') {
    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-green-50 dark:bg-green-950/20 border-green-500 overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <CheckCircle2 className="h-32 w-32" />
                </div>
                <div className="text-center py-10 space-y-6 relative z-10">
                    <div className="h-20 w-20 bg-green-600 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-green-500/20 animate-in zoom-in duration-500">
                        <ShieldCheck className="h-10 w-10 text-white" />
                    </div>
                    <DialogHeader className="text-center">
                        <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-green-800 dark:text-green-300">
                            Neural Sync Complete
                        </DialogTitle>
                        <DialogDescription className="text-sm font-medium text-green-700/80 dark:text-green-400/80 mt-2">
                            Your contribution has been successfully routed to <strong>{question.source}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="bg-white/50 dark:bg-black/20 p-4 rounded-xl border border-green-500/20">
                        <p className="text-[10px] font-black uppercase tracking-widest text-green-600 mb-1">Reputation Awarded</p>
                        <p className="text-3xl font-black text-green-700 dark:text-green-400">+2 PTS</p>
                    </div>
                    <Button onClick={onClose} className="w-full h-12 text-lg font-bold bg-green-600 hover:bg-green-700 border-none shadow-lg">
                        Close Terminal
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden border-primary/20 shadow-2xl">
        <div className="bg-primary p-6 text-white relative">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Globe className="h-5 w-5 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Cross-Community Neural Link</span>
                </div>
                <Badge variant="outline" className="bg-white/10 text-white border-white/20 font-black text-[9px] uppercase tracking-widest px-3 py-1">
                    API Tunneling Active
                </Badge>
            </div>
            
            <DialogHeader className="text-left">
                <DialogTitle className="text-xl md:text-2xl font-black tracking-tight leading-tight mb-2">
                    {question.title}
                </DialogTitle>
                <DialogDescription className="text-xs font-bold text-white/70 flex items-center gap-4">
                    <span className="flex items-center gap-1.5">
                        {question.source === 'StackOverflow' && <Code2 className="h-3.5 w-3.5" />}
                        {question.source === 'GitHub' && <Github className="h-3.5 w-3.5" />}
                        {question.source === 'Reddit' && <MessageSquare className="h-3.5 w-3.5" />}
                        {question.source}
                    </span>
                    <span>•</span>
                    <span>@{question.author}</span>
                </DialogDescription>
            </DialogHeader>
        </div>

        <div className="p-8 space-y-6">
            {status === 'IDLE' ? (
                <>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between ml-1">
                            <Label htmlFor="answer" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Draft Your Response</Label>
                            <span className="text-[9px] font-bold text-primary/50 uppercase tracking-widest">Markdown Enabled</span>
                        </div>
                        <Textarea 
                            id="answer"
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Provide a high-fidelity technical answer to sync with the global community..."
                            rows={8}
                            className="resize-none text-base border-2 focus-visible:ring-primary/10 rounded-2xl p-4 bg-muted/10 font-medium"
                        />
                    </div>
                    {error && <p className="text-xs font-bold text-destructive uppercase tracking-widest">{error}</p>}
                </>
            ) : (
                <div className="py-12 flex flex-col items-center justify-center space-y-8 text-center">
                    <div className="relative">
                        <div className="absolute inset-[-20px] animate-ping rounded-full bg-primary/10" />
                        <div className="relative h-24 w-24 rounded-3xl bg-muted flex items-center justify-center border-2 border-primary/20 shadow-inner">
                            {status === 'TRANSMITTING' ? (
                                <Wifi className="h-10 w-10 text-primary animate-pulse" />
                            ) : (
                                <Zap className="h-10 w-10 text-primary animate-bounce" />
                            )}
                        </div>
                    </div>
                    <div className="space-y-3">
                        <h3 className="text-2xl font-black uppercase tracking-tighter text-primary">
                            {status === 'TRANSMITTING' ? "Transmitting via API Tunnel" : "Verifying Reasoning Data"}
                        </h3>
                        <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto">
                            {status === 'TRANSMITTING' 
                                ? `Routing encrypted reasoning packet to the ${question.source} gateway...` 
                                : `The Neural Core is validating the semantic integrity of your response.`}
                        </p>
                    </div>
                    <div className="w-64 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary animate-progress-flow" style={{ width: '40%' }} />
                    </div>
                </div>
            )}
        </div>

        {status === 'IDLE' && (
            <DialogFooter className="p-8 bg-muted/30 border-t flex flex-col sm:flex-row gap-3">
                <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-[10px] tracking-widest">Cancel</Button>
                <Button onClick={handleSync} className="flex-1 h-12 text-lg font-black uppercase tracking-tighter shadow-xl shadow-primary/20 rounded-xl">
                    <Send className="mr-2 h-5 w-5" /> Answer & Sync Contribution
                </Button>
            </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
