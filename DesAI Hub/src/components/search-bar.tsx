
'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
    History, 
    Loader, 
    Send, 
    Wand2, 
    X, 
    MessageSquareText, 
    ChevronRight, 
    Inbox, 
    Settings2, 
    Sparkles,
    Zap,
    ShieldCheck,
    Camera,
    Mic,
    MicOff,
    Users,
    BrainCircuit,
    Link2
} from 'lucide-react';
import { runDynamicLoopAction, runFastModeAction, executeCpuOrchestratorAction, type LoopResultState } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useUser, useCollection, useMemoBackend } from '@/lib/sdk';
import LoopResultsDialog from './loop-results-dialog';
import FastModeResultDialog from './fast-mode-result-dialog';
import { addDocumentNonBlocking } from '@/lib/sdk/non-blocking-updates';
import { cn } from '@/lib/utils';
import { useNeuralMode } from './mode-context';

export default function SearchBar() {
  const { user, desai } = useUser();
  const { toast } = useToast();
  const { mode, toggleMode } = useNeuralMode();
  const router = useRouter();
  const searchParams = useSearchParams();
  const bridgeId = searchParams.get('bridgeId');
  
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Speech Recognition Interface for Type Safety
  interface SpeechRecognition extends EventTarget {
    lang: string;
    interimResults: boolean;
    onstart: () => void;
    onend: () => void;
    onerror: (event: any) => void;
    onresult: (event: any) => void;
    start: () => void;
  }

  // Speech Recognition Setup
  const handleVoiceInput = () => {
    const SpeechRecognitionConstructor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionConstructor) {
      toast({ variant: 'destructive', title: 'Not Supported', description: 'Voice recognition is not available in your browser.' });
      return;
    }

    const recognition: SpeechRecognition = new SpeechRecognitionConstructor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setTopic(prev => prev ? `${prev} ${transcript}` : transcript);
    };

    recognition.start();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        toast({ title: 'Sketch Uploaded', description: 'Architect mode will now perform a Vision-Scan of this blueprint.' });
      };
      reader.readAsDataURL(file);
    }
  };

  // Fetch recent history for the dropdown
  const { data: recentHistory, isLoading: isHistoryLoading } = useCollection(
    user?.id ? 'Prompt' : null,
    (q) => q.eq('userId', user?.id).order('createdAt', { ascending: false }).limit(5),
    [user?.id]
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    
    // Neural Gesture Listeners
    const handleGestureSend = () => {
        if (topic.trim() && !isLoading) {
            toast({ title: '🚀 Gesture: Launching Neural Task', description: 'Intent verified via Thumbs Up.' });
            const form = containerRef.current?.querySelector('form');
            form?.requestSubmit();
        }
    };

    const handleGestureModels = () => {
        // Simple Mode Cycle for 'Victory' sign
        toast({ title: '🤖 Gesture: Switching Neural Mode', description: 'Victory sign detected.' });
        const modes: ('fast' | 'trust' | 'expert')[] = ['fast', 'trust', 'expert'];
        const nextMode = modes[(modes.indexOf(mode as any) + 1) % modes.length];
        // Note: We'd need a setMode in the context, but we can also just trigger clicks if we had the UI.
        // For now, let's just trigger a click on the mode icon if we wrap it in a button.
        const modeBtn = containerRef.current?.querySelector('#mode-toggle-btn') as HTMLElement;
        modeBtn?.click();
    };

    window.addEventListener('desai:send-prompt', handleGestureSend);
    window.addEventListener('desai:open-models', handleGestureModels);

    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        window.removeEventListener('desai:send-prompt', handleGestureSend);
        window.removeEventListener('desai:open-models', handleGestureModels);
    };
  }, [topic, isLoading, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    if (!user || !desai) {
        toast({ variant: 'destructive', title: 'Auth Required', description: 'Please sign in to use the DesAI engine.' });
        return;
    }

    setIsLoading(true);
    setIsFocused(false);
    
    try {
        // 1. Create the Thread (Prompt in Supabase)
        const { data: threadData, error: threadError } = await desai
            .from('Prompt')
            .insert({
                userId: user.id,
                inputPrompt: topic,
                title: topic.substring(0, 50),
                status: 'ACTIVE',
            })
            .select()
            .single();

        if (threadError || !threadData) throw new Error(threadError?.message || "Failed to create thread.");

        const threadId = threadData.id;

        // 2. Route Through Neural CPU
        let aiResult;
        
        if (mode === 'fast') {
            aiResult = await executeCpuOrchestratorAction({
                prompt: topic,
                mode: 'FAST',
                userId: user.id,
                isVerificationRequired: false,
                bridgeThreadId: bridgeId || undefined,
            });
        } else if (mode === 'trust') {
            aiResult = await executeCpuOrchestratorAction({
                prompt: topic,
                mode: 'TRUST',
                userId: user.id,
                isVerificationRequired: false,
                bridgeThreadId: bridgeId || undefined,
            });
        } else {
            // Expert / Architect Mode
            aiResult = await executeCpuOrchestratorAction({
                prompt: topic,
                mode: 'ARCHITECT',
                imageInput: uploadedImage || undefined,
                userId: user.id,
                isVerificationRequired: false,
                bridgeThreadId: bridgeId || undefined,
            });
        }

        if ('error' in aiResult && aiResult.error) throw new Error(aiResult.error);

        // 3. Save initial messages
        if (aiResult && 'text' in aiResult) {
          await desai.from('Message').insert([
            {
                promptId: threadId,
                role: 'user',
                content: topic,
            },
            {
                promptId: threadId,
                role: 'assistant',
                content: aiResult.text,
                routedTo: (aiResult as any).specialist || null,
                confidenceScore: (aiResult as any).confidenceScore || null,
                generatedCode: (aiResult as any).generatedCode || null,
                arenaDebate: (aiResult as any).arenaDebate || null,
                auditReport: (aiResult as any).auditReport || null,
                processingTimeMs: (aiResult as any).processingTimeMs || null,
                actionResult: (aiResult as any).actionResult || null,
            }
          ]);
        }

        // 4. Navigate to Thread Page
        router.push(`/thread/${threadId}`);
        setTopic('');
        setUploadedImage(null);
    } catch (err: any) {
        toast({ variant: 'destructive', title: 'Neural Error', description: err.message });
    } finally {
        setIsLoading(false);
    }
  };

  const handleSelectHistory = (prompt: string, threadId: string) => {
    router.push(`/thread/${threadId}`);
    setIsFocused(false);
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/80 pb-4 pt-2 backdrop-blur-sm border-t">
        <div className="container mx-auto max-w-2xl px-4" ref={containerRef}>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 relative"
          >
            {/* Neural Bridge Badge */}
            {bridgeId && (
                <div className="flex items-center self-start mb-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full animate-in slide-in-from-left-4 duration-300">
                    <Link2 className="h-3 w-3 text-primary mr-2" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-primary mr-3">Neural Bridge Active</span>
                    <button 
                        type="button" 
                        onClick={() => {
                            const params = new URLSearchParams(searchParams.toString());
                            params.delete('bridgeId');
                            router.replace(`/?${params.toString()}`);
                        }}
                        className="p-1 hover:bg-primary/20 rounded-full transition-colors"
                    >
                        <X className="h-3 w-3 text-primary" />
                    </button>
                </div>
            )}

            {/* Quick History Dropdown */}
            {isFocused && user && (
              <div className="absolute bottom-full mb-3 left-0 right-0 bg-card border rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="p-4 bg-muted/50 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="h-3.5 w-3.5 text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Recent Activity</span>
                  </div>
                  <Button variant="ghost" size="sm" asChild className="h-6 text-[10px] font-black uppercase tracking-widest px-2">
                    <Link href="/history">Full History</Link>
                  </Button>
                </div>
                <div className="divide-y max-h-64 overflow-y-auto">
                  {isHistoryLoading ? (
                    <div className="p-8 flex justify-center">
                        <Loader className="h-5 w-5 animate-spin text-primary/50" />
                    </div>
                  ) : recentHistory && recentHistory.length > 0 ? (
                    recentHistory.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectHistory(item.inputPrompt || item.prompt, item.id)}
                        className="w-full text-left p-4 hover:bg-muted flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <MessageSquareText className="h-4 w-4 opacity-30 shrink-0 text-primary" />
                          <span className="text-sm font-bold truncate tracking-tight">{item.inputPrompt || item.prompt}</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))
                  ) : (
                    <div className="p-10 text-center space-y-3">
                        <Inbox className="h-10 w-10 mx-auto text-muted-foreground/20" />
                        <p className="text-xs font-bold text-muted-foreground/50 uppercase tracking-widest italic">No recent prompts found</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className={cn(
              "relative w-full rounded-full border-2 bg-background shadow-xl overflow-hidden flex items-center pr-2 transition-all duration-300",
              isFocused ? "border-primary shadow-2xl" : "border-primary/20 shadow-md",
              isRecording && "border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]"
            )}>
              <div className="flex items-center pl-4 pr-1 border-r">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => fileInputRef.current?.click()}
                  className={cn("rounded-full h-8 w-8 transition-colors", uploadedImage ? "text-green-500 bg-green-500/10" : "hover:bg-primary/10 hover:text-primary")}
                  title="Upload Sketch (Vision Mode)"
                >
                  <Camera className="h-4 w-4" />
                </Button>
                <input 
                    type="file" 
                    className="hidden" 
                    ref={fileInputRef} 
                    accept="image/*"
                    onChange={handleImageUpload}
                />
              </div>

              <div className="flex items-center pl-1 pr-2 border-r">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleVoiceInput}
                  className={cn(
                      "rounded-full h-8 w-8 transition-all",
                      isRecording ? "bg-red-500 text-white animate-pulse" : "hover:bg-primary/10 hover:text-primary"
                  )}
                  title="Voice Command"
                >
                  {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              </div>
              
              <button
                type="button"
                id="mode-toggle-btn"
                className="mx-3 shrink-0 hover:scale-110 transition-transform"
                onClick={toggleMode}
              >
                {mode === 'fast' ? (
                    <Zap className="h-5 w-5 text-yellow-500 fill-current" />
                ) : mode === 'trust' ? (
                    <ShieldCheck className="h-5 w-5 text-primary" />
                ) : (
                    <BrainCircuit className="h-5 w-5 text-blue-500" />
                )}
              </button>

              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onFocus={() => setIsFocused(true)}
                placeholder={user ? (
                    mode === 'fast' ? "Ask the Specialist Network..." : 
                    mode === 'trust' ? "Verify via Neural Trust Network..." :
                    "Engage the Expert Reasoning Chain..."
                ) : "Sign in to use the AI engine."}
                className="flex-1 border-0 bg-transparent text-base font-medium focus-visible:ring-0 focus-visible:ring-offset-0 h-10"
                required
                minLength={2}
                disabled={!user || isLoading}
              />
              
              <Button 
                type="submit" 
                size="icon" 
                disabled={!user || isLoading || (!topic.trim() && !uploadedImage)} 
                className={cn(
                    "rounded-full shrink-0 h-8 w-8 shadow-lg transition-all",
                    mode === 'fast' ? "bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20" : 
                    mode === 'trust' ? "bg-primary hover:bg-primary/90 shadow-primary/20" :
                    "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                )}
              >
                {isLoading ? <Loader className="animate-spin h-3 w-3" /> : <Send className="h-3 w-3" />}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
