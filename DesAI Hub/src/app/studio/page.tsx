'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PLATFORMS } from '@/lib/constants';
import { Loader2, Play, Zap, Coins, Timer, ArrowRightLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

// Mock AI responses mapped to models for visual simulation
const MOCK_RESPONSES: Record<string, any> = {
  gemini: {
    text: "Here is the exact reasoning structure you asked for. The algorithm scales at O(N log N) precisely because we are performing a divide-and-conquer approach. Sorting the array initially ensures the two-pointer sweep runs linearly.",
    speed: "95 tokens/s",
    cost: "$0.0003",
    latency: "1.2s",
    time: 1200
  },
  chatgpt: {
    text: "Certainly. The time complexity of this algorithm is O(n log n). This is primarily driven by the initial sorting step which uses QuickSort or MergeSort under the hood depending on the engine. Following the sort, the two pointers only traverse the list once, which is O(n). Thus, O(n log n) dominates.",
    speed: "65 tokens/s",
    cost: "$0.0015",
    latency: "2.1s",
    time: 2100
  },
  claude: {
    text: "Let me break down the algorithmic complexity based on your prompt.\n\n1.  **Sorting:** The `sort()` function operates in O(N log N) time.\n2.  **Traversal:** The two pointers sweep from the ends to the center, which takes exactly O(N) time.\n\nCombining these, the overall upper bound is bounded by the sorting step: **O(N log N)**.",
    speed: "80 tokens/s",
    cost: "$0.0012",
    latency: "1.8s",
    time: 1800
  },
  grok: {
    text: "The math is simple: O(N log N). You sort it first, then you sweep it. Nothing fancy, just solid computer science. Keep in mind that space complexity is O(1) if sorting in place.",
    speed: "110 tokens/s",
    cost: "$0.0005",
    latency: "0.8s",
    time: 800
  }
};

export default function StudioPage() {
  const [prompt, setPrompt] = useState('');
  const [modelA, setModelA] = useState('chatgpt');
  const [modelB, setModelB] = useState('gemini');
  
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<{a?: any, b?: any}>({ a: null, b: null });

  const handleTest = () => {
    if (!prompt.trim()) return;
    setIsRunning(true);
    setResults({ a: null, b: null });

    // Simulate network calls with different latencies based on the mock data
    const resA = MOCK_RESPONSES[modelA] || MOCK_RESPONSES['chatgpt'];
    const resB = MOCK_RESPONSES[modelB] || MOCK_RESPONSES['gemini'];

    setTimeout(() => {
      setResults(prev => ({ ...prev, a: resA }));
    }, resA.time);

    setTimeout(() => {
      setResults(prev => ({ ...prev, b: resB }));
      setIsRunning(false); // Assume B might finish last or first, we just stop loading for visual 
    }, resB.time);
  };

  const getPlatform = (id: string) => PLATFORMS.find(p => p.id === id) || PLATFORMS[0];

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 flex flex-col h-[calc(100vh-theme(spacing.16))] animate-in fade-in">
      <header className="mb-6">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
          <ArrowRightLeft className="h-8 w-8 text-primary" /> A/B Prompt Studio
        </h1>
        <p className="text-muted-foreground mt-2">Test your prompts against multiple models simultaneously to compare output quality, speed, and cost.</p>
      </header>

      <div className="flex-1 flex flex-col md:flex-row gap-6 min-h-0">
        
        {/* Left Sidebar: Controls & Prompt */}
        <div className="w-full md:w-1/3 flex flex-col gap-4">
          <Card className="flex-1 flex flex-col border-primary/20 shadow-md">
            <CardHeader className="bg-primary/5 pb-4 border-b">
              <CardTitle className="text-lg uppercase tracking-widest text-primary font-black">Test Parameters</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-4 flex flex-col space-y-6">
              
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Model A</label>
                <Select value={modelA} onValueChange={setModelA}>
                  <SelectTrigger className="h-12 border-primary/20 bg-background/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLATFORMS.filter(p => p.category === 'Chatbot').map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Model B</label>
                <Select value={modelB} onValueChange={setModelB}>
                  <SelectTrigger className="h-12 border-primary/20 bg-background/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLATFORMS.filter(p => p.category === 'Chatbot').map(p => (
                      <SelectItem key={`b-${p.id}`} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 flex flex-col mt-4">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Prompt Payload</label>
                <Textarea 
                  className="flex-1 resize-none bg-background/50 border-primary/20 p-4 font-mono text-sm leading-relaxed focus-visible:ring-primary/20"
                  placeholder="Enter a complex logic reasoning prompt or coding task..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

            </CardContent>
            <CardFooter className="p-4 border-t bg-muted/20">
              <Button 
                onClick={handleTest} 
                disabled={!prompt.trim() || isRunning} 
                className="w-full h-12 text-lg font-bold shadow-lg"
              >
                {isRunning ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Firing Neural Core...</>
                ) : (
                  <><Play className="mr-2 h-5 w-5 fill-current" /> Run A/B Test</>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Side: Split Results View */}
        <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ResultColumn modelId={modelA} result={results.a} isRunning={isRunning} label="Model A Output" />
          <ResultColumn modelId={modelB} result={results.b} isRunning={isRunning} label="Model B Output" />
        </div>

      </div>
    </div>
  );

  function ResultColumn({ modelId, result, isRunning, label }: { modelId: string, result: any, isRunning: boolean, label: string }) {
    const platform = getPlatform(modelId);
    return (
      <Card className="flex flex-col border-primary/10 overflow-hidden relative group">
        <div 
            className="absolute top-0 left-0 right-0 h-1 opacity-50"
            style={{ backgroundColor: platform.color || 'hsl(var(--primary))' }}
        />
        <CardHeader className="bg-muted/10 pb-3 border-b flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-sm font-bold text-muted-foreground">{label}</CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <platform.icon className="h-4 w-4" style={{ color: platform.color || 'hsl(var(--primary))' }} />
              <span className="font-black text-lg tracking-tight">{platform.name}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-y-auto relative bg-card/30">
           {isRunning && !result && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/50 backdrop-blur-[2px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" style={{ color: platform.color || 'hsl(var(--primary))' }} />
                <span className="text-xs font-bold uppercase tracking-widest mt-4 text-muted-foreground animate-pulse">Generating Response...</span>
              </div>
           )}
           <div className="p-6 prose prose-sm dark:prose-invert">
              {result ? (
                <ReactMarkdown>{result.text}</ReactMarkdown>
              ) : !isRunning && (
                <p className="text-muted-foreground italic opacity-50 text-sm">Awaiting prompt execution to compare against Model B.</p>
              )}
           </div>
        </CardContent>
        {result && (
          <CardFooter className="bg-muted/30 border-t p-3 gap-2 flex-wrap text-xs">
            <Badge variant="outline" className="flex items-center gap-1 font-mono">
              <Timer className="h-3 w-3" /> {result.latency} TTFT
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1 font-mono text-green-600 dark:text-green-400 border-green-200">
              <Zap className="h-3 w-3" /> {result.speed}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1 font-mono text-yellow-600 dark:text-yellow-400 border-yellow-200">
              <Coins className="h-3 w-3" /> {result.cost} 
            </Badge>
          </CardFooter>
        )}
      </Card>
    );
  }
}
