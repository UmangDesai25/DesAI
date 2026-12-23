'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Code2, Eye, Layout, Send, Loader2, Maximize2, RefreshCw, Download, FileJson, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// The simulated Tailwind HTML component that will be injected into the iframe
const MOCK_HTML_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
    </style>
</head>
<body class="p-8 flex items-center justify-center min-h-screen">
    <div class="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        <div class="p-8 text-center bg-gradient-to-br from-blue-600 to-indigo-700 text-white relative overflow-hidden">
            <div class="absolute top-0 right-0 -tr-translate-x-4 -translate-y-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <h2 class="text-xs font-bold uppercase tracking-widest text-blue-200 mb-2">Pro Tier</h2>
            <div class="text-5xl font-black tracking-tight mb-2">$49<span class="text-xl text-blue-200 font-medium">/mo</span></div>
            <p class="text-sm text-blue-100 font-medium">For serious tech founders.</p>
        </div>
        <div class="p-8">
            <ul class="space-y-4 mb-8">
                <li class="flex items-center gap-3 text-gray-700 font-medium whitespace-nowrap">
                    <svg class="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                    Unlimited Agent Workflows
                </li>
                <li class="flex items-center gap-3 text-gray-700 font-medium whitespace-nowrap">
                    <svg class="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                    GPT-4o & Claude 3.5 Sonnet
                </li>
                <li class="flex items-center gap-3 text-gray-700 font-medium whitespace-nowrap">
                    <svg class="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                    Infinite Memory Graph
                </li>
            </ul>
            <button class="w-full py-4 text-center bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5 duration-200">
                Upgrade to Pro
            </button>
        </div>
    </div>
