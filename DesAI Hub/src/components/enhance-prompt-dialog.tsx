'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Sparkles, Clipboard } from 'lucide-react';
import { getEnhancedPrompt } from '@/app/actions';
import { Textarea } from './ui/textarea';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Enhancing...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Enhance Prompt
        </>
      )}
    </Button>
  );
}

interface EnhancePromptDialogProps {
  suggestion: {
    prompt: string;
    platformSuggestion: string;
  };
  onClose: () => void;
}

export default function EnhancePromptDialog({ suggestion, onClose }: EnhancePromptDialogProps) {
  const [state, formAction] = useActionState(getEnhancedPrompt, { enhancedPrompt: '', error: undefined });
  const { toast } = useToast();

  const copyToClipboard = () => {
    if (state.enhancedPrompt) {
        navigator.clipboard.writeText(state.enhancedPrompt);
        toast({ title: 'Copied to clipboard!' });
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enhance Your Prompt</DialogTitle>
          <DialogDescription>
            Let AI rewrite your prompt to be more detailed and effective for{' '}
            <span className="font-semibold text-primary">{suggestion.platformSuggestion}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
            <div>
                <h4 className="font-medium text-sm mb-1">Original Prompt</h4>
                <p className="text-muted-foreground text-sm p-3 bg-muted rounded-md">{suggestion.prompt}</p>
            </div>
            
            {state.enhancedPrompt ? (
                <div>
                    <h4 className="font-medium text-sm mb-1">Enhanced Prompt</h4>
                    <div className="relative">
                        <Textarea readOnly value={state.enhancedPrompt} rows={6} className="bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800" />
                         <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={copyToClipboard}>
                            <Clipboard className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                 <form action={formAction} className="text-center">
                    <input type="hidden" name="prompt" value={suggestion.prompt} />
                    <input type="hidden" name="platform" value={suggestion.platformSuggestion} />
                    <SubmitButton />
                </form>
            )}

            {state.error && (
                <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{state.error}</AlertDescription>
                </Alert>
            )}
        </div>
        
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
