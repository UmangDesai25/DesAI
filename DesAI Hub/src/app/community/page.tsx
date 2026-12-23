'use client';

import { useMemo, useState, useEffect } from "react";
import { useUser, useCollection } from "@/lib/sdk";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
    PlusCircle, 
    Search, 
    ShieldCheck, 
    Briefcase, 
    Info, 
    Users as UsersIcon, 
    TrendingUp, 
    Sparkles, 
    MessageSquare, 
    Globe,
    ExternalLink,
    Code2,
    Github,
    ArrowRight,
    Trophy,
    Medal,
    Loader2,
    Crown,
    Terminal
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Input } from "@/components/ui/input";
import TopQuestion from "@/components/top-question";
import GlobalSyncDialog from "@/components/global-sync-dialog";
import { cn } from "@/lib/utils";

// Mock data for other community questions
const EXTERNAL_CHALLENGES = [
    {
        id: 'ext-1',
        title: 'How to implement efficient pagination in DesAI with Next.js 15?',
        source: 'StackOverflow',
        points: 450,
        author: 'dev_guru',
        href: 'https://stackoverflow.com/questions/tagged/firebase'
    },
    {
        id: 'ext-2',
        title: 'Fixing hydration mismatch in React 19 concurrent mode',
        source: 'GitHub',
        points: 120,
        author: 'react_core',
        href: 'https://github.com/facebook/react/issues'
    },
    {
        id: 'ext-3',
        title: 'DeepSeek-V3 vs GPT-4o for technical documentation generation?',
        source: 'Reddit',
        points: 890,
        author: 'ai_researcher',
        href: 'https://reddit.com/r/MachineLearning'
    }
];

function useDebounce(value: string, delay: number) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
}

