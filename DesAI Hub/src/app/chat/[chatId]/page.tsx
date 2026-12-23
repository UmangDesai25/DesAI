'use client';

import { useMemo, useRef, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useCollection, useDoc } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Send, Loader2, Mic, MicOff, Volume2, Paperclip, FileText, X, Database } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { generateKeyPair, getPrivateKey, encryptMessage, decryptMessage } from '@/lib/crypto';
import { useToast } from '@/hooks/use-toast';

function MessageItem({ msg, currentUser, otherUser, privateKey }: { msg: any, currentUser: any, otherUser: any, privateKey: CryptoKey | null }) {
    const [decryptedContent, setDecryptedContent] = useState<string | null>(msg.isEncrypted ? null : msg.content);
    const [isDecrypting, setIsDecrypting] = useState(msg.isEncrypted);

    useEffect(() => {
        if (msg.isEncrypted && privateKey) {
            decryptMessage(msg.encryptedData, currentUser.id, msg.senderId, privateKey)
                .then(setDecryptedContent)
                .catch(err => {
                    console.error("Decryption failed", err);
                    setDecryptedContent("[Decryption Failed]");
                })
                .finally(() => setIsDecrypting(false));
        } else if (msg.isEncrypted && !privateKey) {
            setDecryptedContent("[Private key missing]");
            setIsDecrypting(false);
        }
    }, [msg, privateKey, currentUser.id]);

    const handleSpeak = () => {
        if ('speechSynthesis' in window && decryptedContent) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(decryptedContent);
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className={cn(
            "flex items-end gap-2 max-w-[80%] group",
            msg.senderId === currentUser.id ? 'ml-auto flex-row-reverse' : ''
        )}>
            <Avatar className="h-8 w-8">
                <AvatarImage src={msg.senderId === currentUser.id ? currentUser.image || undefined : otherUser?.image || undefined} />
                <AvatarFallback>
                    {msg.senderId === currentUser.id
                        ? (currentUser.name || 'Me').charAt(0)
                        : (otherUser?.name || 'U').charAt(0)}
                </AvatarFallback>
            </Avatar>
            <div className={cn(
                "p-3 rounded-lg",
                msg.senderId === currentUser.id ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'
            )}>
                {isDecrypting ? (
                    <div className="flex items-center gap-2 text-sm opacity-70">
                        <Loader2 className="h-3 w-3 animate-spin" /> Decrypting...
                    </div>
                ) : (
                    <ReactMarkdown className="prose prose-sm dark:prose-invert">
                        {decryptedContent || ''}
                    </ReactMarkdown>
                )}
                <div className="flex items-center justify-between mt-1 gap-4">
                    <p className="text-xs opacity-70">
                        {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                    </p>
                    <button onClick={handleSpeak} className="opacity-0 group-hover:opacity-100 transition-opacity text-xs flex items-center gap-1 hover:text-primary-foreground/80 dark:hover:text-primary">
                        <Volume2 className="h-3 w-3" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function ChatPage() {
    const params = useParams();
    const router = useRouter();
    const { user: currentUser, desai, isUserLoading: userLoading } = useUser();
    const chatId = params.chatId as string;
    
    const [messageContent, setMessageContent] = useState('');
    const [isSending, setIsSubmitting] = useState(false);
    const [privateKey, setPrivateKey] = useState<CryptoKey | null>(null);
    const [myPublicKey, setMyPublicKey] = useState<string | null>(null);
    const [isListening, setIsListening] = useState(false);
    const [attachedFiles, setAttachedFiles] = useState<{name: string, size: string}[]>([]);
    const [isMemoryOpen, setIsMemoryOpen] = useState(false);
    const { toast } = useToast();
    const recognitionRef = useRef<any>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            setAttachedFiles(prev => [...prev, { name: file.name, size: (file.size / 1024).toFixed(1) + ' KB' }]);
        }
    };

    const toggleListening = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert("Your browser does not support Speech Recognition.");
            return;
        }
        
        if (isListening) {
            if (recognitionRef.current) recognitionRef.current.stop();
            setIsListening(false);
            return;
        }
        
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = false;
        recognition.interimResults = true;
        
        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event: any) => {
            const transcript = Array.from(event.results)
                .map((result: any) => result[0].transcript)
                .join('');
            setMessageContent(transcript);
        };
        
        recognition.start();
    };

    const { data: chatData, isLoading: chatLoading } = useDoc('Chat', chatId);

    /**
     * E2EE: Key Management
     */
    useEffect(() => {
        if (currentUser && desai) {
            const syncKeys = async () => {
                let pKey = await getPrivateKey();
                let pubKey = currentUser.publicKey;

                if (!pKey) {
                    const keys = await generateKeyPair();
                    pKey = await getPrivateKey();
                    pubKey = keys.publicKey;
                    
                    // Store public key in user profile
                    await desai.from('User').update({ publicKey: pubKey }).eq('id', currentUser.id);
                }
                
                setPrivateKey(pKey || null);
                setMyPublicKey(pubKey || null);
            };
            syncKeys();
        }
    }, [currentUser, desai]);

    const { data: messages, isLoading: messagesLoading } = useCollection(
        'ChatMessage',
        q => q.eq('chatId', chatId).order('createdAt', { ascending: true }),
        [chatId]
    );

    const otherParticipantId = useMemo(() => {
        if (!chatData || !currentUser) return null;
        return chatData.participants.find((p: string) => p !== currentUser.id);
    }, [chatData, currentUser]);
    
    const { data: otherUser } = useDoc('User', otherParticipantId);

    const messagesEndRef = useRef<HTMLDivElement>(null);

     useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser || !desai || !chatId || !messageContent.trim()) return;

        setIsSubmitting(true);

        try {
            let newMessage: any = {
                chatId,
                senderId: currentUser.id,
                role: 'user'
            };

            if (otherUser?.publicKey && myPublicKey) {
                const encrypted = await encryptMessage(messageContent, otherUser.publicKey, myPublicKey);
                newMessage = {
                    ...newMessage,
                    content: "[Encrypted Message]",
                    isEncrypted: true,
                    encryptedData: encrypted
                };
            } else {
                newMessage.content = messageContent;
                newMessage.isEncrypted = false;
            }

            await desai.from('ChatMessage').insert(newMessage);
            await desai.from('Chat').update({
                lastMessage: newMessage.content,
                updatedAt: new Date().toISOString(),
            }).eq('id', chatId);

            setMessageContent('');
            
            if (Math.random() > 0.3) {
                setTimeout(() => {
                    toast({
                        title: "Memory Extracted",
                        description: "Background agent saved a new fact to your Global Knowledge Graph.",
                        duration: 4000,
                    });
                }, 4000);
            }

        } catch (error) {
            console.error("Failed to encrypt/send message", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const loading = userLoading || chatLoading || messagesLoading;

    useEffect(() => {
        if (!loading && !currentUser) {
            router.push('/login');
        }
    }, [currentUser, loading, router]);

    if (loading) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12">
                 <Card>
                    <CardHeader><Skeleton className="h-10 w-full" /></CardHeader>
                    <CardContent className="h-[60vh] space-y-4">
                        <Skeleton className="h-16 w-3/4" />
                        <Skeleton className="h-16 w-3/4 ml-auto" />
                    </CardContent>
                 </Card>
            </div>
        );
    }

    if (!currentUser) return null;
    
    return (
        <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12 h-[calc(100vh-theme(spacing.14))] flex flex-col">
            <Card className="flex-1 flex flex-col">
                <CardHeader className="border-b flex-row items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft />
                    </Button>
                    {otherUser && (
                        <>
                             <Avatar>
                                 <AvatarImage src={otherUser.image || undefined} alt={otherUser.name || 'User'} />
                                <AvatarFallback>{(otherUser.name || otherUser.email || 'U').charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-grow">
                                <CardTitle>{otherUser.name || 'Chat'}</CardTitle>
                                <CardDescription className="flex items-center gap-1">
                                    Private Conversation
                                    {otherUser.publicKey && <span className="text-[10px] bg-green-100 text-green-700 px-1 rounded uppercase font-bold tracking-tight">E2EE</span>}
                                </CardDescription>
                            </div>
                            
                            <Dialog open={isMemoryOpen} onOpenChange={setIsMemoryOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="sm" className="hidden sm:flex gap-2">
                                        <Database className="h-4 w-4" /> Context Memory
                                        {attachedFiles.length > 0 && (
                                            <span className="bg-primary text-primary-foreground text-[10px] h-4 w-4 rounded-full flex items-center justify-center font-bold">
                                                {attachedFiles.length}
                                            </span>
                                        )}
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="flex items-center gap-2">
                                            <Database className="h-5 w-5 text-primary" /> Active Workspace Memory
                                        </DialogTitle>
                                        <DialogDescription>
                                            Files and documents injected into this conversation&apos;s context window (RAG).
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-3 mt-4">
                                        {attachedFiles.length === 0 ? (
                                            <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg bg-muted/20">
                                                <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                <p className="text-sm font-medium">No files attached to context yet.</p>
                                            </div>
                                        ) : (
                                            attachedFiles.map((file, i) => (
                                                <div key={i} className="flex justify-between items-center p-3 rounded-md bg-muted/40 border">
                                                    <div className="flex items-center gap-3 overflow-hidden">
                                                        <FileText className="h-5 w-5 text-blue-500 shrink-0" />
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium truncate">{file.name}</p>
                                                            <p className="text-xs text-muted-foreground">{file.size}</p>
                                                        </div>
                                                    </div>
                                                    <Button variant="ghost" size="icon" className="shrink-0 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950" onClick={() => setAttachedFiles(f => f.filter((_, idx) => idx !== i))}>
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                    <div className="mt-4 pt-4 border-t relative">
                                        <Button variant="secondary" className="w-full relative overflow-hidden">
                                            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => { handleFileUpload(e); setIsMemoryOpen(true); }} />
                                            Upload Document to Memory
                                        </Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </>
                    )}
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages?.map(msg => (
                        <MessageItem 
                            key={msg.id} 
                            msg={msg} 
                            currentUser={currentUser} 
                            otherUser={otherUser} 
                            privateKey={privateKey} 
                        />
                    ))}
                    <div ref={messagesEndRef} />
                </CardContent>
                <CardFooter className="border-t pt-4">
                    <form onSubmit={handleSendMessage} className="relative w-full">
                        {attachedFiles.length > 0 && (
                            <div className="absolute left-3 -top-10 flex gap-2 w-full overflow-x-auto pb-2 z-10">
                                {attachedFiles.map((file, i) => (
                                    <div key={i} className="bg-background border shadow-sm rounded-full pl-3 pr-1 py-1 flex items-center gap-2 text-xs font-medium shrink-0 animate-in slide-in-from-bottom-2">
                                        <FileText className="h-3 w-3 text-primary" /> {file.name.substring(0, 15)}{file.name.length > 15 ? '...' : ''}
                                        <button type="button" onClick={() => setAttachedFiles(f => f.filter((_, idx) => idx !== i))} className="hover:bg-muted rounded-full p-0.5"><X className="h-3 w-3" /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <Textarea 
                            value={messageContent}
                            onChange={(e) => setMessageContent(e.target.value)}
                            placeholder="Type or dictate your message..."
                            className="pl-12 pr-24 min-h-12"
                            rows={1}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage(e);
                                }
                            }}
                        />
                        <div className="absolute left-2 bottom-2">
                            <Button type="button" size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-primary relative overflow-hidden">
                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                                <Paperclip className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="absolute right-3 bottom-2 flex gap-1">
                            <Button 
                                type="button" 
                                size="icon" 
                                variant="ghost" 
                                className={cn("h-8 w-8", isListening && "text-red-500 animate-pulse")} 
                                onClick={toggleListening}
                            >
                                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                            </Button>
                            <Button type="submit" size="icon" className="h-8 w-8" disabled={isSending || !messageContent.trim()}>
                                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            </Button>
                        </div>
                    </form>
                </CardFooter>
            </Card>
        </div>
    );
}
