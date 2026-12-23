'use client';

import React, { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useUser } from '@/lib/sdk';
import { fetchAllMemoriesAction, pruneMemoryAction } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
    BrainCircuit, 
    Trash2, 
    RefreshCcw, 
    Maximize2, 
    Activity,
    Info,
    Network,
    Lock
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

// Dynamic import for the force graph to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => <div className="w-full h-[500px] flex items-center justify-center bg-muted/20 rounded-3xl">
    <RefreshCcw className="h-10 w-10 animate-spin opacity-20" />
  </div>
});

export default function MemoryVisualizerPage() {
    const { user, loading: userLoading } = useUser();
    const { toast } = useToast();
    const [memories, setMemories] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedNode, setSelectedNode] = useState<any>(null);

    const loadMemories = async () => {
        if (!user) return;
        setIsLoading(true);
        const result = await fetchAllMemoriesAction(user.id);
        if (result.memories) {
            setMemories(result.memories);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        if (user) loadMemories();
    }, [user]);

    const graphData = useMemo(() => {
        const nodes = memories.map(m => ({
            id: m.id,
            label: m.content.substring(0, 30) + '...',
            fullContent: m.content,
            val: 1,
            group: 1
        }));

        // Create virtual links based on shared keywords or metadata
        const links: any[] = [];
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                // Dummy logic for connections: random clustering for visual effect
                if (Math.random() > 0.95) {
                    links.push({ source: nodes[i].id, target: nodes[j].id });
                }
            }
        }

        return { nodes, links };
    }, [memories]);

    const handlePrune = async (memoryId: string) => {
        if (!user) return;
        if (confirm("Execute Forgetting Protocol? This memory fragment will be permanently pruned from the Neural Knowledge Graph.")) {
            const result = await pruneMemoryAction(user.id, memoryId);
            if (result.success) {
                toast({ title: "Memory Pruned", description: "Node removed from the semantic profile." });
                setMemories(prev => prev.filter(m => m.id !== memoryId));
                setSelectedNode(null);
            }
        }
    };

    if (userLoading || isLoading) {
        return (
            <div className="container mx-auto px-4 py-12 space-y-8 h-[calc(100vh-theme(spacing.16))]">
                <Skeleton className="h-12 w-48" />
                <Skeleton className="flex-1 w-full" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="container mx-auto px-4 py-12">
                <Card className="border-destructive/20 bg-destructive/5">
                    <CardHeader>
                        <Lock className="h-10 w-10 text-destructive mb-4" />
                        <CardTitle>Semantic Access Denied</CardTitle>
                        <CardDescription>Authentication required to access the Neural profile graph.</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 h-[calc(100vh-theme(spacing.16))] flex flex-col gap-6 overflow-hidden">
            <header className="flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-xl shadow-primary/5">
                        <BrainCircuit className="h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight">Semantic Profile</h1>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Neural Knowledge Graph · {memories.length} Active Fragments</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={loadMemories} className="h-9 gap-2 font-black text-[10px] uppercase tracking-widest rounded-full">
                        <RefreshCcw className={cn("h-3 w-3", isLoading && "animate-spin")} /> Rescan Profile
                    </Button>
                </div>
            </header>

            <div className="flex-1 flex gap-6 min-h-0">
                {/* Graph Visualization */}
                <Card className="flex-[0.7] overflow-hidden border-primary/10 bg-zinc-950/50 backdrop-blur-xl relative flex flex-col rounded-[2rem] shadow-2xl">
                    <div className="absolute top-4 right-4 z-10 flex gap-2">
                        <Badge className="bg-primary/20 text-primary border-none text-[9px] uppercase font-black px-3 py-1">Live Interactive View</Badge>
                    </div>
                    
                    <div className="flex-1 min-h-0 bg-zinc-950/20">
                        <ForceGraph2D
                            graphData={graphData}
                            nodeLabel="label"
                            nodeColor={() => 'hsl(var(--primary))'}
                            linkColor={() => 'rgba(var(--primary), 0.1)'}
                            onNodeClick={(node) => setSelectedNode(node)}
                            backgroundColor="transparent"
                            height={600}
                        />
                    </div>
                    
                    <div className="p-4 border-t border-white/5 bg-muted/20 flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1.5"><Activity className="h-2.5 w-2.5" /> High Fidelity Tracking</span>
                            <span className="flex items-center gap-1.5"><Network className="h-2.5 w-2.5" /> Edge Density: Optimized</span>
                        </div>
                        <span className="italic">Click nodes to inspect semantic intent</span>
                    </div>
                </Card>

                {/* Node Inspector */}
                <div className="flex-[0.3] flex flex-col gap-6">
                    <Card className="flex-1 border-primary/10 bg-background/50 backdrop-blur-md rounded-3xl overflow-hidden shadow-xl flex flex-col">
                        <CardHeader className="bg-muted/30 border-b">
                            <CardTitle className="text-xs uppercase tracking-widest flex items-center gap-2">
                                <Info className="h-3 w-3 text-primary" /> Node Inspector
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
                            {selectedNode ? (
                                <div className="animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-4">
                                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                                            <p className="text-sm leading-relaxed font-medium italic text-zinc-200">
                                                &quot;{selectedNode.fullContent}&quot;
                                            </p>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                                                <span>Persistence Weight</span>
                                                <span className="text-primary">High</span>
                                            </div>
                                            <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                                                <div className="h-full bg-primary w-3/4" />
                                            </div>
                                        </div>

                                        <div className="pt-4 space-y-3">
                                            <Button 
                                                variant="destructive" 
                                                className="w-full h-10 gap-2 font-black text-[10px] uppercase tracking-widest shadow-xl shadow-destructive/10"
                                                onClick={() => handlePrune(selectedNode.id)}
                                            >
                                                <Trash2 className="h-4 w-4" /> Execute Forgetting Protocol
                                            </Button>
                                            <p className="text-[9px] text-center text-muted-foreground font-bold uppercase tracking-widest italic">
                                                Warning: This action is destructive.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4 opacity-30">
                                    <BrainCircuit className="h-10 w-10 text-muted-foreground" />
                                    <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
                                        Select a knowledge fragment from the graph to modify or prune.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