</body>
</html>`;

export default function CanvasPage() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', content: string}[]>([]);
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [iframeHtml, setIframeHtml] = useState<string>(MOCK_HTML_CODE);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  
  const { toast } = useToast();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setImageFile(reader.result as string);
    };
    reader.onerror = () => {
      toast({ variant: 'destructive', title: 'File Error', description: 'Failed to read upload file.' });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && !imageFile) return;

    const userPrompt = prompt || `Design component based on sketch: ${imageName}`;
    setPrompt('');
    setChatHistory(prev => [...prev, { role: 'user', content: userPrompt }]);
    setIsGenerating(true);
    setHasGenerated(false);

    try {
      const response = await fetch('/api/canvas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt, image: imageFile })
      });
      const resData = await response.json();

      if (resData.success) {
        setIframeHtml(resData.html);
        setChatHistory(prev => [...prev, { 
          role: 'assistant', 
          content: "I've processed your prompt and design layout, compiling a high-fidelity component in the sandbox canvas. You can inspect the preview or look at the raw HTML output." 
        }]);
        setHasGenerated(true);
        toast({
          title: "Canvas Updated",
          description: "New UI component successfully compiled and loaded.",
        });
      } else {
        throw new Error(resData.message || 'Compilation failed.');
      }
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Compilation Failed',
        description: err.message || 'Failed to call compile service.'
      });
      setChatHistory(prev => [...prev, { 
        role: 'assistant', 
        content: `Oops! I failed to compile the component: ${err.message || 'network error'}. Please try again.`
      }]);
    } finally {
      setIsGenerating(false);
      setImageFile(null);
      setImageName('');
    }
  };

  const reloadIframe = () => {
      if (iframeRef.current) {
          const currentSrc = iframeRef.current.srcdoc;
          iframeRef.current.srcdoc = '';
          setTimeout(() => {
              if (iframeRef.current) iframeRef.current.srcdoc = currentSrc;
          }, 50);
      }
  };

  return (
    <div className="h-[calc(100vh-theme(spacing.16))] w-full flex flex-col md:flex-row overflow-hidden bg-background">
        
      {/* LEFT PANE: CHAT INTERFACE */}
      <div className="w-full md:w-1/3 lg:w-[400px] h-full border-r flex flex-col bg-muted/20">
        <header className="p-4 border-b bg-background/50 backdrop-blur shrink-0 flex items-center justify-between">
            <h1 className="font-black text-lg flex items-center gap-2">
                <Layout className="w-5 h-5 text-primary" /> DesAI Canvas
            </h1>
            <Badge variant="secondary" className="bg-primary/10 text-primary uppercase tracking-widest text-[10px]">Beta Sandbox</Badge>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <div className="text-center py-8 opacity-70">
                <Sparkles className="w-12 h-12 text-primary/50 mx-auto mb-3" />
                <h3 className="font-bold text-foreground">Interactive Component Sandbox</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-[250px] mx-auto">
                    Ask the generic models to build UI components and preview the live HTML/React output instantly.
                </p>
                <div className="mt-6 flex flex-col gap-2">
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setPrompt("Build a modern SaaS pricing table with a gradient header")}>
                        "Build a SaaS pricing table..."
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setPrompt("Create an animated login form")}>
                        "Create an animated login form..."
                    </Button>
                </div>
            </div>

            {chatHistory.map((msg, i) => (
                <div key={i} className={cn("flex flex-col gap-1 max-w-[90%]", msg.role === 'user' ? "ml-auto" : "mr-auto")}>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">
                        {msg.role === 'user' ? 'You' : 'DesAI Engineer'}
                    </span>
                    <div className={cn(
                        "p-3 rounded-xl text-sm leading-relaxed",
                        msg.role === 'user' ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border shadow-sm rounded-tl-none"
                    )}>
                        {msg.content}
                    </div>
                </div>
            ))}

            {isGenerating && (
                 <div className="flex flex-col gap-1 max-w-[90%] mr-auto">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">DesAI Engineer</span>
                    <div className="p-4 rounded-xl bg-card border shadow-sm rounded-tl-none flex items-center gap-3 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" /> Designing Component...
                    </div>
                </div>
            )}
        </div>

        <div className="p-4 bg-background border-t shrink-0">
            <form onSubmit={handleGenerate} className="space-y-3">
                {imageFile && (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-primary/5 border border-primary/20 text-xs font-semibold animate-in fade-in">
                        <div className="flex items-center gap-2">
                            <img src={imageFile} className="h-10 w-10 object-cover rounded-lg border border-primary/20 shrink-0" alt="Upload preview" />
                            <span className="text-muted-foreground truncate max-w-[200px]">{imageName}</span>
                        </div>
                        <Button type="button" size="icon" variant="ghost" className="h-6 w-6 rounded-full text-red-500 hover:text-red-400" onClick={() => { setImageFile(null); setImageName(''); }}>
                            <X className="h-3 w-3" />
                        </Button>
                    </div>
                )}

                <input 
                    type="file" 
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden" 
                    onChange={handleFileUpload}
                />

                <div className="relative">
                    <Textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Describe the UI component or select an image to rebuild..."
                        className="min-h-[80px] resize-none pr-24 text-sm shadow-inner"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleGenerate(e);
                            }
                        }}
                    />
                    <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                        <Button 
                            type="button"
                            size="icon" 
                            variant="outline"
                            className="h-8 w-8 text-slate-400 hover:text-white"
                            onClick={() => fileInputRef.current?.click()}
                            title="Upload Layout Sketch"
                        >
                            <Download className="w-4 h-4 rotate-180" />
                        </Button>
                        <Button 
                            type="submit" 
                            size="icon" 
                            className="h-8 w-8 shadow-md transition-all hover:scale-105"
                            disabled={(!prompt.trim() && !imageFile) || isGenerating}
                        >
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </form>
        </div>
      </div>


      {/* RIGHT PANE: CANVAS SANDBOX */}
      <div className="flex-1 h-full bg-slate-900 flex flex-col relative">
         {/* Top bar for Canvas */}
        <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center">
             <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="w-[300px]">
                <TabsList className="grid w-full grid-cols-2 bg-slate-800/80 backdrop-blur border border-slate-700/50 p-1 shadow-2xl rounded-full">
                    <TabsTrigger value="preview" className="rounded-full data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-300 font-bold text-xs"><Eye className="w-3.5 h-3.5 mr-1.5" /> Preview</TabsTrigger>
                    <TabsTrigger value="code" className="rounded-full data-[state=active]:bg-slate-700 data-[state=active]:text-white text-slate-300 font-bold text-xs"><Code2 className="w-3.5 h-3.5 mr-1.5" /> Raw Code</TabsTrigger>
                </TabsList>
            </Tabs>
            
            <div className="flex gap-2">
                 <Button size="icon" variant="secondary" className="h-9 w-9 rounded-full bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 backdrop-blur border border-slate-700/50 shadow-2xl shrink-0" onClick={reloadIframe} title="Reload Iframe">
                    <RefreshCw className="w-4 h-4" />
                 </Button>
                 <Button size="icon" variant="secondary" className="h-9 w-9 rounded-full bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 backdrop-blur border border-slate-700/50 shadow-2xl shrink-0" title="Download Source" onClick={() => {
                   const blob = new Blob([iframeHtml], { type: 'text/html' });
                   const url = URL.createObjectURL(blob);
                   const a = document.createElement('a');
                   a.href = url;
                   a.download = 'component.html';
                   a.click();
                 }}>
                    <Download className="w-4 h-4" />
                 </Button>
                 <Button size="icon" variant="secondary" className="hidden lg:flex h-9 w-9 rounded-full bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 backdrop-blur border border-slate-700/50 shadow-2xl shrink-0" title="Expand Fullscreen">
                    <Maximize2 className="w-4 h-4" />
                 </Button>
            </div>
        </div>

        {!hasGenerated && !isGenerating ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center mt-14">
                <FileJson className="w-16 h-16 mb-4 opacity-20" />
                <h3 className="text-xl font-bold text-slate-300 mb-2">Blank Canvas</h3>
                <p className="max-w-[300px] text-sm leading-relaxed">Give the AI a prompt or upload a sketch layout in the left panel to generate and preview interactive HTML/Tailwind components here.</p>
            </div>
        ) : isGenerating ? (
            <div className="flex-1 flex flex-col items-center justify-center text-blue-400 p-8 mt-14">
                <div className="relative">
                    <div className="w-24 h-24 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Code2 className="w-8 h-8 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
                </div>
                <h3 className="text-lg font-bold mt-6 tracking-widest uppercase animate-pulse">Compiling Output...</h3>
            </div>
        ) : viewMode === 'preview' ? (
             <div className="flex-1 pt-16 pb-4 px-4 w-full h-full">
                 <div className="w-full h-full bg-white rounded-xl overflow-hidden shadow-2xl border border-slate-700/50 ring-1 ring-white/10 relative">
                     <iframe 
                        ref={iframeRef}
                        srcDoc={iframeHtml} 
                        className="w-full h-full border-none bg-white"
                        sandbox="allow-scripts allow-same-origin"
                        title="DesAI Canvas Live Preview"
                     />
                 </div>
             </div>
        ) : (
             <div className="flex-1 pt-16 pb-4 px-4 w-full h-full overflow-hidden flex flex-col">
                 <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl overflow-auto p-6 font-mono text-xs text-slate-300 leading-relaxed shadow-inner">
                     <pre className="whitespace-pre-wrap">{iframeHtml}</pre>
                 </div>
             </div>
        )}
      </div>

    </div>
  );
}
