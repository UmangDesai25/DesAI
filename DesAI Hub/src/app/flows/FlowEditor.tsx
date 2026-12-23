'use client';

import React, { useState, useCallback } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  BackgroundVariant,
  Handle,
  Position,
  Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Play, Clock, Search, Workflow, MessageSquare, Plus, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// --- CUSTOM NODES ---

const TriggerNode = ({ data }: any) => (
  <Card className="w-[250px] border-orange-500/50 shadow-md bg-card/90 backdrop-blur">
    <Handle type="source" position={Position.Right} className="w-3 h-3 bg-orange-500" />
    <CardHeader className="py-3 px-4 bg-orange-500/10 border-b border-orange-500/20 rounded-t-xl">
      <CardTitle className="text-sm flex items-center gap-2">
        <Clock className="w-4 h-4 text-orange-500" /> {data.label}
      </CardTitle>
    </CardHeader>
    <CardContent className="p-4 text-xs text-muted-foreground">
      {data.description || 'Executes this pipeline on a schedule.'}
    </CardContent>
  </Card>
);

const AIModelNode = ({ data }: any) => (
  <Card className="w-[250px] border-primary/50 shadow-md bg-card/90 backdrop-blur">
    <Handle type="target" position={Position.Left} className="w-3 h-3 bg-primary" />
    <Handle type="source" position={Position.Right} className="w-3 h-3 bg-primary" />
    <CardHeader className="py-3 px-4 bg-primary/10 border-b border-primary/20 rounded-t-xl">
      <CardTitle className="text-sm flex items-center gap-2">
        {data.icon || <BrainCircuit className="w-4 h-4 text-primary" />} 
        {data.label}
      </CardTitle>
    </CardHeader>
    <CardContent className="p-4 text-xs font-semibold text-foreground/80">
      <div className="bg-muted p-2 rounded-md border border-border/50 font-mono text-[10px] truncate">
        Prompt: {data.prompt || 'Analyze incoming data...'}
      </div>
    </CardContent>
  </Card>
);

const ActionNode = ({ data }: any) => (
  <Card className="w-[250px] border-emerald-500/50 shadow-md bg-card/90 backdrop-blur">
    <Handle type="target" position={Position.Left} className="w-3 h-3 bg-emerald-500" />
    <CardHeader className="py-3 px-4 bg-emerald-500/10 border-b border-emerald-500/20 rounded-t-xl">
      <CardTitle className="text-sm flex items-center gap-2">
        <Play className="w-4 h-4 text-emerald-500" /> {data.label}
      </CardTitle>
    </CardHeader>
    <CardContent className="p-4 text-xs text-muted-foreground">
      {data.description || 'Automated action integration.'}
    </CardContent>
  </Card>
);

const nodeTypes = {
  trigger: TriggerNode,
  ai: AIModelNode,
  action: ActionNode,
};

// --- INITIAL STATE ---

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'trigger',
    position: { x: 50, y: 200 },
    data: { label: 'Daily Schedule (8:00 AM)', description: 'Cron: 0 8 * * *' },
  },
  {
    id: '2',
    type: 'ai',
    position: { x: 400, y: 100 },
    data: { label: 'Perplexity Search', prompt: 'Find top AI news today.', icon: <Search className="w-4 h-4 text-teal-500" /> },
  },
  {
    id: '3',
    type: 'ai',
    position: { x: 400, y: 300 },
    data: { label: 'Claude 3.5 Summarize', prompt: 'Condense into 3 key bullet points.', icon: <MessageSquare className="w-4 h-4 text-orange-400" /> },
  },
  {
    id: '4',
    type: 'action',
    position: { x: 750, y: 200 },
    data: { label: 'Post to Slack Channel', description: 'Webhook -> #engineering' },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 } },
  { id: 'e2-3', source: '2', target: '3', animated: true, style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 } },
  { id: 'e3-4', source: '3', target: '4', animated: true, style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 } },
];

export default function NeuralFlowsPage() {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const { toast } = useToast();

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  
  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 } }, eds)),
    []
  );

  const simulateRun = () => {
    toast({
      title: "Pipeline Execution Started",
      description: "Triggering Perplexity -> Claude -> Slack workflow...",
    });
  };

  const saveWorkflow = () => {
    toast({
      title: "Workflow Saved",
      description: "Your Neural Flow has been persisted.",
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] w-full relative">
      <div className="absolute top-6 left-6 z-10 animate-in fade-in slide-in-from-top-4">
        <h1 className="text-3xl font-black tracking-tighter flex items-center gap-2 text-foreground drop-shadow-sm">
          <Workflow className="h-8 w-8 text-primary" /> Neural Flows <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full uppercase tracking-widest ml-2">Beta</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm font-medium">Build automated AI pipelines with drag-and-drop nodes.</p>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        className="bg-background"
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={2} color="hsl(var(--muted-foreground)/0.2)" />
        <Controls className="bg-card border-border shadow-lg" />
        
        <Panel position="top-right" className="m-6 flex gap-3">
            <Button variant="outline" className="shadow-sm" onClick={saveWorkflow}>
                <Save className="h-4 w-4 mr-2" /> Save Flow
            </Button>
            <Button className="shadow-md font-bold" onClick={simulateRun}>
                <Play className="h-4 w-4 mr-2" /> Run Pipeline
            </Button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
