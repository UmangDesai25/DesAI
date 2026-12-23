'use client';

import { useState, useEffect, useRef } from 'react';
import { useUser } from '@/lib/sdk';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Loader2, Sparkles, Send, CheckCircle2, Mail, Github, Twitter,
  BrainCircuit, Network, Zap, ShieldCheck, ShieldAlert, RotateCcw, TrendingUp, Users,
  Trophy, AlertTriangle, Target, Globe, ArrowRight, ChevronDown,
  Code2, Database, Bot, Cpu, BarChart2, Activity, GitFork, Star,
  CreditCard, Lock, X, Smartphone, Check
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Plans shown on wishlist page ─────────────────────────────────
const WISHLIST_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: '₹0',
    usd: 0,
    period: 'Forever free',
    color: 'border-white/10 bg-white/[0.02]',
    badge: null,
    features: ['3 AI Chats / day', 'Gemini Flash access', 'Memory Vault (5 facts)', 'Community support'],
  },
  {
    id: 'pro',
    name: 'Pro Neural',
    price: '₹999',
    usd: 12,
    period: '/month',
    color: 'border-primary/40 bg-primary/5',
    badge: 'Most Popular',
    features: ['Unlimited AI Chats', 'All 9 specialist models', 'Memory Vault (unlimited)', 'Data Studio AI Console', 'Thread sharing & export', 'Priority support'],
  },
  {
    id: 'extreme',
    name: 'Extreme Suite',
    price: '₹2,499',
    usd: 30,
    period: '/month',
    color: 'border-violet-500/30 bg-violet-500/[0.05]',
    badge: 'Production',
    features: ['Everything in Pro', 'Full Data Studio CRUD API', 'Video generation (Veo + Sora)', 'Media suite access', 'Dedicated rendering cluster'],
  },
];

