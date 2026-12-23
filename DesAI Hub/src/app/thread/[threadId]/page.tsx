'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useCollection, useDoc } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { 
    Send, 
    Loader2, 
    Bot, 
    User, 
    ArrowLeft, 
    Zap, 
    BrainCircuit, 
    ShieldAlert, 
    Sparkles,
    Search,
    PenTool,
    Code2,
    Activity,
    Share2,
    Download,
    Mail,
    Calendar,
    Instagram,
    ExternalLink,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { continueThreadAction, triggerHumanAuditAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import TrustTrace from '@/components/trust-trace';
import WarRoomTrace from '@/components/war-room-trace';
import NeuralCanvas from '@/components/neural-canvas';

export default function ThreadPage() {
    const params = useParams();
    const router = useRouter();
    const { user, desai, isUserLoading: userLoading } = useUser();
    const { toast } = useToast();
    const threadId = params.threadId as string;

    const [prompt, setPrompt] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isEscalating, setIsEscalating] = useState(false);
    const [showCanvas, setShowCanvas] = useState<string | null>(null);
    const [isSharing, setIsSharing] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const { data: threadData, isLoading: threadLoading } = useDoc('Prompt', threadId);

    const { data: messages, isLoading: messagesLoading } = useCollection(
        'Message',
        q => q.eq('promptId', threadId).order('createdAt', { ascending: true }),
        [threadId]
    );

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const getSpecialistIcon = (name?: string) => {
        switch (name) {
            case 'CLAUDE': return <PenTool className="h-3 w-3" />;
            case 'CHATGPT': return <Code2 className="h-3 w-3" />;
            case 'PERPLEXITY': return <Search className="h-3 w-3" />;
            case 'DEEPSEEK': return <BrainCircuit className="h-3 w-3" />;
            case 'GEMINI': return <Zap className="h-3 w-3" />;
            default: return <Bot className="h-3 w-3" />;
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !prompt.trim() || isSubmitting) return;

        setIsSubmitting(true);
        const result = await continueThreadAction(user.id, threadId, prompt);

        if (result.error) {
            toast({ variant: 'destructive', title: "Error", description: result.error });
        } else {
            setPrompt('');
        }
        setIsSubmitting(false);
    };

    const handleEscalate = async (originalPrompt: string, aiResponse: string) => {
        if (!user) return;
        setIsEscalating(true);
        const result = await triggerHumanAuditAction(user.id, originalPrompt, aiResponse);
        if (result.success) {
            toast({ title: "Task Escalated!", description: "A human expert has been assigned to verify this reasoning." });
        } else {
            toast({ variant: 'destructive', title: "Escalation Failed", description: result.error });
        }
        setIsEscalating(false);
    };

    const handleShare = async () => {
        if (!user || !desai || !messages) return;
        setIsSharing(true);
        try {
            const { data: sharedDoc, error: sError } = await desai.from('SharedThread').insert({
                originalThreadId: threadId,
                inputPrompt: threadData?.inputPrompt,
                ownerId: user.id,
                ownerName: user.name || 'Anonymous',
            }).select().single();

            if (sError) throw sError;

            // Copy messages to shared messages
            const { error: mError } = await desai.from('SharedMessage').insert(
                (messages || []).map(msg => ({
                    sharedThreadId: sharedDoc.id,
                    role: msg.role,
                    content: msg.content,
                }))
            );

            if (mError) throw mError;

            const shareUrl = `${window.location.origin}/share/${sharedDoc.id}`;
            await navigator.clipboard.writeText(shareUrl);
            toast({ title: 'Link Copied!', description: 'Share this link to let anyone view this thread.' });
        } catch (e: any) {
            toast({ variant: 'destructive', title: 'Share Failed', description: e.message });
        }
        setIsSharing(false);
    };

    const handleExport = () => {
        if (!messages) return;
        const lines = [
            `# ${threadData?.inputPrompt || 'DesAI Thread'}`,
            `> Exported from DesAI Hub on ${new Date().toLocaleDateString()}`,
            '',
            ...( messages || []).map(msg =>
                `**${msg.role === 'user' ? '👤 You' : '🤖 DesAI'}:**\n\n${msg.content}\n`
            ),
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `desai-thread-${threadId.substring(0, 8)}.md`;
        a.click();
        URL.revokeObjectURL(url);
        toast({ title: 'Exported!', description: 'Thread saved as a Markdown file.' });
    };

    if (userLoading || threadLoading) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-12 space-y-8">
                <Skeleton className="h-12 w-48" />
                <Skeleton className="h-[60vh] w-full" />
            </div>
        );
    }

    if (!user || !threadData) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-12 text-center">
                <h1 className="text-2xl font-bold">Conversation Not Found</h1>
                <Button onClick={() => router.push('/')} className="mt-4">Return Home</Button>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-4xl px-4 py-8 md:py-12 flex flex-col h-[calc(100vh-theme(spacing.16))]">
            <header className="mb-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                    <Button variant="ghost" size="icon" onClick={() => router.push('/history')} className="rounded-full shrink-0">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div className="min-w-0">
                        <h1 className="text-xl font-black uppercase tracking-tight truncate max-w-md">
                            {threadData.inputPrompt}
                        </h1>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                            Thread · {threadId.substring(0, 8)}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={handleExport} className="gap-2 rounded-full font-black text-[9px] uppercase tracking-widest h-8 px-3 hidden sm:flex">
                        <Download className="h-3 w-3" /> Export
                    </Button>
                    <Button size="sm" onClick={handleShare} disabled={isSharing} className="gap-2 rounded-full font-black text-[9px] uppercase tracking-widest h-8 px-3 shadow-md shadow-primary/20">
                        {isSharing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Share2 className="h-3 w-3" />}
                        Share
                    </Button>
                </div>
            </header>

            <Card className="flex-1 flex flex-col overflow-hidden border-primary/10 shadow-2xl bg-background/50 backdrop-blur-md">
                <CardContent className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth">
                    {messagesLoading ? (
                        <div className="space-y-6">
                            <Skeleton className="h-20 w-3/4" />
                            <Skeleton className="h-32 w-full" />
                        </div>
                    ) : messages?.map((msg, idx) => (
                        <div key={msg.id} className={cn(
                            "flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                            msg.role === 'user' ? "items-end" : "items-start"
                        )}>
                            <div className="flex items-center gap-2 px-1">
                                {msg.role === 'user' ? (
                                    <>
                                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Author</span>
                                        <div className="p-1 bg-muted rounded-md"><User className="h-3 w-3" /></div>
                                    </>
                                ) : (
                                    <>
                                        <div className="p-1 bg-primary/10 rounded-md text-primary">
                                            {getSpecialistIcon(msg.routedTo)}
                                        </div>
                                        <span className="text-[9px] font-black uppercase tracking-widest text-primary">
                                            {msg.routedTo || 'Assistant'}
                                        </span>
                                    </>
                                )}
                            </div>

                            <div className={cn(
                                "max-w-[85%] rounded-3xl text-sm leading-relaxed shadow-sm border",
                                msg.role === 'user' 
                                    ? "bg-muted/50 border-muted rounded-tr-none px-5 py-4" 
                                    : "bg-background border-primary/10 rounded-tl-none prose prose-sm dark:prose-invert w-full"
                            )}>
                                {msg.arenaDebate ? (
                                    <div className="not-prose w-full">
                                        {msg.arenaDebate.length > 3 ? (
                                            <WarRoomTrace
                                                debate={msg.arenaDebate} 
                                                synthesis={msg.content} 
                                                auditReport={msg.auditReport}
                                                processingTimeMs={msg.processingTimeMs}
                                            />
                                        ) : (
                                            <TrustTrace 
                                                debate={msg.arenaDebate} 
                                                synthesis={msg.content} 
                                                auditReport={msg.auditReport}
                                                processingTimeMs={msg.processingTimeMs}
                                            />
                                        )}
                                    </div>
                                ) : (
                                    <div className="px-5 py-4">
                                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                                    </div>
                                )}

                                {msg.role === 'assistant' && msg.actionResult && (
                                    <div className="mt-4 border-t border-primary/10 pt-4 px-5 pb-5">
                                        <div className={cn(
                                            "rounded-2xl border p-4 flex flex-col gap-4",
                                            msg.actionResult.status === 'SUCCESS' ? "bg-green-500/5 border-green-500/20" : "bg-red-500/5 border-red-500/20"
                                        )}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "p-2 rounded-xl",
                                                        msg.actionResult.status === 'SUCCESS' ? "bg-green-500/20 text-green-600" : "bg-red-500/20 text-red-600"
                                                    )}>
                                                        {msg.actionResult.tool === 'sendEmail' && <Mail className="h-5 w-5" />}
                                                        {msg.actionResult.tool === 'addCalendarEvent' && <Calendar className="h-5 w-5" />}
                                                        {msg.actionResult.tool === 'postToInstagram' && <Instagram className="h-5 w-5" />}
                                                        {msg.actionResult.tool === 'deployWebsite' && <ExternalLink className="h-5 w-5" />}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-xs font-black uppercase tracking-widest leading-none mb-1">
                                                            {msg.actionResult.tool.replace(/([A-Z])/g, ' $1').trim()}
                                                        </h4>
                                                        <div className="flex items-center gap-1.5">
                                                            {msg.actionResult.status === 'SUCCESS' ? (
                                                                <CheckCircle2 className="h-3 w-3 text-green-500" />
                                                            ) : (
                                                                <XCircle className="h-3 w-3 text-red-500" />
                                                            )}
                                                            <span className="text-[10px] font-bold opacity-70">
                                                                Execution {msg.actionResult.status}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                {msg.actionResult.meta?.url && (
                                                    <Button variant="outline" size="sm" asChild className="h-8 rounded-full text-[10px] font-black uppercase tracking-widest gap-2">
                                                        <a href={msg.actionResult.meta.url} target="_blank" rel="noopener noreferrer">
                                                            Visit Link
                                                        </a>
                                                    </Button>
                                                )}
                                            </div>
                                            
                                            <p className="text-[11px] font-medium leading-relaxed opacity-80">
                                                {msg.actionResult.message}
                                            </p>

                                            {msg.actionResult.args && (
                                                <div className="bg-muted/50 rounded-lg p-3">
                                                    <div className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-2">Parameters</div>
                                                    <div className="grid grid-cols-1 gap-2">
                                                        {Object.entries(msg.actionResult.args).map(([key, val]) => (
                                                            <div key={key} className="flex items-start gap-2 text-[10px]">
                                                                <span className="font-bold text-primary shrink-0">{key}:</span>
                                                                <span className="truncate opacity-70">{String(val)}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {msg.role === 'assistant' && msg.generatedCode && (
                                    <div className="mt-4 pt-4 border-t border-primary/10 px-5">
                                        <Button 
                                            variant="secondary" 
                                            size="sm" 
                                            onClick={() => setShowCanvas(msg.generatedCode)}
                                            className="w-full h-10 gap-2 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/10 hover:shadow-primary/20 transition-all group lg:w-auto px-6"
                                        >
                                            <Sparkles className="h-4 w-4 text-primary group-hover:scale-125 transition-transform" />
                                            Preview Design Live
                                            <span className="ml-2 py-0.5 px-2 bg-primary/20 text-primary rounded-full text-[8px] animate-pulse">Neural Canvas</span>
                                        </Button>
                                    </div>
                                )}
                                
                                {msg.role === 'assistant' && msg.confidenceScore !== undefined && !msg.arenaDebate && (
                                    <div className="mt-6 pt-4 border-t border-dashed border-primary/10 space-y-3 px-5">
                                        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                                            <span className="flex items-center gap-1.5"><Activity className="h-2.5 w-2.5" /> Specialist Confidence</span>
                                            <span className={msg.confidenceScore < 0.7 ? "text-destructive" : "text-green-600"}>
                                                {Math.round(msg.confidenceScore * 100)}%
                                            </span>
                                        </div>
                                        <Progress value={msg.confidenceScore * 100} className="h-1" />
                                        
                                        {msg.confidenceScore < 0.7 && (
                                            <Button 
                                                variant="destructive" 
                                                size="sm" 
                                                onClick={() => handleEscalate(messages[idx-1]?.content || '', msg.content)}
                                                className="w-full h-8 text-[9px] font-black uppercase tracking-widest gap-2 shadow-lg shadow-destructive/20"
                                                disabled={isEscalating}
                                            >
                                                {isEscalating ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldAlert className="h-3 w-3" />}
                                                Escalate to Expert (50 Credits)
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={scrollRef} />
                </CardContent>

                <CardFooter className="p-4 bg-muted/30 border-t border-primary/10">
                    <form onSubmit={handleSend} className="w-full flex items-center gap-3">
                        <div className="relative flex-1">
                            <Input 
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Continue the conversation..."
                                className="h-12 pl-10 rounded-2xl bg-background border-2 border-primary/20 focus-visible:ring-primary/10 font-medium"
                                disabled={isSubmitting}
                            />
                            <Bot className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
                        </div>
                        <Button type="submit" size="icon" className="h-12 w-12 rounded-2xl shadow-xl shadow-primary/20" disabled={isSubmitting || !prompt.trim()}>
                            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                        </Button>
                    </form>
                </CardFooter>
            </Card>

            {showCanvas && (
                <NeuralCanvas 
                    code={showCanvas} 
                    onClose={() => setShowCanvas(null)} 
                    userId={user.id}
                    threadId={threadId}
                    originalPrompt={threadData.inputPrompt}
                />
            )}
        </div>
    );
}
