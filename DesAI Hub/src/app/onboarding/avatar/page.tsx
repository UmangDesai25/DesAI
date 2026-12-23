'use client';

import { useRouter } from 'next/navigation';
import { useUser } from '@/lib/sdk';
import AiAvatarGenerator from '@/components/ai-avatar-generator';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function AvatarOnboardingPage() {
  const { user, auth, loading } = useUser();
  const router = useRouter();

  const handleFinish = () => {
    router.push('/');
  };

  if (loading) {
    return (
      <div className="container flex min-h-screen items-center justify-center py-8">
        <Card className="w-full max-w-md">
           <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2 mt-2" />
           </CardHeader>
            <CardContent>
                <Skeleton className="h-48 w-full" />
                <div className="flex justify-between mt-4">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

  if (!user || !auth) {
    router.push('/login');
    return null;
  }

  return (
    <div className="container flex min-h-screen items-center justify-center py-8">
        <AiAvatarGenerator
          user={user}
          auth={auth}
          onClose={handleFinish}
          onSave={handleFinish}
        />
    </div>
  );
}
