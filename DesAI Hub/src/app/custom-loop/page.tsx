
'use client';

import { useState, useEffect, Suspense, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
    Loader2, 
    Play, 
    Plus, 
    X, 
    ArrowDown, 
    BrainCircuit, 
    Trash2, 
    Settings2, 
    ChevronRight,
    Sparkles,
    Search
} from 'lucide-react';
import { runDynamicLoopAction, type LoopResultState } from '@/app/actions';
import type { CustomLoopNode } from '@/ai/flows/custom-loop.types';
import { useUser } from '@/lib/sdk';
import LoopResultsDialog from '@/components/loop-results-dialog';
import { addDocumentNonBlocking } from '@/lib/sdk/non-blocking-updates';
import { PLATFORMS, PLATFORM_CATEGORIES } from '@/lib/constants';

function CustomLoopContent() {
  const { user, desai } = useUser();
  const searchParams = useSearchParams();
  
  const [topic, setTopic] = useState('');
  const [selectedNodes, setSelectedNodes] = useState<CustomLoopNode[]>(['gemini', 'chatgpt']);
  const [result, setResult] = useState<LoopResultState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nodeFilter, setNodeFilter] = useState('');

  // Group platforms by category for the selector
  const groupedPlatforms = useMemo(() => {
    return PLATFORM_CATEGORIES.filter(c => c !== 'All').map(category => ({
        category,
        nodes: PLATFORMS.filter(p => p.category === category && p.id !== 'google-studio') // studio is more for prototyping than loops
    })).filter(group => group.nodes.length > 0);
  }, []);

  // Pick up topic from URL if present
  useEffect(() => {
    const topicParam = searchParams.get('topic');
    if (topicParam) {
      setTopic(decodeURIComponent(topicParam));
    }
  }, [searchParams]);

  const addNode = (nodeId: string) => {
    setSelectedNodes([...selectedNodes, nodeId as CustomLoopNode]);
  };

  const removeNode = (index: number) => {
    setSelectedNodes(selectedNodes.filter((_, i) => i !== index));
  };

  const clearSequence = () => {
    setSelectedNodes([]);
  };

  const handleRun = async () => {
    if (!topic) return setError("Please enter a topic.");
    if (selectedNodes.length === 0) return setError("Select at least one AI model for the loop.");

    setIsLoading(true);
    setError(null);

    const response = await runDynamicLoopAction(topic, selectedNodes, 'Free');
    
    if (response.error) {
      setError(response.error);
    } else {
      setResult(response);
      
      if (user && desai) {
          addDocumentNonBlocking(desai, 'Prompt', {
              userId: user.id,
              inputPrompt: topic,
              title: 'Architect Loop',
              status: 'COMPLETED',
              // intent and platforms are extra data that might not be in Prisma, 
              // but we can put them in metadata if we add that column later.
              lastMessage: response.finalOutput,
          });
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 md:py-16">
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
                <BrainCircuit className="h-9 w-9" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter uppercase">AI Loop Architect</h1>
        </div>
        <p className="text-muted-foreground text-xl max-w-3xl font-medium leading-relaxed">
          The ultimate multi-agent construction suite. Chain every tool from the dashboard together to build high-fidelity business models and media.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Model Selector */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="sticky top-24 border-primary/20 shadow-xl overflow-hidden max-h-[80vh] flex flex-col">
            <CardHeader className="bg-primary/5 pb-4 border-b shrink-0">
              <div className="flex justify-between items-center mb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-primary" />
                    Available Nodes
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={clearSequence} className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input 
                    placeholder="Filter nodes..." 
                    value={nodeFilter}
                    onChange={(e) => setNodeFilter(e.target.value)}
                    className="h-9 pl-8 text-xs bg-background/50"
                />
              </div>
            </CardHeader>
            <CardContent className="overflow-y-auto py-6 space-y-8 scrollbar-thin">
              {groupedPlatforms.map((group) => {
                const filteredNodes = group.nodes.filter(n => n.name.toLowerCase().includes(nodeFilter.toLowerCase()));
                if (filteredNodes.length === 0) return null;

                return (
                    <div key={group.category} className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground px-1">{group.category}</Label>
                        <div className="grid grid-cols-1 gap-2">
                            {filteredNodes.map(node => (
                                <Button 
                                    key={node.id} 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => addNode(node.id)}
                                    className="justify-between font-bold text-[11px] h-10 border-primary/10 hover:border-primary hover:bg-primary/5 transition-all group"
                                >
                                    <div className="flex items-center gap-2 truncate">
                                        <node.icon className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" />
                                        <span className="truncate">{node.name}</span>
                                    </div>
                                    <Plus className="h-3 w-3 opacity-30 group-hover:opacity-100 shrink-0" />
                                </Button>
                            ))}
                        </div>
                    </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Center Column: Sequence & Execution */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="border-primary shadow-2xl overflow-hidden">
            <CardHeader className="bg-primary p-8 text-white">
              <CardTitle className="text-2xl font-black uppercase tracking-tighter">Chain Execution</CardTitle>
              <CardDescription className="text-primary-foreground/70 font-medium">Launch the multi-agent logic chain for your objective.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-3">
                <Label htmlFor="topic" className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Objective or Concept</Label>
                <Input 
                  id="topic" 
                  placeholder="e.g., A subscription-based platform for local farmers using blockchain..." 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="h-16 text-xl font-bold focus-visible:ring-0 focus-visible:ring-offset-0 border-muted-foreground/20 rounded-2xl px-6 bg-muted/10"
                />
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary block px-1">Active Reasoning Path</Label>
                <div className="bg-muted/20 p-6 rounded-3xl border-2 border-dashed border-primary/10 shadow-inner flex flex-wrap items-center gap-4">
                  {selectedNodes.length === 0 && (
                    <div className="text-center py-8 w-full">
                        <Sparkles className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                        <p className="text-[11px] font-bold text-muted-foreground/50 uppercase tracking-widest">Assemble nodes from the sidebar</p>
                    </div>
                  )}
                  {selectedNodes.map((nodeId, i) => {
                    const platform = PLATFORMS.find(p => p.id === nodeId);
                    return (
                        <div key={i} className="flex items-center gap-3 animate-in fade-in zoom-in duration-300">
                            <div className="bg-card p-3 rounded-2xl border-2 shadow-sm flex items-center gap-3 group relative hover:border-primary transition-all">
                                <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-primary text-[9px] text-white font-black">
                                    {i + 1}
                                </span>
                                <div className="flex items-center gap-2">
                                    {platform && <platform.icon className="h-3.5 w-3.5" />}
                                    <span className="font-black text-xs uppercase tracking-tight">{platform?.name || nodeId}</span>
                                </div>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-6 w-6 absolute -top-2 -right-2 bg-destructive text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" 
                                    onClick={() => removeNode(i)}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
                            {i < selectedNodes.length - 1 && (
                                <ChevronRight className="h-4 w-4 text-primary/20" />
                            )}
                        </div>
                    )
                  })}
                </div>
              </div>

              <Button 
                className="w-full h-16 text-xl font-black uppercase tracking-tighter shadow-2xl shadow-primary/30 rounded-2xl transition-all" 
                onClick={handleRun} 
                disabled={isLoading || selectedNodes.length === 0}
              >
                {isLoading ? (
                    <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Orchestrating Chain...</>
                ) : (
                    <><Play className="mr-3 h-6 w-6" /> Launch Architecture</>
                )}
              </Button>
            </CardContent>
          </Card>

          {error && (
            <Alert variant="destructive" className="border-2 shadow-lg rounded-2xl">
                <AlertTitle className="font-black uppercase tracking-widest">Execution Error</AlertTitle>
                <AlertDescription className="font-medium">{error}</AlertDescription>
            </Alert>
          )}

          {!result && !isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-muted/10 border-dashed border-2 rounded-2xl p-6 hover:bg-primary/5 transition-colors">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Enterprise Logic</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        Chain **Oracle** or **PostgreSQL** after your reasoning layer to architect specific data schemas for your business model instantly.
                    </p>
                </Card>
                <Card className="bg-muted/10 border-dashed border-2 rounded-2xl p-6 hover:bg-blue-500/5 transition-colors">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Verified Workflow</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        End your chain with **JUnit Debugger** or **Sentry** to generate a roadmap for technical verification and logic hardening.
                    </p>
                </Card>
            </div>
          )}
        </div>
      </div>

      {result && (
        <LoopResultsDialog 
            result={result} 
            topic={topic}
            onClose={() => setResult(null)} 
        />
      )}
    </div>
  );
}

export default function CustomLoopPage() {
  return (
    <Suspense fallback={<div className="container p-20 flex justify-center"><Loader2 className="animate-spin" /></div>}>
      <CustomLoopContent />
    </Suspense>
  );
}
