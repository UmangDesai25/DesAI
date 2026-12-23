'use client';

import { useActionState, useRef, useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getWebsitePlan, type WebsitePlanState } from '@/app/actions';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Lightbulb, List, Settings, Cpu, ChevronRight, Check, UserCheck, ShieldCheck, X, Bug, Database } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Planning & Auditing...
        </>
      ) : (
        <>
          <Cpu className="mr-2 h-4 w-4" />
          Generate Website Plan
        </>
      )}
    </Button>
  );
}

export default function BuilderPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const ideaFromQuery = searchParams.get('idea');

  const [state, formAction] = useActionState<WebsitePlanState, FormData>(getWebsitePlan, {} as WebsitePlanState);
  const formRef = useRef<HTMLFormElement>(null);
  const submittedRef = useRef(false);

  // Scoped Database explorer states inside Web Builder
  const [dbTables, setDbTables] = useState<string[]>([]);
  const [selectedDbTable, setSelectedDbTable] = useState<string>('');
  const [dbTableRows, setDbTableRows] = useState<any[]>([]);
  const [dbQuery, setDbQuery] = useState('');
  const [isDbLoading, setIsDbLoading] = useState(false);
  const [dbSuccessMsg, setDbSuccessMsg] = useState('');
  const [dbErrorMsg, setDbErrorMsg] = useState('');

  const conceptName = 'refinedConcept' in state ? state.refinedConcept : '';

  // Auto-provision a database schema matching the created website concept
  useEffect(() => {
    if (conceptName) {
      const projectName = conceptName.substring(0, 25).trim() || 'New Web Project';
      
      const provision = async () => {
        setIsDbLoading(true);
        try {
          // 1. Create project
          await fetch('/api/data-studio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'execute',
              stagedAction: { operation: 'CREATE_PROJECT', table: projectName, description: `Provision project ${projectName}`, payload: { name: projectName } }
            })
          });

          // 2. Create tables suitable for the concept
          const tablesToCreate = ['users', 'settings', 'logs'];
          for (const t of tablesToCreate) {
            await fetch('/api/data-studio', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'execute',
                stagedAction: { 
                  operation: 'CREATE_TABLE', 
                  table: t, 
                  description: `Create table ${t}`, 
                  payload: { columns: t === 'users' ? ['name', 'email', 'role'] : ['key', 'value'] } 
                }
              })
            });
          }

          // 3. Switch active database workspace to the new project
          const switchRes = await fetch('/api/data-studio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'switchState', project: projectName, database: 'prod-db' })
          });
          const switchData = await switchRes.json();
          if (switchData.success) {
            setDbTables(switchData.tables || []);
            if (switchData.tables && switchData.tables.length > 0) {
              setSelectedDbTable(switchData.tables[0]);
            }
          }
        } catch (e) {
          console.error("Auto provisioning database failed:", e);
        }
        setIsDbLoading(false);
      };

      provision();
    }
  }, [conceptName]);

  const fetchDbTableRows = useCallback(async (table: string) => {
    if (!table) return;
    setIsDbLoading(true);
    try {
      const res = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'fetchTable', table })
      });
      const data = await res.json();
      if (data.success) {
        setDbTableRows(data.data || []);
      }
    } catch (e) {
      console.error(e);
    }
    setIsDbLoading(false);
  }, []);

  useEffect(() => {
    if (selectedDbTable) {
      fetchDbTableRows(selectedDbTable);
    }
  }, [selectedDbTable, fetchDbTableRows]);

  const handleDbQuery = async () => {
    if (!dbQuery.trim()) return;
    setIsDbLoading(true);
    setDbSuccessMsg('');
    setDbErrorMsg('');
    try {
      const response = await fetch('/api/data-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: dbQuery })
      });
      const resData = await response.json();
      if (resData.success) {
        if (resData.staged) {
          const commitRes = await fetch('/api/data-studio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'execute', stagedAction: resData.stagedAction })
          });
          const commitData = await commitRes.json();
          if (commitData.success) {
            setDbSuccessMsg(`Successfully executed: ${resData.description}`);
            if (selectedDbTable) fetchDbTableRows(selectedDbTable);
            setDbQuery('');
          } else {
            throw new Error(commitData.message);
          }
        } else {
          setDbSuccessMsg(`Found matching records.`);
          setDbTableRows(resData.data || []);
        }
      } else {
        throw new Error(resData.message);
      }
    } catch (e: any) {
      setDbErrorMsg(e.message || "Query failed");
    }
    setIsDbLoading(false);
  };

  useEffect(() => {
    if (ideaFromQuery && formRef.current && !submittedRef.current) {
      formRef.current.requestSubmit();
      submittedRef.current = true;
    }
  }, [ideaFromQuery]);

  const isAutoGenerating = ideaFromQuery && !state.refinedConcept && !state.error;

  const renderList = (items: string[]) => (
      <ul className="space-y-2">
          {items.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-1 text-green-500 shrink-0" />
                  <span>{item}</span>
              </li>
          ))}
      </ul>
  );

  const getVerificationUrl = () => {
    const content = `WEBSITE BLUEPRINT VERIFICATION & SECURITY AUDIT
    
CONCEPT: ${'refinedConcept' in state ? state.refinedConcept : ''}

KEY PAGES:
${'keyPages' in state ? state.keyPages?.map((p: string) => `- ${p}`).join('\n') : ''}

CORE FEATURES:
${'coreFeatures' in state ? state.coreFeatures?.map((f: string) => `- ${f}`).join('\n') : ''}

TECH STACK RECOMMENDATION:
${'techStack' in state ? state.techStack : ''}

SECURITY & DEBUGGING AUDIT:
${'securityAudit' in state ? state.securityAudit : ''}

REQUEST: Please review this technical architecture and the associated security audit. Is this plan production-ready?`;

    return `/community/ask?type=verification&title=${encodeURIComponent('Audit & Review: ' + (('refinedConcept' in state ? state.refinedConcept : '')?.substring(0, 30)))}&content=${encodeURIComponent(content)}`;
  };

  if (isAutoGenerating) {
    return (
      <>
        <form ref={formRef} action={formAction} className="hidden">
          <input type="hidden" name="idea" value={decodeURIComponent(ideaFromQuery || '')} />
        </form>
        <div className="container mx-auto max-w-4xl px-4 py-8 md:py-16">
          <Card>
            <CardHeader className="relative">
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute right-4 top-4" 
                onClick={() => router.push('/')}
              >
                <X className="h-4 w-4" />
              </Button>
              <CardTitle className="text-3xl">Generating Your Plan...</CardTitle>
              <CardDescription>
                AI agents are collaborating. Architecting stack and running security debugging protocols.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col justify-center items-center h-48 gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-muted-foreground italic text-center">"{decodeURIComponent(ideaFromQuery || '')}"</p>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 md:py-16">
      <Card className="mb-8 relative">
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute right-4 top-4" 
          onClick={() => router.push('/')}
        >
          <X className="h-4 w-4" />
        </Button>
        <CardHeader>
          <CardTitle className="text-3xl">One-Prompt Web Builder</CardTitle>
          <CardDescription>
            Our emergent AI architect will plan your site and run a Claude-inspired security audit for maximum trust.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="idea">Your Website Idea</Label>
              <Textarea
                id="idea"
                name="idea"
                placeholder="e.g., A social network for pet owners..."
                required
                rows={4}
                defaultValue={ideaFromQuery ? decodeURIComponent(ideaFromQuery) : ''}
              />
            </div>
            <SubmitButton />
          </form>
        </CardContent>
      </Card>

      {state.error && (
        <Alert variant="destructive" className="mb-8">
          <AlertTitle>Planning Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {'refinedConcept' in state && state.refinedConcept && (
        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary">
            <CardHeader className="flex flex-row items-center gap-4">
                <div className="p-2 bg-primary rounded-full text-white">
                    <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                    <CardTitle>AI Output: Verification Layer Enabled</CardTitle>
                    <CardDescription>This plan has been audited for security. We recommend a final human developer review.</CardDescription>
                </div>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="text-primary" />
                        1. The Concept
                    </CardTitle>
                    <CardDescription>The AI's refined understanding of your idea.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-lg font-semibold">{state.refinedConcept}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><List className="h-5 w-5" /> 2. Blueprint</CardTitle>
                    <CardDescription>Essential pages and features.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h4 className="font-semibold mb-2 text-sm uppercase tracking-wider text-muted-foreground">Key Pages</h4>
                        {'keyPages' in state && state.keyPages && renderList(state.keyPages)}
                    </div>
                     <div>
                        <h4 className="font-semibold mb-2 text-sm uppercase tracking-wider text-muted-foreground">Core Features</h4>
                        {'coreFeatures' in state && state.coreFeatures && renderList(state.coreFeatures)}
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5" /> 3. Technical Stack</CardTitle>
                    <CardDescription>Recommended implementation technology.</CardDescription>
                </CardHeader>
                <CardContent>
                   {'techStack' in state && state.techStack && <ReactMarkdown className="prose dark:prose-invert max-w-none text-sm">{state.techStack}</ReactMarkdown>}
                </CardContent>
            </Card>
          </div>

          <Card className="border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/10">
            <CardHeader className="flex flex-row items-center gap-4 border-b border-emerald-500/20 pb-4">
                <div className="p-2 bg-emerald-600 rounded-lg text-white">
                    <Bug className="h-5 w-5" />
                </div>
                <div>
                    <CardTitle className="text-xl">Claude Security & Debugging Audit</CardTitle>
                    <CardDescription className="text-emerald-700 dark:text-emerald-400 font-medium">
                        Automated security hardening and debugging recommendations.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                {'securityAudit' in state && state.securityAudit && (
                    <ReactMarkdown className="prose prose-emerald dark:prose-invert max-w-none text-sm leading-relaxed">
                        {state.securityAudit}
                    </ReactMarkdown>
                )}
            </CardContent>
          </Card>

          {/* Website Database Hub */}
          <Card className="border-cyan-500 bg-cyan-950/10 border-2">
            <CardHeader className="flex flex-row items-center gap-4 border-b border-cyan-500/20 pb-4">
                <div className="p-2 bg-cyan-500 rounded-lg text-black">
                    <Database className="h-5 w-5" />
                </div>
                <div>
                    <CardTitle className="text-xl text-slate-100 flex items-center gap-2">
                      Database Studio Workspace
                      <Badge variant="secondary" className="bg-cyan-500/10 text-cyan-400 uppercase tracking-widest text-[9px] px-2 py-0.5 ml-2 font-black border border-cyan-500/20">PROVISIONED</Badge>
                    </CardTitle>
                    <CardDescription className="text-cyan-600 dark:text-cyan-400 font-medium">
                        Manage relational tables provisioned for this website concept.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
                
                {/* NL Command Console */}
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">NL Database Command Console</Label>
                  <div className="flex gap-2">
                    <input 
                      value={dbQuery}
                      onChange={e => setDbQuery(e.target.value)}
                      placeholder="e.g. 'Add a new user named Alice' or 'Create a reviews table'"
                      className="flex-1 h-11 px-4 rounded-xl border border-zinc-800 bg-zinc-950 text-xs font-semibold text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                    <Button onClick={handleDbQuery} disabled={isDbLoading || !dbQuery.trim()} className="bg-cyan-500 hover:bg-cyan-600 text-black font-black uppercase text-[10px] tracking-wider rounded-xl">
                      {isDbLoading ? <Loader2 className="h-4 w-4 animate-spin text-black" /> : 'Run'}
                    </Button>
                  </div>
                  {dbSuccessMsg && <p className="text-[11px] text-green-400 font-semibold">{dbSuccessMsg}</p>}
                  {dbErrorMsg && <p className="text-[11px] text-red-400 font-semibold">{dbErrorMsg}</p>}
                </div>

                {/* Table selector & spreadsheet */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">Table View</Label>
                    {dbTables.length === 0 ? (
                      <span className="text-[10px] text-slate-500 font-mono">No tables provisioned</span>
                    ) : (
                      <select
                        value={selectedDbTable}
                        onChange={e => setSelectedDbTable(e.target.value)}
                        className="h-8 px-3 rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-bold text-cyan-400 outline-none focus:border-cyan-500/50 cursor-pointer"
                      >
                        {dbTables.map(t => (
                          <option key={t} value={t}>{t} (Table)</option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Spreadsheet Grid */}
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 overflow-x-auto">
                    {isDbLoading ? (
                      <div className="flex justify-center py-10">
                        <Loader2 className="h-6 w-6 text-cyan-400 animate-spin" />
                      </div>
                    ) : dbTableRows.length === 0 ? (
                      <div className="p-8 text-center text-xs font-bold text-slate-500 font-mono">No records found (0 rows)</div>
                    ) : (
                      <table className="w-full border-collapse text-left font-mono text-[11px]">
                        <thead>
                          <tr className="border-b border-zinc-800 bg-zinc-900/40 text-slate-500 uppercase tracking-widest">
                            {Object.keys(dbTableRows[0] || {}).map(key => (
                              <th key={key} className="py-2.5 px-4 font-black">{key}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-900/60 text-slate-300">
                          {dbTableRows.map((row, idx) => (
                            <tr key={row.id || idx} className="hover:bg-cyan-500/5 transition-colors">
                              {Object.entries(row).map(([k, v]) => (
                                <td key={k} className="py-3 px-4 truncate max-w-[150px]">
                                  {k === 'id' ? <span className="text-cyan-400 font-bold">{String(v)}</span> : String(v)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

            </CardContent>
          </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-primary bg-primary/5">
                    <CardHeader>
                        <CardTitle className="text-2xl flex items-center gap-2"><ChevronRight /> Build It</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-4 text-sm text-muted-foreground">Proceed with AI-guided development using this blueprint.</p>
                        <Button className="w-full">
                            Begin Development
                        </Button>
                    </CardContent>
                </Card>

                <Card className="border-blue-500 bg-blue-50/50 dark:bg-blue-950/20">
                    <CardHeader>
                        <CardTitle className="text-2xl flex items-center gap-2 text-blue-600 dark:text-blue-400"><UserCheck /> Verify It</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-4 text-sm text-muted-foreground">Hire a human expert to verify this plan and security audit.</p>
                        <Button variant="outline" asChild className="w-full border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50">
                            <Link href={getVerificationUrl()}>
                                Hire a Human Expert
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
      )}
    </div>
  );
}
