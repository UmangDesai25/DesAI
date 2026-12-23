'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PLATFORM_CATEGORIES } from '@/lib/constants';
import { useUser } from '@/lib/sdk';
import dynamic from 'next/dynamic';

const Dashboard = dynamic(() => import('@/components/dashboard'), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse bg-muted rounded-xl" />
});

const PlatformGrid = dynamic(() => import('@/components/platform-grid'), {
  ssr: false,
  loading: () => <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
    {[1,2,3].map(i => <div key={i} className="h-48 bg-muted rounded-xl" />)}
  </div>
});
import { Skeleton } from '@/components/ui/skeleton';

function HomeSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-10 md:mb-16">
        <Skeleton className="h-16 w-3/4 mx-auto" />
        <Skeleton className="h-6 w-1/2 mx-auto mt-4" />
      </div>
      <div className="mb-8 flex flex-col sm:flex-row gap-4">
        <Skeleton className="h-10 flex-grow" />
        <Skeleton className="h-10 w-full sm:w-[200px]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    </div>
  );
}

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState<typeof PLATFORM_CATEGORIES[number]>('All');
  const { user, loading: isUserLoading } = useUser();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || isUserLoading) {
    return <HomeSkeleton />;
  }

  return (
    <div className="animate-in fade-in duration-500">
      {/* 1. Personalized Dashboard (if logged in) */}
      {user && (
        <div className="mb-8 border-b border-zinc-800 bg-zinc-950/20">
          <Dashboard user={user as any} />
        </div>
      )}

      {/* 2. Main Search & Platform Discovery */}
      <div className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10 md:mb-16">
          <h1 className={cn(
            "text-5xl md:text-7xl font-black tracking-tighter text-foreground uppercase drop-shadow-md pb-2"
          )}>
            {user ? "Explore AI Intelligence" : "Welcome to DesAI Hub"}
          </h1>
          <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Your central dashboard for the world&apos;s leading AI and developer platforms.
            Navigate, create, and innovate with ease.
          </p>
        </header>

        <div className="mb-12 flex flex-col sm:flex-row gap-4 max-w-4xl mx-auto">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search for an AI platform (e.g. Grok, Indus, Gemini)..."
              className="pl-10 h-12 text-lg rounded-xl shadow-sm border-primary/10 focus:border-primary transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={category} onValueChange={(value) => setCategory(value as typeof PLATFORM_CATEGORIES[number])}>
            <SelectTrigger className="w-full sm:w-[200px] h-12 rounded-xl shadow-sm border-primary/10">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {PLATFORM_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div id="platforms" className="scroll-mt-20">
          <PlatformGrid searchTerm={searchTerm} selectedCategory={category} />
        </div>
      </div>
    </div>
  );
}
