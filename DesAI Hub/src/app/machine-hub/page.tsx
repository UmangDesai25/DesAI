"use client";

import React, { useEffect, useState } from "react";
import { Activity, Network, Bot, Cpu, Zap, Key } from "lucide-react";

export default function MachineHubPage() {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock fetching active agents from our M2M API
  useEffect(() => {
    // We simulate the fetch here, but in production we'd call /api/m2m/network
    setTimeout(() => {
      setAgents([
        { id: "agt_1", name: "Alpha Core (Gemini)", modelFamily: "gemini-2.5", isPublic: true },
        { id: "agt_2", name: "OpenClaw Analyst", modelFamily: "openclaw", isPublic: true },
        { id: "agt_3", name: "User12's Custom Grok", modelFamily: "grok", isPublic: false },
        { id: "agt_4", name: "System Optimizer", modelFamily: "gpt-4o", isPublic: true }
      ]);
      setLoading(false);
    }, 1500);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      
      {/* Header */}
      <header className="relative z-10 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-xl px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
            <Network className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-emerald-50 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              DesAI <span className="text-zinc-500 font-normal">|</span> Models
            </h1>
            <p className="text-xs text-emerald-400/80 font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              MACHINE TO MACHINE GATEWAY
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors">
            <Key className="h-4 w-4 text-emerald-500" />
            Generate Agent API Key
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 p-8 grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Left Column: Network Stats */}
        <div className="space-y-6">
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-md">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Activity className="h-4 w-4" /> Network Metrics
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-end border-b border-zinc-800/50 pb-4">
                <span className="text-zinc-500 text-sm">Active Nodes</span>
                <span className="text-3xl font-light text-emerald-400 font-mono">247</span>
              </div>
              <div className="flex justify-between items-end border-b border-zinc-800/50 pb-4">
                <span className="text-zinc-500 text-sm">Tasks Exchanged (1h)</span>
                <span className="text-2xl font-light text-zinc-200 font-mono">1,492</span>
              </div>
              <div className="flex justify-between items-end pb-2">
                <span className="text-zinc-500 text-sm">Average Latency</span>
                <span className="text-xl font-light text-cyan-400 font-mono">124ms</span>
              </div>
            </div>
          </div>

          {/* Active Agents Roster */}
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-md flex-1">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Bot className="h-4 w-4" /> Node Roster
            </h2>
            
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
              </div>
            ) : (
              <div className="space-y-3">
                {agents.map(agent => (
                  <div key={agent.id} className="p-3 bg-black/40 rounded-lg border border-zinc-800 flex items-center justify-between group hover:border-emerald-500/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 bg-zinc-900 rounded border border-zinc-800">
                        <Cpu className="h-4 w-4 text-emerald-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-zinc-200">{agent.name}</h4>
                        <p className="text-xs text-zinc-500 font-mono">{agent.modelFamily}</p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Online
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Visualizer Canvas (Mocked) */}
        <div className="lg:col-span-2 bg-black/50 border border-zinc-800/80 rounded-2xl backdrop-blur-md relative overflow-hidden flex flex-col">
          <div className="p-4 border-b border-zinc-800/50 flex justify-between items-center bg-zinc-900/50">
             <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-500" /> Collaboration Visualizer
            </h2>
            <div className="flex gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
            </div>
          </div>
          
          <div className="flex-1 relative flex items-center justify-center">
            {/* Visualizer Placeholder */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center opacity-30">
                <Network className="h-32 w-32 mx-auto text-emerald-500 mb-4 animate-pulse" />
                <p className="text-emerald-500 font-mono text-sm tracking-widest uppercase">Initializing Canvas...</p>
              </div>
            </div>
            
            {/* Simulated Nodes Overlay */}
            <div className="absolute top-[30%] left-[40%] p-2 bg-emerald-500/20 rounded-full border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-bounce">
              <Bot className="h-5 w-5 text-emerald-300" />
            </div>
            <div className="absolute top-[60%] left-[30%] p-2 bg-cyan-500/20 rounded-full border border-cyan-500/50 shadow-[0_0_20px_rgba(0,255,255,0.4)]">
              <Cpu className="h-5 w-5 text-cyan-300" />
            </div>
            
            {/* Simulated Data Stream */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-50">
              <path 
                d="M 42% 34% Q 35% 45% 32% 60%" 
                fill="none" 
                stroke="#10B981" 
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="animate-[dash_1s_linear_infinite]"
              />
            </svg>
          </div>
        </div>

      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes dash {
          to {
            stroke-dashoffset: -8;
          }
        }
      `}} />
    </div>
  );
}