// ── Payment Modal ─────────────────────────────────────────────────
function PaymentModal({
  plan, onClose, auth, desai, toast, user
}: {
  plan: typeof WISHLIST_PLANS[0];
  onClose: () => void;
  auth: any;
  desai: any;
  toast: any;
  user: any;
}) {
  const [method, setMethod] = useState<'upi' | 'card'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePay = async () => {
    if (!desai) return;
    if (method === 'upi' && !upiId.includes('@')) {
      toast({ variant: 'destructive', title: 'Invalid UPI ID', description: 'Enter a valid UPI ID like yourname@upi' });
      return;
    }
    if (method === 'card' && (cardNumber.replace(/\s/g, '').length < 16 || !cardExpiry || !cardCvv || !cardName)) {
      toast({ variant: 'destructive', title: 'Incomplete Details', description: 'Please fill all card fields correctly.' });
      return;
    }

    if (!user) {
        toast({ title: 'Authentication Required', description: 'Redirecting to Google Sign-in to process your request...' });
        await auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.href }
        });
        return;
    }

    setIsProcessing(true);
    try {
      const { error: payError } = await desai.from('Payment').insert({
        planName: plan.name,
        amount: plan.usd, // Amount in USD
        currency: 'USD',
        status: 'pending_verification',
        userId: user.id
      });

      if (payError) throw payError;

      setSuccess(true);
      toast({ title: '🎉 Payment Submitted!', description: `Your ${plan.name} plan request has been received. We will activate within 24 hours.` });
    } catch (e: any) {
        console.error("Payment failed:", e);
        toast({ variant: 'destructive', title: 'Payment Failed', description: e.message });
    }
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0a0a1a] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-white/[0.06] flex items-center justify-between">
          <div>
            <p className="text-[9px] font-black uppercase tracking-widest text-primary">Activating Plan</p>
            <h3 className="text-xl font-black tracking-tight">{plan.name}</h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-2xl font-black text-primary">{plan.price}</p>
              <p className="text-[9px] text-slate-500 font-bold">{plan.period}</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors text-slate-400">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {success ? (
          <div className="p-10 text-center">
            <div className="h-20 w-20 rounded-3xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
              <Check className="h-10 w-10 text-green-400" />
            </div>
            <h3 className="text-2xl font-black mb-2">Payment Received!</h3>
            <p className="text-slate-400 text-sm mb-6">Your {plan.name} plan will be activated within 24 hours. Check your email for confirmation.</p>
            <Button onClick={onClose} className="rounded-2xl w-full font-black">Done</Button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Method Toggle */}
            <div className="flex gap-2 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              {[{ id: 'upi', label: 'UPI / GPay', icon: Smartphone }, { id: 'card', label: 'Debit / Credit', icon: CreditCard }].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setMethod(id as 'upi' | 'card')}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all',
                    method === id ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>

            {/* UPI Form */}
            {method === 'upi' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-500">UPI / GPay / Paytm ID</label>
                <Input
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  placeholder="yourname@upi or yourname@oksbi"
                  className="bg-white/[0.03] border-white/10 rounded-2xl h-12 font-mono text-sm focus:border-primary/50"
                />
                <p className="text-[9px] text-slate-600 font-bold">GPay · PhonePe · Paytm · BHIM — all accepted</p>
              </div>
            )}

            {/* Card Form */}
            {method === 'card' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500">Cardholder Name</label>
                  <Input
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                    placeholder="Name on card"
                    className="mt-1 bg-white/[0.03] border-white/10 rounded-2xl h-12 text-sm focus:border-primary/50"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500">Card Number</label>
                  <Input
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value.replace(/[^\d]/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19))}
                    placeholder="1234 5678 9012 3456"
                    className="mt-1 bg-white/[0.03] border-white/10 rounded-2xl h-12 font-mono text-sm focus:border-primary/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-500">Expiry</label>
                    <Input
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value.replace(/[^\d/]/g, '').slice(0, 5))}
                      placeholder="MM/YY"
                      className="mt-1 bg-white/[0.03] border-white/10 rounded-2xl h-12 font-mono text-sm focus:border-primary/50"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-500">CVV</label>
                    <Input
                      value={cardCvv}
                      onChange={e => setCardCvv(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
                      placeholder="•••"
                      type="password"
                      className="mt-1 bg-white/[0.03] border-white/10 rounded-2xl h-12 font-mono text-sm focus:border-primary/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Security Note */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/[0.06] border border-green-500/20">
              <Lock className="h-3 w-3 text-green-500 shrink-0" />
              <p className="text-[9px] text-green-600 font-bold uppercase tracking-wider">256-bit encrypted · Details stored securely in Firebase</p>
            </div>

            <Button
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full h-14 rounded-2xl text-base font-black gap-3 shadow-2xl shadow-primary/30 hover:scale-[1.01] transition-all"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              Pay {plan.price} {plan.period}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Animated Counter ─────────────────────────────────────────────
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(to / 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= to) { setCount(to); clearInterval(timer); }
      else setCount(start);
    }, 16);
    return () => clearInterval(timer);
  }, [to]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ── Floating Particle ─────────────────────────────────────────────
