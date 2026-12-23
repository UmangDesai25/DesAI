'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Terminal, Key, Copy, Check, Activity, Zap, Shield, Code, Server, 
  ArrowRight, Eye, EyeOff, Database, Undo2, Sparkles, AlertTriangle, Loader2 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AnimatePresence, motion } from 'framer-motion';

const mockUsageData = [
  { time: '00:00', requests: 120 },
  { time: '04:00', requests: 450 },
  { time: '08:00', requests: 1250 },
  { time: '12:00', requests: 3800 },
  { time: '16:00', requests: 5200 },
  { time: '20:00', requests: 2100 },
  { time: '24:00', requests: 800 },
];

export default function DeveloperPortalPage() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const { toast } = useToast();

  // Data Studio State
  const [nlQuery, setNlQuery] = useState('');
  
  // Scoped Project/Database selector states
  const [projects, setProjects] = useState<string[]>([]);
  const [databases, setDatabases] = useState<string[]>([]);
  const [tables, setTables] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState('DesAI Hub');
  const [activeDatabase, setActiveDatabase] = useState('prod-db');
  
  const [currentTable, setCurrentTable] = useState<string>('');
  const [tableData, setTableData] = useState<any[]>([]);
  const [stagedAction, setStagedAction] = useState<any | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [stitchConfigured, setStitchConfigured] = useState(false);

  const fetchMeta = useCallback(async (tableToLoad?: string) => {
    try {
      const res = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'fetchMeta' })
      });
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects || []);
        setDatabases(data.databases || []);
        setTables(data.tables || []);
        setActiveProject(data.activeProject);
        setActiveDatabase(data.activeDatabase);
        setStitchConfigured(data.stitchConfigured);

        if (data.tables && data.tables.length > 0) {
          const defaultTable = tableToLoad || data.tables[0];
          if (data.tables.includes(defaultTable)) {
            setCurrentTable(defaultTable);
          } else {
            setCurrentTable(data.tables[0]);
          }
        } else {
          setCurrentTable('');
          setTableData([]);
        }
      }
    } catch (e: any) {
      console.error("Meta fetch error:", e);
    }
  }, []);

  const handleSwitchState = async (proj: string, dbName: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'switchState', project: proj, database: dbName })
      });
      const data = await res.json();
      if (data.success) {
        setActiveProject(proj);
        setActiveDatabase(dbName);
        setTables(data.tables || []);
        if (data.tables && data.tables.length > 0) {
          setCurrentTable(data.tables[0]);
        } else {
          setCurrentTable('');
          setTableData([]);
        }
        toast({ title: 'Workspace Switched', description: `Connected to database://${proj}/${dbName}` });
      }
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Switch Failed', description: e.message });
    }
    setIsLoading(false);
  };

  const fetchTableData = useCallback(async (table: string) => {
    if (!table) {
      setTableData([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'fetchTable', table })
      });
      const resData = await response.json();
      if (resData.success) {
        setTableData(resData.data);
      } else {
        toast({ variant: 'destructive', title: 'Fetch Error', description: resData.message });
      }
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Network Error', description: e.message });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchMeta();
  }, [fetchMeta]);

  useEffect(() => {
    if (currentTable) {
      fetchTableData(currentTable);
    }
  }, [currentTable, fetchTableData]);

  const handleCompileQuery = async () => {
    if (!nlQuery.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const response = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: nlQuery })
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'API request failed.');
      }

      if (resData.success) {
        if (resData.staged) {
          setStagedAction(resData.stagedAction);
          setIsConfirmModalOpen(true);
        } else {
          // SELECT queries run immediately
          setCurrentTable(resData.table);
          setTableData(resData.data || []);
          setSuccessMsg(`Query Executed: Found ${resData.data?.length || 0} match(es).`);
          toast({ title: 'Query Success', description: resData.description });
        }
      }
    } catch (e: any) {
      setErrorMsg(e.message);
      toast({ variant: 'destructive', title: 'Query Failed', description: e.message });
    }
    setIsLoading(false);
  };

  const handleConfirmTransaction = async () => {
    if (!stagedAction) return;
    setIsConfirmModalOpen(false);
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const response = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'execute', stagedAction })
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'Execution failed.');
      }

      if (resData.success) {
        setSuccessMsg(resData.message || 'Transaction committed.');
        toast({ title: 'Transaction Committed', description: resData.message });
        setNlQuery('');
        
        // Refresh metadata in case database/project/table was created
        if (stagedAction.operation === 'CREATE_TABLE') {
          await fetchMeta(stagedAction.table);
        } else {
          await fetchMeta(currentTable);
        }
      }
    } catch (e: any) {
      setErrorMsg(e.message);
      toast({ variant: 'destructive', title: 'Commit Failed', description: e.message });
    }
    setIsLoading(false);
    setStagedAction(null);
  };

  const handleUndo = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const response = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'undo' })
      });
      const resData = await response.json();

      if (resData.success) {
        setSuccessMsg(resData.message);
        toast({ title: 'Undo Success', description: resData.message });
        await fetchMeta(currentTable);
      } else {
        throw new Error(resData.message || 'Nothing to undo.');
      }
    } catch (e: any) {
      setErrorMsg(e.message);
      toast({ variant: 'destructive', title: 'Undo Failed', description: e.message });
    }
    setIsLoading(false);
  };

  const handleGenerateKey = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let key = 'dsai_live_';
    for (let i = 0; i < 32; i++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setApiKey(key);
    toast({
      title: "Production Key Generated",
      description: "Your API key is ready for live traffic.",
    });
  };

  const handleCopy = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Copied to Clipboard",
      description: "Keep this key secret. Do not expose it in client-side code.",
    });
  };

  const getTableColumns = () => {
    if (currentTable === 'users') return ['id', 'name', 'email', 'role', 'credits'];
    if (currentTable === 'products') return ['id', 'name', 'price', 'stock', 'category'];
    if (currentTable === 'orders') return ['id', 'productName', 'amount', 'credits', 'status'];
    
    // Dynamic columns extraction for newly created custom tables
    if (tableData && tableData.length > 0) {
      return Object.keys(tableData[0]);
    }
    return ['id', 'name', 'description', 'status']; // Default columns for empty tables
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl animate-in fade-in relative">
      
      {/* Human-in-the-Loop Gate Modal */}
      <AnimatePresence>
        {isConfirmModalOpen && stagedAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in">
            <motion.div 
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="w-full max-w-md bg-zinc-900 border border-primary/20 shadow-[0_0_50px_rgba(0,255,255,0.15)] rounded-3xl overflow-hidden backdrop-blur-md"
            >
              <div className="bg-primary/10 border-b border-primary/20 px-6 py-4 flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-primary animate-pulse" />
                <span className="font-black text-xs uppercase tracking-widest text-primary">Stage Transaction Audit</span>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm font-medium text-zinc-100">
                  {stagedAction.description}
                </p>
                <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-800 text-xs font-mono space-y-2 max-h-48 overflow-y-auto">
                  <div className="flex justify-between border-b border-zinc-900 pb-1.5 mb-1.5 text-zinc-400">
                    <span>Field</span>
                    <span>Staged Value</span>
                  </div>
                  {stagedAction.payload && Object.entries(stagedAction.payload).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-zinc-500 font-bold">{k}:</span>
                      <span className="text-zinc-200">{String(v)}</span>
                    </div>
                  ))}
                  {stagedAction.where && Object.entries(stagedAction.where).map(([k, v]) => (
                    <div key={k} className="flex justify-between border-t border-dashed border-zinc-900 pt-1.5">
                      <span className="text-red-500/80 font-bold">match ({k}):</span>
                      <span className="text-zinc-200">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-zinc-950 px-6 py-4 flex items-center justify-end gap-3 border-t border-zinc-900">
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setIsConfirmModalOpen(false);
                    setStagedAction(null);
                  }}
                  className="rounded-full font-black text-[10px] uppercase tracking-widest h-9"
                >
                  Abort
                </Button>
                <Button 
                  onClick={handleConfirmTransaction}
                  className="rounded-full font-black text-[10px] uppercase tracking-widest h-9 bg-primary shadow-lg shadow-primary/20"
                >
                  Confirm Transaction
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <header className="mb-8">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight flex items-center gap-3">
          <Terminal className="h-10 w-10 text-primary" /> Developer Workspace
        </h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl">
          Manage system API credentials and inspect relational database states.
        </p>
      </header>

      <Tabs defaultValue="api" className="w-full">
        <TabsList className="flex w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-full mb-8 p-1">
          <TabsTrigger 
            value="api" 
            className="flex-1 rounded-full font-black text-[10px] uppercase tracking-widest py-2 data-[state=active]:bg-primary data-[state=active]:text-zinc-950 transition-all duration-300"
          >
            API Credentials
          </TabsTrigger>
          <TabsTrigger 
            value="data-studio" 
            className="flex-1 rounded-full font-black text-[10px] uppercase tracking-widest py-2 data-[state=active]:bg-primary data-[state=active]:text-zinc-950 transition-all duration-300 flex items-center justify-center gap-1.5"
          >
            <Database className="h-3.5 w-3.5" /> Data Studio
          </TabsTrigger>
        </TabsList>

        {/* API CREDENTIALS TAB */}
        <TabsContent value="api" className="space-y-8 m-0 outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Auth Key Management */}
            <div className="lg:col-span-1 space-y-6">
              <Card className="border-zinc-800 shadow-lg bg-card/60 backdrop-blur rounded-3xl overflow-hidden">
                <CardHeader className="bg-primary/5 pb-4 border-b border-zinc-900">
                  <CardTitle className="flex items-center gap-2 text-base font-black uppercase tracking-wider">
                    <Key className="h-5 w-5 text-primary" /> Authentication
                  </CardTitle>
                  <CardDescription>Manage keys for programmatic API endpoints.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  {!apiKey ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20">
                      <Shield className="h-8 w-8 text-muted-foreground mb-3 opacity-50" />
                      <p className="text-xs font-bold text-muted-foreground mb-4">No active API keys found.</p>
                      <Button onClick={handleGenerateKey} className="w-full font-black text-[10px] uppercase tracking-widest rounded-full shadow-lg shadow-primary/10">
                        Generate Secret Key
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4 animate-in slide-in-from-bottom-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Live Secret Key</label>
                        <div className="flex relative">
                          <Input 
                            value={apiKey || ''} 
                            readOnly 
                            className="font-mono text-xs pr-20 bg-zinc-950 border-zinc-800 shadow-inner rounded-xl h-10"
                            type={showKey ? "text" : "password"}
                          />
                          <div className="absolute right-0 top-0 h-full flex items-center pr-1">
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => setShowKey(!showKey)}
                              type="button"
                            >
                              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={handleCopy}
                              type="button"
                            >
                              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                        <Shield className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-red-600 dark:text-red-400 font-bold uppercase tracking-wider leading-relaxed">
                          Never commit credentials to public code repositories. Keep this key secret.
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>


              <Card className="rounded-3xl border-zinc-800 overflow-hidden bg-card/60 backdrop-blur">
                <CardHeader className="border-b border-zinc-900 py-4 bg-zinc-950/20">
                  <CardTitle className="text-sm font-black uppercase tracking-wider">Quick Endpoints</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Unified Chat Completions</span>
                    <code className="text-xs p-2.5 bg-zinc-950 rounded-xl border border-zinc-800 font-mono text-primary flex justify-between items-center group cursor-pointer hover:border-primary/30 transition-colors">
                      <span>POST /v1/chat</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </code>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Get Available Models</span>
                    <code className="text-xs p-2.5 bg-zinc-950 rounded-xl border border-zinc-800 font-mono flex justify-between items-center group cursor-pointer hover:border-primary/30 transition-colors">
                      <span>GET /v1/models</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </code>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Agentic Workflows</span>
                    <code className="text-xs p-2.5 bg-zinc-950 rounded-xl border border-zinc-800 font-mono flex justify-between items-center group cursor-pointer hover:border-primary/30 transition-colors">
                      <span>POST /v1/agents/trigger</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </code>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Metrics & Graph Playground */}
            <div className="lg:col-span-2 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="rounded-3xl border-zinc-800 bg-card/60 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground">Requests (24h)</p>
                        <p className="text-3xl font-black">13,250</p>
                      </div>
                      <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <Activity className="h-4 w-4 text-blue-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-3xl border-zinc-800 bg-card/60 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground">P95 Latency</p>
                        <p className="text-3xl font-black">240<span className="text-xs text-muted-foreground font-bold ml-1">ms</span></p>
                      </div>
                      <div className="p-2 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                        <Zap className="h-4 w-4 text-yellow-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-3xl border-zinc-800 bg-card/60 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground">Status</p>
                        <p className="text-3xl font-black text-green-500">Online</p>
                      </div>
                      <div className="p-2 bg-green-500/10 rounded-xl border border-green-500/20">
                        <Server className="h-4 w-4 text-green-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* CHART CARD */}
              <Card className="rounded-3xl border-zinc-800 bg-card/60 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Traffic Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={mockUsageData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))', fontSize: '11px' }}
                        />
                        <Area type="monotone" dataKey="requests" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorTraffic)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* INTEGRATION PLAYGROUND */}
              <Card className="rounded-3xl border-zinc-800 bg-zinc-950 overflow-hidden">
                <CardHeader className="bg-zinc-900/60 border-b border-zinc-900 py-3 text-slate-100 flex flex-row items-center justify-between">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                    <Code className="h-4 w-4" /> Integration Sandbox
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="curl" className="w-full">
                    <TabsList className="w-full justify-start rounded-none bg-zinc-950 border-b border-zinc-900 p-0 h-auto">
                      <TabsTrigger value="curl" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-zinc-900/30 text-zinc-400 data-[state=active]:text-primary py-2.5 px-6 font-mono text-[10px] uppercase font-bold tracking-widest">cURL</TabsTrigger>
                      <TabsTrigger value="node" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-zinc-900/30 text-zinc-400 data-[state=active]:text-primary py-2.5 px-6 font-mono text-[10px] uppercase font-bold tracking-widest">Node.js</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="curl" className="p-4 m-0">
                      <pre className="text-xs font-mono text-zinc-300 overflow-x-auto whitespace-pre-wrap">
                        <span className="text-primary">curl</span> https://api.desai.com/v1/chat/completions \<br/>
                        {"  "}-H <span className="text-green-400">"Authorization: Bearer {apiKey || 'YOUR_API_KEY'}"</span> \<br/>
                        {"  "}-d <span className="text-zinc-500">{"'"} {"{ \"model\": \"gemini-2.5-flash\", \"prompt\": \"hello\" }'"}</span>
                      </pre>
                    </TabsContent>
                    
                    <TabsContent value="node" className="p-4 m-0">
                      <pre className="text-xs font-mono text-zinc-300 overflow-x-auto whitespace-pre-wrap">
                        <span className="text-primary">import</span> {"{ Desai }"} <span className="text-primary">from</span> <span className="text-green-400">'@desai/sdk'</span>;<br/><br/>
                        <span className="text-purple-400">const</span> client = <span className="text-blue-400">new</span> Desai({"{"} apiKey: <span className="text-green-400">'{apiKey || 'YOUR_API_KEY'}'</span> {"}"});
                      </pre>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* DESAI DATA STUDIO TAB */}
        <TabsContent value="data-studio" className="m-0 outline-none space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Left Console Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Natural Language Instruction Card */}
              <Card className="border-zinc-800 shadow-xl bg-card/60 backdrop-blur rounded-3xl overflow-hidden">
                <CardHeader className="bg-primary/5 pb-4 border-b border-zinc-900">
                  <CardTitle className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-primary">
                    <Sparkles className="h-4 w-4 animate-pulse text-primary" /> AI-to-CRUD Console
                  </CardTitle>
                  <CardDescription>Enter instructions to compile and query database.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="space-y-2">
                    <textarea
                      value={nlQuery}
                      onChange={e => setNlQuery(e.target.value)}
                      placeholder="e.g., 'Create a reviews table' or 'Add Groundnut Oil for 450 rupees'"
                      className="w-full h-28 p-3 rounded-2xl border border-zinc-800 bg-zinc-950/70 text-xs font-medium placeholder-zinc-500 focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all resize-none shadow-inner leading-relaxed"
                    />
                  </div>
                  <Button 
                    onClick={handleCompileQuery}
                    disabled={isLoading || !nlQuery.trim()}
                    className="w-full rounded-full font-black text-[10px] uppercase tracking-widest h-10 bg-primary text-zinc-950 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin text-zinc-950" /> : 'Compile & Run'}
                  </Button>

                  <div className="border-t border-zinc-900 pt-4 flex gap-2 justify-between items-center">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Transaction States</span>
                    <Button 
                      onClick={handleUndo}
                      variant="outline"
                      size="sm"
                      disabled={isLoading}
                      className="rounded-full h-8 px-4 font-black text-[9px] uppercase tracking-widest border-zinc-800 hover:bg-zinc-900 gap-1.5"
                    >
                      <Undo2 className="h-3 w-3" /> Undo Action
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Active Table Selector Details */}
              <Card className="rounded-3xl border-zinc-800 bg-card/60 backdrop-blur overflow-hidden">
                <CardHeader className="bg-zinc-950/20 py-4 border-b border-zinc-900">
                  <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Workspace Selector</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  {/* Select Project */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 font-mono">Active Project</span>
                    <div className="flex gap-1.5">
                      <select
                        value={activeProject}
                        onChange={e => handleSwitchState(e.target.value, activeDatabase)}
                        className="flex-1 h-10 px-3 rounded-xl border border-zinc-800 bg-zinc-950 text-xs font-bold text-zinc-200 outline-none focus:border-primary/40 cursor-pointer"
                      >
                        {projects.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-10 w-10 border-zinc-800 hover:bg-zinc-900 rounded-xl"
                        onClick={async () => {
                          const name = prompt("Enter new project name:");
                          if (name) {
                            setIsLoading(true);
                            const res = await fetch('/api/data-studio', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ action: 'execute', stagedAction: { operation: 'CREATE_PROJECT', table: name, description: `Create project ${name}`, payload: { name } } })
                            });
                            const data = await res.json();
                            if (data.success) {
                              fetchMeta();
                              toast({ title: 'Project Created', description: `Created project ${name}` });
                            }
                            setIsLoading(false);
                          }
                        }}
                        title="New Project"
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  {/* Select Database */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 font-mono">Active Database</span>
                    <div className="flex gap-1.5">
                      <select
                        value={activeDatabase}
                        onChange={e => handleSwitchState(activeProject, e.target.value)}
                        className="flex-1 h-10 px-3 rounded-xl border border-zinc-800 bg-zinc-950 text-xs font-bold text-zinc-200 outline-none focus:border-primary/40 cursor-pointer"
                      >
                        {databases.map(db => (
                          <option key={db} value={db}>{db}</option>
                        ))}
                      </select>
                      <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-10 w-10 border-zinc-800 hover:bg-zinc-900 rounded-xl"
                        onClick={async () => {
                          const name = prompt("Enter new database name:");
                          if (name) {
                            setIsLoading(true);
                            const res = await fetch('/api/data-studio', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ action: 'execute', stagedAction: { operation: 'CREATE_DATABASE', table: name, description: `Create database ${name}`, payload: { name } } })
                            });
                            const data = await res.json();
                            if (data.success) {
                              fetchMeta();
                              toast({ title: 'Database Created', description: `Created database ${name}` });
                            }
                            setIsLoading(false);
                          }
                        }}
                        title="New Database"
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  {/* Select Table */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 font-mono">Active Table View</span>
                    <div className="flex gap-1.5">
                      {tables.length === 0 ? (
                        <span className="flex-1 h-10 px-3 flex items-center bg-zinc-950/40 border border-zinc-900 text-[10px] font-mono text-zinc-600 rounded-xl">No tables found</span>
                      ) : (
                        <select
                          value={currentTable}
                          onChange={e => setCurrentTable(e.target.value)}
                          className="flex-1 h-10 px-3 rounded-xl border border-zinc-800 bg-zinc-950 text-xs font-bold text-zinc-200 outline-none focus:border-primary/40 cursor-pointer"
                        >
                          {tables.map(t => (
                            <option key={t} value={t}>{t} (Table)</option>
                          ))}
                        </select>
                      )}
                      <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-10 w-10 border-zinc-800 hover:bg-zinc-900 rounded-xl"
                        onClick={async () => {
                          const name = prompt("Enter new table name:");
                          if (name) {
                            setIsLoading(true);
                            const res = await fetch('/api/data-studio', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ action: 'execute', stagedAction: { operation: 'CREATE_TABLE', table: name, description: `Create table ${name}` } })
                            });
                            const data = await res.json();
                            if (data.success) {
                              fetchMeta(name);
                              toast({ title: 'Table Created', description: `Created table ${name}` });
                            }
                            setIsLoading(false);
                          }
                        }}
                        title="New Table"
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-zinc-900 text-[10px]">
                    <div className="flex justify-between items-center bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl">
                      <span className="font-bold text-zinc-500 uppercase tracking-wide">Total Rows:</span>
                      <span className="font-black text-zinc-200">{tables.length === 0 ? 0 : tableData.length}</span>
                    </div>
                    <div className="flex justify-between items-center bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl">
                      <span className="font-bold text-zinc-500 uppercase tracking-wide">Engine Status:</span>
                      <span className="font-black text-green-500 uppercase tracking-widest flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> Healthy
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>

            {/* Right Spreadsheet Table */}
            <div className="lg:col-span-3 space-y-4">
              
              {/* Feedback messages */}
              {errorMsg && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs font-medium text-red-500 animate-in slide-in-from-top-2">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/20 text-xs font-medium text-green-500 animate-in slide-in-from-top-2">
                  {successMsg}
                </div>
              )}

              {/* Data Table with conditional empty state rendering */}
              {tables.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-28 px-8 bg-zinc-950 border border-dashed border-zinc-800 rounded-[2.5rem] text-center gap-4 animate-in fade-in">
                  <Database className="h-12 w-12 text-primary animate-pulse" />
                  <div>
                    <h3 className="text-lg font-black text-slate-200">Database Engine Empty</h3>
                    <p className="text-xs text-muted-foreground max-w-sm mt-1 mx-auto leading-relaxed">
                      This database has no tables provisioned. Try asking the AI Compiler: <span className="text-cyan-400 font-mono">"Create a table for users"</span> or click the "+" button in the selector.
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={async () => {
                      const name = prompt("Enter new table name:");
                      if (name) {
                        setIsLoading(true);
                        const res = await fetch('/api/data-studio', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ action: 'execute', stagedAction: { operation: 'CREATE_TABLE', table: name, description: `Create table ${name}` } })
                        });
                        const data = await res.json();
                        if (data.success) {
                          fetchMeta(name);
                          toast({ title: 'Table Created', description: `Created table ${name}` });
                        }
                        setIsLoading(false);
                      }
                    }}
                    className="rounded-full font-black text-[9px] uppercase tracking-widest border-zinc-800 h-9"
                  >
                    Add Table Manually
                  </Button>
                </div>
              ) : (
                <Card className="rounded-3xl border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden border-2 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                  <CardHeader className="bg-zinc-900/40 border-b border-zinc-900 py-4 flex flex-row justify-between items-center px-6">
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-primary" />
                      <span className="font-black text-xs uppercase tracking-widest text-primary">data-studio://${activeProject}/${activeDatabase}/${currentTable}</span>
                    </div>
                    <Badge variant="outline" className="border-primary/20 text-primary font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider bg-primary/5">
                      Live View
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-0 overflow-x-auto min-h-[300px]">
                    {isLoading ? (
                      <div className="flex flex-col items-center justify-center py-24 gap-3">
                        <Loader2 className="h-8 w-8 text-primary animate-spin" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Table State...</span>
                      </div>
                    ) : tableData.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-24 gap-2">
                        <Database className="h-8 w-8 text-zinc-700" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">No Rows Found (0 rows)</span>
                      </div>
                    ) : (
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-900 bg-zinc-900/30 text-left text-[10px] font-black uppercase tracking-widest text-zinc-500">
                            {getTableColumns().map(col => (
                              <th key={col} className="py-3.5 px-6 font-black">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-900/60">
                          <AnimatePresence mode="popLayout">
                            {tableData.map(row => (
                              <motion.tr 
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.2 }}
                                key={row.id}
                                className="group text-xs font-semibold text-zinc-300 hover:bg-primary/5 transition-colors duration-200"
                              >
                                {getTableColumns().map(col => (
                                  <td key={col} className="py-4 px-6 truncate max-w-[200px] border-b border-zinc-900">
                                    {col === 'id' ? (
                                      <span className="font-mono text-primary font-bold">{row[col]}</span>
                                    ) : col === 'credits' || col === 'price' || col === 'stock' || col === 'amount' ? (
                                      <span className="font-mono text-zinc-100">{row[col]}</span>
                                    ) : col === 'status' || col === 'role' ? (
                                      <Badge 
                                        variant="secondary" 
                                        className={cn(
                                          "text-[9px] font-black uppercase tracking-wider rounded-md",
                                          row[col] === 'completed' || row[col] === 'Admin' ? "bg-green-500/10 text-green-500 border-green-500/20" : "",
                                          row[col] === 'pending' ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" : "",
                                          row[col] === 'User' ? "bg-zinc-800 text-zinc-400" : ""
                                        )}
                                      >
                                        {row[col]}
                                      </Badge>
                                    ) : (
                                      row[col]
                                    )}
                                  </td>
                                ))}
                              </motion.tr>
                            ))}
                          </AnimatePresence>
                        </tbody>
                      </table>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
