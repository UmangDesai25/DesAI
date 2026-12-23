'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/lib/sdk';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, BrainCircuit, MessageSquare, Zap, ShieldCheck, Users, TrendingUp, Activity, BarChart2 } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

const MODE_COLORS: Record<string, string> = {
    FAST: '#eab308',
    EXPERT: '#3b82f6',
    TRUST: '#9333ea',
    ARCHITECT: '#10b981',
};

export default function AnalyticsDashboard() {
    const { user, desai } = useUser();
    const [threads, setThreads] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!user || !desai) return;
        const load = async () => {
            setIsLoading(true);
            try {
                const { data, error } = await desai
                    .from('Prompt')
                    .select('*')
                    .eq('userId', user.id)
                    .order('createdAt', { ascending: false });
                
                if (error) throw error;
                setThreads(data || []);
            } catch (e) {
                console.error("Analytics load failed:", e);
            }
            setIsLoading(false);
        };
        load();
    }, [user, desai]);

    // Derived stats
    const totalThreads = threads.length;

    const modeCounts = threads.reduce((acc: Record<string, number>, t) => {
        const mode = (t.intent || 'FAST').toUpperCase();
        acc[mode] = (acc[mode] || 0) + 1;
        return acc;
    }, {});

    const modeChartData = Object.entries(modeCounts).map(([name, value]) => ({ name, value }));

    // Last 7 days activity
    const activityMap: Record<string, number> = {};
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const key = d.toLocaleDateString('en-US', { weekday: 'short' });
        activityMap[key] = 0;
    }
    threads.forEach(t => {
        if (!t.createdAt) return;
        const d = new Date(t.createdAt);
        const diff = Math.floor((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
        if (diff <= 6) {
            const key = d.toLocaleDateString('en-US', { weekday: 'short' });
            activityMap[key] = (activityMap[key] || 0) + 1;
        }
    });
    const activityData = Object.entries(activityMap).map(([day, count]) => ({ day, count }));

    const topMode = Object.entries(modeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    if (!user) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-20 text-center">
                <BarChart2 className="h-16 w-16 text-primary/20 mx-auto mb-4" />
                <h1 className="text-2xl font-black uppercase">Sign In Required</h1>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center flex-col gap-3">
                <BrainCircuit className="h-10 w-10 text-primary/20 animate-pulse" />
                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                    Computing Neural Analytics...
                </p>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-6xl px-4 py-8 md:py-12 animate-in fade-in">
            <header className="mb-10">
                <div className="flex items-center gap-3 mb-2">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                        <Activity className="h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase">Usage Analytics</h1>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Neural Intelligence Report</p>
                    </div>
                </div>
                <p className="text-muted-foreground font-medium max-w-xl mt-2">
                    Your personal AI usage metrics across all threads and specialists.
                </p>
            </header>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Total Threads', value: totalThreads, icon: MessageSquare, color: 'text-primary' },
                    { label: 'Top Mode', value: topMode, icon: TrendingUp, color: 'text-yellow-500' },
                    { label: 'Modes Used', value: modeChartData.length, icon: BrainCircuit, color: 'text-purple-500' },
                    { label: 'Active Days', value: activityData.filter(d => d.count > 0).length, icon: Activity, color: 'text-green-500' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <Card key={label} className="rounded-3xl border-primary/10 overflow-hidden">
                        <CardContent className="p-6">
                            <Icon className={cn("h-5 w-5 mb-4", color)} />
                            <p className="text-3xl font-black tracking-tighter">{value}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">{label}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* 7-Day Activity */}
                <Card className="rounded-3xl border-primary/10">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-primary" /> 7-Day Activity
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {totalThreads === 0 ? (
                            <div className="h-[160px] flex items-center justify-center text-muted-foreground text-xs">No data yet</div>
                        ) : (
                            <ResponsiveContainer width="100%" height={160}>
                                <BarChart data={activityData}>
                                    <XAxis dataKey="day" tick={{ fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                                    <YAxis hide allowDecimals={false} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', background: 'hsl(var(--card))', fontSize: '11px', fontWeight: 700 }}
                                        cursor={{ fill: 'hsl(var(--muted))' }}
                                    />
                                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* Mode Breakdown */}
                <Card className="rounded-3xl border-primary/10">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <BarChart2 className="h-4 w-4 text-primary" /> Mode Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {modeChartData.length === 0 ? (
                            <div className="h-[160px] flex items-center justify-center text-muted-foreground text-xs">No data yet</div>
                        ) : (
                            <div className="flex items-center gap-6">
                                <ResponsiveContainer width="50%" height={160}>
                                    <PieChart>
                                        <Pie data={modeChartData} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3}>
                                            {modeChartData.map((entry, i) => (
                                                <Cell key={i} fill={MODE_COLORS[entry.name] || '#6366f1'} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', background: 'hsl(var(--card))', fontSize: '11px', fontWeight: 700 }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="flex-1 space-y-3">
                                    {modeChartData.map(({ name, value }) => (
                                        <div key={name} className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2.5 w-2.5 rounded-full" style={{ background: MODE_COLORS[name] || '#6366f1' }} />
                                                <span className="text-xs font-black uppercase tracking-widest">{name}</span>
                                            </div>
                                            <Badge variant="secondary" className="text-[10px] font-black">{value}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Recent Threads */}
            <Card className="rounded-3xl border-primary/10">
                <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-primary" /> Recent Threads
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {threads.length === 0 ? (
                        <div className="px-6 pb-6 text-muted-foreground text-xs">No threads yet. Start a conversation!</div>
                    ) : (
                        <div className="divide-y divide-primary/5">
                            {threads.slice(0, 8).map(thread => (
                                <div key={thread.id} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors">
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold truncate">{thread.inputPrompt || 'Untitled'}</p>
                                        <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">
                                            {thread.createdAt ? new Date(thread.createdAt).toLocaleDateString() : 'Recently'}
                                        </p>
                                    </div>
                                    <Badge
                                        variant="secondary"
                                        className="text-[9px] font-black uppercase tracking-widest shrink-0"
                                        style={{ color: MODE_COLORS[thread.intent || 'FAST'] }}
                                    >
                                        {thread.intent || 'Fast'}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
