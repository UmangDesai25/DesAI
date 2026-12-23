'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/lib/sdk';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Briefcase, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking } from '@/lib/sdk/non-blocking-updates';

export default function AskQuestionPage() {
  const { user, desai, loading: userLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const prefilledTitle = searchParams.get('title') || '';
  const prefilledContent = searchParams.get('content') || '';
  const isTask = searchParams.get('type') === 'verification';

  const [title, setTitle] = useState(prefilledTitle);
  const [content, setContent] = useState(prefilledContent);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !desai || !title.trim() || !content.trim()) return;

    setIsSubmitting(true);
    
    const questionData = {
        title,
        content,
        authorId: user.id,
        authorName: user.name || user.user_metadata?.full_name || 'Anonymous',
        isTask,
        answerCount: 0,
    };

    addDocumentNonBlocking(desai, 'Question', questionData);

    toast({ 
        title: isTask ? "Expert Task Created!" : "Question Posted!", 
        description: isTask 
            ? "A human expert will be notified to review your AI plan." 
            : "Your question is now live in the community." 
    });
    
    // Optimistically redirect
    router.push('/community');
  };


  if (userLoading) {
    return (
        <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12 flex justify-center">
            <Loader2 className="animate-spin h-8 w-8 text-primary" />
        </div>
    );
  }
  
  if (!user) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12">
        <Card>
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>You must be signed in to assign tasks to experts.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
                <Link href="/login">Sign In</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 md:py-12">
       <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>
      <Card className={isTask ? "border-blue-500 shadow-md ring-1 ring-blue-500/20" : ""}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isTask ? <Briefcase className="text-blue-600" /> : <ShieldCheck className="text-primary" />}
            {isTask ? "Assign Task to Human Expert" : "Ask a New Question"}
          </CardTitle>
          <CardDescription>
            {isTask 
                ? "You are converting AI output into a task for a human expert. This guarantees the highest quality result."
                : "Post your question to the community. Be specific and clear."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input 
                id="title" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isTask ? "e.g., Expert Review: AI Startup Model for Fintech" : "e.g., How do I implement OAuth2?"} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Details / AI Output to Verify</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste the AI output here for human experts to review."
                rows={12}
                required
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : 'Launch Task'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
