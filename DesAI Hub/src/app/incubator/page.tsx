
'use client';

import { useActionState, useRef } from 'react';
import { getIncubatorChain, type IncubatorState } from '@/app/actions';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Rocket, Briefcase, Lightbulb, Code, Mic, ArrowRight, UserCheck, ShieldAlert, Cpu } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Incubating...
        </>
      ) : (
        <>
          <Rocket className="mr-2 h-4 w-4" />
          Start Incubation
        </>
      )}
    </Button>
  );
}

export default function IncubatorPage() {
  const [state, formAction] = useActionState<IncubatorState, FormData>(getIncubatorChain, {} as IncubatorState);
  const formRef = useRef<HTMLFormElement>(null);

  const renderContent = (content: string | string[]) => {
      if (Array.isArray(content)) {
          return (
              <ul className="list-disc space-y-2 pl-5 text-sm">
                  {(content as string[]).map((item: string, index: number) => <li key={index}>{item}</li>)}
              </ul>
          );
      }
      return <div className="text-sm"><ReactMarkdown className="prose dark:prose-invert max-w-none">{content}</ReactMarkdown></div>;
  };

  const getVerificationUrl = () => {
    if (!('startupIdea' in state) || !state.startupIdea) return '#';
    const content = `AI STARTUP TASK: ${state.startupIdea}

MARKET ANALYSIS:
Target: ${('marketAnalysis' in state) ? state.marketAnalysis?.targetAudience : ''}
Competitors: ${('marketAnalysis' in state) ? state.marketAnalysis?.competitors : ''}
USP: ${('marketAnalysis' in state) ? state.marketAnalysis?.uniqueSellingProposition : ''}

TECHNICAL PLAN:
Stack: ${('technicalPlan' in state) ? state.technicalPlan?.suggestedStack : ''}
Core Components: ${('technicalPlan' in state) ? state.technicalPlan?.coreComponents?.toString() : ''}

MVP FEATURES:
${('mvpFeatures' in state) ? (Array.isArray(state.mvpFeatures) ? state.mvpFeatures.join('\n') : state.mvpFeatures) : ''}

ELEVATOR PITCH:
${('elevatorPitch' in state) ? state.elevatorPitch : ''}

REQUEST: Verified Expert Review needed. Is this model commercially viable?`;

    return `/community/ask?type=verification&title=${encodeURIComponent('Task: Verify Startup Model - ' + (state.startupIdea?.substring(0, 30)))}&content=${encodeURIComponent(content)}`;
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 md:py-16">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-3xl">Virtual Startup Incubator</CardTitle>
          <CardDescription>
            A multi-agent AI system that transforms your topic into a verified startup blueprint.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Startup Topic or Industry</Label>
              <Input
                id="topic"
                name="topic"
                placeholder="e.g., Sustainable urban farming"
                required
              />
            </div>
            <SubmitButton />
          </form>
        </CardContent>
      </Card>

      {state.error && (
        <Alert variant="destructive" className="mb-8">
          <AlertTitle>Incubation Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.startupIdea && (
        <div className="space-y-6">
          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
            <CardHeader className="flex flex-row items-center gap-4 py-4">
                <div className="p-2 bg-blue-600 rounded-full text-white">
                    <Briefcase className="h-5 w-5" />
                </div>
                <div>
                    <CardTitle className="text-lg">Human-in-the-Loop Bridge</CardTitle>
                    <CardDescription className="text-xs">AI has finished the heavy lifting. Now, assign this as a task to a verified human expert.</CardDescription>
                </div>
                <Button asChild size="sm" className="ml-auto">
                    <Link href={getVerificationUrl()}>Assign Task to Expert</Link>
                </Button>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="text-primary" />
                    The Big Idea
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-lg font-semibold">{'startupIdea' in state ? state.startupIdea : ''}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {('marketAnalysis' in state) && state.marketAnalysis && (
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base"><Briefcase className="h-4 w-4" /> Market Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Target Audience</h4>
                            {renderContent(state.marketAnalysis.targetAudience)}
                        </div>
                        <Separator />
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Competitors</h4>
                            {renderContent(state.marketAnalysis.competitors)}
                        </div>
                         <Separator />
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Unique Selling Proposition</h4>
                            {renderContent(state.marketAnalysis.uniqueSellingProposition)}
                        </div>
                    </CardContent>
                </Card>
            )}
            {('technicalPlan' in state) && state.technicalPlan && (
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base"><Code className="h-4 w-4" /> Technical Plan</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Suggested Stack</h4>
                            {renderContent(state.technicalPlan.suggestedStack)}
                        </div>
                        <Separator />
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Core Components</h4>
                            {renderContent(state.technicalPlan.coreComponents)}
                        </div>
                         <Separator />
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Data Model</h4>
                            {renderContent(state.technicalPlan.dataModel)}
                        </div>
                    </CardContent>
                </Card>
            )}
          </div>
        
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {('mvpFeatures' in state) && state.mvpFeatures && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2"><Cpu className="h-4 w-4" /> MVP Feature Set</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {renderContent(state.mvpFeatures)}
                    </CardContent>
                </Card>
            )}

            {('elevatorPitch' in state) && state.elevatorPitch && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2"><Mic className="h-4 w-4" /> Elevator Pitch</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {renderContent(state.elevatorPitch)}
                    </CardContent>
                </Card>
            )}
          </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <Card className="border-primary bg-primary/5">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2"><Rocket className="h-5 w-5" /> Automate Build</CardTitle>
                        <CardDescription>Scaffold this plan into a website blueprint.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full">
                            <Link href={`/builder?idea=${encodeURIComponent(('startupIdea' in state && state.startupIdea) ? state.startupIdea : '')}`}>
                                Generate Scaffold <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2"><UserCheck className="h-5 w-5" /> Expert Review</CardTitle>
                        <CardDescription>Verify this prototype with a human expert.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button variant="outline" asChild className="w-full border-blue-500">
                            <Link href={getVerificationUrl()}>
                                Assign Review Task <UserCheck className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
      )}
    </div>
  );
}