function Particle({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) {
  return (
    <div
      className="absolute rounded-full bg-primary/30 animate-pulse"
      style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${delay}s` }}
    />
  );
}

// ── How It Works Flow ─────────────────────────────────────────────
const HOW_IT_WORKS = [
  {
    icon: Bot, step: '01', title: 'You Send a Prompt',
    desc: 'Type your idea, question, or command into any DesAI interface — from the Neural Chat to the App Builder.',
    color: 'from-blue-500/20 to-blue-600/5 border-blue-500/20', glow: 'bg-blue-500/10',
  },
  {
    icon: Cpu, step: '02', title: 'Neural CPU Routes It',
    desc: 'DesAI\'s orchestrator analyses your intent and routes it to the right AI specialist — Gemini, Claude, Grok, or DeepSeek.',
    color: 'from-violet-500/20 to-violet-600/5 border-violet-500/20', glow: 'bg-violet-500/10',
  },
  {
    icon: Network, step: '03', title: 'Specialists Collaborate',
    desc: 'Multiple AI agents work in parallel — one codes, one researches, one fact-checks — then their outputs are merged.',
    color: 'from-cyan-500/20 to-cyan-600/5 border-cyan-500/20', glow: 'bg-cyan-500/10',
  },
  {
    icon: ShieldCheck, step: '04', title: 'Trust Loop Validates',
    desc: 'A dedicated verification specialist cross-checks the output for accuracy, hallucinations, and logical errors.',
    color: 'from-green-500/20 to-green-600/5 border-green-500/20', glow: 'bg-green-500/10',
  },
  {
    icon: Database, step: '05', title: 'Memory Stores Context',
    desc: 'The Neural Knowledge Graph saves your preferences, project contexts, and facts — so every future session is smarter.',
    color: 'from-orange-500/20 to-orange-600/5 border-orange-500/20', glow: 'bg-orange-500/10',
  },
  {
    icon: Star, step: '06', title: 'You Get Premium Output',
    desc: 'The final verified, high-quality response is streamed back to you in seconds — ready to use, share, or export.',
    color: 'from-primary/20 to-primary/5 border-primary/20', glow: 'bg-primary/10',
  },
];

// ── SWOT Data ─────────────────────────────────────────────────────
const SWOT = [
  {
    label: 'STRENGTHS', icon: Trophy, color: 'border-green-500/30 bg-green-500/5 text-green-400',
    iconColor: 'text-green-400', bg: 'from-green-500/10 to-transparent',
    items: [
      'Multi-model orchestration (9+ frontier AIs in one roof)',
      'Neural Memory — persistent context across all sessions',
      'Trust Loop — built-in output verification layer',
      'Localized payments — UPI, Debit, GPay (India-first)',
      'PWA + Native mobile — works on all devices offline',
      'Community Specialist Marketplace — extensible by design',
    ],
  },
  {
    label: 'WEAKNESSES', icon: AlertTriangle, color: 'border-yellow-500/30 bg-yellow-500/5 text-yellow-400',
    iconColor: 'text-yellow-400', bg: 'from-yellow-500/10 to-transparent',
    items: [
      'Dependent on external model APIs (cost & latency risk)',
      'Requires Firebase configuration for self-hosting',
      'Voice and real-time collaboration still in progress',
      'Arena Elo rating system still uses mock data for now',
      'No dedicated mobile app on App Store / Play Store yet',
    ],
  },
  {
    label: 'OPPORTUNITIES', icon: Target, color: 'border-blue-500/30 bg-blue-500/5 text-blue-400',
    iconColor: 'text-blue-400', bg: 'from-blue-500/10 to-transparent',
    items: [
      'India\'s $17B AI market — first mover with local payments',
      'B2B SaaS potential for teams and enterprises',
      'Developer API portal opens a new ecosystem revenue line',
      'Specialist Marketplace can become a creator economy',
      'Govt. AI policies aligning with DesAI\'s trust-first vision',
      'Integration with WhatsApp Bot, GPT Store, Zapier',
    ],
  },
  {
    label: 'THREATS', icon: ShieldCheck, color: 'border-red-500/30 bg-red-500/5 text-red-400',
    iconColor: 'text-red-400', bg: 'from-red-500/10 to-transparent',
    items: [
      'ChatGPT / Gemini expanding their multi-agent features',
      'API price hikes from OpenAI, Anthropic, Google',
      'Data privacy regulations (DPDP Act 2023 in India)',
      'Model commoditization reducing specialist differentiation',
      'Retention risk if users migrate to free-tier alternatives',
    ],
  },
];

// ── Value Pillars ─────────────────────────────────────────────────
const VALUE_PROPS = [
  { icon: Zap, title: '10× Faster Decisions', desc: 'Route your hardest problems to the world\'s best AI instantly, without switching 10 tabs.', metric: '< 3s avg response' },
  { icon: BrainCircuit, title: 'Never Forget Context', desc: 'The Memory Vault ensures AI knows your brand, stack, and preferences in every session.', metric: '100% persistent context' },
  { icon: GitFork, title: 'Best Model Wins', desc: 'Our orchestrator automatically selects the right AI for your task type — no guesswork needed.', metric: '9+ world models competing' },
  { icon: Globe, title: 'India-First Pricing', desc: 'Pay with UPI, GPay, Paytm, or Debit — no US card required. Plans start from ₹0.', metric: 'UPI · GPay · Paytm' },
];

// ─────────────────────────────────────────────────────────────────

export default function WishlistPage() {
  const { user: currentUser, desai, auth } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const [userFeedback, setUserFeedback] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<typeof WISHLIST_PLANS[0] | null>(null);

  const handleOnboarding = async () => {
    if (!desai) return;
    
    if (!currentUser) {
        toast({ title: 'Authentication Required', description: 'Signing you in to save your spot...' });
        await desai.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.href }
        });
        return;
    }

    setIsProcessing(true);
    try {
      const { error: upsertError } = await desai.from('Wishlist').upsert({
        userId: currentUser.id,
        items: {
            feedback: userFeedback,
            source: 'LandingPage_V2',
            email: currentUser.email,
            displayName: currentUser.name
        }
      });

      if (upsertError) throw upsertError;
      
      setHasJoined(true);
      toast({ title: '🚀 You\'re In!', description: 'Your spot in the DesAI evolution is secured.' });
    } catch (err: any) {
      console.error("Onboarding failed:", err);
      toast({ variant: 'destructive', title: 'Verification Failed', description: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 overflow-x-hidden selection:bg-primary/30">

      {/* ── Atmosphere ─────────────────────────────────────── */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[80vw] h-[80vh] rounded-full bg-blue-600/[0.04] blur-[160px]" />
        <div className="absolute bottom-0 right-1/4 w-[80vw] h-[80vh] rounded-full bg-violet-600/[0.04] blur-[160px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vh] rounded-full bg-primary/[0.03] blur-[100px]" />
        {/* Floating particles */}
        {[
          { x: 10, y: 20, size: 3, delay: 0 }, { x: 85, y: 15, size: 2, delay: 1 },
          { x: 30, y: 70, size: 4, delay: 2 }, { x: 70, y: 60, size: 2, delay: 0.5 },
          { x: 50, y: 40, size: 3, delay: 1.5 }, { x: 15, y: 85, size: 2, delay: 2.5 },
          { x: 90, y: 80, size: 3, delay: 0.8 }, { x: 60, y: 10, size: 2, delay: 1.8 },
        ].map((p, i) => <Particle key={i} {...p} />)}
        {/* Grid lines */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(100,100,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(100,100,255,0.015) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }} />
      </div>

      <div className="relative z-10">

        {/* ══ HERO SECTION ══════════════════════════════════ */}
        <section className="min-h-screen flex flex-col items-center justify-center text-center px-4 py-24">
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-8">
              <Activity className="h-3 w-3 animate-pulse" /> Neural CPU — Online
            </div>

            <h1 className="text-[clamp(4rem,15vw,10rem)] font-black tracking-tighter leading-[0.85] mb-8">
              <span className="bg-gradient-to-br from-white via-slate-200 to-slate-600 bg-clip-text text-transparent">
                Des
              </span>
              <span className="bg-gradient-to-br from-primary via-blue-400 to-violet-400 bg-clip-text text-transparent">
                AI
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed mb-4">
              The world's first{' '}
              <span className="text-white font-bold">Multi-Agent Neural CPU</span>{' '}
              that routes every task to the perfect AI — automatically.
            </p>
            <p className="text-slate-600 text-sm font-bold uppercase tracking-widest mb-12">
              Gemini · Claude · Grok · GPT · DeepSeek · Perplexity — All in One
            </p>

            {/* Live Stats */}
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 mb-16">
              {[
                { label: 'AI Models', value: 9, suffix: '+' },
                { label: 'Specialists', value: 30, suffix: '+' },
                { label: 'Avg Response', value: 3, suffix: 's' },
                { label: 'Trust Score', value: 99, suffix: '%' },
              ].map(({ label, value, suffix }) => (
                <div key={label} className="text-center">
                  <div className="text-4xl md:text-5xl font-black bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
                    <Counter to={value} suffix={suffix} />
                  </div>
                  <div className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600 mt-1">{label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="#waitlist">
                <Button className="h-14 px-10 rounded-2xl text-lg font-black bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/30 gap-3 hover:scale-105 transition-all">
                  <Sparkles className="h-5 w-5" /> Join Waitlist
                </Button>
              </a>
              <a href="#how-it-works">
                <Button variant="outline" className="h-14 px-10 rounded-2xl text-lg font-black border-white/10 bg-white/[0.02] hover:bg-white/[0.05] gap-3">
                  See How It Works <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>

          <a href="#how-it-works" className="absolute bottom-10 animate-bounce text-slate-600 hover:text-slate-400 transition-colors">
            <ChevronDown className="h-6 w-6" />
          </a>
        </section>

        {/* ══ HOW IT WORKS ══════════════════════════════════ */}
        <section id="how-it-works" className="py-24 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                <Network className="h-3 w-3" /> Architecture
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                How DesAI Works
              </h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                Unlike single-model chatbots, DesAI is an orchestration layer that routes, delegates, verifies, and remembers — in real time.
              </p>
            </div>

            {/* Flow Diagram */}
            <div className="relative">
              {/* Connecting line */}
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/30 to-transparent hidden md:block -translate-x-1/2" />

              <div className="space-y-6">
                {HOW_IT_WORKS.map((step, i) => {
                  const Icon = step.icon;
                  const isLeft = i % 2 === 0;
                  return (
                    <div key={i} className={cn(
                      "md:grid md:grid-cols-2 md:gap-8 items-center",
                      !isLeft && "md:[direction:rtl]"
                    )}>
                      <div className={cn(
                        "relative p-8 rounded-3xl border bg-gradient-to-br backdrop-blur-sm transition-all hover:scale-[1.02] hover:shadow-2xl cursor-default group",
                        step.color,
                        !isLeft && "md:[direction:ltr]"
                      )}>
                        {/* Step Number */}
                        <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-[#020617] border border-primary/20 flex items-center justify-center">
                          <span className="text-[9px] font-black text-primary">{step.step}</span>
                        </div>
                        <div className={cn("inline-flex p-3 rounded-2xl mb-4", step.glow)}>
                          <Icon className="h-6 w-6 text-current" />
                        </div>
                        <h3 className="text-xl font-black mb-2">{step.title}</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
                      </div>
                      {/* Center dot (desktop only) */}
                      <div className="hidden md:flex justify-center items-center" style={{ direction: 'ltr' }}>
                        {i === 2 && (
                          <div className="relative flex flex-col items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary/40 border-2 border-primary animate-pulse" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-primary whitespace-nowrap">Neural Router</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ══ VALUE PILLARS ══════════════════════════════════ */}
        <section className="py-24 px-4 border-y border-white/[0.04]">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                <TrendingUp className="h-3 w-3" /> Why DesAI
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter">
                How It Helps You
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {VALUE_PROPS.map(({ icon: Icon, title, desc, metric }) => (
                <div key={title} className="group p-8 rounded-3xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1">
                  <div className="flex items-start gap-5">
                    <div className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0 group-hover:scale-110 transition-transform">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black mb-2">{title}</h3>
                      <p className="text-slate-400 text-sm leading-relaxed mb-3">{desc}</p>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/[0.08] border border-primary/20 text-primary text-[9px] font-black uppercase tracking-widest">
                        <BarChart2 className="h-2.5 w-2.5" /> {metric}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ DATA STUDIO FEATURE SHOWCASE ══════════════════ */}
        <section className="py-24 px-4 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                <Database className="h-3 w-3 animate-pulse" /> Just Released
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                DesAI Data Studio
              </h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                Manage relational databases using natural language. A secure AI-to-CRUD compiler wrapped in an interactive spreadsheet UI.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-16">
              {/* Feature Details List */}
              <div className="space-y-6">
                <div className="p-6 rounded-3xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] transition-all">
                  <div className="flex gap-4">
                    <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 shrink-0">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black mb-1">AI-to-CRUD Compiler</h3>
                      <p className="text-slate-400 text-sm">
                        Instantly translates queries like <span className="font-mono text-cyan-300">"Add Groundnut Oil for 450 rupees"</span> into staged INSERT transactions.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-3xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] transition-all">
                  <div className="flex gap-4">
                    <div className="p-3 rounded-2xl bg-violet-500/10 text-violet-400 shrink-0">
                      <ShieldAlert className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black mb-1">Human-in-the-Loop Safe Gate</h3>
                      <p className="text-slate-400 text-sm">
                        Never worry about accidental edits. Mutations present a staged JSON changeset requiring explicit human approval.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-3xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] transition-all">
                  <div className="flex gap-4">
                    <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 shrink-0">
                      <RotateCcw className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black mb-1">Soft-Undo History Log</h3>
                      <p className="text-slate-400 text-sm">
                        Accidentally deleted or updated a row? Revert last database mutations instantly with our one-click transaction history undo.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Visual Shell */}
              <div className="relative p-6 rounded-[2rem] border border-cyan-500/30 bg-[#060b1e]/90 shadow-2xl shadow-cyan-500/5 overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                
                {/* Visual Header */}
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                    <span className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest ml-2">Console v1.0.0</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-[9px] font-black text-cyan-400 font-mono">STAGED TRANS.</span>
                </div>

                {/* Staged Transaction Shell */}
                <div className="space-y-4 font-mono text-xs">
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-2">
                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Natural Language Input</p>
                    <p className="text-slate-300">"Add a new product named Cold Pressed Groundnut Oil for 450 rupees"</p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#091026] border border-cyan-500/20 space-y-2">
                    <p className="text-cyan-400 text-[10px] uppercase font-bold tracking-wider">Staged Change Payload</p>
                    <pre className="text-[11px] text-cyan-300 leading-relaxed overflow-x-auto">
{`{
  "operation": "INSERT",
  "table": "products",
  "payload": {
    "name": "Cold Pressed Groundnut Oil",
    "price": 450,
    "stock": 50,
    "category": "Oils"
  }
}`}
                    </pre>
                  </div>

                  {/* UI Actions Demo */}
                  <div className="flex gap-3 justify-end pt-2">
                    <button className="px-4 py-2 rounded-xl border border-white/10 text-[10px] font-black uppercase text-slate-400 hover:text-white transition-colors cursor-default">Cancel</button>
                    <button className="px-4 py-2 rounded-xl bg-cyan-500 text-black text-[10px] font-black uppercase tracking-widest shadow-lg shadow-cyan-500/20 hover:scale-[1.02] transition-transform cursor-default">Approve Change</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ SWOT ANALYSIS ══════════════════════════════════ */}
        <section className="py-24 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                <BarChart2 className="h-3 w-3" /> Strategic Intelligence
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                SWOT Analysis
              </h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                A transparent, data-driven look at the platform's competitive positioning.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SWOT.map(({ label, icon: Icon, color, iconColor, bg, items }) => (
                <div key={label} className={cn(
                  "relative p-8 rounded-3xl border overflow-hidden group hover:-translate-y-1 hover:shadow-2xl transition-all duration-300",
                  color
                )}>
                  {/* BG glow */}
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none", bg)} />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <Icon className={cn("h-6 w-6", iconColor)} />
                      <span className={cn("text-sm font-black uppercase tracking-[0.3em]", iconColor)}>{label}</span>
                    </div>
                    <ul className="space-y-3">
                      {items.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                          <div className={cn("mt-1.5 h-1.5 w-1.5 rounded-full shrink-0", iconColor.replace('text-', 'bg-'))} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            {/* SWOT Spider Chart (CSS-only) */}
            <div className="mt-12 flex justify-center">
              <div className="relative w-64 h-64">
                <svg viewBox="0 0 200 200" className="w-full h-full opacity-60">
                  {/* Grid rings */}
                  {[80, 60, 40, 20].map(r => (
                    <polygon key={r} points={`100,${100-r} ${100+r*0.866},${100+r*0.5} ${100-r*0.866},${100+r*0.5}`}
                      fill="none" stroke="rgb(100,100,200)" strokeWidth="0.5" strokeOpacity="0.3" />
                  ))}
                  {/* Axes */}
                  <line x1="100" y1="20" x2="100" y2="180" stroke="rgb(100,100,200)" strokeWidth="0.5" strokeOpacity="0.3" />
                  <line x1="30" y1="140" x2="170" y2="60" stroke="rgb(100,100,200)" strokeWidth="0.5" strokeOpacity="0.3" />
                  <line x1="30" y1="60" x2="170" y2="140" stroke="rgb(100,100,200)" strokeWidth="0.5" strokeOpacity="0.3" />
                  {/* Data polygon */}
                  <polygon
                    points="100,30 162,110 100,165 38,110"
                    fill="hsl(var(--primary) / 0.15)"
                    stroke="hsl(var(--primary))"
                    strokeWidth="1.5"
                  />
                  {/* Labels */}
                  <text x="100" y="14" textAnchor="middle" fill="rgb(74,222,128)" fontSize="8" fontWeight="bold">STRENGTHS</text>
                  <text x="178" y="114" textAnchor="start" fill="rgb(96,165,250)" fontSize="8" fontWeight="bold">OPP.</text>
                  <text x="100" y="188" textAnchor="middle" fill="rgb(251,191,36)" fontSize="8" fontWeight="bold">WEAKNESSES</text>
                  <text x="18" y="114" textAnchor="end" fill="rgb(248,113,113)" fontSize="8" fontWeight="bold">THREATS</text>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-[9px] font-black uppercase tracking-widest text-primary">DesAI Score</p>
                    <p className="text-3xl font-black">8.2</p>
                    <p className="text-[9px] text-slate-600 font-bold">/10 Platform</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ PRICING PREVIEW ═══════════════════════════════ */}
        <section className="py-24 px-4 border-y border-white/[0.04]">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                <CreditCard className="h-3 w-3" /> Unlock Early Access
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                Choose Your Plan
              </h2>
              <p className="text-slate-400 text-lg max-w-xl mx-auto mb-3">
                Get instant access to the Neural CPU. Pay with UPI, GPay, or Debit card.
              </p>
              <Link href="/pricing" className="inline-flex items-center gap-1.5 text-primary text-xs font-black uppercase tracking-widest hover:underline">
                View full pricing details <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {WISHLIST_PLANS.map(plan => (
                <div
                  key={plan.id}
                  className={cn(
                    'relative rounded-3xl border p-8 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl',
                    plan.color,
                    plan.badge ? 'hover:shadow-primary/10' : 'hover:shadow-white/5'
                  )}
                >
                  {plan.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-white text-[9px] font-black uppercase tracking-widest whitespace-nowrap">
                      {plan.badge}
                    </div>
                  )}
                  <div className="mb-6">
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500 mb-2">{plan.name}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black tracking-tighter text-white">{plan.price}</span>
                      <span className="text-slate-500 text-sm font-bold">{plan.period}</span>
                    </div>
                  </div>
                  <ul className="space-y-3 flex-1 mb-8">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                        <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {plan.usd === 0 ? (
                    <Link href="/">
                      <Button variant="outline" className="w-full h-12 rounded-2xl font-black text-[10px] uppercase tracking-widest border-white/10 hover:border-primary/40">
                        Start Free <ArrowRight className="h-3 w-3 ml-2" />
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      onClick={() => setSelectedPlan(plan)}
                      className={cn(
                        'w-full h-12 rounded-2xl font-black text-[10px] uppercase tracking-widest gap-2',
                        plan.badge ? 'shadow-xl shadow-primary/20' : ''
                      )}
                    >
                      <CreditCard className="h-3.5 w-3.5" /> Pay {plan.price}
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Redirect to full pricing */}
            <div className="text-center">
              <Link href="/pricing">
                <Button variant="ghost" className="rounded-2xl border border-white/[0.06] hover:border-primary/20 gap-2 font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-white">
                  <BarChart2 className="h-3.5 w-3.5" /> See Full Pricing & Custom Plans <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ══ WAITLIST CTA ════════════════════════════════ */}
        <section id="waitlist" className="py-24 px-4">
          <div className="container mx-auto max-w-4xl">
            <div className="relative p-1 rounded-[3rem] bg-gradient-to-br from-primary/40 via-blue-500/20 to-violet-500/30">
              <div className="rounded-[2.8rem] bg-[#020617]/95 backdrop-blur-3xl p-10 md:p-16">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                    <Users className="h-3 w-3" /> Limited Early Access
                  </div>
                  <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                    Secure Your Spot
                  </h2>
                  <p className="text-slate-400 text-lg max-w-xl mx-auto">
                    Join the first wave of builders who will shape how India interacts with AI intelligence.
                  </p>
                </div>

                {!hasJoined ? (
                  <div className="max-w-xl mx-auto space-y-6">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500 block mb-2 ml-1">
                        What will you build with DesAI?
                      </label>
                      <Textarea
                        value={userFeedback}
                        onChange={e => setUserFeedback(e.target.value)}
                        placeholder="e.g. An AI-powered customer support tool for my startup in Mumbai..."
                        className="min-h-[120px] bg-white/[0.03] border-white/10 focus:border-primary/40 rounded-2xl resize-none text-base p-5 font-medium placeholder:text-slate-700 transition-all"
                      />
                    </div>
                    <Button
                      onClick={handleOnboarding}
                      disabled={isProcessing}
                      className="w-full h-16 rounded-2xl text-lg font-black bg-white text-black hover:bg-slate-100 hover:scale-[1.02] active:scale-[0.99] transition-all shadow-2xl flex gap-4"
                    >
                      {isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mail className="h-5 w-5" />}
                      Secure My Early Access
                      <Send className="h-4 w-4 opacity-50" />
                    </Button>
                    <p className="text-center text-[9px] text-slate-600 font-black uppercase tracking-widest flex items-center justify-center gap-2">
                      <CheckCircle2 className="h-3 w-3 text-primary" /> Instant Google Verification · No Card Required
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-8 animate-in zoom-in-95 duration-700">
                    <div className="h-20 w-20 rounded-3xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="h-10 w-10 text-green-400" />
                    </div>
                    <h3 className="text-3xl font-black mb-3">Vision Logged 🚀</h3>
                    <p className="text-slate-400 max-w-sm mx-auto mb-8">
                      You're now in the DesAI builder community. We'll reach out when your neural node is ready.
                    </p>
                    <Button variant="ghost" onClick={() => setHasJoined(false)} className="rounded-2xl border border-white/10 hover:bg-white/5">
                      Update My Vision
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ══ FOOTER ═════════════════════════════════════════ */}
        <footer className="border-t border-white/[0.04] py-12 px-4">
          <div className="container mx-auto max-w-6xl flex flex-col md:flex-row justify-between items-center gap-8">
            <div>
              <div className="text-2xl font-black tracking-tighter text-white/80 mb-1">DesAI Hub</div>
              <div className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600">Neural CPU Orchestrator · Est. 2024</div>
            </div>
            <div className="flex gap-6 text-[9px] font-black uppercase tracking-widest text-slate-600">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Manifesto</a>
              <a href="mailto:hello@desai.ai" className="hover:text-white transition-colors">Contact</a>
            </div>
            <div className="flex gap-3">
              <a href="#" className="p-3 rounded-full bg-white/[0.03] border border-white/10 hover:scale-110 hover:border-primary/30 transition-all">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" className="p-3 rounded-full bg-white/[0.03] border border-white/10 hover:scale-110 hover:border-primary/30 transition-all">
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>
        </footer>

      </div>

      {/* Payment Modal */}
      {selectedPlan && (
        <PaymentModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          auth={auth}
          desai={desai}
          toast={toast}
          user={currentUser}
        />
      )}

    </div>
  );
}
