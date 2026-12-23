'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Flame, Target, Trophy, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { PLATFORMS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const POLLS = [
  {
    id: 'poll-1',
    category: 'Reasoning & Logic',
    question: 'Which model should be trusted most for complex algorithmic reasoning?',
    options: ['chatgpt', 'claude', 'gemini', 'grok'],
    votes: { 'chatgpt': 4500, 'claude': 3200, 'gemini': 5100, 'grok': 1200 },
    totalVotes: 14000
  },
  {
    id: 'poll-2',
    category: 'Creativity & Image Vision',
    question: 'Which platform is currently the most reliable for high-fidelity cinematic generations?',
    options: ['midjourney', 'dalle-3', 'veo'],
    votes: { 'midjourney': 8500, 'dalle-3': 4100, 'veo': 1200 },
    totalVotes: 13800
  }
];

export default function TrustNetworkPage() {
  const [votedPolls, setVotedPolls] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const handleVote = (pollId: string, modelId: string) => {
    setVotedPolls(prev => ({ ...prev, [pollId]: modelId }));
    toast({
      title: "Trust Verified!",
      description: "You earned +1 Reputation Point for participating in Neural Trust.",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 animate-in fade-in transition-all duration-700">
      <header className="mb-12 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 shadow-2xl shadow-primary/20 animate-pulse">
            <ShieldCheck className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 text-primary uppercase">
           Neural Trust Network
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl font-medium">
          The decentralized verification layer. Vote daily on which AI models are earning your trust through performance and accuracy.
        </p>
      </header>

      <div className="max-w-3xl mx-auto space-y-8">
        {POLLS.map(poll => {
          const hasVoted = !!votedPolls[poll.id];
          const votedFor = votedPolls[poll.id];

          return (
            <Card key={poll.id} className={cn(
                "border border-white/5 bg-zinc-950/50 backdrop-blur-xl transition-all duration-500 overflow-hidden", 
                hasVoted ? "ring-2 ring-primary/20 scale-[1.01]" : "hover:border-white/10"
            )}>
              <CardHeader className="relative">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-1.5 bg-primary/5 px-2 py-1 rounded-md">
                    <Zap className="h-3 w-3" /> {poll.category}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{poll.totalVotes + (hasVoted ? 1 : 0)} verifications</span>
                </div>
                <CardTitle className="text-2xl font-black tracking-tight">{poll.question}</CardTitle>
                <CardDescription className="text-xs uppercase tracking-widest font-bold opacity-50">Verification window closes in 12 hours</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {poll.options.map(optionId => {
                  const platform = PLATFORMS.find(p => p.id === optionId) || { name: optionId, color: 'hsl(var(--primary))', icon: Target };
                  const baseVotes = poll.votes[optionId as keyof typeof poll.votes] || 0;
                  const myVote = votedFor === optionId ? 1 : 0;
                  const finalVotes = baseVotes + myVote;
                  const total = poll.totalVotes + (hasVoted ? 1 : 0);
                  const percentage = Math.round((finalVotes / total) * 100);

                  return (
                    <div key={optionId} className="relative group">
                      {!hasVoted ? (
                        <Button 
                          variant="ghost" 
                          className="w-full h-16 justify-start text-lg font-bold border border-white/5 hover:border-primary/50 hover:bg-primary/5 relative overflow-hidden transition-all duration-300 rounded-xl"
                          onClick={() => handleVote(poll.id, optionId)}
                        >
                          <div className="absolute inset-0 opacity-0 group-hover:opacity-5 flex items-center justify-end px-4 pointer-events-none">
                            <platform.icon className="h-24 w-24 translate-x-8 translate-y-4 transform -rotate-12 transition-transform group-hover:rotate-0" style={{ color: platform.color }} />
                          </div>
                          <span className="relative z-10 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 group-hover:bg-primary group-hover:text-white transition-colors">
                                <platform.icon className="h-4 w-4" />
                            </div>
                            {platform.name}
                          </span>
                        </Button>
                      ) : (
                        <div className="w-full relative h-16 rounded-xl border border-white/10 bg-black/40 overflow-hidden flex items-center px-4 transition-all duration-1000">
                          <div 
                            className="absolute left-0 top-0 bottom-0 opacity-10 transition-all duration-1000 ease-out" 
                            style={{ width: `${percentage}%`, backgroundColor: platform.color }}
                          />
                          <div className="relative z-10 flex justify-between w-full items-center">
                            <span className="flex items-center gap-3 font-black uppercase text-xs tracking-widest">
                              {votedFor === optionId ? (
                                <div className="p-1 px-2 rounded bg-primary text-white text-[8px]">TRUSTED</div>
                              ) : (
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: platform.color }} />
                              )}
                              {platform.name}
                            </span>
                            <span className="font-mono font-black" style={{ color: platform.color }}>{percentage}%</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
              {hasVoted && (
                <CardFooter className="bg-primary/5 border-t border-white/5 py-4">
                  <p className="text-[10px] flex items-center gap-2 font-black uppercase tracking-[0.2em] text-primary w-full justify-center">
                    <Trophy className="h-4 w-4" /> Neural Reputation Increased +1
                  </p>
                </CardFooter>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
