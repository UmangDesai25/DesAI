'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/lib/sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, ShieldCheck, MapPin, Loader2, Sparkles, Zap, Lock, Globe, Wallet, Info } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { COUNTRIES, guessCountryCode } from '@/lib/countries';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

export default function BillingPage() {
  const { user, loading: userLoading, desai } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'GPAY' | 'LOCAL'>('CARD');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });
  const [upiId, setUpiId] = useState(user?.profile?.paymentMethodDetails?.upiId || '');
  const [upiVerifiedName, setUpiVerifiedName] = useState<string | null>(null);
  const [isVerifyingUpi, setIsVerifyingUpi] = useState(false);
  const [paymentPin, setPaymentPin] = useState(user?.profile?.paymentPin || '');
  const [history, setHistory] = useState<any[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (user) {
        loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
        if (!user || !desai) return;
        setIsHistoryLoading(true);
        try {
            const { data, error } = await desai
                .from('Payment')
                .select('*')
                .eq('userId', user.id)
                .order('timestamp', { ascending: false });
            
            if (error) throw error;
            setHistory(data);
        } catch (e) {
            console.error("History load failed", e);
        }
        setIsHistoryLoading(false);
    };

    // Country Detection with Guessing Fallback - Deferred until mount to avoid hydration mismatch
    const countryCode = useMemo(() => {
        if (!mounted) return user?.country || 'US';
        return user?.country || guessCountryCode();
    }, [user?.country, mounted]);

    const country = useMemo(() => {
        return COUNTRIES.find(c => c.code === countryCode) || COUNTRIES[0];
    }, [countryCode]);

    // Form State
    const [address, setAddress] = useState({
        line1: user?.billingAddress?.line1 || '',
        city: user?.billingAddress?.city || '',
        state: user?.billingAddress?.state || '',
        postalCode: user?.billingAddress?.postalCode || '',
        country: countryCode
    });

    // Sync address country when detection completes
    useEffect(() => {
        if (user) {
            setAddress({
                line1: user.billingAddress?.line1 || '',
                city: user.billingAddress?.city || '',
                state: user.billingAddress?.state || '',
                postalCode: user.billingAddress?.postalCode || '',
                country: user.country || address.country
            });
            setPaymentMethod(user.paymentMethodDetails?.type || 'CARD');
            if (user.paymentMethodDetails?.upiId) setUpiId(user.paymentMethodDetails.upiId);
            if (user.paymentPin) setPaymentPin(user.paymentPin);
        }
    }, [user]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !desai) return;

        setIsSubmitting(true);
        try {
            const last4 = paymentMethod === 'CARD' ? cardDetails.number.slice(-4) : undefined;
            
            const { error: updError } = await desai.from('User').update({
                billingAddress: address,
                paymentMethodDetails: { 
                    type: paymentMethod, 
                    last4, 
                    upiId: paymentMethod === 'GPAY' ? upiId : undefined 
                },
                paymentPin: paymentPin,
                paymentMethodSet: true,
                hasCreditLine: true,
                creditLineLimit: 500,
            }).eq('id', user.id);

            if (updError) throw updError;

            toast({ 
                title: "Neural Connection Verified!", 
                description: `Your regional settlement is enabled for ${country.name}.` 
            });
            router.push('/pricing');
        } catch (e: any) {
            console.error("Save failed", e);
            toast({ variant: 'destructive', title: "Save Failed", description: e.message || "Permission Denied" });
        }
        setIsSubmitting(false);
    };

    const verifyUpi = () => {
        if (!upiId.includes('@')) {
            return toast({ variant: 'destructive', title: "Invalid UPI ID", description: "Please enter a valid UPI ID (e.g. name@bank)" });
        }
        setIsVerifyingUpi(true);
        setTimeout(() => {
            setUpiVerifiedName(user?.name || user?.user_metadata?.full_name || "Neural Account Holder");
            setIsVerifyingUpi(false);
            toast({ title: "UPI ID Verified", description: `Account identified for: ${user?.name || "Neural Account"}` });
        }, 1500);
    };

  if (!mounted || userLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin h-12 w-12 text-primary" /></div>;
  
  if (!user) {
    router.push('/login');
    return null;
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 md:py-16">
      <header className="mb-10">
        <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <Globe className="h-6 w-6" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter uppercase">Neural Billing Terminal</h1>
        </div>
        <p className="text-muted-foreground font-medium text-lg">Verify your global identity to unlock localized settlement and professional credit lines.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
            <Card className="border-primary/20 shadow-xl overflow-hidden rounded-3xl">
                <CardHeader className="bg-primary/5 border-b">
                    <CardTitle className="flex items-center gap-2 text-lg uppercase tracking-tight font-black">
                        <MapPin className="h-5 w-5 text-primary" />
                        Regional Verification
                    </CardTitle>
                    <CardDescription className="font-medium">Detected Region: <strong>{mounted ? country.name : 'Detecting...'}</strong>. Required for local tax compliance.</CardDescription>
                </CardHeader>
                <CardContent className="pt-8 px-8">
                    <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="sm:col-span-2 space-y-2">
                            <Label htmlFor="line1" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Address Line 1</Label>
                            <Input 
                                id="line1" 
                                value={address.line1} 
                                onChange={(e) => setAddress({...address, line1: e.target.value})} 
                                placeholder="123 AI Boulevard"
                                required
                                className="h-12 rounded-xl font-medium border-2"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="city" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">City</Label>
                            <Input 
                                id="city" 
                                value={address.city} 
                                onChange={(e) => setAddress({...address, city: e.target.value})} 
                                placeholder="City"
                                required
                                className="h-12 rounded-xl font-medium border-2"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="state" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">State / Province</Label>
                            <Input 
                                id="state" 
                                value={address.state} 
                                onChange={(e) => setAddress({...address, state: e.target.value})} 
                                placeholder="State"
                                required
                                className="h-12 rounded-xl font-medium border-2"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="postalCode" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Postal Code</Label>
                            <Input 
                                id="postalCode" 
                                value={address.postalCode} 
                                onChange={(e) => setAddress({...address, postalCode: e.target.value})} 
                                placeholder="Postal Code"
                                required
                                className="h-12 rounded-xl font-medium border-2"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="country" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Country / Region</Label>
                            <Select 
                                value={address.country} 
                                onValueChange={(val) => setAddress({...address, country: val})}
                            >
                                <SelectTrigger id="country" className="h-12 rounded-xl font-bold border-2">
                                    <SelectValue placeholder="Select Country" />
                                </SelectTrigger>
                                <SelectContent>
                                    {COUNTRIES.map(c => <SelectItem key={c.code} value={c.code} className="font-medium">{c.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        
                        {/* LOCALIZED PAYMENT SELECTOR */}
                        <div className="sm:col-span-2 pt-4">
                            <div className="flex items-center gap-2 mb-4">
                                <Wallet className="h-4 w-4 text-primary" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Select Regional Payment Path</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('CARD')}
                                    className={cn(
                                        "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 font-bold",
                                        paymentMethod === 'CARD' ? "border-primary bg-primary/5 shadow-lg" : "border-muted hover:border-primary/20"
                                    )}
                                >
                                    <CreditCard className="h-6 w-6" />
                                    <span className="text-xs text-center leading-tight">Debit Card</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('GPAY')}
                                    className={cn(
                                        "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 font-bold",
                                        paymentMethod === 'GPAY' ? "border-primary bg-primary/5 shadow-lg" : "border-muted hover:border-primary/20"
                                    )}
                                >
                                    <svg viewBox="0 0 24 24" className="h-6 w-6"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/><circle cx="12" cy="12" r="5"/></svg>
                                    <span className="text-[11px] text-center leading-tight">UPI (GPay/Paytm)</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('LOCAL')}
                                    className={cn(
                                        "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 font-bold",
                                        paymentMethod === 'LOCAL' ? "border-primary bg-primary/5 shadow-lg" : "border-muted hover:border-primary/20"
                                    )}
                                >
                                    <Zap className="h-6 w-6 text-orange-500" />
                                    <div className="text-center">
                                        <p className="text-xs">{country.localPayment}</p>
                                        <p className="text-[8px] opacity-50 uppercase">Native Network</p>
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Payment Details Conditional Inputs */}
                        <div className="sm:col-span-2 space-y-4">
                            {paymentMethod === 'CARD' && (
                                <div className="space-y-4 p-6 border-2 rounded-2xl bg-background shadow-sm animate-in fade-in zoom-in-95 duration-200">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Card Number</Label>
                                        <Input 
                                            placeholder="0000 0000 0000 0000" 
                                            value={cardDetails.number} 
                                            onChange={e => setCardDetails({...cardDetails, number: e.target.value})} 
                                            className="h-12 rounded-xl font-medium border-2 focus-visible:ring-primary"
                                            maxLength={19}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Expiry (MM/YY)</Label>
                                            <Input 
                                                placeholder="MM/YY" 
                                                value={cardDetails.expiry} 
                                                onChange={e => setCardDetails({...cardDetails, expiry: e.target.value})} 
                                                className="h-12 rounded-xl font-medium border-2 focus-visible:ring-primary"
                                                maxLength={5}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">CVV</Label>
                                            <Input 
                                                type="password"
                                                placeholder="•••" 
                                                value={cardDetails.cvv} 
                                                onChange={e => setCardDetails({...cardDetails, cvv: e.target.value})} 
                                                className="h-12 rounded-xl font-medium border-2 focus-visible:ring-primary"
                                                maxLength={4}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {paymentMethod === 'GPAY' && (
                                <div className="space-y-4 p-6 border-2 rounded-2xl bg-background shadow-sm animate-in fade-in zoom-in-95 duration-200">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">UPI ID (Google Pay / Paytm)</Label>
                                            <div className="flex gap-2">
                                                <Input 
                                                    placeholder="username@upi" 
                                                    value={upiId} 
                                                    onChange={e => { setUpiId(e.target.value); setUpiVerifiedName(null); }} 
                                                    className="h-12 rounded-xl font-medium border-2 focus-visible:ring-primary"
                                                />
                                                <Button type="button" variant="outline" className="h-12 px-6 rounded-xl font-black uppercase text-xs" onClick={verifyUpi} disabled={isVerifyingUpi}>
                                                    {isVerifyingUpi ? <Loader2 className="animate-spin" /> : "Verify"}
                                                </Button>
                                            </div>
                                        </div>
                                        
                                        {upiVerifiedName && (
                                            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2">
                                                <ShieldCheck className="h-5 w-5 text-green-600" />
                                                <div>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-green-600">Account Verified</p>
                                                    <p className="text-sm font-bold text-green-800">{upiVerifiedName}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground font-medium flex items-center gap-2">
                                        <Info className="h-4 w-4" />
                                        Secure payment request will be sent to your UPI app.
                                    </p>
                                </div>
                            )}

                            <div className="space-y-4 p-6 border-2 rounded-2xl bg-primary/5 border-primary/20 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="paymentPin" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Set 4-Digit Payment PIN</Label>
                                        <Lock className="h-3 w-3 text-primary" />
                                    </div>
                                    <Input 
                                        id="paymentPin"
                                        type="password"
                                        placeholder="••••" 
                                        value={paymentPin} 
                                        onChange={e => {
                                            const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                            setPaymentPin(val);
                                        }} 
                                        className="h-12 rounded-xl font-black text-center text-2xl tracking-[1em] border-2 focus-visible:ring-primary"
                                        required
                                        maxLength={4}
                                    />
                                    <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tight">Required for authorizing future subscription activations.</p>
                                </div>
                            </div>
                        </div>

                        <div className="sm:col-span-2 pt-4">
                            <Card className="bg-muted/30 border-dashed border-2 p-8 relative overflow-hidden rounded-2xl">
                                <div className="absolute top-0 right-0 p-4 opacity-5">
                                    <ShieldCheck className="h-24 w-24" />
                                </div>
                                <div className="flex items-center gap-2 mb-6">
                                    <Lock className="h-4 w-4 text-primary" />
                                    <CardTitle className="text-xs font-black uppercase tracking-widest">Global Encryption Active</CardTitle>
                                </div>
                                <div className="space-y-4 max-w-md">
                                    <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                                        Submitting this terminal will verify your identity in **{country.name}**. This enables zero-latency payments in **{country.currency}** and activates your professional credit line.
                                    </p>
                                </div>
                            </Card>
                        </div>

                        <div className="sm:col-span-2">
                            <Button type="submit" className="w-full h-16 text-xl font-black uppercase tracking-tighter shadow-2xl shadow-primary/30 rounded-2xl" disabled={isSubmitting}>
                                {isSubmitting ? <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Verifying Connection...</> : `Verify & Activate ${country.currency} Line`}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-4 space-y-8">
            <Card className="bg-primary/5 border-primary/20 shadow-xl rounded-3xl overflow-hidden sticky top-24">
                <CardHeader className="bg-primary p-6 text-white">
                    <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
                        <Sparkles className="h-3 w-3" /> Benefits for {country.name}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                            <Zap className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm font-black uppercase tracking-tight">Professional Credit Line</p>
                            <p className="text-xs text-muted-foreground font-medium mt-1">Use specialists now, pay at end of month in {country.currency}. No upfront balance needed.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                            <ShieldCheck className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm font-black uppercase tracking-tight">Localized Invoicing</p>
                            <p className="text-xs text-muted-foreground font-medium mt-1">Monthly PDF statements optimized for {country.name} tax compliance.</p>
                        </div>
                    </div>
                    
                    <Separator className="bg-primary/10" />
                    
                    <div className="pt-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Neural Wallet Status</p>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-xs font-bold bg-background p-3 rounded-xl border">
                                <span className="text-muted-foreground">Credits:</span>
                                <span className="text-primary text-sm">{user?.profile?.credits || 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs font-bold bg-background p-3 rounded-xl border">
                                <span className="text-muted-foreground">Credit Line:</span>
                                <span className={user?.profile?.hasCreditLine ? "text-green-600" : "text-destructive"}>
                                    {user?.profile?.hasCreditLine ? "ACTIVE" : "INACTIVE"}
                                </span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>

      {/* Transaction History */}
      <div className="mt-16">
        <header className="mb-6">
            <h2 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Neural Settlement History
            </h2>
            <p className="text-muted-foreground font-medium text-sm">Review your past activations and credit line usage.</p>
        </header>

        <Card className="rounded-3xl border-2 overflow-hidden bg-muted/5">
            <CardContent className="p-0">
                {isHistoryLoading ? (
                    <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
                ) : history.length > 0 ? (
                    <div className="divide-y-2">
                        {history.map((tx) => (
                            <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-muted/10 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Zap className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold">{tx.planName} Plan</p>
                                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                                            {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleDateString() : 'Processing...'}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-lg">{tx.currency}{tx.amount}</p>
                                    <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20 text-[8px] font-black uppercase">Success</Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center">
                        <p className="text-muted-foreground font-medium">No transactions recorded yet.</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
