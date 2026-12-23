'use client';

import { useMemo } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PLATFORMS } from '@/lib/constants';

interface UsageChartProps {
  prompts: any[];
}

export function UsageChart({ prompts }: UsageChartProps) {
  const chartData = useMemo(() => {
    // Mock daily token usage based on recent prompts to show a beautiful area chart
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    return days.map((day, index) => {
      // Create an upward trending usage pattern, with random spikes based on actual prompts if they exist
      const baseTokens = 500 + (index * 200);
      const activityMultiplier = prompts.length > 0 ? (prompts.length * 50) : 0;
      
      return {
        name: day,
        tokens: baseTokens + Math.floor(Math.random() * 1000) + activityMultiplier,
      };
    });
  }, [prompts]);

  const topPlatforms = useMemo(() => {
    const counts: Record<string, number> = {};
    prompts.forEach(p => {
      if (p.platformSuggestion) {
        counts[p.platformSuggestion] = (counts[p.platformSuggestion] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([id, count]) => {
        const platform = PLATFORMS.find(pl => id.toLowerCase().includes(pl.id.toLowerCase()) || pl.name === id);
        return {
          name: platform?.name || id,
          count,
          color: platform?.color || 'hsl(var(--primary))'
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  }, [prompts]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="border-primary/20 bg-primary/5 shadow-inner flex flex-col">
        <CardHeader>
          <CardTitle>Token Generation Volume</CardTitle>
          <CardDescription>Your weekly AI throughput & computational usage</CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="tokens" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorTokens)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="flex flex-col border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Top Architectures</CardTitle>
          <CardDescription>Models driving your systems</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between">
          <div className="space-y-6 flex-1 mt-2">
            {topPlatforms.length > 0 ? topPlatforms.map((platform, i) => (
               <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/40 border border-muted transition-colors hover:bg-muted/60">
                 <div className="flex items-center gap-4">
                   <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: platform.color }} />
                   <span className="font-bold text-base text-foreground">{platform.name}</span>
                 </div>
                 <span className="text-muted-foreground font-bold bg-background px-3 py-1 rounded-full text-sm border shadow-sm">{platform.count} calls</span>
               </div>
            )) : (
              <div className="text-center py-12 text-muted-foreground text-sm border-2 border-dashed rounded-xl bg-muted/20">
                No routing data yet.<br/>Start searching to build stats!
              </div>
            )}
            
            <div className="pt-6 border-t border-border mt-auto">
              <div className="flex justify-between items-center p-4 bg-primary/5 rounded-xl border border-primary/10">
                <span className="text-base font-semibold text-foreground">Total Execution Saved</span>
                <div className="text-right">
                  <span className="text-2xl font-black text-primary drop-shadow-sm">{prompts.length * 14}s</span>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">Via DesAI Routing</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
