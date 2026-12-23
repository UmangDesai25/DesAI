'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useUser } from '@/lib/sdk';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, Bot, User, Lock, BrainCircuit } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt: any;
}

export default function SharedThreadPage() {
    const params = useParams();
    const router = useRouter();
    const threadId = params.threadId as string;

    const [threadData, setThreadData] = useState<any>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isNotFound, setIsNotFound] = useState(false);
    const [ownerName, setOwnerName] = useState('');

    const { desai } = useUser();

    useEffect(() => {
        const load = async () => {
            if (!desai || !threadId) return;
            try {
                // Fetch thread from Prompt table
                const { data: promptData, error: promptError } = await desai
                    .from('Prompt')
                    .select('*, user:User(name)')
                    .eq('id', threadId)
                    .single();

                if (promptError || !promptData) {
                    setIsNotFound(true);
                    setIsLoading(false);
                    return;
                }

                setThreadData(promptData);
                setOwnerName(promptData.user?.name || 'Anonymous');

                // Fetch messages for this thread
                const { data: msgData, error: msgError } = await desai
                    .from('Message')
                    .select('*')
                    .eq('promptId', threadId)
                    .order('createdAt', { ascending: true });

                if (msgError) throw msgError;
                setMessages(msgData as Message[]);
            } catch (e) {
                console.error("Shared thread load failed:", e);
                setIsNotFound(true);
            }
            setIsLoading(false);
        };
        load();
    }, [threadId, desai]);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center gap-3 flex-col">
                <BrainCircuit className="h-10 w-10 text-primary/30 animate-pulse" />
                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Loading Shared Thread...</p>
            </div>
        );
    }

    if (isNotFound) {
        return (
            <div className="flex min-h-screen items-center justify-center flex-col gap-6 p-8 text-center">
                <Lock className="h-16 w-16 text-primary/20" />
                <div>
                    <h1 className="text-2xl font-black uppercase tracking-tighter">Thread Not Found</h1>
                    <p className="text-muted-foreground mt-2">This thread may be private or the link may have expired.</p>
                </div>
                <Button onClick={() => router.push('/')} className="rounded-full gap-2">
                    <ArrowLeft className="h-4 w-4" /> Go to DesAI Hub
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header Bar */}
            <div className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
                <div className="container mx-auto max-w-4xl px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => router.push('/')}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Shared Thread by {ownerName}</p>
                            <p className="text-sm font-bold truncate max-w-xs">{threadData?.inputPrompt}</p>
                        </div>
                    </div>
                    <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-primary/20 bg-primary/5 text-primary">
                        Read Only
                    </Badge>
                </div>
            </div>

            {/* Messages */}
            <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
                {messages.map(msg => (
                    <div key={msg.id} className={cn("flex flex-col gap-2", msg.role === 'user' ? "items-end" : "items-start")}>
                        <div className="flex items-center gap-2 px-1">
                            {msg.role === 'user' ? (
                                <>
                                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Author</span>
                                    <div className="p-1 bg-muted rounded-md"><User className="h-3 w-3" /></div>
                                </>
                            ) : (
                                <>
                                    <div className="p-1 bg-primary/10 rounded-md text-primary"><Bot className="h-3 w-3" /></div>
                                    <span className="text-[9px] font-black uppercase tracking-widest text-primary">DesAI Neural CPU</span>
                                </>
                            )}
                        </div>
                        <div className={cn(
                            "max-w-[85%] rounded-3xl text-sm leading-relaxed border shadow-sm",
                            msg.role === 'user'
                                ? "bg-muted/50 border-muted rounded-tr-none px-5 py-4"
                                : "bg-background border-primary/10 rounded-tl-none prose prose-sm dark:prose-invert w-full px-5 py-4"
                        )}>
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                    </div>
                ))}

                {/* CTA */}
                <div className="pt-8 text-center space-y-4 border-t border-dashed border-primary/10">
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Want to chat with an AI like this?</p>
                    <Button onClick={() => router.push('/')} className="rounded-full px-8 gap-2 shadow-lg shadow-primary/20 font-black text-sm uppercase tracking-wider">
                        <BrainCircuit className="h-4 w-4" /> Try DesAI Hub Free
                    </Button>
                </div>
            </div>
        </div>
    );
}
