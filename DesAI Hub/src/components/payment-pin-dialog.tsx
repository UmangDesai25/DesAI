'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PaymentPinDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  storedPin: string;
  planName: string;
}

export default function PaymentPinDialog({ isOpen, onClose, onSuccess, storedPin, planName }: PaymentPinDialogProps) {
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerifyingApp, setIsVerifyingApp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleVerify = () => {
    setIsVerifying(true);
    setError(null);

    // Simulate verification delay
    setTimeout(() => {
      if (pin === storedPin) {
        setIsVerifying(false);
        setIsVerifyingApp(true);
        
        // Simulate waiting for App confirmation
        setTimeout(() => {
            onSuccess();
            setPin('');
            setIsVerifyingApp(false);
            onClose();
        }, 3000);
      } else {
        setError('Incorrect PIN. Please try again.');
        toast({
          variant: 'destructive',
          title: 'Verification Failed',
          description: 'The PIN you entered is incorrect.',
        });
        setIsVerifying(false);
      }
    }, 1000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isVerifyingApp && onClose()}>
      <DialogContent className="sm:max-w-[400px] rounded-3xl overflow-hidden border-2 shadow-2xl">
        {isVerifyingApp ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-6 animate-in fade-in zoom-in-95">
                <div className="relative">
                    <div className="h-24 w-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <ShieldCheck className="h-10 w-10 text-primary" />
                    </div>
                </div>
                <div className="text-center space-y-2">
                    <h3 className="text-xl font-black uppercase tracking-tighter">Waiting for App Confirmation</h3>
                    <p className="text-sm text-muted-foreground font-medium px-8">
                        We've sent a payment request to your banking app. Please **Accept** it to complete the activation.
                    </p>
                </div>
                <div className="w-full px-8">
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary animate-[progress_3s_ease-in-out]" style={{ width: '100%' }} />
                    </div>
                </div>
            </div>
        ) : (
            <>
                <DialogHeader className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-center">Enter Payment PIN</DialogTitle>
                  <DialogDescription className="text-center font-medium">
                    Please enter your 4-digit PIN to authorize the <span className="text-primary font-bold">{planName}</span> activation.
                  </DialogDescription>
                </DialogHeader>

                <div className="py-6 space-y-6">
                  <div className="space-y-2 text-center">
                    <Label htmlFor="pin-entry" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Authorize Settlement</Label>
                    <Input
                      id="pin-entry"
                      type="password"
                      placeholder="••••"
                      value={pin}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setPin(val);
                        if (error) setError(null);
                      }}
                      className="h-16 rounded-2xl font-black text-center text-4xl tracking-[0.8em] border-2 focus-visible:ring-primary bg-muted/5 mt-2"
                      maxLength={4}
                      autoFocus
                    />
                    {error && (
                      <p className="text-xs text-destructive font-bold flex items-center justify-center gap-1 mt-2 animate-pulse">
                        <AlertCircle className="h-3 w-3" /> {error}
                      </p>
                    )}
                  </div>
                  
                  <div className="bg-muted/30 p-4 rounded-2xl border-2 border-dashed flex items-start gap-3">
                    <Lock className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <p className="text-[10px] font-medium leading-relaxed text-muted-foreground">
                      This action will link your **neural path** to the selected reasoning engines. Secure localized settlement will proceed in your regional currency.
                    </p>
                  </div>
                </div>

                <DialogFooter className="sm:flex-col gap-3">
                  <Button 
                    className="w-full h-14 text-lg font-black uppercase tracking-tighter shadow-xl shadow-primary/30 rounded-2xl" 
                    onClick={handleVerify}
                    disabled={pin.length < 4 || isVerifying}
                  >
                    {isVerifying ? <Loader2 className="animate-spin" /> : 'Confirm Activation'}
                  </Button>
                  <Button variant="ghost" className="w-full font-bold text-muted-foreground uppercase text-xs tracking-widest" onClick={onClose} disabled={isVerifying}>
                    Cancel
                  </Button>
                </DialogFooter>
            </>
        )}
      </DialogContent>
    </Dialog>
  );
}
