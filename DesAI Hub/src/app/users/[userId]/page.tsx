import { useEffect, useState } from 'react';
import { useUser } from '@/lib/sdk';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRouter, useParams } from 'next/navigation';
import { ShieldCheck, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/lib/sdk/error-emitter';
import { BackendPermissionError } from '@/lib/sdk/errors';
import { setDocumentNonBlocking } from '@/lib/sdk/non-blocking-updates';

'use client';

// Helper function to create a consistent chat ID
const getChatId = (uid1: string, uid2: string) => {
    return [uid1, uid2].sort().join('_');
}

export default function PublicProfilePage() {
  const params = useParams();
  const userId = params.userId as string;
  const { user: currentUser, desai, loading: userLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStartingChat, setIsStartingChat] = useState(false);

  useEffect(() => {
    if (!desai || !userId) {
        setLoading(false);
        return;
    }

    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const { data, error: fetchError } = await desai
            .from('User')
            .select('*')
            .eq('id', userId)
            .single();

        if (fetchError) throw fetchError;
        setProfile(data);
      } catch (serverError: any) {
        console.error("Profile fetch error:", serverError);
        setError('User profile not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId, desai]);

  const handleSendMessage = async () => {
    if (!currentUser || !desai || !profile) return;
    
    setIsStartingChat(true);

    try {
        // Find if a chat between these two exists
        // In Supabase, we search for the specific participants array
        const { data: existingChats, error: chatError } = await desai
            .from('Chat')
            .select('*')
            .contains('participants', [currentUser.id, profile.id]);

        if (chatError) throw chatError;

        let chatId;
        if (existingChats && existingChats.length > 0) {
            chatId = existingChats[0].id;
        } else {
            // Create new chat
            const { data: newChat, error: createError } = await desai
                .from('Chat')
                .insert({
                    participants: [currentUser.id, profile.id]
                })
                .select()
                .single();
            
            if (createError) throw createError;
            chatId = newChat.id;
        }

        router.push(`/chat/${chatId}`);
    } catch (e: any) {
        console.error("Chat initiation failed:", e);
        toast({ variant: 'destructive', title: "Chat Failed", description: e.message });
        setIsStartingChat(false);
    }
  };


  if (loading || userLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
        <Card>
          <CardHeader className="items-center text-center">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-8 w-48 mt-4" />
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-10 w-32 mx-auto mt-4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !loading) {
     return (
      <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{error}</p>
            <Button onClick={() => router.push('/community')} className="mt-4">
                Back to Community
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
        <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
        <Card>
          <CardHeader>
            <CardTitle>User Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p>This user does not seem to exist.</p>
             <Button onClick={() => router.push('/community')} className="mt-4">
                Back to Community
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === userId;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
      <Card>
        <CardHeader className="items-center text-center">
            <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={profile.image || undefined} alt={profile.name || 'User'} />
                <AvatarFallback>{(profile.name || profile.email || 'U').charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl">{profile.name || 'Anonymous User'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
             <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    Community Stats
                </h3>
                 <div className="text-sm text-muted-foreground">
                    <p>Lifetime Community Points: <span className="font-bold text-lg text-primary">{profile.points ?? 0}</span></p>
                 </div>
            </div>
            <div className='flex justify-center items-center gap-4'>
                {isOwnProfile ? (
                    <Button onClick={() => router.push('/profile')}>Edit Your Profile</Button>
                ) : (
                    <>
                        <Button disabled>Add Friend (Soon)</Button>
                        <Button onClick={handleSendMessage} variant="outline" disabled={!currentUser || isStartingChat}>
                            <MessageCircle className="mr-2 h-4 w-4"/>
                            {isStartingChat ? "Starting..." : "Message"}
                        </Button>
                    </>
                )}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
