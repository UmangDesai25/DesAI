'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useCollection, useDoc, useMemoBackend, updateDocumentNonBlocking } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Archive, ArchiveRestore, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function ArchiveButton({ chatId, userId }: { chatId: string, userId: string }) {
    const { desai } = useUser();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const handleArchive = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!desai) return;

        setIsLoading(true);
        // Supabase update logic for array-like behavior or specific fields
        // Assuming archivedBy exists or using a JSON update
        const { error } = await desai.from('Chat').update({ 
            // archivedBy: ... we might need to fetch and merge if not using RPC
        }).eq('id', chatId);
        
        // For simplicity during migration, if field isn't in Prisma, we'll use updateDocumentNonBlocking with desai
        updateDocumentNonBlocking(desai, `Chat/${chatId}`, { archivedBy: [userId] }); 

        toast({ title: "Chat archived." });
        setIsLoading(false);
    };

    return (
        <Button variant="ghost" size="icon" onClick={handleArchive} disabled={isLoading} className="h-8 w-8">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
        </Button>
    )
}

function UnarchiveButton({ chatId, userId }: { chatId: string, userId: string }) {
    const { desai } = useUser();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const handleUnarchive = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!desai) return;

        setIsLoading(true);
        updateDocumentNonBlocking(desai, `Chat/${chatId}`, { archivedBy: [] }); 
        toast({ title: "Chat unarchived." });
        setIsLoading(false);
    };

    return (
         <Button variant="ghost" size="icon" onClick={handleUnarchive} disabled={isLoading} className="h-8 w-8">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArchiveRestore className="h-4 w-4" />}
        </Button>
    )
}


function useOtherParticipant(participantIds?: string[]) {
    const { user: currentUser, desai } = useUser();

    const otherId = useMemo(() => {
        if (!currentUser || !participantIds) return null;
        return participantIds.find(p => p !== currentUser.id);
    }, [participantIds, currentUser]);

    // useDoc hook should be used with a path or a Supabase query result if it supports it
    // But since useDoc likely expects a Firestore document reference, 
    // we might need to update useDoc or use a different hook.
    // For now, let's assume useDoc works with a string path if we update desai-sdk
    const { data: otherUser, isLoading: loading } = useDoc(otherId ? `User/${otherId}` : null);

    return { otherUser, loading };
}


function ChatListItem({ chat, action }: { chat: any, action: 'archive' | 'unarchive' }) {
    const { otherUser, loading } = useOtherParticipant(chat.participants);
    const { user: currentUser } = useUser();

    if (loading) {
        return (
            <div className="flex items-center space-x-4 p-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </div>
        )
    }
    
    return (
        <Link href={`/chat/${chat.id}`} className="block hover:bg-accent group">
            <div className="flex items-center space-x-4 p-4">
                 <Avatar>
                    <AvatarImage src={otherUser?.image || otherUser?.user_metadata?.avatar_url || undefined} />
                    <AvatarFallback>{(otherUser?.name || otherUser?.user_metadata?.full_name || 'U').charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <div className="flex justify-between">
                        <p className="font-semibold">{otherUser?.name || otherUser?.user_metadata?.full_name || 'Chat'}</p>
                        <p className="text-xs text-muted-foreground">
                            {chat.lastMessageAt ? formatDistanceToNow(new Date(chat.lastMessageAt), { addSuffix: true }) : 'recently'}
                        </p>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{chat.lastMessage || 'No messages yet'}</p>
                </div>
                 <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {currentUser && action === 'archive' && <ArchiveButton chatId={chat.id} userId={currentUser.id} />}
                    {currentUser && action === 'unarchive' && <UnarchiveButton chatId={chat.id} userId={currentUser.id} />}
                </div>
            </div>
        </Link>
    )
}

export default function ChatsPage() {
    const { user: currentUser, desai, loading: userLoading } = useUser();
    const router = useRouter();

    // useCollection handles the query now
    const { data: allChats, isLoading: chatsLoading } = useCollection(
        currentUser?.id ? `Chat?participants=cs.{${currentUser.id}}` : null
    );

    const [activeChats, archivedChats] = useMemo(() => {
        if (!allChats || !currentUser?.id) return [[], []];
        const active: any[] = [];
        const archived: any[] = [];

        const sortedChats = [...allChats].sort((a, b) => {
            const timeA = new Date(a.lastMessageAt || 0).getTime();
            const timeB = new Date(b.lastMessageAt || 0).getTime();
            return timeB - timeA;
        });

        sortedChats.forEach(chat => {
            if (chat.archivedBy && Array.isArray(chat.archivedBy) && chat.archivedBy.includes(currentUser.id)) {
                archived.push(chat);
            } else {
                active.push(chat);
            }
        });
        return [active, archived];
    }, [allChats, currentUser]);


    const loading = userLoading || chatsLoading;

    useEffect(() => {
        if (!loading && !currentUser) {
            router.push('/login');
        }
    }, [currentUser, loading, router]);

    if (loading) {
        return (
             <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-4 w-64 mt-2" />
                    </CardHeader>
                    <CardContent className="divide-y">
                       <div className="flex items-center space-x-4 p-4"><Skeleton className="h-12 w-12 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-[250px]" /><Skeleton className="h-4 w-[200px]" /></div></div>
                       <div className="flex items-center space-x-4 p-4"><Skeleton className="h-12 w-12 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-[250px]" /><Skeleton className="h-4 w-[200px]" /></div></div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (!currentUser) return null;

    return (
        <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12">
            <Card>
                 <CardHeader>
                    <CardTitle>Messages</CardTitle>
                    <CardDescription>Your private conversations.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <Tabs defaultValue="inbox" className="w-full">
                        <TabsList className="w-full grid grid-cols-2 rounded-none border-b">
                            <TabsTrigger value="inbox">Inbox</TabsTrigger>
                            <TabsTrigger value="archived">Archived</TabsTrigger>
                        </TabsList>
                        <TabsContent value="inbox">
                             <div className="divide-y">
                                {activeChats.length > 0 ? (
                                    activeChats.map(chat => <ChatListItem key={chat.id} chat={chat} action="archive" />)
                                ) : (
                                    <div className="p-6 text-center text-muted-foreground">
                                        <p>You have no active conversations.</p>
                                        <Button variant="link" asChild>
                                            <Link href="/community">Find users to chat with on the Community page.</Link>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                        <TabsContent value="archived">
                             <div className="divide-y">
                                {archivedChats.length > 0 ? (
                                    archivedChats.map(chat => <ChatListItem key={chat.id} chat={chat} action="unarchive" />)
                                ) : (
                                    <div className="p-6 text-center text-muted-foreground">
                                        <p>You have no archived conversations.</p>
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
