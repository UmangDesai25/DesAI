'use client';

import { useActionState, useEffect, useMemo, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useBackend, useUser } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Award, Lightbulb, Loader2, CheckCircle, BrainCircuit, Sparkles } from 'lucide-react';
import { validateAnswerAction } from '@/app/actions';
import { updateDocumentNonBlocking } from '@/lib/sdk/non-blocking-updates';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

function SubmitButton({ disabled }: { disabled?: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending || disabled} className="w-full h-12 text-base font-bold shadow-xl shadow-primary/10">
            {pending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Analyzing via Neural Core...</> : <><Sparkles className="mr-2 h-4 w-4" /> Submit for AI Audit</>}
        </Button>
    )
}

interface MockQuestion {
    id: string;
    title: string;
    content: string;
}

const MOCK_QUESTIONS: MockQuestion[] = [
    {
        id: 'q-js-1',
        title: 'Neural Architecture: JavaScript Context',
        content: 'Explain the technical mechanism of the JavaScript event loop. How does it handle microtasks vs macrotasks during high-concurrency reasoning?',
    },
    {
        id: 'q-css-1',
        title: 'Interface Dynamics: Flex vs Grid',
        content: 'In a multi-agent dashboard, when should you prefer CSS Grid over Flexbox for layout stability? Provide a structural logic reason.',
    },
    {
        id: 'q-react-1',
        title: 'Agent Logic: React Memoization',
        content: 'How does useMemo prevent infinite reasoning loops in Firebase-connected components? Explain the dependency tree logic.',
    },
];

export default function TopQuestion({ questions, user }: { questions: any[], user: any }) {
    const { desai } = useBackend();
    const allQuestions = useMemo(() => {
        return questions.length > 0 ? questions : MOCK_QUESTIONS;
    }, [questions]);

    const [questionForToday, setQuestionForToday] = useState<any | null>(null);
    const [hasAnsweredToday, setHasAnsweredToday] = useState<boolean | null>(null);

    const [state, formAction] = useActionState(validateAnswerAction, { isCorrect: false, message: '' });
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (!user || !allQuestions.length) return;

        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const answeredKey = `desai_challenge_${user.id}_${todayStr}`;

        const answered = localStorage.getItem(answeredKey) === 'true';
        setHasAnsweredToday(answered);

        if (!answered) {
            // Deterministic selection based on user ID and date
            const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
            const uidNumeric = user.id.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
            const questionIndex = (dayOfYear + uidNumeric) % allQuestions.length;
            setQuestionForToday(allQuestions[questionIndex]);
        }
    }, [user, allQuestions]);

    useEffect(() => {
        if (state.isCorrect && user?.id && desai) {
            const todayStr = new Date().toISOString().split('T')[0];
            const answeredKey = `desai_challenge_${user.id}_${todayStr}`;
            localStorage.setItem(answeredKey, 'true');

            // Increment points in Supabase
            // We use the User table from Prisma.
            const userPath = `User/${user.id}`;
            const currentPoints = user.points || 0;
            updateDocumentNonBlocking(desai, userPath, {
                points: currentPoints + 1
            });

            setTimeout(() => {
                setHasAnsweredToday(true);
                formRef.current?.reset();
            }, 4000);
        }
    }, [state.isCorrect, user, desai]);

    if (hasAnsweredToday === null) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-96 mt-2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-24 w-full" />
                </CardContent>
            </Card>
        );
    }

    if (hasAnsweredToday) {
        return (
            <Card className="bg-green-50 dark:bg-green-950/20 border-green-500 shadow-xl animate-in zoom-in duration-500">
                <CardHeader className="text-center py-10">
                    <div className="relative mx-auto w-20 h-20 mb-6">
                        <div className="absolute inset-0 bg-green-500/20 blur-xl rounded-full animate-ping" />
                        <CheckCircle className="relative z-10 w-full h-full text-green-600 dark:text-green-400" />
                    </div>
                    <CardTitle className="text-2xl font-black uppercase tracking-tighter text-green-800 dark:text-green-300">Daily Challenge Mastered!</CardTitle>
                    <CardDescription className="text-base text-green-700/80 dark:text-green-400/80 mt-2 font-medium max-w-sm mx-auto">
                        Your answer has been verified by the Neural Core. <strong>+1 Community Point</strong> awarded. Check back in 24 hours for a new challenge!
                    </CardDescription>
                </CardHeader>
            </Card>
        )
    }

    if (!questionForToday) return null;

    return (
        <Card className="border-primary/20 shadow-2xl overflow-hidden rounded-3xl bg-background/50 backdrop-blur-xl">
            <CardHeader className="bg-primary/5 pb-8 border-b border-primary/10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl">
                            <Award className="text-primary h-7 w-7" />
                        </div>
                        <div>
                            <CardTitle className="text-xl font-black uppercase tracking-tighter">AI Expert Challenge</CardTitle>
                            <CardDescription className="text-xs font-bold text-primary/60 uppercase tracking-widest">Global Reputation Protocol</CardDescription>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-primary rounded-full shadow-lg shadow-primary/20">
                        <BrainCircuit className="h-3.5 w-3.5 text-white animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-white">Gemini 2.5 Logic</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-8 pt-8 px-8 pb-8">
                <div className="p-6 bg-muted/20 rounded-2xl border-2 border-dashed border-primary/10 relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                        <Sparkles className="h-32 w-32" />
                    </div>
                    <h3 className="font-black text-xl leading-tight mb-3 text-primary/90">{questionForToday.title}</h3>
                    <p className="text-base text-muted-foreground leading-relaxed italic font-medium">&quot;{questionForToday.content}&quot;</p>
                </div>
                <form action={formAction} ref={formRef} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Cognitive Input (Technical Explanation)</label>
                        <Textarea
                            name="answer"
                            placeholder="Provide your high-fidelity technical answer here..."
                            required
                            rows={5}
                            disabled={state.isCorrect}
                            className="resize-none bg-background/50 focus-visible:ring-primary/20 rounded-2xl p-4 text-base font-medium shadow-inner border-2"
                        />
                    </div>
                    <input type="hidden" name="question" value={questionForToday.content} />
                    <SubmitButton disabled={state.isCorrect} />
                </form>

                {state.message && (
                    <Alert variant={state.isCorrect ? 'default' : 'destructive'} className={cn(
                        "animate-in slide-in-from-top-4 duration-500 rounded-2xl border-2",
                        state.isCorrect && 'bg-green-500/10 border-green-500/30 text-green-800 dark:text-green-300'
                    )}>
                        {state.isCorrect ? <CheckCircle className="h-5 w-5 text-green-600" /> : <Lightbulb className="h-5 w-5 text-destructive" />}
                        <AlertTitle className="font-black uppercase tracking-widest ml-2">{state.isCorrect ? 'Logic Verified!' : 'Feedback from Neural Core'}</AlertTitle>
                        <AlertDescription className="text-sm leading-relaxed mt-1 font-medium ml-2">{state.message}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
    )
}
