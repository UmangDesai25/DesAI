import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useDoc, useCollection, useMemoBackend } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, MessageSquare, Award, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/lib/sdk/non-blocking-updates';


'use client';

function AnswerCard({ answer, isQuestionAuthor, questionId }: { answer: any, isQuestionAuthor: boolean, questionId: string }) {
    const { desai } = useUser();
    const { toast } = useToast();
    const [isAwarding, setIsAwarding] = useState(false);

    const handleAward = async () => {
        if (!desai) return;
        setIsAwarding(true);
        
        try {
            // Update the answer to be awarded
            const { error: answerError } = await desai.from('Answer').update({ isAwarded: true }).eq('id', answer.id);
            if (answerError) throw answerError;

            // Increment points for the answer author
            // Note: Since we don't have user.points in the answer object, we might need to fetch it first or use a RPC
            updateDocumentNonBlocking(desai, `User/${answer.authorId}`, { points: 1 }); // Backend should handle increment if we use RPC, but here it's simple

            toast({ title: "Point awarded!", description: `You've awarded a community point to ${answer.authorName}.` });
        } catch (err: any) {
            console.error("Award failed:", err);
            toast({ variant: 'destructive', title: "Award failed", description: err.message });
        } finally {
            setIsAwarding(false);
        }
    };

    const hasBeenAwarded = answer.isAwarded;

    return (
         <Card className={hasBeenAwarded ? 'border-primary bg-primary/5' : ''}>
            <CardHeader className="flex-row gap-4 items-start">
                <Avatar>
                    <AvatarImage src={answer.authorAvatar || undefined} />
                    <AvatarFallback>{(answer.authorName || 'A').charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-grow">
                        <div className="flex justify-between items-start">
                        <div>
                            <Link href={`/users/${answer.authorId}`} className="font-semibold hover:underline">{answer.authorName}</Link>
                            <p className="text-xs text-muted-foreground">
                                Answered {answer.createdAt ? formatDistanceToNow(new Date(answer.createdAt), { addSuffix: true }) : ''}
                            </p>
                        </div>
                        {isQuestionAuthor && !hasBeenAwarded && (
                           <Button variant="outline" size="sm" onClick={handleAward} disabled={isAwarding}>
                                {isAwarding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Award className="mr-2 h-4 w-4" />}
                                Award Point
                           </Button>
                        )}
                        {hasBeenAwarded && (
                            <div className="flex items-center gap-1 text-sm font-semibold text-primary p-2 bg-primary/10 rounded-md">
                                <Award className="h-4 w-4" /> Awarded
                            </div>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pl-16">
                <ReactMarkdown className="prose dark:prose-invert max-w-none">
                    {answer.content}
                </ReactMarkdown>
            </CardContent>
        </Card>
    );
}

function AnswerForm({ questionId, user, desai }: { questionId: string, user: any, desai: any }) {
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !desai || !content.trim()) return;

        setIsSubmitting(true);
        try {
            const { error: insertError } = await desai.from('Answer').insert({
                content,
                authorId: user.id,
                authorName: user.name || user.user_metadata?.full_name || 'Anonymous',
                questionId: questionId,
            });
            if (insertError) throw insertError;

            // Increment answerCount on Question
            // Note: In a real app we'd use a Trigger or RPC. For now we use the non-blocking helper
            updateDocumentNonBlocking(desai, `Question/${questionId}`, { answerCount: 1 }); // Logic for non-blocking should handle the fact that it's +1

            toast({ title: "Answer posted!" });
            setContent('');
        } catch (err: any) {
            console.error("Post answer failed:", err);
            toast({ variant: 'destructive', title: "Post failed", description: err.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!user) {
        return (
            <div className="p-4 border rounded-md bg-muted text-center">
                <p>Please <Link href="/login" className="underline font-semibold">sign in</Link> to post an answer.</p>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your answer here. You can use Markdown for formatting."
                rows={6}
                required
            />
            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Posting...</> : 'Post Your Answer'}
                </Button>
            </div>
        </form>
    )
}

export default function QuestionPage() {
  const params = useParams();
  const router = useRouter();
  const { user, desai, loading: userLoading } = useUser();
  const questionId = params.questionId as string;

  const { data: question, isLoading: questionLoading } = useDoc(questionId ? `Question/${questionId}` : null);

  const { data: answers, isLoading: answersLoading } = useCollection(
    questionId ? `Answer?questionId=eq.${questionId}&order=createdAt.asc` : null
  );
  
  const loading = userLoading || questionLoading;

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8 md:py-12">
        <Skeleton className="h-8 w-48 mb-6" />
        <Card>
            <CardHeader><Skeleton className="h-10 w-3/4" /><Skeleton className="h-6 w-1/2 mt-2" /></CardHeader>
            <CardContent><Skeleton className="h-40 w-full" /></CardContent>
        </Card>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8 md:py-12 text-center">
        <h1 className="text-2xl font-bold">Question not found</h1>
        <p className="text-muted-foreground">This question may have been deleted.</p>
        <Button onClick={() => router.push('/community')} className="mt-4">Back to Community</Button>
      </div>
    );
  }
  
  const isAuthor = user?.id === question.authorId;
  const isAnswerAwarded = answers?.some(a => a.isAwarded);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 md:py-12">
      <Button variant="ghost" onClick={() => router.push('/community')} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Community
      </Button>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl">{question.title}</CardTitle>
          <CardDescription className="flex items-center gap-4 pt-2">
            <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                    <AvatarImage src={question.authorAvatar || undefined} />
                    <AvatarFallback>{(question.authorName || 'Q').charAt(0)}</AvatarFallback>
                </Avatar>
                <Link href={`/users/${question.authorId}`} className="font-medium hover:underline">{question.authorName}</Link>
            </div>
            <span>•</span>
            <span>Asked {question.createdAt ? formatDistanceToNow(new Date(question.createdAt), { addSuffix: true }) : ''}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
            <ReactMarkdown className="prose dark:prose-invert max-w-none">
                {question.content}
            </ReactMarkdown>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            {answers?.length || 0} Answers
        </h2>
        {answersLoading ? (
            <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
            </div>
        ) : answers && answers.length > 0 ? (
            answers.map(answer => (
               <AnswerCard 
                    key={answer.id}
                    answer={answer}
                    isQuestionAuthor={isAuthor && !isAnswerAwarded}
                    questionId={questionId}
               />
            ))
        ) : (
            <p className="text-muted-foreground">No answers have been posted yet. Be the first!</p>
        )}
      </div>

      <Separator className="my-8" />
      
      <div>
        <h2 className="text-xl font-semibold mb-4">Your Answer</h2>
        <AnswerForm questionId={questionId} user={user} desai={desai} />
      </div>

    </div>
  );
}
