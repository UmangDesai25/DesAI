'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
    Video, 
    Loader2, 
    Play, 
    Download, 
    Sparkles, 
    Film, 
    Info, 
    Clock,
    AlertCircle,
    UserCheck,
    MessageSquareQuote
} from 'lucide-react';
import { generateVideoAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

export default function VeoStudioPage() {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast({ variant: 'destructive', title: "Prompt Required", description: "Please describe the video you want to generate." });
            return;
        }

        setIsGenerating(true);
        setError(null);
        setVideoUrl(null);

        const result = await generateVideoAction(prompt);

        if (result.error) {
            setError(result.error);
            toast({ variant: 'destructive', title: "Generation Failed", description: result.error });
        } else {
            setVideoUrl(result.videoUrl ?? null);
            toast({ title: "Video Ready!", description: "Your cinematic AI video has been generated." });
        }
        setIsGenerating(false);
    };

    const downloadVideo = () => {
        if (!videoUrl) return;
        const link = document.createElement('a');
        link.href = videoUrl;
        link.download = `veo-3.1-video-${Date.now()}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getVerificationUrl = () => {
        if (!videoUrl) return '#';
        const content = `VEO 3.1 VIDEO VERIFICATION
        
PROMPT: ${prompt}

REQUEST: Please review the cinematic quality and dialogue synchronization of this AI-generated video. Does it meet professional standards?`;

        return `/community/ask?type=verification&title=${encodeURIComponent('Expert Review: Veo 3.1 Video Output')}&content=${encodeURIComponent(content)}`;
    };

    return (
        <div className="container mx-auto px-4 py-8 md:py-16 max-w-5xl">
            <header className="mb-12">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        <Film className="h-8 w-8" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Veo 3.1 Studio</h1>
                </div>
                <p className="text-muted-foreground text-lg">
                    Harness Google's most advanced video model for cinematic storytelling and high-fidelity dialogue.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Controls Section */}
                <div className="space-y-6">
                    <Card className="border-primary/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageSquareQuote className="h-5 w-5 text-primary" />
                                Director's Script
                            </CardTitle>
                            <CardDescription>
                                Veo 3.1 excels at dialogue and character interaction. Try descriptive prompts like your example.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="prompt">Cinematic Prompt & Dialogue</Label>
                                <Textarea 
                                    id="prompt"
                                    placeholder="e.g., A close up of two people staring at a cryptic drawing... 'This must be it. That's the secret code.'..."
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    rows={8}
                                    disabled={isGenerating}
                                    className="resize-none text-base leading-relaxed"
                                />
                            </div>
                            <Button 
                                onClick={handleGenerate} 
                                className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20"
                                disabled={isGenerating || !prompt.trim()}
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Veo 3.1 is Rendering...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="mr-2 h-5 w-5" />
                                        Launch Generation
                                    </>
                                )}
                            </Button>
                        </CardContent>
                        <CardFooter className="bg-muted/30 py-3 border-t">
                            <p className="text-xs text-muted-foreground flex items-center gap-2 font-medium">
                                <Clock className="h-3 w-3" /> 
                                High-fidelity rendering: 60-120 seconds.
                            </p>
                        </CardFooter>
                    </Card>

                    <Card className="bg-primary/5 border-primary/20">
                        <CardHeader className="py-4">
                            <CardTitle className="text-sm flex items-center gap-2">
                                <Info className="h-4 w-4" /> 3.1 Capabilities
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-muted-foreground space-y-2">
                            <p>• <strong>Complex Dialogue</strong>: Specify exact lines for characters.</p>
                            <p>• <strong>Fine Physics</strong>: Describe fluid movements, flickering light, or debris.</p>
                            <p>• <strong>Cinematic Cohesion</strong>: Maintains visual style across the full 8-second sequence.</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Preview Section */}
                <div className="space-y-6">
                    <Card className="overflow-hidden border-2 h-full flex flex-col shadow-xl">
                        <CardHeader className="border-b bg-muted/20">
                            <CardTitle className="text-base flex items-center justify-between">
                                Studio Preview
                                {videoUrl && (
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" asChild className="h-8 gap-2 border-primary/30 text-primary">
                                            <Link href={getVerificationUrl()}>
                                                <UserCheck className="h-4 w-4" /> Verify
                                            </Link>
                                        </Button>
                                        <Button variant="ghost" size="sm" onClick={downloadVideo} className="h-8 gap-2">
                                            <Download className="h-4 w-4" /> Save
                                        </Button>
                                    </div>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 flex items-center justify-center p-0 bg-black min-h-[400px]">
                            {videoUrl ? (
                                <video 
                                    src={videoUrl} 
                                    controls 
                                    autoPlay 
                                    loop 
                                    className="w-full h-full object-contain"
                                />
                            ) : isGenerating ? (
                                <div className="flex flex-col items-center gap-6 text-white p-12 text-center">
                                    <Loader2 className="h-16 w-16 animate-spin text-primary" />
                                    <div className="space-y-3">
                                        <p className="font-bold text-2xl tracking-tight">Creating Cinematic Reality</p>
                                        <p className="text-sm text-gray-400 max-w-xs">Polling Google's video infrastructure for completion. This process uses advanced GPU clusters.</p>
                                    </div>
                                    <div className="mt-4 w-full max-w-xs bg-gray-800 rounded-full h-1.5 overflow-hidden">
                                        <div className="bg-primary h-full animate-pulse" style={{ width: '60%' }} />
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-4 text-gray-500 p-8 text-center">
                                    <div className="p-6 bg-gray-900 rounded-full border border-gray-800">
                                        <Play className="h-16 w-16 opacity-10" />
                                    </div>
                                    <p className="max-w-xs">Your Veo 3.1 output will appear here after the reasoning phase completes.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Generation Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                </div>
            </div>
        </div>
    );
}
