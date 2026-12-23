
'use client';

import { useState } from "react";
import { List, ListItem } from "@/components/ui/list";
import { formatDistanceToNow } from 'date-fns';
import { Bot, Sparkles, ChevronRight, Layers, MessageSquare, Trash2, Link2 } from "lucide-react";
import EnhancePromptDialog from "./enhance-prompt-dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import Link from "next/link";
import { deleteThreadAction } from "@/app/actions";
import { useUser } from "@/lib/sdk";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

interface HistoryListProps {
  suggestions: any[];
}

export default function HistoryList({ suggestions }: HistoryListProps) {
  const [selectedSuggestion, setSelectedSuggestion] = useState<any | null>(null);
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const handleDelete = async (e: React.MouseEvent, threadId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    
    if (confirm("Are you sure you want to delete this neural trace? This cannot be undone.")) {
        const result = await deleteThreadAction(user.id, threadId);
        if (result.success) {
            toast({ title: "Trace Deleted", description: "The conversation has been removed from your history." });
        } else {
            toast({ variant: "destructive", title: "Error", description: result.error });
        }
    }
  };

  const handleBridge = (e: React.MouseEvent, threadId: string) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/?bridgeId=${threadId}`);
    toast({ title: "Neural Bridge Established", description: "Context locked. New prompts will inherit from this trace." });
  };

  return (
    <>
      <List>
        {suggestions.map((suggestion) => (
          <Link href={`/thread/${suggestion.id}`} key={suggestion.id} className="block group">
            <ListItem className="flex-col items-start gap-3 hover:bg-primary/5 transition-colors cursor-pointer border-none">
                <div className="flex items-start gap-4 w-full">
                <div className="p-2 bg-primary/10 rounded-lg text-primary mt-1">
                    <MessageSquare className="h-5 w-5" />
                </div>
                <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-sm truncate">{suggestion.platformSuggestion || suggestion.inputPrompt || 'AI Conversation'}</p>
                        <p className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {suggestion.createdAt ? formatDistanceToNow(new Date(suggestion.createdAt), { addSuffix: true }) : 'Just now'}
                        </p>
                    </div>
                    <p className="text-sm font-medium line-clamp-1 mt-0.5">&quot;{suggestion.inputPrompt || suggestion.prompt}&quot;</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={(e) => handleBridge(e, suggestion.id)} className="h-8 w-8 text-primary hover:bg-primary/10 rounded-full" title="Bridge Context">
                        <Link2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={(e) => handleDelete(e, suggestion.id)} className="h-8 w-8 text-destructive hover:bg-destructive/10 rounded-full" title="Delete Trace">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                    <ChevronRight className="h-4 w-4 text-muted-foreground self-center" />
                </div>
                </div>
                
                {/* Thread Context Preview */}
                {(suggestion.generatedResponse || suggestion.finalOutput) && (
                    <div className="w-full ml-11 pr-4">
                        <div className="bg-muted/50 rounded-lg p-3 border border-dashed text-xs text-muted-foreground line-clamp-2 italic">
                            {suggestion.generatedResponse || suggestion.finalOutput}
                        </div>
                        <div className="flex items-center gap-2 mt-2" onClick={(e) => e.preventDefault()}>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 text-[10px] gap-1.5 font-bold uppercase tracking-wider"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSuggestion(suggestion);
                                }}
                            >
                                <Sparkles className="h-3 w-3" /> Enhance Prompt
                            </Button>
                            {suggestion.steps && (
                                <Badge variant="outline" className="text-[9px] gap-1 h-5">
                                    <Layers className="h-2 w-2" /> {suggestion.steps.length} Logic Layers
                                </Badge>
                            )}
                        </div>
                    </div>
                )}
            </ListItem>
          </Link>
        ))}
      </List>
      {selectedSuggestion && (
        <EnhancePromptDialog
          suggestion={{
            prompt: selectedSuggestion.inputPrompt || selectedSuggestion.prompt,
            platformSuggestion: selectedSuggestion.platformSuggestion || 'AI Assistant'
          }}
          onClose={() => setSelectedSuggestion(null)}
        />
      )}
    </>
  );
}
