
'use client';

import React, { useState } from 'react';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import { 
    X, 
    Maximize2, 
    Minimize2, 
    Code2, 
    Copy, 
    Download, 
    Check,
    Monitor,
    Smartphone,
    RotateCcw,
    Edit3,
    Sparkles,
    Play
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface NeuralCanvasProps {
    code: string;
    onClose?: () => void;
    userId?: string;
    threadId?: string;
    originalPrompt?: string;
}

export default function NeuralCanvas({ code, onClose, userId, threadId, originalPrompt }: NeuralCanvasProps) {
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [localCode, setLocalCode] = useState(code.replace(/```(javascript|typescript|jsx|tsx)?/g, '').replace(/```/g, '').trim());
    const [isRefining, setIsRefining] = useState(false);
    const { toast } = useToast();

    // Clean the code to remove potential triple backticks if they leaked
    const cleanCode = code.replace(/```(javascript|typescript|jsx|tsx)?/g, '').replace(/```/g, '').trim();

    const handleCopy = () => {
        navigator.clipboard.writeText(cleanCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast({ title: "Copied", description: "Design code copied to clipboard." });
    };

    return (
        <div className={cn(
            "fixed inset-0 z-[100] flex flex-col bg-background transition-all duration-500 animate-in fade-in zoom-in-95",
            isFullscreen ? "p-0" : "p-4 md:p-8"
        )}>
            {/* Header / Toolbar */}
            <div className="flex items-center justify-between mb-4 bg-muted/30 p-2 rounded-2xl border border-primary/10 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
                        <Code2 className="h-4 w-4 text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Neural Canvas</span>
                    </div>
                    <div className="hidden sm:flex items-center border rounded-lg overflow-hidden bg-background">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setViewMode('desktop')}
                            className={cn("h-8 rounded-none px-3", viewMode === 'desktop' && "bg-muted")}
                        >
                            <Monitor className="h-4 w-4" />
                        </Button>
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setViewMode('mobile')}
                            className={cn("h-8 rounded-none px-3", viewMode === 'mobile' && "bg-muted")}
                        >
                            <Smartphone className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setIsEditing(!isEditing)} 
                        className={cn("h-8 gap-2 font-black text-[9px] uppercase tracking-widest", isEditing && "bg-primary text-primary-foreground border-primary")}
                    >
                        <Edit3 className="h-3 w-3" />
                        {isEditing ? "Viewing Live" : "Edit Code"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleCopy} className="h-8 gap-2 font-black text-[9px] uppercase tracking-widest">
                        {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                        {copied ? "Copied" : "Copy Code"}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)} className="h-8 w-8">
                        {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive">
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Sandbox Area with Sidebar Editor */}
            <div className="flex-1 flex gap-4 overflow-hidden">
                <div className={cn(
                    "relative overflow-hidden rounded-3xl border-2 border-primary/10 bg-muted/10 shadow-2xl transition-all duration-500",
                    isEditing ? "flex-[0.6]" : "flex-1"
                )}>
                    <LiveProvider code={localCode} noInline={false}>
                        <div className="absolute inset-0 flex flex-col">
                            {/* Error Tray (Float) */}
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
                                <LiveError className="rounded-xl border-2 border-destructive bg-destructive/10 p-4 text-xs font-mono text-destructive backdrop-blur-md shadow-2xl animate-in slide-in-from-top-4" />
                            </div>
                            
                            <div className="flex-1 overflow-auto bg-white dark:bg-zinc-950 flex justify-center p-8">
                                <div className={cn(
                                    "transition-all duration-500 shadow-[0_0_100px_rgba(37,99,235,0.1)]",
                                    viewMode === 'desktop' ? "w-full" : "w-[375px] h-full border-[12px] border-zinc-900 rounded-[3rem] overflow-hidden"
                                )}>
                                    <LivePreview className="w-full h-full" />
                                </div>
                            </div>
                        </div>
                    </LiveProvider>
                </div>

                {/* Monaco Sidebar */}
                <AnimatePresence>
                    {isEditing && (
                        <motion.div 
                            initial={{ x: 400, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 400, opacity: 0 }}
                            className="w-[400px] flex flex-col gap-4"
                        >
                            <Card className="flex-1 overflow-hidden border-primary/20 bg-zinc-950 flex flex-col p-0 rounded-3xl shadow-3xl">
                                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                        <Code2 className="h-3 w-3" /> Source Code
                                    </span>
                                    <Badge variant="outline" className="text-[8px] h-5 opacity-50 uppercase">Read/Write Sandbox</Badge>
                                </div>
                                <div className="flex-1 min-h-0">
                                    <Editor
                                        height="100%"
                                        defaultLanguage="javascript"
                                        theme="vs-dark"
                                        value={localCode}
                                        onChange={(val?: string) => setLocalCode(val || '')}
                                        options={{
                                            minimap: { enabled: false },
                                            fontSize: 12,
                                            lineNumbers: 'on',
                                            roundedSelection: true,
                                            scrollBeyondLastLine: false,
                                            readOnly: false,
                                            automaticLayout: true,
                                            padding: { top: 20 },
                                            fontFamily: 'var(--font-mono)',
                                        }}
                                    />
                                </div>
                                <div className="p-4 border-t border-white/5 bg-muted/20">
                                    <Button 
                                        onClick={async () => {
                                            if (!userId || !threadId) {
                                                toast({ variant: "destructive", title: "Error", description: "Context lost. Cannot refine." });
                                                return;
                                            }
                                            setIsRefining(true);
                                            toast({ title: "Neural Link Established", description: "Refining with AI Expert Pass..." });
                                            try {
                                                const { executeCpuOrchestratorAction } = await import('@/app/actions');
                                                const result: any = await executeCpuOrchestratorAction({
                                                    prompt: originalPrompt || "Refine this code based on recent manual changes.",
                                                    mode: 'EXPERT',
                                                    userId: userId,
                                                    existingDraft: localCode,
                                                    humanFeedback: "The user has made manual modifications to the code. Please perform a final expert refinement and audit pass while preserving their intent.",
                                                    isVerificationRequired: false
                                                });
                                                if (result && result.generatedCode) {
                                                    setLocalCode(result.generatedCode);
                                                    toast({ title: "Refinement Complete", description: "Architecture polished by Neural CPU." });
                                                }
                                            } catch (e: any) {
                                                toast({ variant: "destructive", title: "Refinement Failed", description: e.message });
                                            } finally {
                                                setIsRefining(false);
                                            }
                                        }} 
                                        disabled={isRefining}
                                        className="w-full h-10 gap-2 font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20"
                                    >
                                        <Sparkles className="h-4 w-4" /> 
                                        {isRefining ? "Refining Code..." : "Update with AI (Expert Pass)"}
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
            {/* Footer Status */}
            {!isFullscreen && (
                <div className="mt-4 flex items-center justify-between text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-2">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5"><Check className="h-2.5 w-2.5 text-green-500" /> Environment: Production Sandbox</span>
                        <span className="flex items-center gap-1.5"><RotateCcw className="h-2.5 w-2.5" /> Hot-Reload Active</span>
                    </div>
                    <span>Design isolation complete</span>
                </div>
            )}
        </div>
    );
}
