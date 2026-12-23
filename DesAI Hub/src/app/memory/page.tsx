'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@/lib/sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
    BrainCircuit, Trash2, Plus, Search, Network,
    Database, Loader2, X, Sparkles, Clock, RefreshCw, ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Memory {
    id: string;
    content: string;
    metadata?: Record<string, any>;
    createdAt: any;
}

const CATEGORIES = ['All', 'Preferences', 'Project Context', 'Technical', 'Personal', 'Branding'];

export default function MemoryVaultPage() {
    const { user, desai } = useUser();
    const { toast } = useToast();

    const [memories, setMemories] = useState<Memory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [isAdding, setIsAdding] = useState(false);
    const [newMemory, setNewMemory] = useState('');
    const [newCategory, setNewCategory] = useState('Preferences');
    const [isSaving, setIsSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const loadMemories = useCallback(async () => {
        if (!user || !desai) return;
        setIsLoading(true);
        try {
            const { data, error: loadError } = await desai
                .from('Memory')
                .select('*')
                .eq('userId', user.id)
                .order('createdAt', { ascending: false });
            
            if (loadError) throw loadError;
            
            // Map 'text' to 'content' if needed by the UI
            setMemories(data.map(d => ({ 
                id: d.id, 
                content: d.text, 
                metadata: d.metadata || {}, 
                createdAt: d.createdAt 
            } as Memory)));
        } catch (e: any) {
            console.error("Memory load error:", e);
            toast({ variant: 'destructive', title: 'Load Failed', description: 'Could not load memory vault.' });
        }
        setIsLoading(false);
    }, [user, desai, toast]);

    useEffect(() => { loadMemories(); }, [loadMemories]);

    const handleDelete = async (memoryId: string) => {
        if (!user || !desai) return;
        setDeletingId(memoryId);
        try {
            const { error: delError } = await desai
                .from('Memory')
                .delete()
                .eq('id', memoryId);
            
            if (delError) throw delError;

            setMemories(prev => prev.filter(m => m.id !== memoryId));
            toast({ title: 'Memory Erased', description: 'The AI will no longer reference this.' });
        } catch (e: any) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not delete memory.' });
        }
        setDeletingId(null);
    };

    const handleAdd = async () => {
        if (!newMemory.trim() || !user || !desai) return;
        setIsSaving(true);
        try {
            const { data, error: insError } = await desai
                .from('Memory')
                .insert({
                    text: newMemory.trim(),
                    metadata: { category: newCategory, source: 'Manual Entry' },
                    userId: user.id,
                })
                .select()
                .single();
            
            if (insError) throw insError;

            setMemories(prev => [{
                id: data.id,
                content: data.text,
                metadata: data.metadata,
                createdAt: data.createdAt,
            }, ...prev]);
            setNewMemory('');
            setIsAdding(false);
            toast({ title: 'Memory Saved', description: 'The AI will use this context in future threads.' });
        } catch (e: any) {
            console.error("Memory save error:", e);
            toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not save memory.' });
        }
        setIsSaving(false);
    };

    const filtered = memories.filter(m => {
        const matchesSearch = m.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'All' || m.metadata?.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const stats = {
        total: memories.length,
        categories: [...new Set(memories.map(m => m.metadata?.category).filter(Boolean))].length,
    };

    if (!user) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-20 text-center">
                <Network className="h-16 w-16 text-primary/20 mx-auto mb-4" />
                <h1 className="text-2xl font-black uppercase">Sign In Required</h1>
                <p className="text-muted-foreground mt-2">Access your Neural Memory Vault after signing in.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-6xl px-4 py-8 md:py-12 animate-in fade-in">
            {/* Header */}
            <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                            <Network className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase">Memory Vault</h1>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Neural Knowledge Graph</p>
                        </div>
                    </div>
                    <p className="text-muted-foreground font-medium max-w-xl mt-2">
                        Facts stored here are injected into every AI reasoning session, personalizing your experience.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={loadMemories} className="gap-2 rounded-full font-black text-[10px] uppercase tracking-widest">
                        <RefreshCw className="h-3 w-3" /> Sync
                    </Button>
                    <Button size="sm" onClick={() => setIsAdding(true)} className="gap-2 rounded-full font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20">
                        <Plus className="h-3 w-3" /> Add Memory
                    </Button>
                </div>
            </header>

            {/* Add Memory Panel */}
            {isAdding && (
                <div className="mb-8 p-6 rounded-3xl border-2 border-primary/20 bg-primary/5 animate-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            <Sparkles className="h-3 w-3" /> New Neural Fact
                        </p>
                        <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={() => setIsAdding(false)}>
                            <X className="h-3 w-3" />
                        </Button>
                    </div>
                    <Textarea
                        value={newMemory}
                        onChange={e => setNewMemory(e.target.value)}
                        placeholder="e.g. My brand color is Electric Indigo (#6366F1). Always use it in designs."
                        className="min-h-[100px] rounded-2xl border-primary/10 bg-background resize-none font-medium mb-4"
                        autoFocus
                    />
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex gap-2 flex-wrap">
                            {CATEGORIES.filter(c => c !== 'All').map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setNewCategory(cat)}
                                    className={cn(
                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border",
                                        newCategory === cat ? "bg-primary text-white border-primary" : "border-primary/20 text-muted-foreground hover:border-primary/50"
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <Button onClick={handleAdd} disabled={isSaving || !newMemory.trim()} className="rounded-full h-9 px-6 font-black text-[10px] uppercase tracking-widest gap-2">
                            {isSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldCheck className="h-3 w-3" />}
                            Save to Graph
                        </Button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Stats */}
                    <div className="rounded-3xl border-2 border-primary/10 bg-primary/5 p-6 space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            <Database className="h-3 w-3" /> Graph Stats
                        </p>
                        <div className="space-y-3">
                            {[
                                { label: 'Total Memories', value: stats.total },
                                { label: 'Categories', value: stats.categories },
                                { label: 'Sync Status', value: <Badge className="bg-green-500/20 text-green-600 border-green-500/30 text-[9px] font-black animate-pulse">Live</Badge> },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex justify-between items-center bg-background rounded-xl px-4 py-3 border">
                                    <span className="text-xs text-muted-foreground font-bold">{label}</span>
                                    <span className="font-black text-sm">{value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Search */}
                    <div className="rounded-3xl border-2 border-primary/10 p-5 space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Filter</p>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                            <Input
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search memories..."
                                className="pl-9 rounded-xl h-10 border-primary/10 text-sm"
                            />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={cn(
                                        "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border",
                                        activeCategory === cat ? "bg-primary text-white border-primary" : "border-primary/20 text-muted-foreground hover:border-primary/40"
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Memory Feed */}
                <div className="lg:col-span-3">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <BrainCircuit className="h-10 w-10 text-primary/20 animate-pulse" />
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Loading Knowledge Graph...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-3xl border-2 border-dashed border-primary/10">
                            <Network className="h-12 w-12 text-primary/20" />
                            <div className="text-center">
                                <p className="font-black uppercase tracking-widest text-sm">No Memories Found</p>
                                <p className="text-muted-foreground text-xs mt-1">Add your first fact to start personalizing the AI.</p>
                            </div>
                            <Button size="sm" onClick={() => setIsAdding(true)} className="gap-2 rounded-full font-black text-[10px] uppercase tracking-widest">
                                <Plus className="h-3 w-3" /> Add First Memory
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1 mb-4">
                                {filtered.length} memory{filtered.length !== 1 ? 'ies' : 'y'} found
                            </p>
                            {filtered.map(memory => (
                                <Card
                                    key={memory.id}
                                    className="group border-l-4 border-l-primary/40 hover:border-l-primary transition-all duration-200 rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-primary/5"
                                >
                                    <CardContent className="p-5">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                    {memory.metadata?.category && (
                                                        <Badge variant="secondary" className="text-[9px] font-black uppercase tracking-widest">
                                                            {memory.metadata.category}
                                                        </Badge>
                                                    )}
                                                    {memory.metadata?.source && (
                                                        <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">
                                                            via {memory.metadata.source}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm font-medium leading-relaxed">{memory.content}</p>
                                                <div className="flex items-center gap-1 mt-3 text-[9px] text-muted-foreground font-bold uppercase tracking-wider">
                                                    <Clock className="h-2.5 w-2.5" />
                                                    {memory.createdAt?.toDate
                                                        ? memory.createdAt.toDate().toLocaleDateString()
                                                        : 'Just now'}
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive/10 hover:text-destructive shrink-0"
                                                onClick={() => handleDelete(memory.id)}
                                                disabled={deletingId === memory.id}
                                            >
                                                {deletingId === memory.id
                                                    ? <Loader2 className="h-3 w-3 animate-spin" />
                                                    : <Trash2 className="h-3 w-3" />
                                                }
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
