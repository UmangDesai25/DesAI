'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { BrainCircuit, Play, Pause, Settings, Plus, Activity, Github, Rss, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const MOCK_AGENTS = [
  {
    id: 'agent-1',
    name: 'Morning Context Briefing',
    description: 'Scrapes HackerNews and TechCrunch, uses Claude to summarize top AI stories, and emails them at 8:00 AM daily.',
    status: 'active',
    lastRun: '2 hours ago',
    icon: Rss,
    color: 'text-orange-500'
  },
  {
    id: 'agent-2',
    name: 'GitHub PR Auto-Reviewer',
    description: 'Monitors the main repository. When a PR is opened, uses Gemini 1.5 to perform static analysis and posts a comment.',
    status: 'paused',
    lastRun: '1 day ago',
    icon: Github,
    color: 'text-slate-500 dark:text-slate-300'
  },
  {
    id: 'agent-3',
    name: 'Customer Support Triager',
    description: 'Reads inbound emails, classifies urgency via ChatGPT, and auto-routes critical issues to the Slack engineering channel.',
    status: 'active',
    lastRun: '10 mins ago',
    icon: Mail,
    color: 'text-blue-500'
  }
];

export default function AgentsDashboard() {
  const [agents, setAgents] = useState(MOCK_AGENTS);
  const { toast } = useToast();

  const toggleAgentStatus = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    setAgents(prev => prev.map(agent => agent.id === id ? { ...agent, status: newStatus } : agent));
    
    toast({
      title: `Agent ${newStatus === 'active' ? 'Resumed' : 'Paused'}`,
      description: `The background task has been ${newStatus}.`,
    });
  };

  const runAgentNow = (name: string) => {
    toast({
      title: "Agent Started",
      description: `Manually triggered execution for: ${name}. View logs in your console.`,
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 animate-in fade-in">
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight flex items-center gap-3">
            <BrainCircuit className="h-10 w-10 text-primary" /> Autonomous Agents
          </h1>
          <p className="text-xl text-muted-foreground mt-2 max-w-2xl">
            Configure "set-and-forget" background tasks. Your personal AI workforce executing routines while you sleep.
          </p>
        </div>
        <Button size="lg" className="shadow-lg flex items-center gap-2">
          <Plus className="h-5 w-5" /> Deploy New Agent
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map(agent => (
          <Card key={agent.id} className={cn("border-2 transition-all relative overflow-hidden group", agent.status === 'active' ? "border-primary/30 shadow-lg shadow-primary/5" : "border-muted opacity-80")}>
            <div className={cn("absolute right-0 top-0 w-24 h-24 rounded-full blur-3xl -translate-y-12 translate-x-12 transition-colors", agent.status === 'active' ? "bg-primary/20" : "bg-muted")} />
            
            <CardHeader className="relative pb-4">
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-xl bg-muted/50", agent.color)}>
                  <agent.icon className="h-6 w-6" />
                </div>
                <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-full border border-primary/10">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</span>
                  <Switch 
                    checked={agent.status === 'active'} 
                    onCheckedChange={() => toggleAgentStatus(agent.id, agent.status)} 
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>
              <CardTitle className="text-xl flex items-center gap-2">
                {agent.name}
              </CardTitle>
            </CardHeader>
            
            <CardContent className="relative space-y-4">
              <CardDescription className="text-sm leading-relaxed min-h-[60px]">
                {agent.description}
              </CardDescription>
              
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground bg-muted/20 p-2 rounded-md">
                <div className="flex items-center gap-1.5">
                  <Activity className="h-4 w-4" /> Last Run: {agent.lastRun}
                </div>
                {agent.status === 'active' && (
                  <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10 uppercase text-[9px] tracking-widest font-black h-5">
                    Monitoring
                  </Badge>
                )}
              </div>
            </CardContent>
            
            <CardFooter className="pt-4 border-t bg-muted/10 gap-2 relative">
              <Button 
                variant={agent.status === 'active' ? "default" : "secondary"} 
                className="flex-1"
                onClick={() => runAgentNow(agent.name)}
              >
                {agent.status === 'active' ? <Play className="h-4 w-4 mr-2 fill-current" /> : <Play className="h-4 w-4 mr-2" />} 
                Run Now
              </Button>
              <Button variant="outline" size="icon" className="shrink-0">
                <Settings className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
