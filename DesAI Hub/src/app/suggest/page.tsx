'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function SuggestPage() {
    const { toast } = useToast();
    const [suggestion, setSuggestion] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (suggestion.trim().length < 10) {
            toast({
                variant: 'destructive',
                title: 'Suggestion is too short',
                description: 'Please provide a bit more detail in your suggestion.',
            });
            return;
        }
        
        // In a real app, you would send this to a server.
        // For this demo, we'll just show a success message.
        console.log('Suggestion submitted:', suggestion);

        toast({
            title: 'Thank you for your suggestion!',
            description: "We've received your feedback and will take it into consideration.",
        });
        setSuggestion('');
    }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
      <Card>
        <CardHeader>
          <CardTitle>Suggest a Feature</CardTitle>
          <CardDescription>
            Have an idea for a new feature or an improvement? We&apos;d love to hear it!
          </CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Textarea 
                    placeholder="Describe your idea in as much detail as you'd like..."
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    rows={6}
                />
                <Button type="submit">Submit Suggestion</Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
