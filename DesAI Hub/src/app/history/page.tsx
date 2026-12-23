'use client';

import * as React from 'react';
import { useUser, useCollection } from '@/lib/sdk';
import HistoryList from '@/components/history-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { MessageSquareText } from 'lucide-react';

export default function HistoryPage() {
  const { user, isUserLoading: userLoading } = useUser();
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const { data: prompts, isLoading: promptsLoading, error } = useCollection(
    'Prompt',
    q => q.eq('userId', user?.id).order('createdAt', { ascending: false }),
    [user?.id]
  );

  const loading = !mounted || userLoading || promptsLoading;

  if (loading) {
     return (
      <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
        <Card className="border-destructive/20 shadow-lg">
          <CardHeader>
            <CardTitle>Conversation History Locked</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">You must be logged in to view your past AI reasoning traces and generated business models.</p>
             <div className="flex gap-4 mt-6">
                <Button onClick={() => router.push('/login')}>Login Now</Button>
                <Button variant="ghost" onClick={() => router.push('/')}>Back to Home</Button>
             </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
      <Card className="border-primary/20 shadow-xl">
        <CardHeader className="bg-primary/5 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquareText className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">Conversation History</CardTitle>
          </div>
          <CardDescription>
            Review your past AI reasoning traces and generated business models.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {error && (
            <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20 mb-6">
                <p className="text-destructive font-bold">Failed to load history</p>
                <p className="text-destructive/80 text-sm">{error.message}</p>
            </div>
          )}
          {!error && prompts && prompts.length > 0 && <HistoryList suggestions={prompts} />}
          {!error && (!prompts || prompts.length === 0) && (
            <div className="text-center py-12">
                <p className="text-muted-foreground italic">You have no conversation history yet.</p>
                <Button variant="link" onClick={() => router.push('/')} className="mt-2">
                    Ask your first question to get started
                </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
