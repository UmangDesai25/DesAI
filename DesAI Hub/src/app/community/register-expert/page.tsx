
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/lib/sdk';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, Check, DollarSign, Loader2 } from 'lucide-react';
import { registerAsExpertAction } from '@/app/actions';

export default function RegisterExpertPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bio, setBio] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!bio.trim()) {
        toast({ variant: 'destructive', title: "Bio required", description: "Tell us about your expertise." });
        return;
    }

    setIsSubmitting(true);
    // Simulated $10 Registration Fee Payment
    toast({ title: "Processing Registration Fee...", description: "Charging $10.00 to your saved method (Demo)." });
    
    await new Promise(resolve => setTimeout(resolve, 1500));

    const result = await registerAsExpertAction(user.id, bio);

    if (result.success) {
        toast({ title: "Registration Successful!", description: "You are now a verified Rent-a-Human expert." });
        router.push('/community');
    } else {
        toast({ variant: 'destructive', title: "Registration Failed", description: result.error });
    }
    setIsSubmitting(false);
  };

  if (userLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>;

  if (!user) {
    router.push('/login');
    return null;
  }

  if (user.profile?.isExpert) {
    return (
        <div className="container mx-auto max-w-2xl px-4 py-8 md:py-16 text-center">
            <Card>
                <CardHeader>
                    <Check className="mx-auto h-12 w-12 text-green-500 mb-4" />
                    <CardTitle>You are already an Expert!</CardTitle>
                    <CardDescription>Start picking up tasks in the Community Hub.</CardDescription>
                </CardHeader>
                <CardFooter className="justify-center">
                    <Button onClick={() => router.push('/community')}>Go to Hub</Button>
                </CardFooter>
            </Card>
        </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 md:py-16">
      <Card className="border-primary shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary mb-2">
            <ShieldCheck className="h-6 w-6" />
            <CardTitle className="text-3xl">Become a Rent-a-Human Expert</CardTitle>
          </div>
          <CardDescription>
            Join our elite circle of human verifiers. AI handles the work, you provide the final authority.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-muted p-4 rounded-lg mb-6 flex items-center justify-between border border-primary/20">
            <div>
                <p className="font-bold text-lg">Expert Registration Fee</p>
                <p className="text-sm text-muted-foreground">One-time payment for verification.</p>
            </div>
            <div className="text-3xl font-bold flex items-center">
                <DollarSign className="h-6 w-6" /> 10
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bio">Your Expertise Bio</Label>
              <Textarea 
                id="bio" 
                placeholder="e.g., Full-stack developer with 10 years experience. Specialist in AI system design." 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={5}
                required
              />
            </div>
            
            <div className="space-y-4 text-sm text-muted-foreground">
                <p className="flex items-start gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> Earn points for every AI task you verify.</p>
                <p className="flex items-start gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> Get listed on the Rent-a-Human leaderboard.</p>
                <p className="flex items-start gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> Direct chat access for premium consultation requests.</p>
            </div>

            <Button type="submit" className="w-full h-12 text-lg" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</> : "Pay $10 & Register"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
