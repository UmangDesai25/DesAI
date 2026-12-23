
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    BrainCircuit, 
    ShieldCheck, 
    UserCheck, 
    Zap, 
    Database, 
    Lock, 
    Play, 
    Loader2, 
    ArrowRight,
    Users,
    MessageSquare,
    CheckCircle2
} from 'lucide-react';
import { generateTourVideoAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const FEATURES = [
    {
        title: "Expert Reasoning Chain",
        description: "Engage a high-tier specialist AI. Each step refines the previous one's output, creating a deep expert reasoning chain.",
        icon: BrainCircuit,
        color: "text-blue-500"
    },
    {
        title: "Human-in-the-Loop",
        description: "AI handles the heavy lifting, but humans provide the authority. Every complex AI output can be sent to a human expert for final verification.",
        icon: ShieldCheck,
        color: "text-green-500"
    },
    {
        title: "Rent-a-Human Experts",
        description: "Monetize your knowledge. Registered experts earn points and reputation for verifying AI tasks, bridging the gap between machines and humans.",
        icon: UserCheck,
        color: "text-purple-500"
    },
    {
        title: "Smart Token Routing",
        description: "We automatically route simple queries to cheaper 'Flash' models and complex planning to 'Pro' models, saving you tokens and money.",
        icon: Zap,
        color: "text-yellow-500"
    },
    {
        title: "Global Dataset Caching",
        description: "If someone else has already run a specific loop, we retrieve it from our community dataset instantly, reducing redundant AI usage.",
        icon: Database,
        color: "text-orange-500"
    },
    {
        title: "Daily Scarcity Limits",
        description: "To ensure maximum performance, we limit new subscriptions to 1,000 slots per day. Once full, users join our automated waitlist.",
        icon: Lock,
        color: "text-red-500"
    }
];

export default function HowItWorksPage() {
    const [isVideoGenerating, setIsVideoGenerating] = useState(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const { toast } = useToast();

    const handleGenerateVideo = async () => {
        setIsVideoGenerating(true);
        const result = await generateTourVideoAction("AI collaborating with human experts in a futuristic digital hub");
        if (result.error) {
            toast({ variant: 'destructive', title: "Video Error", description: result.error });
        } else {
            setVideoUrl(result.videoUrl || null);
            toast({ title: "Video Generated!", description: "Experience the DesAI Hub vision." });
        }
        setIsVideoGenerating(false);
    };

    return (
        <div className="container mx-auto px-4 py-8 md:py-16 max-w-6xl">
            <header className="text-center mb-16">
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
                    How <span className="text-primary">DesAI Hub</span> Works
                </h1>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                    A revolutionary ecosystem combining multi-agent AI loops with human expert verification.
                </p>
            </header>

            {/* Video Section */}
            <Card className="mb-16 overflow-hidden border-primary/20 shadow-2xl">
                <div className="aspect-video bg-muted relative flex items-center justify-center">
                    {videoUrl ? (
                        <video 
                            src={videoUrl} 
                            autoPlay 
                            loop 
                            controls 
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="text-center p-8">
                            {isVideoGenerating ? (
                                <div className="flex flex-col items-center gap-4">
                                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                    <p className="font-semibold text-lg animate-pulse">Veo 3.0 is visualizing the concept...</p>
                                    <p className="text-sm text-muted-foreground">This takes about 60 seconds. High quality video takes time!</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="p-4 bg-primary/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                                        <Play className="h-10 w-10 text-primary" fill="currentColor" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-bold">The Vision of Human-AI Synergy</h3>
                                        <p className="text-muted-foreground">Generate a cinematic visualization of our core philosophy.</p>
                                    </div>
                                    <Button onClick={handleGenerateVideo} size="lg" className="rounded-full px-8">
                                        Generate Cinematic Tour Video
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Card>

            {/* Core Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
                {FEATURES.map((feature, i) => (
                    <Card key={i} className="hover:border-primary transition-all duration-300">
                        <CardHeader>
                            <div className={`${feature.color} mb-2`}>
                                <feature.icon className="h-8 w-8" />
                            </div>
                            <CardTitle>{feature.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* The Process Flow */}
            <div className="space-y-12">
                <h2 className="text-3xl font-bold text-center">The Life of a Task</h2>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 relative">
                    {/* Step 1 */}
                    <div className="flex flex-col items-center text-center p-6 bg-card border rounded-xl relative z-10">
                        <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl mb-4">1</div>
                        <h4 className="font-bold mb-2">Prompt Entry</h4>
                        <p className="text-sm text-muted-foreground">You enter a complex startup or website idea.</p>
                    </div>
                    {/* Step 2 */}
                    <div className="flex flex-col items-center text-center p-6 bg-card border rounded-xl relative z-10">
                        <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl mb-4">2</div>
                        <h4 className="font-bold mb-2">AI Reasoning</h4>
                        <p className="text-sm text-muted-foreground">Multiple models collaborate in your custom loop.</p>
                    </div>
                    {/* Step 3 */}
                    <div className="flex flex-col items-center text-center p-6 bg-card border rounded-xl relative z-10">
                        <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl mb-4">3</div>
                        <h4 className="font-bold mb-2">Expert Handoff</h4>
                        <p className="text-sm text-muted-foreground">Results are converted into a task for a human expert.</p>
                    </div>
                    {/* Step 4 */}
                    <div className="flex flex-col items-center text-center p-6 bg-card border rounded-xl relative z-10">
                        <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl mb-4">4</div>
                        <h4 className="font-bold mb-2">Verified Success</h4>
                        <p className="text-sm text-muted-foreground">Expert vets the plan, ensuring it's ready for the real world.</p>
                    </div>
                </div>
            </div>

            <div className="mt-20 text-center space-y-6 bg-primary/5 p-12 rounded-3xl border border-primary/10">
                <h3 className="text-3xl font-bold">Ready to start your first loop?</h3>
                <p className="text-muted-foreground max-w-xl mx-auto">Join the 5,000+ developers building high-trust AI systems with DesAI Hub.</p>
                <div className="flex justify-center gap-4">
                    <Button asChild size="lg">
                        <a href="/signup">Get Started Free</a>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                        <a href="/pricing">View Pro Plans</a>
                    </Button>
                </div>
            </div>
        </div>
    );
}
