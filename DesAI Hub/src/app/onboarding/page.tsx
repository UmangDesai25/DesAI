'use client';

import React, { useState, useEffect } from 'react';
import { useMotion } from '@/components/spatial/motion-provider';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
    Target, 
    ThumbsUp, 
    Hand, 
    Zap, 
    Trophy,
    ArrowRight,
    Camera,
    ShieldCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const LEVELS = [
    {
        id: 'aim',
        title: 'Neural Precision',
        instruction: 'Hover over the target for 2 seconds',
        requiredGesture: 'None',
        icon: Target
    },
    {
        id: 'send',
        title: 'Intent Execution',
        instruction: 'Perform a Thumbs Up gesture while hovering on the target',
        requiredGesture: 'Thumb_Up',
        icon: ThumbsUp
    },
    {
        id: 'grab',
        title: 'Spatial Manipulation',
        instruction: 'Close your fist to grab the target',
        requiredGesture: 'Closed_Fist',
        icon: Hand
    }
];

export default function GestureTrainerPage() {
    const { cursorPos, lastGesture, isEnabled, isReady } = useMotion();
    const [currentLevel, setCurrentLevel] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const level = LEVELS[currentLevel];

    useEffect(() => {
        if (!isEnabled || !isReady || isComplete) return;

        const targetX = 0.5;
        const targetY = 0.5;
        const dist = Math.sqrt((cursorPos.x - targetX)**2 + (cursorPos.y - targetY)**2);

        if (dist < 0.1) {
            // Check if gesture matches
            if (level.requiredGesture === 'None' || lastGesture === level.requiredGesture) {
                setProgress(prev => Math.min(prev + 2, 100));
            }
        } else {
            setProgress(prev => Math.max(prev - 1, 0));
        }
    }, [cursorPos, lastGesture, isEnabled, isReady, currentLevel, level, isComplete]);

    useEffect(() => {
        if (progress === 100) {
            if (currentLevel < LEVELS.length - 1) {
                toast({ title: "Level Optimized!", description: `Calibration for ${level.title} successful.` });
                setCurrentLevel(prev => prev + 1);
                setProgress(0);
            } else {
                setIsComplete(true);
                toast({ title: "Spatial Mastery Attained", description: "You are now fully calibrated for Neural Navigation." });
            }
        }
    }, [progress, currentLevel, toast, level.title]);

    if (!isEnabled || !isReady) {
        return (
            <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center space-y-8 text-center">
                <div className="w-24 h-24 rounded-full bg-destructive/10 flex items-center justify-center text-destructive animate-pulse">
                    <Camera className="h-10 w-10" />
                </div>
                <h1 className="text-3xl font-black uppercase tracking-tighter">Spatial Engine Inactive</h1>
                <p className="max-w-md text-muted-foreground font-medium">Please ensure your camera is enabled and gesture tracking is toggled on in the command center.</p>
                <Button onClick={() => router.push('/')} variant="outline">Back to Dashboard</Button>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-12 h-[calc(100vh-theme(spacing.16))] flex flex-col items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
                {!isComplete ? (
                    <motion.div 
                        key="trainer"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="w-full max-w-4xl space-y-12"
                    >
                        <header className="text-center space-y-4">
                            <Badge className="bg-primary/20 text-primary border-none text-[10px] px-4 py-1 uppercase font-black tracking-widest">
                                Level {currentLevel + 1} of {LEVELS.length}
                            </Badge>
                            <h1 className="text-5xl font-black tracking-tighter uppercase italic">{level.title}</h1>
                            <p className="text-lg text-muted-foreground font-medium">{level.instruction}</p>
                        </header>

                        {/* Gaming HUD / Target */}
                        <div className="relative aspect-video w-full bg-zinc-950/40 rounded-[3rem] border border-white/5 shadow-3xl flex items-center justify-center overflow-hidden">
                            {/* Scanning Lines */}
                            <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />
                            <div className="absolute inset-0 h-1 bg-primary/20 top-1/2 -translate-y-1/2 animate-scan pointer-events-none" />

                            {/* Target Node */}
                            <motion.div 
                                className={cn(
                                    "relative w-32 h-32 rounded-full border-4 flex items-center justify-center transition-colors duration-500",
                                    progress > 0 ? "border-primary shadow-[0_0_50px_rgba(var(--primary),0.5)]" : "border-white/10"
                                )}
                            >
                                <level.icon className={cn("h-12 w-12 transition-all", progress > 0 ? "text-primary scale-110" : "text-white/20")} />
                                
                                {/* Progress Circular Bar */}
                                <svg className="absolute -inset-4 w-40 h-40 -rotate-90">
                                    <circle 
                                        cx="80" cy="80" r="76" 
                                        fill="none" 
                                        stroke="currentColor" 
                                        strokeWidth="4" 
                                        className="text-white/5" 
                                    />
                                    <motion.circle 
                                        cx="80" cy="80" r="76" 
                                        fill="none" 
                                        stroke="hsl(var(--primary))" 
                                        strokeWidth="4" 
                                        strokeDasharray="478"
                                        strokeDashoffset={478 - (478 * progress) / 100}
                                        transition={{ type: "spring", bounce: 0 }}
                                    />
                                </svg>
                            </motion.div>

                            {/* Calibration Stat */}
                            <div className="absolute bottom-8 left-8 flex gap-6">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Gesture</p>
                                    <p className="text-sm font-bold text-white uppercase">{lastGesture === 'None' ? 'Neutral' : lastGesture}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Accuracy</p>
                                    <p className="text-sm font-bold text-primary uppercase">{progress}%</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="complete"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center space-y-10"
                    >
                        <div className="w-24 h-24 rounded-3xl bg-primary mx-auto flex items-center justify-center text-white shadow-3xl shadow-primary/40">
                            <Trophy className="h-12 w-12" />
                        </div>
                        <div className="space-y-4">
                            <h1 className="text-6xl font-black tracking-tighter uppercase italic">System Calibrated</h1>
                            <p className="text-xl text-muted-foreground max-w-xl mx-auto font-medium">Neural Motion link verified. You are now free to command the DesAI Hub hands-free.</p>
                        </div>
                        <Button 
                            className="h-14 px-10 rounded-2xl text-lg font-black uppercase tracking-widest shadow-2xl shadow-primary/30 gap-3"
                            onClick={() => router.push('/')}
                        >
                            Enter Dashboard <ArrowRight className="h-5 w-5" />
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
