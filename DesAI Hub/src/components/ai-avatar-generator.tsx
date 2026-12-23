'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { generateAvatar } from '@/ai/flows/generate-avatar';
import { useUser } from '@/lib/sdk';
import type { User } from '@/lib/sdk';

interface AiAvatarGeneratorProps {
  user: User;
  onClose: () => void;
  onSave?: () => void;
  children?: React.ReactNode;
  auth?: any;
}

export default function AiAvatarGenerator({ user, onClose, onSave, children }: AiAvatarGeneratorProps) {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt) {
      toast({
        variant: "destructive",
        title: "Prompt is empty",
        description: "Please enter a prompt to generate an avatar.",
      });
      return;
    }
    setIsGenerating(true);
    setGeneratedImage(null);
    try {
      const result = await generateAvatar({ prompt });
      if (result.imageUrl) {
        setGeneratedImage(result.imageUrl);
      } else {
        throw new Error("The AI didn't return an image. Please try a different prompt.");
      }
    } catch (error: any) {
      console.error("Error generating avatar:", error);
      let description = "Could not generate an avatar. Please try again.";
      if (error?.message?.includes('billed users')) {
        description = "The image generation service requires a billing-enabled project. This feature is currently disabled.";
      }
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: description,
      });
    }
    setIsGenerating(false);
  };

  const { desai } = useUser();

  const handleSave = async () => {
    if (!generatedImage || !user || !desai) return;
    setIsSaving(true);
    try {
        // Convert data URL to Blob
        const response = await fetch(generatedImage);
        const blob = await response.blob();
        
        const fileName = `${user.id}_ai_onboarding.png`;
        const { data: uploadData, error: uploadError } = await desai.storage
            .from('avatars')
            .upload(fileName, blob, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = desai.storage
            .from('avatars')
            .getPublicUrl(fileName);

        // Update profile in DB
        const { error: updError } = await desai
            .from('User')
            .update({ image: publicUrl })
            .eq('id', user.id);
        
        if (updError) throw updError;

        toast({
            title: "Avatar Updated",
            description: "Your new AI-generated avatar has been saved.",
        });
        if (onSave) {
          onSave();
        } else {
          onClose();
        }
    } catch (error: any) {
        console.error("Error saving avatar:", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: error.message || "Could not save your new avatar.",
        });
    }
    setIsSaving(false);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Your AI Avatar</DialogTitle>
          <DialogDescription>
            Describe the avatar you'd like and let our AI create it for you.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A robot mascot, pixel art style"
              disabled={isGenerating || isSaving}
            />
            <Button onClick={handleGenerate} disabled={isGenerating || isSaving} size="icon" aria-label="Generate">
              {isGenerating ? <Loader className="animate-spin" /> : <Sparkles />}
            </Button>
          </div>

          <div className="relative aspect-square w-full overflow-hidden rounded-md border bg-muted flex items-center justify-center">
            {isGenerating && (
                <div className='flex flex-col items-center gap-2 text-muted-foreground'>
                    <Loader className="h-8 w-8 animate-spin" />
                    <p>Generating your avatar...</p>
                </div>
            )}
            {generatedImage && (
              <Image src={generatedImage} alt="Generated Avatar" fill objectFit="cover" />
            )}
            {!isGenerating && !generatedImage && (
                <div className='text-center text-muted-foreground p-4'>
                    <p>Your generated avatar will appear here.</p>
                </div>
            )}
          </div>
        </div>
        <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-between w-full">
            <Button variant="link" onClick={onClose}>Skip for now</Button>
          <Button onClick={handleSave} disabled={!generatedImage || isSaving}>
            {isSaving ? 'Saving...' : 'Save & Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
