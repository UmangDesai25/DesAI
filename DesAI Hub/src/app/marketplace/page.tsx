'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@/lib/sdk';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
    Bot, Search, Star, Users, Copy, Loader2,
    Sparkles, Plus, BrainCircuit, TrendingUp, Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface Specialist {
    id: string;
    name: string;
    rolePrompt: string;
    creatorName: string;
    usageCount: number;
    rating: number;
    isPublic: boolean;
    createdAt: any;
}

const PERSONA_COLORS = [
    'from-violet-500/20 to-indigo-500/20 border-violet-500/20',
    'from-cyan-500/20 to-blue-500/20 border-cyan-500/20',
    'from-orange-500/20 to-amber-500/20 border-orange-500/20',
    'from-green-500/20 to-emerald-500/20 border-green-500/20',
    'from-rose-500/20 to-pink-500/20 border-rose-500/20',
];

export default function MarketplacePage() {
    const { user, desai } = useUser();
    const { toast } = useToast();
    const [specialists, setSpecialists] = useState<Specialist[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!desai) return;
        setIsLoading(true);
        try {
            const { data, error } = await desai
                .from('Specialist')
                .select('*')
                .eq('isPublic', true)
                .order('usageCount', { ascending: false });
            
            if (error) throw error;
            setSpecialists(data as Specialist[]);
        } catch (e: any) {
            console.error('Marketplace load failed', e);
            toast({ variant: 'destructive', title: 'Load Failed', description: e.message || 'Could not load specialists.' });
        }
        setIsLoading(false);
    }, [desai, toast]);

    useEffect(() => { load(); }, [load]);

    const handleCopy = async (specialist: Specialist) => {
        await navigator.clipboard.writeText(specialist.rolePrompt);
        setCopiedId(specialist.id);
        toast({ title: 'Persona Copied!', description: `"${specialist.name}" role prompt is ready to deploy.` });
        setTimeout(() => setCopiedId(null), 2000);
    };

    const filtered = specialists.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.rolePrompt.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="container mx-auto max-w-6xl px-4 py-8 md:py-12 animate-in fade-in">
            {/* Header */}
            <header className="mb-10 text-center">
                <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-primary mb-4">
                    <Globe className="h-3 w-3" /> Community Marketplace
                </div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-3">
                    Agentic Marketplace
                </h1>
                <p className="text-muted-foreground font-medium max-w-xl mx-auto">
                    Browse and hire community-built Neural Specialists for your reasoning loops.
                </p>
            </header>

            {/* Search + CTA */}
            <div className="flex flex-col sm:flex-row items-center gap-3 mb-10">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search specialists by name or expertise..."
                        className="pl-10 h-12 rounded-2xl border-primary/10 bg-muted/30 font-medium"
                    />
                </div>
                {user && (
                    <Button asChild className="rounded-2xl h-12 px-6 gap-2 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 shrink-0">
                        <Link href="/">
                            <Plus className="h-4 w-4" /> Assemble Agent
                        </Link>
                    </Button>
                )}
            </div>

            {/* Stats Bar */}
            <div className="flex items-center gap-6 mb-8 px-1">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                    <Bot className="h-3.5 w-3.5 text-primary" /> {specialists.length} Specialists
                </div>
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                    <TrendingUp className="h-3.5 w-3.5 text-green-500" /> Live Marketplace
                </div>
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-yellow-500" /> Community Built
                </div>
            </div>

            {/* Grid */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <BrainCircuit className="h-10 w-10 text-primary/20 animate-pulse" />
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Loading Specialists...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 gap-6 rounded-3xl border-2 border-dashed border-primary/10">
                    <Bot className="h-16 w-16 text-primary/20" />
                    <div className="text-center">
                        <p className="font-black uppercase tracking-widest text-lg">No Specialists Yet</p>
                        <p className="text-muted-foreground text-sm mt-2 max-w-sm">
                            Be the first to assemble and deploy a Neural Specialist to the marketplace.
                        </p>
                    </div>
                    {user && (
                        <Button asChild className="rounded-full gap-2 font-black text-[10px] uppercase tracking-widest">
                            <Link href="/"><Plus className="h-3 w-3" /> Create First Specialist</Link>
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map((specialist, i) => (
                        <Card
                            key={specialist.id}
                            className={cn(
                                "group rounded-3xl border-2 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-gradient-to-br hover:bg-white/10 dark:hover:bg-white/5",
                                PERSONA_COLORS[i % PERSONA_COLORS.length]
                            )}
                        >
                            <CardContent className="p-6 flex flex-col h-full">
                                {/* Name + Rating */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="h-12 w-12 rounded-2xl bg-background/60 backdrop-blur-sm flex items-center justify-center border border-white/10 shadow-sm">
                                        <Bot className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                                        <span className="text-xs font-black">{specialist.rating?.toFixed(1) || '5.0'}</span>
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <h3 className="text-lg font-black uppercase tracking-tight mb-1">{specialist.name}</h3>
                                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-3">
                                        by {specialist.creatorName}
                                    </p>
                                    <p className="text-sm text-foreground/80 dark:text-muted-foreground font-medium leading-relaxed line-clamp-3">
                                        {specialist.rolePrompt}
                                    </p>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/10">
                                    <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                                        <Users className="h-3 w-3" />
                                        {specialist.usageCount || 0} hires
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        className="rounded-full h-8 px-4 gap-2 font-black text-[9px] uppercase tracking-widest"
                                        onClick={() => handleCopy(specialist)}
                                    >
                                        {copiedId === specialist.id
                                            ? <><Sparkles className="h-3 w-3 text-green-500" /> Hired!</>
                                            : <><Copy className="h-3 w-3" /> Hire Agent</>
                                        }
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