export default function CommunityPage() {
    const { user, desai, loading: userLoading } = useUser();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTrend, setSelectedTrend] = useState<typeof EXTERNAL_CHALLENGES[number] | null>(null);
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const { data: questions, isLoading: questionsLoading } = useCollection("Question");
    const { data: topContributors, isLoading: contributorsLoading } = useCollection("User");

    const filteredQuestions = useMemo(() => {
        if (!questions) return [];
        // Sort by createdAt descending
        const sorted = [...questions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        if (!debouncedSearchTerm) return sorted;
        return sorted.filter(q => 
            q.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            q.content.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
        );
    }, [questions, debouncedSearchTerm]);

    const sortedContributors = useMemo(() => {
        if (!topContributors) return [];
        return [...topContributors]
            .filter(u => u.points > 0)
            .sort((a, b) => b.points - a.points)
            .slice(0, 10);
    }, [topContributors]);

    const tasksCount = useMemo(() => {
        return questions?.filter(q => q.isTask).length || 0;
    }, [questions]);

    const loading = userLoading || questionsLoading || contributorsLoading;

    if(loading) {
        return (
             <div className="container mx-auto px-4 py-8 md:py-12 text-center">
                <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
                <p className="mt-4 text-muted-foreground font-black uppercase tracking-widest text-xs">Synchronizing Neural Community...</p>
            </div>
        )
    }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <header className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-primary">
                Community Hub
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl font-medium">
                The Human-in-the-Loop layer for verifying AI results. Solve daily challenges to build your reputation.
            </p>
        </div>
        <div className="flex gap-3 flex-wrap">
            <Button variant="outline" asChild className="border-primary/20 hover:bg-primary/5">
                <Link href="/community/prompts">
                    <Terminal className="mr-2 h-4 w-4 text-primary" /> Prompt Market
                </Link>
            </Button>
            {!user?.profile?.isExpert && (
                <Button variant="outline" asChild className="border-primary/20 hover:bg-primary/5 hidden sm:flex">
                    <Link href="/community/register-expert">
                        <ShieldCheck className="mr-2 h-4 w-4 text-primary" /> Become Expert
                    </Link>
                </Button>
            )}
            <Button asChild className="shadow-lg shadow-primary/20">
                <Link href="/community/ask">
                    <PlusCircle className="mr-2 h-4 w-4" /> Start Discussion
                </Link>
            </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
             {user && (
                <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                    <TopQuestion questions={questions || []} user={user as any} />
                </div>
             )}
            
            <Tabs defaultValue="all" className="w-full">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <TabsList className="bg-muted/50 p-1 rounded-xl border">
                        <TabsTrigger value="all" className="rounded-lg px-6">Discussions</TabsTrigger>
                        <TabsTrigger value="tasks" className="gap-2 rounded-lg px-6">
                            Expert Tasks
                            <Badge variant="secondary" className="h-5 px-1.5 min-w-[1.25rem] bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800">{tasksCount}</Badge>
                        </TabsTrigger>
                    </TabsList>
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Filter topics..."
                            className="pl-9 h-10 rounded-xl bg-muted/20 border-primary/5 focus-visible:ring-primary/20"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <TabsContent value="all" className="mt-0">
                    <Card className="border-primary/5 shadow-sm rounded-2xl overflow-hidden">
                        <CardContent className="p-0">
                            <div className="divide-y divide-primary/5">
                                {filteredQuestions && filteredQuestions.length > 0 ? (
                                    filteredQuestions.map(q => (
                                        <QuestionListItem key={q.id} q={q} />
                                    ))
                                ) : (
                                    <div className="text-center py-20 text-muted-foreground">
                                        <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-10" />
                                        <p className="font-bold uppercase tracking-widest text-xs">No discussions found</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="tasks" className="mt-0">
                    <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-950/10 rounded-2xl overflow-hidden">
                        <CardHeader className="bg-blue-500/5 border-b border-blue-200/50">
                            <CardTitle className="text-lg flex items-center gap-2 text-blue-700 dark:text-blue-300 uppercase tracking-tight font-black">
                                <Briefcase className="h-5 w-5" />
                                Active Verification Queue
                            </CardTitle>
                            <CardDescription className="text-blue-600/70 dark:text-blue-400/70">
                                AI-generated logic traces requiring professional validation.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-blue-200/50 dark:divide-blue-800/50">
                                {questions?.filter(q => q.isTask).length ? (
                                    questions.filter(q => q.isTask).map(q => (
                                        <QuestionListItem key={q.id} q={q} />
                                    ))
                                ) : (
                                    <div className="text-center py-20 text-blue-600/40 italic">
                                        <p>Verification queue is currently clear.</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
        
        <div className="space-y-8">
            {/* Sidebar: Global Sync Feed */}
            <Card className="border-primary/10 shadow-lg rounded-2xl overflow-hidden bg-background/50 backdrop-blur-md">
                <CardHeader className="bg-muted/30 pb-4 border-b">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
                            <Globe className="h-3 w-3 text-primary animate-pulse" />
                            Neural Trends (Global Sync)
                        </CardTitle>
                        <Badge variant="outline" className="text-[8px] font-black uppercase tracking-tighter bg-primary/5">Live Feed</Badge>
                    </div>
                    <CardDescription className="text-[10px] font-medium mt-1">Answering these builds global reputation.</CardDescription>
                </CardHeader>
                <CardContent className="pt-4 px-0">
                    <div className="divide-y divide-primary/5">
                        {EXTERNAL_CHALLENGES.map((q, i) => (
                            <button 
                                key={q.id} 
                                onClick={() => setSelectedTrend(q)}
                                className="w-full text-left block p-4 hover:bg-primary/5 transition-all group border-l-2 border-transparent hover:border-primary"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="mt-1">
                                        {q.source === 'StackOverflow' && <Code2 className="h-4 w-4 text-orange-500" />}
                                        {q.source === 'GitHub' && <Github className="h-4 w-4" />}
                                        {q.source === 'Reddit' && <MessageSquare className="h-4 w-4 text-red-500" />}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[9px] font-black uppercase tracking-widest text-primary/60">{q.source}</span>
                                            <span className="text-[9px] font-bold text-muted-foreground">•</span>
                                            <span className="text-[9px] font-bold text-muted-foreground">@{q.author}</span>
                                        </div>
                                        <p className="text-xs font-bold tracking-tight line-clamp-2 leading-snug mb-2 group-hover:text-primary transition-colors">{q.title}</p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                                                <TrendingUp className="h-2.5 w-2.5" />
                                                {q.points} Reach
                                            </div>
                                            <div className="text-[9px] font-black uppercase text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                                Answer & Sync <ExternalLink className="h-2 w-2" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </CardContent>
                <CardFooter className="bg-primary/5 py-3 border-t">
                    <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest h-auto p-0 hover:bg-transparent hover:text-primary">
                        View Inter-Community Sync <ArrowRight className="ml-2 h-3 w-3" />
                    </Button>
                </CardFooter>
            </Card>

            {/* Table 1: Community Helpers Leaderboard with Tabs */}
            <Card className="border-primary/20 shadow-xl rounded-2xl overflow-hidden bg-background">
                 <CardHeader className="bg-primary/5 pb-4 border-b">
                    <CardTitle className="flex items-center gap-2 text-base font-black uppercase tracking-tight">
                        <Trophy className="text-primary h-4 w-4" />
                        Community Rankings
                    </CardTitle>
                    <CardDescription className="text-xs font-medium">Top contributors building the DesAI ecosystem.</CardDescription>
                 </CardHeader>
                 <CardContent className="pt-6">
                    <Tabs defaultValue="all-time" className="w-full">
                        <TabsList className="grid grid-cols-3 h-8 p-1 bg-muted/50 rounded-lg mb-6">
                            <TabsTrigger value="monthly" className="text-[10px] font-black uppercase tracking-tighter">Monthly</TabsTrigger>
                            <TabsTrigger value="yearly" className="text-[10px] font-black uppercase tracking-tighter">Yearly</TabsTrigger>
                            <TabsTrigger value="all-time" className="text-[10px] font-black uppercase tracking-tighter">All-Time</TabsTrigger>
                        </TabsList>
                        <TabsContent value="monthly" className="mt-0">
                            <LeaderboardList data={sortedContributors} period="This Month" />
                        </TabsContent>
                        <TabsContent value="yearly" className="mt-0">
                            <LeaderboardList data={sortedContributors} period="This Year" />
                        </TabsContent>
                        <TabsContent value="all-time" className="mt-0">
                            <LeaderboardList data={sortedContributors} period="All-Time" />
                        </TabsContent>
                    </Tabs>
                 </CardContent>
                 <CardFooter className="bg-muted/20 py-3 text-center border-t">
                    <Button variant="link" asChild className="mx-auto h-auto p-0 text-[10px] font-black uppercase tracking-widest">
                        <Link href="/community/rewards">View Reward Rules & Prizes</Link>
                    </Button>
                 </CardFooter>
            </Card>

            <Card className="bg-primary/5 border-dashed border-2 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                        <Info className="h-4 w-4 text-primary" /> Reward Economy
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-3 leading-relaxed font-medium">
                    <div className="flex items-start gap-3">
                        <div className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center shrink-0">
                            <Sparkles className="h-3 w-3 text-primary" />
                        </div>
                        <p><strong>AI Challenge</strong>: Answer the Daily Challenge correctly to earn <strong>1 Point</strong> verified by the Neural Core.</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center shrink-0">
                            <MessageSquare className="h-3 w-3 text-primary" />
                        </div>
                        <p><strong>Expert Verification</strong>: Accepting an answer to your question awards <strong>1 Point</strong> to the helper.</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center shrink-0">
                            <Globe className="h-3 w-3 text-primary" />
                        </div>
                        <p><strong>Global Sync</strong>: Contribute to external trends to earn <strong>+2 Points</strong> via API verification.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>

      {selectedTrend && (
          <GlobalSyncDialog 
            question={selectedTrend} 
            onClose={() => setSelectedTrend(null)} 
          />
      )}
    </div>
  );
}

function LeaderboardList({ data, period }: { data: any[] | null, period: string }) {
    if (!data || data.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-10 text-xs italic font-medium opacity-50">
                Awaiting {period} rankings...
            </div>
        );
    }

    const getBadge = (points: number = 0) => {
        if (points >= 500) return { title: 'AI Architect', icon: Crown, color: 'text-yellow-500' };
        if (points >= 100) return { title: 'Prompt Master', icon: Sparkles, color: 'text-purple-500' };
        if (points >= 20) return { title: 'Logic Core', icon: Code2, color: 'text-blue-500' };
        return { title: 'Initiate', icon: ShieldCheck, color: 'text-slate-400' };
    };

    return (
        <ul className="space-y-4">
            {data.map((userEntry: any, index: number) => {
                const BadgeInfo = getBadge(userEntry.points);
                return (
                <li key={userEntry.id} className="flex items-center gap-4 group">
                    <div className={cn(
                        "font-black w-6 text-center text-xs",
                        index === 0 ? "text-yellow-500 text-lg" : 
                        index === 1 ? "text-slate-400 text-base" : 
                        index === 2 ? "text-amber-600" : "text-muted-foreground/40"
                    )}>
                        {index === 0 ? "👑" : index + 1}
                    </div>
                    <Link href={`/users/${userEntry.id}`} className="flex items-center gap-3 flex-grow hover:bg-muted/50 rounded-xl p-1.5 transition-all min-w-0 border border-transparent hover:border-primary/10 relative">
                        <Avatar className="h-8 w-8 ring-2 ring-background shadow-sm">
                            <AvatarImage src={userEntry.image} />
                            <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-black">{((userEntry.name || userEntry.email || '?') as string).charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="font-bold text-xs truncate tracking-tight">{userEntry.name || userEntry.email?.split('@')[0] || 'Member'}</span>
                                {userEntry.isExpert && <Badge className="h-3.5 px-1 py-0 text-[7px] font-black uppercase bg-primary/10 text-primary border-none">Expert</Badge>}
                            </div>
                            <div className="flex items-center gap-1 mt-0.5">
                                <BadgeInfo.icon className={cn("h-3 w-3", BadgeInfo.color)} />
                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{BadgeInfo.title}</p>
                            </div>
                        </div>
                    </Link>
                    <div className="text-[10px] font-black text-primary px-2 py-1 bg-primary/5 rounded-full whitespace-nowrap">{userEntry.points ?? 0} pts</div>
                </li>
                );
            })}
        </ul>
    );
}

function QuestionListItem({ q }: { q: any }) {
    const isVerification = q.isTask;
    return (
        <div className="flex items-start gap-5 p-6 hover:bg-muted/30 transition-all group">
            <Avatar className="h-12 w-12 ring-2 ring-background shadow-md">
                <AvatarImage src={q.authorAvatar} />
                <AvatarFallback className="bg-muted text-muted-foreground font-black">{q.authorName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-grow min-w-0">
                <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                    <Link href={`/community/question/${q.id}`} className="font-bold text-xl tracking-tight hover:text-primary transition-colors line-clamp-1 group-hover:underline group-hover:decoration-primary/30">
                        {q.title}
                    </Link>
                    {isVerification && (
                        <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50/50 gap-1 font-black text-[9px] uppercase tracking-widest px-2 py-0.5">
                            <ShieldCheck className="h-3 w-3" /> Expert Verify
                        </Badge>
                    )}
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <span>By</span>
                    <Link href={`/users/${q.authorId}`} className="text-primary font-bold hover:underline decoration-primary/30">{q.authorName}</Link>
                    <span className="opacity-30">•</span>
                    <span>{q.createdAt ? formatDistanceToNow(new Date(q.createdAt), { addSuffix: true }) : 'Just now'}</span>
                </div>
            </div>
            <div className="text-center shrink-0 min-w-[60px] p-2 bg-muted/20 rounded-xl border border-primary/5">
                <div className="font-black text-xl leading-none text-primary">{q.answerCount || 0}</div>
                <div className="text-[9px] uppercase font-black tracking-widest text-muted-foreground mt-1">Answers</div>
            </div>
        </div>
    );
}
