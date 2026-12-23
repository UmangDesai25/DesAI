'use client';

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Check, BrainCircuit, Bot, Video, ShoppingCart, Users, Loader2, Globe, ShieldCheck, Zap, CreditCard, ChevronRight } from "lucide-react";
import { PLATFORMS, LOOP_BASE_COST, PACKAGE_DISCOUNT, CUSTOM_DISCOUNT } from "@/lib/constants";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useUser, useDoc, useMemoBackend, doc } from "@/lib/sdk";
import { joinWaitlistAction } from "@/app/actions";
import { COUNTRIES, guessCountryCode } from "@/lib/countries";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PaymentPinDialog from "@/components/payment-pin-dialog";

const DAILY_LIMIT = 1000;

export default function PricingPage() {
  const { toast } = useToast();
  const { user, desai } = useUser();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Country Detection for Currency - Deferred until mount to avoid hydration mismatch
  const country = useMemo(() => {
    if (!mounted) return COUNTRIES[0]; // Stable default for SSR
    const code = user?.profile?.country || guessCountryCode();
    return COUNTRIES.find(c => c.code === code) || COUNTRIES[0];
  }, [user?.profile?.country, mounted]);

  const formatPrice = (usd: number) => {
    const localAmount = usd * country.rate;
    return `${country.symbol}${localAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Daily Sales Doc
  const todayStr = new Date().toISOString().split('T')[0];
  const salesDocRef = useMemoBackend(() => desai ? doc(desai, 'daily_sales', todayStr) : null, [desai, todayStr]);
  const { data: salesStats } = useDoc(salesDocRef);

'use client';

    const proCount = 0;
    const extremeCount = 0;

    const isProFull = proCount >= DAILY_LIMIT;
    const isExtremeFull = extremeCount >= DAILY_LIMIT;

    // Custom Plan State
    const [selectedModels, setSelectedModels] = useState<string[]>([]);
    const [isWaitlisting, setIsWaitlisting] = useState(false);
    const [isPinDialogOpen, setIsPinDialogOpen] = useState(false);
    const [pendingPlan, setPendingPlan] = useState<string | null>(null);

    const toggleModel = (id: string) => {
        setSelectedModels(prev => 
            prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
        );
    };

    const customPlanPriceUSD = useMemo(() => {
        const modelTotal = selectedModels.reduce((acc, id) => {
            const platform = PLATFORMS.find(p => p.id === id);
            return acc + (platform?.basePrice || 0);
        }, 0);

        const discountedModels = modelTotal * (1 - CUSTOM_DISCOUNT);
        return discountedModels + LOOP_BASE_COST;
    }, [selectedModels]);

    const chatbotPackagePriceUSD = useMemo(() => {
        const chatbots = PLATFORMS.filter(p => p.category === 'Chatbot');
        const total = chatbots.reduce((acc, p) => acc + p.basePrice, 0);
        return total * (1 - PACKAGE_DISCOUNT);
    }, []);

    const videoPackagePriceUSD = useMemo(() => {
        const videos = PLATFORMS.filter(p => p.category === 'Video Generation');
        const total = videos.reduce((acc, p) => acc + p.basePrice, 0);
        return total * (1 - PACKAGE_DISCOUNT);
    }, []);

    const handleWaitlist = async (plan: string) => {
        if (!user) return toast({ variant: "destructive", title: "Login Required", description: "Sign in to join the waitlist." });
        
        setIsWaitlisting(true);
        const result = await joinWaitlistAction(user.id, user.email || '', plan);
        if (result.success) {
            toast({ title: "Waitlist Joined!", description: "We'll notify you when slots open up tomorrow." });
        } else {
            toast({ variant: "destructive", title: "Error", description: result.error });
        }
        setIsWaitlisting(false);
    };

    const handleCheckout = (planName: string) => {
        if (!user) {
            router.push('/login');
            return;
        }

        if (!user.paymentMethodSet) {
            toast({ title: "Billing Setup Required", description: "Please configure your localized payment method first." });
            router.push('/billing');
            return;
        }

        if (planName === 'Custom' && selectedModels.length < 2) {
            return toast({
                variant: "destructive",
                title: "Minimum Requirements",
                description: "Please select at least 2 models for a custom loop plan."
            });
        }
        
        const isFull = planName === 'Chatbot Package' ? isProFull : isExtremeFull;
        if (isFull) {
            handleWaitlist(planName);
            return;
        }

        if (!user.paymentPin) {
            toast({ 
                variant: "destructive", 
                title: "Security Setup Required", 
                description: "Please set your 4-digit payment PIN in the billing terminal first." 
            });
            router.push('/billing');
            return;
        }

        setPendingPlan(planName);
        setIsPinDialogOpen(true);
    };

    const handlePaymentSuccess = async () => {
        if (!user || !pendingPlan || !desai) return;
        
        try {
            let priceUSD = 0;
            if (pendingPlan === 'Chatbot Package') priceUSD = chatbotPackagePriceUSD;
            else if (pendingPlan === 'Video Package') priceUSD = videoPackagePriceUSD;
            else if (pendingPlan === 'Custom') priceUSD = customPlanPriceUSD;

            const amount = priceUSD * country.rate;
            
            // 1. Record the payment
            const { error: payError } = await desai.from('Payment').insert({
                userId: user.id,
                amount: amount,
                currency: country.currency,
                status: 'success'
            });
            if (payError) throw payError;

            // 2. Update user subscription tier
            const newTier = pendingPlan === 'Chatbot Package' ? 'Pro' : (pendingPlan === 'Video Package' ? 'Extreme' : 'Custom');
            
            const { error: userError } = await desai.from('User').update({
                subscriptionTier: newTier,
            }).eq('id', user.id);
            if (userError) throw userError;

            toast({
              title: "Neural Plan Activated!",
              description: `Success! Your ${pendingPlan} is now active. Your profile has been upgraded to ${newTier}.`,
            });
        } catch (e: any) {
            console.error("Payment recording failed", e);
            toast({
                variant: "destructive",
                title: "Activation Error",
                description: e.message || "Failed to finalize transaction."
            });
        }
        setPendingPlan(null);
    };

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 md:py-16">
      <header className="text-center mb-12">
        <div className="flex flex-col items-center gap-4 mb-6">
            <Badge variant="outline" className="gap-2 px-4 py-1.5 border-primary/20 bg-primary/5">
                <Globe className="h-3 w-3 text-primary" />
                Region Detected: {mounted ? country.name : 'Loading...'} ({mounted ? country.currency : '...'})
            </Badge>
            <Button variant="link" size="sm" asChild className="text-[10px] font-black uppercase tracking-widest h-auto p-0 opacity-50 hover:opacity-100">
                <Link href="/settings">Change Region in Settings</Link>
            </Button>
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-4">Neural Subscriptions</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
          Unlock high-fidelity reasoning specialists. Limited slots available daily to ensure maximum performance.
        </p>
      </header>

      {/* Credit Line Status Card */}
      {user && (
        <Card className="mb-12 border-primary/20 bg-primary/5 overflow-hidden rounded-3xl">
            <div className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20 shrink-0">
                        <CreditCard className="h-8 w-8" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black uppercase tracking-tight">Professional Credit Line</h3>
                        <p className="text-sm text-muted-foreground font-medium max-w-md">
                            {user.profile?.hasCreditLine 
                                ? `Your ${country.currency} credit line is ACTIVE. Pay for usage at the end of the month.` 
                                : "Activate your 1-month credit line to start reasoning now and pay later."}
                        </p>
                    </div>
                </div>
                {!user.profile?.hasCreditLine ? (
                    <Button asChild className="h-14 px-8 rounded-2xl font-black uppercase tracking-tighter shadow-xl shadow-primary/30">
                        <Link href="/billing">Setup Local Billing <ChevronRight className="ml-2 h-5 w-5" /></Link>
                    </Button>
                ) : (
                    <Badge className="bg-green-600 px-6 py-2 text-sm font-black uppercase tracking-widest rounded-full">Active</Badge>
                )}
            </div>
        </Card>
      )}

      {/* Packages Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <Card className="border-primary shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 bg-primary text-white text-[10px] font-black uppercase rounded-bl-lg tracking-widest px-4">
            Most Popular
          </div>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary mb-2">
              <Bot className="h-6 w-6" />
              <CardTitle className="font-bold">Chatbot Package (Pro)</CardTitle>
            </div>
            <CardDescription className="font-medium">All leading conversational models in one neural path.</CardDescription>
            <div className="pt-4 flex items-baseline gap-2">
              <span className="text-5xl font-black tracking-tighter">{formatPrice(chatbotPackagePriceUSD)}</span>
              <span className="text-muted-foreground font-bold">/mo</span>
            </div>
            <div className="mt-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Users className="h-3 w-3" /> Daily Slots Remaining: 
                    <span className={isProFull ? "text-destructive" : "text-green-600"}>
                        {Math.max(0, DAILY_LIMIT - proCount)} / {DAILY_LIMIT}
                    </span>
                </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm font-medium">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> Claude, ChatGPT, Gemini Specialists</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> DeepSeek & Grok unconventional reasoning</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> Perplexity Real-time Search integration</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button 
                className="w-full h-14 text-lg font-black uppercase tracking-tighter shadow-xl shadow-primary/20 rounded-xl" 
                variant={isProFull ? "outline" : "default"}
                onClick={() => handleCheckout('Chatbot Package')}
                disabled={isWaitlisting}
            >
              {isWaitlisting ? <Loader2 className="animate-spin" /> : isProFull ? "Join Waitlist" : "Activate Pro Plan"}
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-secondary relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 bg-secondary text-secondary-foreground text-[10px] font-black uppercase rounded-bl-lg tracking-widest px-4">
            Production Ready
          </div>
          <CardHeader>
             <div className="flex items-center gap-2 text-primary mb-2">
              <Video className="h-6 w-6" />
              <CardTitle className="font-bold">Media Suite (Extreme)</CardTitle>
            </div>
            <CardDescription className="font-medium">Premium cinematic generation for professional production.</CardDescription>
            <div className="pt-4 flex items-baseline gap-2">
              <span className="text-5xl font-black tracking-tighter">{formatPrice(videoPackagePriceUSD)}</span>
              <span className="text-muted-foreground font-bold">/mo</span>
            </div>
             <div className="mt-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Users className="h-3 w-3" /> Daily Slots Remaining: 
                    <span className={isExtremeFull ? "text-destructive" : "text-green-600"}>
                        {Math.max(0, DAILY_LIMIT - extremeCount)} / {DAILY_LIMIT}
                    </span>
                </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm font-medium">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> Veo 3.1 Studio Access (High Priority)</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> OpenAI Sora Early Access (Beta)</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> Dedicated high-priority rendering clusters</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button 
                variant="outline" 
                className="w-full h-14 text-lg font-black uppercase tracking-tighter rounded-xl" 
                onClick={() => handleCheckout('Video Package')}
                disabled={isWaitlisting}
            >
              {isWaitlisting ? <Loader2 className="animate-spin" /> : isExtremeFull ? "Join Waitlist" : "Unlock Extreme Suite"}
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Separator className="my-16" />

      {/* Custom Plan Builder */}
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center justify-center gap-2">
            <BrainCircuit className="text-primary" />
            Build Custom Architect Loop
          </h2>
          <p className="text-muted-foreground mt-2 font-medium">Assemble your own cognitive sequence and save 40% per model.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 rounded-3xl">
            <CardHeader>
              <CardTitle className="text-lg uppercase tracking-tight">1. Select Your Engines</CardTitle>
              <CardDescription className="font-medium">Minimum 2 models required for a custom reasoning sequence.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PLATFORMS.filter(p => p.basePrice > 0).map(p => (
                  <div key={p.id} className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer ${selectedModels.includes(p.id) ? 'border-primary bg-primary/5 shadow-md' : 'hover:border-primary/20 bg-muted/5'}`} onClick={() => toggleModel(p.id)}>
                    <div className="flex items-center gap-3">
                      <Checkbox checked={selectedModels.includes(p.id)} className="rounded-full h-5 w-5" disabled />
                      <p className="font-bold">{p.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-primary">{formatPrice(p.basePrice * (1 - CUSTOM_DISCOUNT))}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary shadow-2xl h-fit sticky top-24 rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary text-white pb-6">
              <CardTitle className="uppercase tracking-tighter font-black">Architect Summary</CardTitle>
              <p className="text-[10px] font-black uppercase tracking-widest text-primary-foreground/70 mt-2">
                Localized Settlement: <span className="text-white">{country.name} ({country.currency})</span>
              </p>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-muted-foreground">Selected Models ({selectedModels.length})</span>
                  <span>{formatPrice(customPlanPriceUSD - LOOP_BASE_COST)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-background rounded-xl border-2 border-dashed text-sm">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="h-4 w-4 text-primary" />
                    <span className="font-bold uppercase tracking-tighter">AI Loop Logic</span>
                  </div>
                  <span className="font-black text-green-600">{formatPrice(LOOP_BASE_COST)}</span>
                </div>
              </div>

              <Separator className="border-primary/10" />

              <div className="flex justify-between items-end pb-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground mb-1">Monthly Total</p>
                  <p className="text-5xl font-black tracking-tighter text-primary">{formatPrice(customPlanPriceUSD)}</p>
                </div>
                <Badge className="mb-1.5 bg-green-600 font-bold">40% OFF</Badge>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full h-16 text-xl font-black uppercase tracking-tighter shadow-xl shadow-primary/30 rounded-2xl" 
                disabled={selectedModels.length < 2 || isWaitlisting}
                onClick={() => handleCheckout('Custom')}
              >
                {isWaitlisting ? <Loader2 className="animate-spin" /> : <><ShoppingCart className="mr-2 h-6 w-6" /> Deploy Plan</>}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
      
      {user?.profile?.paymentPin && (
        <PaymentPinDialog 
          isOpen={isPinDialogOpen}
          onClose={() => setIsPinDialogOpen(false)}
          onSuccess={handlePaymentSuccess}
          storedPin={user.profile.paymentPin}
          planName={pendingPlan || ''}
        />
      )}
    </div>
  );
}
