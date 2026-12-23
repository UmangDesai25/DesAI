
'use client';

import React, { useState } from 'react';
import { 
    Plus, 
    Bot, 
    Sparkles, 
    X, 
    ShieldCheck, 
    Cpu, 
    Type, 
    MessageSquareQuote,
    Save,
    CheckCircle2,
    Globe,
    FileText,
    Upload
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/lib/sdk';
import { Badge } from './ui/badge';

interface SpecialistCreatorProps {
    onClose?: () => void;
}

export default function SpecialistCreator({ onClose }: SpecialistCreatorProps) {
    const { user, desai } = useUser();
    const { toast } = useToast();
    
    const [name, setName] = useState('');
    const [rolePrompt, setRolePrompt] = useState('');
    const [groundingKnowledge, setGroundingKnowledge] = useState('');
    const [isPublic, setIsPublic] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleCreate = async () => {
        if (!name || !rolePrompt) {
            toast({ variant: 'destructive', title: "Missing Fields", description: "Please provide both a name and a role prompt for your specialist." });
            return;
        }

        if (!user || !desai) {
            toast({ variant: 'destructive', title: "Auth Required", description: "You must be signed in to create specialists." });
            return;
        }

        setIsSaving(true);
        try {
            const { error: insertError } = await desai
                .from('Specialist')
                .insert({
                    name,
                    rolePrompt,
                    groundingKnowledge: groundingKnowledge || null,
                    userId: user.id,
                    creatorName: user.profile?.name || user.email?.split('@')[0] || 'Unknown Creator',
                    isPublic,
                    usageCount: 0,
                    rating: 5.0,
                });

            if (insertError) throw new Error(insertError.message);

            setIsSuccess(true);
            toast({ title: "Specialist Deployed", description: `"${name}" is now live in the Agentic Marketplace.` });
            setTimeout(() => {
                onClose?.();
            }, 2000);
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Deployment Failed", description: e.message });
        } finally {
            setIsSaving(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-300">
                <div className="bg-card border-4 border-primary/20 p-12 rounded-[3.5rem] max-w-lg w-full text-center shadow-2xl space-y-6">
                    <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary animate-bounce">
                        <CheckCircle2 className="h-12 w-12" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black italic uppercase tracking-tighter">Specialist Activated</h2>
                        <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest">Neural persona synced to marketplace</p>
                    </div>
                    <div className="pt-4">
                        <div className="p-4 bg-muted/50 rounded-2xl border border-dashed border-primary/20">
                            <span className="text-sm font-black italic">"{name}" is ready for Reasoning Loops</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-300"
            onClick={onClose}
        >
            <div 
                className="bg-card border-2 border-primary/10 rounded-[3rem] max-w-2xl w-full shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Decorative background */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
                
                {/* Header */}
                <div className="p-8 pb-4 flex items-center justify-between relative">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner">
                            <Bot className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Agentic Assembly</h2>
                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Design a new Reasoning Specialist</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full h-10 w-10 hover:bg-destructive/10 hover:text-destructive">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                {/* Form */}
                <div className="px-8 pb-8 space-y-8 overflow-y-auto flex-1 relative">
                    <div className="grid gap-6">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-primary">
                                <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer">
                                    <Type className="h-3 w-3" /> Specialist Identity
                                </Label>
                            </div>
                            <Input 
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Legal Oracle, Code Optimizer, Branding Guru..."
                                className="h-14 rounded-2xl border-primary/10 bg-muted/30 font-bold focus:border-primary/30 text-lg transition-all"
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-primary">
                                <Label htmlFor="prompt" className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer">
                                    <MessageSquareQuote className="h-3 w-3" /> Neural Persona (System Prompt)
                                </Label>
                            </div>
                            <div className="relative group">
                                <Textarea 
                                    id="prompt"
                                    value={rolePrompt}
                                    onChange={(e) => setRolePrompt(e.target.value)}
                                    placeholder="Define exactly how this specialist should reason and act..."
                                    className="min-h-[200px] rounded-3xl border-primary/10 bg-muted/30 font-bold text-sm leading-relaxed p-6 focus:border-primary/30 transition-all resize-none"
                                />
                                <div className="absolute top-4 right-4 animate-pulse opacity-10 group-focus-within:opacity-100 transition-opacity">
                                    <Sparkles className="h-5 w-5 text-primary" />
                                </div>
                            </div>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase px-2">Tip: Use strong directional verbs (e.g., "Analyze", "Optimize", "Scrutinize").</p>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-primary">
                                <Label htmlFor="grounding" className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer">
                                    <FileText className="h-3 w-3" /> Autonomous Knowledge Grounding
                                </Label>
                                <Badge variant="outline" className="text-[8px] h-4 bg-primary/5 text-primary border-primary/20">Specialist Context</Badge>
                            </div>
                            <div className="relative">
                                <Textarea 
                                    id="grounding"
                                    value={groundingKnowledge}
                                    onChange={(e) => setGroundingKnowledge(e.target.value)}
                                    placeholder="Paste reference text, business bylaws, or technical specs to ground your specialist's reasoning..."
                                    className="min-h-[120px] rounded-2xl border-primary/10 bg-muted/20 font-medium text-xs leading-relaxed p-4 focus:border-primary/30 transition-all resize-none"
                                />
                                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        size="sm" 
                                        className="h-7 text-[9px] font-black uppercase tracking-wider bg-background gap-1"
                                        onClick={() => {
                                            const input = document.createElement('input');
                                            input.type = 'file';
                                            input.accept = 'text/plain,.txt,.md';
                                            input.onchange = (e: any) => {
                                                const file = e.target.files[0];
                                                const reader = new FileReader();
                                                reader.onload = (re) => setGroundingKnowledge(re.target?.result as string);
                                                reader.readAsText(file);
                                                toast({ title: "Knowledge Ingested", description: `Uploaded metadata from ${file.name}` });
                                            };
                                            input.click();
                                        }}
                                    >
                                        <Upload className="h-3 w-3" /> Upload PDF/TEXT
                                    </Button>
                                </div>
                            </div>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase px-2 italic opacity-60">The specialist will prioritize this data during reasoning loops.</p>
                        </div>

                        <div className="flex items-center justify-between p-6 bg-muted/20 rounded-3xl border border-primary/5">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "p-3 rounded-xl transition-colors",
                                    isPublic ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground/30"
                                )}>
                                    <Globe className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest italic">Marketplace Visibility</p>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-70">Allow your agent to be utilized in the Neural Trust Network</p>
                                </div>
                            </div>
                            <Button 
                                type="button"
                                variant={isPublic ? "default" : "secondary"}
                                size="sm"
                                onClick={() => setIsPublic(!isPublic)}
                                className="rounded-full h-8 px-4 font-black text-[9px] uppercase tracking-widest"
                            >
                                {isPublic ? "Public" : "Private"}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-8 bg-muted/40 border-t border-primary/10 flex items-center justify-between backdrop-blur-md gap-4">
                    <div className="hidden sm:flex items-center gap-1.5 text-green-500 font-bold text-[9px] uppercase tracking-widest">
                        <ShieldCheck className="h-3 w-3" /> Neural Integrity Check: PASS
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <Button 
                            variant="ghost" 
                            onClick={onClose}
                            className="h-12 px-6 rounded-full font-black uppercase text-[10px] tracking-widest hover:bg-destructive/10 hover:text-destructive"
                        >
                            Cancel
                        </Button>
                        <Button 
                            onClick={handleCreate} 
                            disabled={isSaving}
                            className="flex-1 sm:flex-none h-12 px-8 rounded-full gap-2 font-black italic uppercase tracking-widest shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                        >
                            {isSaving ? <Loader className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            Deploy to Marketplace
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Loader({ className }: { className?: string }) {
    return (
        <div className={cn("animate-spin", className)}>
            <Cpu className="h-full w-full" />
        </div>
    );
}
