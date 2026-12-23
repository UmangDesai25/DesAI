'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/lib/sdk';
import { Loader2 } from 'lucide-react';

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { supabase } = useUser();

  useEffect(() => {
    const handleCallback = async () => {
      if (!supabase) return;

      const code = searchParams.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          console.error('Error exchanging code for session:', error.message);
        }
      }

      // If there's an next param, use it, otherwise go home
      const next = searchParams.get('next') || '/';
      router.push(next);
    };

    handleCallback();
  }, [supabase, searchParams, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center">
      <div className="space-y-6">
        <div className="relative">
          <div className="absolute inset-[-15px] animate-ping rounded-full bg-primary/10" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-primary/20 bg-muted shadow-inner">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-black uppercase tracking-tight">Authenticating</h1>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
            Syncing Neural Credentials...
          </p>
        </div>
      </div>
    </div>
  );
}
