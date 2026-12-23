'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Flame, Copy, ThumbsUp, MessageSquare, Terminal } from 'lucide-react';

const MOCK_PROMPTS = [
  { id: 1, title: 'Senior Next.js Boilerplate Generator', author: 'AlexT', platform: 'ChatGPT', upvotes: 142, tags: ['Coding', 'React'] },
  { id: 2, title: 'Cinematic Midjourney Prompt for Dystopia', author: 'VisualMaster', platform: 'Midjourney', upvotes: 98, tags: ['Art', 'Sci-Fi'] },
  { id: 3, title: 'Advanced Legal Clause Analyzer', author: 'LawyerBot', platform: 'Claude', upvotes: 75, tags: ['Legal', 'Analysis'] },
  { id: 4, title: 'SEO Optimized Blog Writer', author: 'ContentKing', platform: 'Gemini', upvotes: 60, tags: ['Writing', 'SEO'] },
];

export default function PromptMarketplace() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPrompts = MOCK_PROMPTS.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 animate-in fade-in">
      <header className="mb-10 flex flex-col items-center text-center">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 flex items-center justify-center gap-3">
          <Terminal className="h-10 w-10 text-primary" /> Prompt Marketplace
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          Discover, fork, and upvote the most powerful AI prompts created by the community. 
        </p>
      </header>

      <div className="max-w-2xl mx-auto mb-10 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Search for a prompt template..." 
          className="pl-10 h-12 text-lg rounded-xl bg-card border-primary/20 focus:border-primary"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {filteredPrompts.map((prompt) => (
          <Card key={prompt.id} className="hover:border-primary/50 transition-colors bg-card/60 backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Terminal className="h-24 w-24" />
            </div>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl line-clamp-1">{prompt.title}</CardTitle>
                <Badge variant="secondary" className="flex items-center gap-1 font-mono shrink-0">
                  <Flame className="w-3 h-3 text-orange-500" /> {prompt.upvotes}
                </Badge>
              </div>
              <CardDescription>Created by <span className="text-primary font-medium">@{prompt.author}</span> for {prompt.platform}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {prompt.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex gap-2 relative z-10 border-t border-border pt-4">
              <Button variant="default" className="w-full flex items-center gap-2">
                <Copy className="w-4 h-4" /> Copy Prompt
              </Button>
              <Button variant="outline" size="icon" className="shrink-0 group hover:text-orange-500 hover:border-orange-500">
                <ThumbsUp className="w-4 h-4 transition-transform group-hover:-translate-y-1" />
              </Button>
            </CardFooter>
          </Card>
        ))}
        {filteredPrompts.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No prompts found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
