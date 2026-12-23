
'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    Sparkles, 
    UserCheck, 
    ShieldAlert, 
    BrainCircuit, 
    CheckCircle2, 
    ChevronRight, 
    Layers, 
    Volume2, 
    VolumeX,
    Loader2, 
    ArrowRight,
    History,
    Settings2,
    MinusCircle,
    PlusCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateSpeechAction, type LoopResultState } from '@/app/actions';
import Link from 'next/link';
import { Badge } from './ui/badge';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface LoopResultsDialogProps {
  result: LoopResultState;
  topic: string;
  onClose: () => void;
}

export default function LoopResultsDialog({ result, topic, onClose }: LoopResultsDialogProps) {
  const [activeStep, setActiveStep] = useState(result.steps.length > 0 ? 'step-0' : 'final');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const isChain = result.steps.length > 1;
  const isSimpleResult = result.finalOutput.length < 150;

  const handleToggleVoice = async () => {
    if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
        return;
    }

    if (audioRef.current) {
        audioRef.current.play();
        setIsPlaying(true);
        return;
    }

    setIsTtsLoading(true);
    const textToRead = activeStep === 'final' 
        ? result.finalOutput 
        : result.steps[parseInt(activeStep.replace('step-', ''))].output;

    const speechResult = await generateSpeechAction(textToRead);
    
    if (speechResult.error) {
        toast({ variant: 'destructive', title: "Voice Error", description: speechResult.error });
    } else if (speechResult.audioUrl) {
        const audio = new Audio(speechResult.audioUrl);
        audioRef.current = audio;
        audio.play();
        setIsPlaying(true);
        audio.onended = () => setIsPlaying(false);
    }
    setIsTtsLoading(false);
  };

  const getVerificationUrl = () => {
    const content = `AI MULTI-MODEL BUSINESS TRACE
    
TOPIC: ${topic}
INTELLIGENT ROUTING: ${result.intent || 'DYNAMIC'}

${result.steps.map((s, i) => `STEP ${i+1} (${s.node}):\n${s.output}`).join('\n\n')}

REQUEST: Professional Human Verification needed for full business model.`;

    return `/community/ask?type=verification&title=${encodeURIComponent('Verify Output: ' + topic.substring(0, 30))}&content=${encodeURIComponent(content)}`;
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0 border-primary/20 shadow-2xl">
        <DialogHeader className="p-6 pb-2 border-b bg-muted/30">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
                <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
                    <BrainCircuit className="text-primary h-6 w-6" />
                    AI Reasoning Trace
                </DialogTitle>
                <DialogDescription className="text-sm font-medium">
                    Orchestrated across {result.steps.length} specialized reasoning layers.
                </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button 
                    variant="outline" 
                    size="sm" 
                    asChild 
                    className="h-9 gap-2 font-bold shadow-sm"
                >
                    <Link href={`/custom-loop?topic=${encodeURIComponent(topic)}`}>
                        <Settings2 className="h-4 w-4 text-primary" />
                        Tweak in Architect
                    </Link>
                </Button>
                <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-9 gap-2 font-bold shadow-sm" 
                    onClick={handleToggleVoice}
                    disabled={isTtsLoading}
                >
                    {isTtsLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isPlaying ? (
                        <VolumeX className="h-4 w-4 text-primary" />
                    ) : (
                        <Volume2 className="h-4 w-4 text-primary" />
                    )}
                    {isPlaying ? "Stop" : "Read Aloud"}
                </Button>
                <Badge className={cn("px-3 py-1 font-bold", result.intent === 'APP_BUILD' ? "bg-purple-600 shadow-purple-500/20" : "bg-blue-600 shadow-blue-500/20")}>
                    {result.intent === 'APP_BUILD' ? "Full Web Architecture" : "Intelligent Query"}
                </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-10">
            {/* 1. HERO RESULT */}
            {isSimpleResult && (
                <Card className="bg-primary/5 border-2 border-primary shadow-xl animate-in fade-in zoom-in duration-500">
                    <CardHeader className="bg-primary text-white py-2 text-center">
                        <CardTitle className="text-[10px] uppercase font-bold tracking-widest flex items-center justify-center gap-2">
                            <CheckCircle2 className="h-3 w-3" />
                            Neural Trust Verification
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-12 flex flex-col items-center text-center">
                        <div className="text-4xl md:text-6xl font-black tracking-tight text-primary leading-[1.2]">
                            {result.finalOutput}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* 2. REASONING PATH NAVIGATION */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-1 mb-2">
                    <Layers className="h-3 w-3" /> Evolution Trace: {result.steps.map((s, idx) => `(${idx+1})${s.node}`).join(' → ')}
                </div>
                <div className="mb-8 overflow-x-auto no-scrollbar pb-2">
                    <div className="flex items-center gap-2 w-fit">
                        {result.steps.map((step, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <Button 
                                    variant={activeStep === `step-${i}` ? "default" : "secondary"}
                                    size="sm"
                                    onClick={() => {
                                        setActiveStep(`step-${i}`);
                                        audioRef.current?.pause();
                                        audioRef.current = null;
                                        setIsPlaying(false);
                                    }}
                                    className={cn(
                                        "rounded-2xl h-auto py-3 px-6 flex flex-col items-start gap-0.5 border transition-all",
                                        activeStep === `step-${i}` ? "shadow-lg scale-105" : "opacity-70 hover:opacity-100"
                                    )}
                                >
                                    <span className="text-[9px] uppercase font-black tracking-tighter opacity-70">Step {i+1}</span>
                                    <span className="text-sm font-bold flex items-center gap-1">
                                        {step.node}
                                    </span>
                                </Button>
                                <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0" />
                            </div>
                        ))}
                        <Button 
                            variant={activeStep === 'final' ? "default" : "secondary"}
                            size="sm"
                            onClick={() => {
                                setActiveStep('final');
                                audioRef.current?.pause();
                                audioRef.current = null;
                                setIsPlaying(false);
                            }}
                            className={cn(
                                "rounded-2xl h-auto py-3 px-6 flex flex-col items-start gap-0.5 border bg-primary/10 text-primary hover:bg-primary/20 transition-all",
                                activeStep === 'final' ? "bg-primary text-white shadow-lg scale-105" : ""
                            )}
                        >
                            <span className="text-[9px] uppercase font-black tracking-tighter opacity-70">Consolidated</span>
                            <span className="text-sm font-bold">Final Model</span>
                        </Button>
                    </div>
                </div>

                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {result.steps.map((step, i) => (
                        activeStep === `step-${i}` && (
                            <div key={i} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <Card className="border-2 border-primary/10 shadow-sm overflow-hidden">
                                    <CardHeader className="bg-primary/5 py-4 border-b">
                                        <div className="text-center w-full">
                                            <CardTitle className="text-xl font-black uppercase tracking-tighter text-primary">{step.node} Output</CardTitle>
                                            <CardDescription>Reasoning Layer {i+1}</CardDescription>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="py-10 px-8 min-h-[450px]">
                                        <div className="prose prose-lg dark:prose-invert max-w-none mb-12 
                                            prose-p:leading-[2.2] prose-p:mb-10 prose-p:text-foreground/90 
                                            prose-headings:text-center prose-headings:text-3xl prose-headings:font-black 
                                            prose-headings:text-primary prose-headings:mt-12 prose-headings:mb-8
                                            prose-hr:border-foreground prose-hr:border-t-4 prose-hr:my-12
                                            prose-li:leading-[2.2] prose-li:mb-4
                                            tracking-wide">
                                            <ReactMarkdown>{step.output}</ReactMarkdown>
                                        </div>
                                        
                                        <Card className="border-2 border-dashed border-primary/30 bg-primary/5 rounded-3xl shadow-inner">
                                            <CardHeader className="pb-2 border-b border-primary/10">
                                                <CardTitle className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                                    <Sparkles className="h-3 w-3" /> 
                                                    Model Modification Analysis
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="pt-4 pb-6">
                                                <p className="text-sm text-foreground/80 italic font-bold leading-relaxed">
                                                    {step.modificationSummary}
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </CardContent>
                                </Card>
                                {step.artifactUrl ? (
                                    <Card className="border-2 border-dashed border-primary/20 flex flex-col items-center justify-center bg-black/5 overflow-hidden shadow-inner">
                                        {step.artifactType === 'IMAGE' ? (
                                            <div className="relative w-full aspect-square p-12">
                                                <Image src={step.artifactUrl} alt="Logo Artifact" fill className="object-contain p-12 drop-shadow-2xl" />
                                            </div>
                                        ) : (
                                            <div className="w-full aspect-video bg-black flex items-center justify-center">
                                                <video src={step.artifactUrl} controls className="w-full h-full object-contain" />
                                            </div>
                                        )}
                                        <div className="p-6 bg-muted/50 w-full text-center border-t">
                                            <Badge variant="outline" className="font-black uppercase text-[10px] tracking-widest py-1 px-4">Generated {step.artifactType}</Badge>
                                        </div>
                                    </Card>
                                ) : (
                                    <div className="hidden lg:flex flex-col items-center justify-center bg-muted/10 rounded-3xl border-4 border-dashed border-muted/30">
                                        <div className="text-center p-12 opacity-10">
                                            <BrainCircuit className="h-32 w-32 mx-auto mb-6" />
                                            <p className="text-2xl font-black uppercase tracking-tighter">Logic Module</p>
                                            <p className="text-sm font-bold uppercase">Abstract Reasoning Only</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    ))}

                    {activeStep === 'final' && (
                        <Card className="border-2 border-primary bg-primary/5 shadow-2xl overflow-hidden rounded-3xl">
                            <div className="bg-primary p-6 flex justify-between items-center text-white">
                                <h3 className="font-black text-xl uppercase tracking-tighter">Final Neural Trust Verdict</h3>
                                <Badge variant="secondary" className="font-black text-[10px] tracking-widest py-1 px-3 shadow-lg">PRODUCTION READY</Badge>
                            </div>
                            <CardContent className="p-12 md:p-20 bg-background h-[600px] overflow-y-auto">
                                <div className="prose prose-xl dark:prose-invert max-w-4xl mx-auto
                                    prose-p:leading-[2.2] prose-p:mb-12 prose-p:text-foreground/90 prose-p:text-lg
                                    prose-headings:text-center prose-headings:text-4xl prose-headings:font-black 
                                    prose-headings:text-primary prose-headings:mt-16 prose-headings:mb-10
                                    prose-hr:border-foreground prose-hr:border-t-4 prose-hr:my-16
                                    prose-li:leading-[2.2] prose-li:mb-6 prose-li:text-lg
                                    tracking-wide">
                                    <ReactMarkdown>{result.finalOutput}</ReactMarkdown>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* 4. HUMAN EXPERT TRUST LAYER */}
            <div className="pt-6">
                {isChain ? (
                    <Card className="border-2 border-blue-500/30 bg-blue-50/20 dark:bg-blue-950/10 rounded-3xl overflow-hidden">
                        <CardHeader className="py-6 px-8 flex flex-row items-center gap-6">
                            <div className="h-16 w-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-xl shadow-blue-500/30">
                                <UserCheck className="h-8 w-8" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1">
                                    <CardTitle className="text-2xl font-black uppercase tracking-tighter">Expert Review Recommended</CardTitle>
                                    <Badge className="bg-amber-500 animate-pulse border-none font-black text-[10px] tracking-widest py-1 px-3">
                                        <ShieldAlert className="h-3 w-3 mr-1" /> HIGH RISK
                                    </Badge>
                                </div>
                                <CardDescription className="text-base font-medium">
                                    This loop involved {result.steps.length} cognitive layers across multiple models. Professional human oversight is suggested.
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="pb-8 px-8">
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button variant="outline" asChild className="flex-1 border-2 border-blue-500 text-blue-600 hover:bg-blue-600 hover:text-white group h-14 text-lg font-black transition-all rounded-2xl">
                                    <Link href={getVerificationUrl()} className="flex items-center justify-center w-full gap-3">
                                        <span>Hire Verified Expert ($5)</span>
                                        <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform" />
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-dashed border-2 border-muted bg-muted/5 rounded-2xl">
                        <CardHeader className="py-6 px-8 flex flex-row items-center gap-6">
                            <div className="h-12 w-12 rounded-xl bg-muted-foreground/20 flex items-center justify-center text-muted-foreground shrink-0">
                                <History className="h-6 w-6" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <CardTitle className="text-lg font-bold uppercase tracking-tighter">Human Review Optional</CardTitle>
                                <CardDescription className="text-sm font-medium">
                                    This reasoning path is standard. Expert review is available if you require commercial guarantees.
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild className="font-black text-[10px] tracking-widest py-2 px-4 border rounded-xl hover:bg-muted transition-all">
                                <Link href="/community">Visit Community Hub</Link>
                            </Button>
                        </CardHeader>
                    </Card>
                )}
            </div>
        </div>
        
        <DialogFooter className="p-8 bg-muted/30 border-t border-primary/10">
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <Button variant="default" asChild className="flex-1 h-16 text-xl font-black uppercase tracking-tighter shadow-2xl shadow-primary/30 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]">
                <Link href={getVerificationUrl()}>
                    <Sparkles className="mr-3 h-6 w-6" />
                    Approve Assets & Deploy
                </Link>
            </Button>
            <Button variant="outline" onClick={onClose} className="h-16 px-10 font-black uppercase tracking-widest rounded-2xl border-2 hover:bg-background">Close Trace</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
