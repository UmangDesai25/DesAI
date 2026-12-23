import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/lib/sdk';
import { Button } from '@/components/ui/button';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface StartChatButtonProps {
  targetUserId: string;
  className?: string;
}

'use client';

export default function StartChatButton({ targetUserId, className }: StartChatButtonProps) {
  const { user: currentUser, desai } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleStartChat = async () => {
    if (!currentUser || !desai) {
      router.push('/login');
      return;
    }
    if (currentUser.id === targetUserId) return;

    setIsLoading(true);

    try {
      const { data: existingChats, error: chatError } = await desai
        .from('Chat')
        .select('*')
        .contains('participants', [currentUser.id, targetUserId]);

      if (chatError) throw chatError;

      let chatId;
      if (existingChats && existingChats.length > 0) {
          chatId = existingChats[0].id;
      } else {
          // Create new chat
          const { data: newChat, error: createError } = await desai
              .from('Chat')
              .insert({
                  participants: [currentUser.id, targetUserId],
              })
              .select()
              .single();
          
          if (createError) throw createError;
          chatId = newChat.id;
      }

      router.push(`/chat/${chatId}`);
    } catch (e: any) {
      console.error("Failed to start chat:", e);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not start a chat session. Please try again."
      });
      setIsLoading(false);
    }
  };

  if (!currentUser || currentUser.id === targetUserId) {
    return null;
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleStartChat}
      disabled={isLoading}
      className={cn("h-8 w-8", className)}
      aria-label="Send message"
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
    </Button>
  );
}
