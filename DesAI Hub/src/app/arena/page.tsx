'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Swords, Trophy, Loader2, Info, Send, ThumbsUp, ThumbsDown, User, Bot, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';

// Mock Leaderboard Data
const ELO_LEADERBOARD = [
  { rank: 1, model: 'Gemini 1.5 Pro', elo: 1254, votes: 4502 },
  { rank: 2, model: 'GPT-4o', elo: 1248, votes: 5210 },
  { rank: 3, model: 'Claude 3.5 Sonnet', elo: 1239, votes: 3105 },
  { rank: 4, model: 'DeepSeek-V3', elo: 1195, votes: 1200 },
  { rank: 5, model: 'Llama 3 (70B)', elo: 1150, votes: 890 },
];

const MOCK_A = `Here is a breakdown of the solution:
1. Initialize the pointer.
2. Traverse the tree using DFS.
3. Return the maximum depth found.
\`\`\`python
def maxDepth(root):
    if not root: return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))
\`\`\`
Hope this helps!`;

const MOCK_B = `To solve this, we can use a depth-first search approach. It's elegant and runs in O(N) time.

### Solution:
\`\`\`python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right)) if root else 0
\`\`\`
Let me know if you need a BFS iteration instead.`;

export default function ArenaPage() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showModels, setShowModels] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [models, setModels] = useState({ a: '', b: '', responseA: '', responseB: '' });
  const { toast } = useToast();

  const handleBattle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setShowModels(false);
    setHasVoted(false);
    setModels({ a: '', b: '', responseA: '', responseB: '' });

    // Simulate generation time
    setTimeout(() => {
      setModels({
        a: 'Gemini 1.5 Pro',
        b: 'Claude 3.5 Sonnet',
        responseA: MOCK_A,
        responseB: MOCK_B,
      });
      setIsGenerating(false);
    }, 2000);
  };

  const handleVote = (winner: 'A' | 'B' | 'Tie' | 'BothBad') => {
    setHasVoted(true);
    setShowModels(true);
    toast({
      title: "Vote Recorded!",
      description: winner === 'Tie' ? "Tie recorded. ELO ratings updated." : `You voted for Model ${winner}.`,
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl animate-in fade-in">
      <header className="mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight flex items-center justify-center gap-3">
          <Swords className="h-10 w-10 text-orange-500" /> Blind Model Arena
        </h1>
        <p className="text-xl text-muted-foreground mt-2 max-w-2xl mx-auto">
          Prompt two anonymous models. Vote for the best response to update the Global ELO Leaderboard.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* LEADERBOARD SIDEBAR */}
        <div className="lg:col-span-1 hidden lg:block">
          <Card className="border-primary/20 sticky top-24">
            <CardHeader className="bg-primary/5 pb-4 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Trophy className="h-5 w-5 text-yellow-500" /> ELO Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {ELO_LEADERBOARD.map((item, i) => (
                <div key={item.rank} className="flex items-center justify-between p-3 border-b last:border-0 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className={cn("font-black w-5 text-center", i === 0 ? "text-yellow-500" : i === 1 ? "text-slate-400" : i === 2 ? "text-amber-700" : "text-muted-foreground")}>
                      #{item.rank}
                    </span>
                    <span className="font-semibold text-sm">{item.model}</span>
                  </div>
                  <Badge variant="secondary" className="font-mono">{item.elo}</Badge>
                </div>
              ))}
              <div className="p-3 bg-muted/20 text-center text-xs text-muted-foreground border-t">
                Based on 50,000+ blind battles.
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ARENA BATTLEGROUND */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <Card className="border shadow-md">
            <CardContent className="p-4">
              <form onSubmit={handleBattle} className="relative flex gap-2">
                <Textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Enter a prompt to battle models (e.g., 'Write a python script to reverse a binary tree')..."
                  className="min-h-[80px] resize-none pb-12 text-base shadow-inner border-primary/20"
                />
                <Button 
                  type="submit" 
                  disabled={isGenerating || !prompt.trim()} 
                  className="absolute bottom-3 right-3 shadow-lg font-bold"
                >
                  {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Battling...</> : <><Swords className="w-4 h-4 mr-2"/> Battle</>}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* BATTLE RESULTS */}
          {(isGenerating || models.responseA) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* MODEL A */}
              <Card className={cn("relative overflow-hidden border-2 transition-all duration-500", showModels ? "border-blue-500/50" : "border-border")}>
                <CardHeader className={cn("pb-3 border-b", showModels ? "bg-blue-500/10" : "bg-muted/30")}>
                  <CardTitle className="text-lg flex justify-between items-center">
                    <span>Model A</span>
                    {showModels && <Badge className="bg-blue-500">{models.a}</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 md:p-6 prose prose-sm dark:prose-invert max-w-none min-h-[300px]">
                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4 opacity-50 py-20">
                      <Sparkles className="w-8 h-8 animate-pulse text-primary" />
                      <p className="animate-pulse">Model A is thinking...</p>
                    </div>
                  ) : (
                    <ReactMarkdown>{models.responseA}</ReactMarkdown>
                  )}
                </CardContent>
              </Card>

              {/* MODEL B */}
              <Card className={cn("relative overflow-hidden border-2 transition-all duration-500", showModels ? "border-purple-500/50" : "border-border")}>
                <CardHeader className={cn("pb-3 border-b", showModels ? "bg-purple-500/10" : "bg-muted/30")}>
                  <CardTitle className="text-lg flex justify-between items-center">
                    <span>Model B</span>
                    {showModels && <Badge className="bg-purple-500">{models.b}</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 md:p-6 prose prose-sm dark:prose-invert max-w-none min-h-[300px]">
                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4 opacity-50 py-20">
                      <Sparkles className="w-8 h-8 animate-pulse text-primary" />
                      <p className="animate-pulse">Model B is thinking...</p>
                    </div>
                  ) : (
                    <ReactMarkdown>{models.responseB}</ReactMarkdown>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* VOTING CONTROLS */}
          {models.responseA && !hasVoted && (
            <div className="flex flex-wrap justify-center gap-2 mt-4 animate-in slide-in-from-bottom-4">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 shadow-lg" onClick={() => handleVote('A')}>
                👈 Model A is Better
              </Button>
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-8 shadow-lg" onClick={() => handleVote('B')}>
                Model B is Better 👉
              </Button>
              <Button size="lg" variant="outline" className="font-bold border-2" onClick={() => handleVote('Tie')}>
                🤝 It's a Tie
              </Button>
              <Button size="lg" variant="destructive" className="font-bold" onClick={() => handleVote('BothBad')}>
                👎 Both are Bad
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
