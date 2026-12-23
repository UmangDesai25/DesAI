'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

// Dynamic import with ssr: false MUST be done in a Client Component in Next.js 15
const FlowEditor = dynamic(() => import('./FlowEditor'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col h-[calc(100vh-4rem)] w-full relative bg-background p-6">
       <Skeleton className="h-10 w-64 mb-4" />
       <Skeleton className="flex-1 w-full rounded-xl" />
    </div>
  )
});

export default function NeuralFlowsClient() {
  return <FlowEditor />;
}
