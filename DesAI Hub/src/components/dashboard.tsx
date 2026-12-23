'use client';

import { useMemo, useState, useEffect } from 'react';
import { useUser, useCollection } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import HistoryList from './history-list';
import { UsageChart } from './usage-chart';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { ArrowRight, X, Wand2, Rocket, Zap, BrainCircuit, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useNeuralMode } from './mode-context';

const getInitialVisibility = (key: string): boolean => {
    if (typeof window === 'undefined') {
        return true;
    }
    const storedValue = localStorage.getItem(key);
    return storedValue !== null ? JSON.parse(storedValue) : true;
};


export default function Dashboard({ user }: { user: any }) {
  const { desai } = useUser();
  const router = useRouter();
  const { mode } = useNeuralMode();

  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showUsage, setShowUsage] = useState(true);
  const [showExplore, setShowExplore] = useState(true);

  useEffect(() => {
    setShowSuggestions(getInitialVisibility('dashboard:showSuggestions'));
    setShowUsage(getInitialVisibility('dashboard:showUsage'));
    setShowExplore(getInitialVisibility('dashboard:showExplore'));
  }, []);


  const handleDismiss = (card: 'suggestions' | 'usage' | 'explore') => {
    if (card === 'suggestions') {
      setShowSuggestions(false);
      localStorage.setItem('dashboard:showSuggestions', 'false');
    } else if (card === 'usage') {
      setShowUsage(false);
      localStorage.setItem('dashboard:showUsage', 'false');
    } else if (card === 'explore') {
      setShowExplore(false);
      localStorage.setItem('dashboard:showExplore', 'false');
    }
  };

  const { data: allPrompts, isLoading: promptsLoading, error } = useCollection(
    'Prompt',
    q => q.eq('userId', user?.id).order('createdAt', { ascending: false }),
    [user?.id]
  );

  const recentPrompts = useMemo(() => {
      if(!allPrompts) return [];
      return allPrompts.slice(0, 3);
  }, [allPrompts]);

  const loading = promptsLoading;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 transition-colors duration-500">
        <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                    Welcome back, {user.name || user.displayName || 'Developer'}!
                </h1>
                <p className="text-muted-foreground mt-2">
                    {mode === 'fast' 
                        ? "Specialist Network is active. Ready for sub-second execution." 
                        : (mode === 'trust' ? "Neural Trust Network is active. Synergizing multiple AI brains." : "Expert Specialist engaged. High-fidelity reasoning active.")}
                </p>
            </div>
            <Button asChild size="lg" className="rounded-full shadow-lg hover:shadow-xl transition-all gap-2 px-6 bg-primary text-primary-foreground">
                <Link href={mode === 'fast' ? "/fast-mode" : "/builder"}>
                    {mode === 'fast' ? <Zap className="h-5 w-5 fill-current" /> : <Wand2 className="h-5 w-5" />}
                    {mode === 'fast' ? "Launch Specialist Chat" : "One-Prompt Web Builder"}
                </Link>
            </Button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card className="overflow-hidden relative group transition-all duration-500 bg-card/40 dark:bg-zinc-950/40 border-border dark:border-zinc-800 hover:border-zinc-700 shadow-sm hover:shadow-xl">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                        {mode === 'fast' ? <Zap className="h-32 w-32 text-zinc-100" /> : <Rocket className="h-32 w-32 text-zinc-100" />}
                    </div>
                    <CardHeader>
                        <CardTitle className="text-2xl flex items-center gap-2 text-foreground">
                            {mode === 'fast' ? (
                                <><Zap className="h-6 w-6 text-zinc-300" /> Instant Specialist Routing</>
                            ) : (mode === 'trust' ? (
                                <><ShieldCheck className="h-6 w-6 text-zinc-300" /> Neural Trust Network</>
                            ) : (
                                <><BrainCircuit className="h-6 w-6 text-zinc-300" /> Elite Specialist Chain</>
                            ))}
                        </CardTitle>
                        <CardDescription className="text-muted-foreground font-medium">
                            {mode === 'fast' 
                                ? "Ask the AI Community Specialists for high-velocity logic and storytelling."
                                : "Use our emergent AI engine to build an app or website from a single prompt."}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full sm:w-auto h-12 px-8 text-lg font-bold transition-all bg-zinc-100 text-zinc-900 hover:bg-zinc-200">
                            <Link href={mode === 'fast' ? "/fast-mode" : "/builder"}>
                                {mode === 'fast' ? "Open Neural Fast Chat" : "Go to Web Builder"} <ArrowRight className="ml-2" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                {showSuggestions && (
                    <Card>
                        <CardHeader className="flex flex-row items-start justify-between">
                            <div>
                                <CardTitle>Recent Activity</CardTitle>
                                <CardDescription>Your last few AI conversations.</CardDescription>
                            </div>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDismiss('suggestions')}>
                                <X className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {loading && (
                                <div className="space-y-4">
                                    <Skeleton className="h-16 w-full" />
                                    <Skeleton className="h-16 w-full" />
                                    <Skeleton className="h-16 w-full" />
                                </div>
                            )}
                            {error && <p className="text-destructive">Error loading history.</p>}
                            {!loading && !error && recentPrompts.length > 0 && (
                                <>
                                    <HistoryList suggestions={recentPrompts} />
                                    <Button variant="outline" className="w-full mt-4" onClick={() => router.push('/history')}>
                                        View Full History
                                    </Button>
                                </>
                            )}
                            {!loading && !error && recentPrompts.length === 0 && (
                                <Alert>
                                    <AlertTitle>No Conversations Yet!</AlertTitle>
                                    <AlertDescription>
                                        Use the search bar at the bottom of the page to get your first AI platform suggestion.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
            <div className="space-y-6">
                 {showUsage && (
                     <div className="relative">
                        <div className="flex justify-end absolute right-2 top-2 z-10 transition-opacity opacity-50 hover:opacity-100">
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDismiss('usage')}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        {loading ? <Skeleton className="h-60 w-full" /> : <UsageChart prompts={allPrompts || []} />}
                     </div>
                 )}

                 {showExplore && (
                    <Card>
                        <CardHeader className="flex flex-row items-start justify-between">
                           <div>
                             <CardTitle>Explore Platforms</CardTitle>
                             <CardDescription>Discover all available platforms.</CardDescription>
                           </div>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDismiss('explore')}>
                                <X className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full transition-all bg-primary text-primary-foreground" onClick={() => router.push('/#platforms')}>
                                Browse All Platforms <ArrowRight className="ml-2" />
                            </Button>
                        </CardContent>
                    </Card>
                 )}
            </div>
        </div>
    </div>
  );
}
