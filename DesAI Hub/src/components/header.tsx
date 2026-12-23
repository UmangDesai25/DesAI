
'use client';

import Link from "next/link"
import { ThemeToggle } from "./theme-toggle"
import { Button } from "./ui/button"
import { cn } from "@/lib/utils"
import UserNav from "./user-nav"
import { BrainCircuit, Wand2, Users, CreditCard, Zap, ShieldCheck, Building2, UserCircle, Terminal, Layout, BarChart2, Store, Network } from "lucide-react"
import { useNeuralMode } from "./mode-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import SpecialistCreator from "./specialist-creator"
import { Plus } from "lucide-react"
import { SandboxToggle } from "./ui/sandbox-toggle"

export default function Header() {
  const { mode, setMode } = useNeuralMode();
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);

  return (
    <header className={cn(
        "sticky top-0 z-50 w-full border-b-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 h-16 transition-colors duration-500",
        mode === 'fast' ? "border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.1)]" : "border-primary/10"
    )}>
      <div className="container flex h-full max-w-screen-2xl items-center px-4">
        <Link href="/" aria-label="DesAI Home" className="mr-8 flex items-center space-x-2 shrink-0">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 160 50"
                className="h-10 w-auto"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="logoGradient" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor={mode === 'fast' ? "#eab308" : "#2563eb"} />
                        <stop offset="100%" stopColor={mode === 'fast' ? "#ca8a04" : "#3b82f6"} />
                    </linearGradient>
                </defs>
                <text
                    x="50%"
                    y="25"
                    style={{ fontFamily: 'sans-serif' }}
                    fontSize="28"
                    fontWeight="bold"
                    fill="url(#logoGradient)"
                    textAnchor="middle"
                >
                    DesAI
                </text>
                <text
                    x="50%"
                    y="42"
                    style={{ fontFamily: 'sans-serif' }}
                    fontSize="8"
                    fill="currentColor"
                    className="fill-foreground"
                    textAnchor="middle"
                >
                    we making developers
                </text>
            </svg>
        </Link>

        {/* Workspace Switcher */}
        <div className="hidden lg:block mr-2 ml-4 shrink-0">
            <Select defaultValue="personal">
                <SelectTrigger className="h-8 text-xs font-bold bg-muted/50 border-primary/10 w-[140px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="personal">
                        <div className="flex items-center gap-2 font-medium"><UserCircle className="h-3 w-3" /> Personal Space</div>
                    </SelectItem>
                    <SelectItem value="team">
                        <div className="flex items-center gap-2 text-primary font-bold"><Building2 className="h-3 w-3" /> Neural Team</div>
                    </SelectItem>
                </SelectContent>
            </Select>
        </div>
        
        {/* Assemble Agent Button (Quick Action) */}
        <div className="hidden sm:flex ml-4 gap-3 items-center">
            <Link href="/machine-hub" className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest">
              <Network className="h-3 w-3" />
              Machine Hub
            </Link>
            <SandboxToggle label="SANDBOX MODE" defaultChecked={false} />
            <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsCreatorOpen(true)}
                className="font-black text-[10px] uppercase tracking-widest gap-2 border-primary/20 bg-primary/5 hover:bg-primary/10 rounded-full h-8 px-4"
            >
                <Plus className="h-3 w-3" />
                Assemble Agent
            </Button>
        </div>

        <div className="flex flex-1 items-center justify-end gap-4">
            {/* Global Neural Mode Toggle */}
            <div className="hidden md:flex bg-muted p-1 rounded-full border border-primary/10 shadow-inner mr-2">
                <button 
                    onClick={() => setMode('expert')}
                    className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all",
                        mode === 'expert' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    <BrainCircuit className="h-3 w-3" />
                    Expert
                </button>
                <button 
                    onClick={() => setMode('fast')}
                    className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all",
                        mode === 'fast' ? "bg-yellow-500 text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    <Zap className="h-3 w-3 fill-current" />
                    Fast
                </button>
                <button 
                    onClick={() => setMode('trust')}
                    className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all",
                        mode === 'trust' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                  <ShieldCheck className="h-3 w-3" />
                  Trust
                </button>
            </div>

            <div className="flex items-center gap-3">
                <UserNav />
                <ThemeToggle />
            </div>
        </div>
      </div>
      
      {isCreatorOpen && <SpecialistCreator onClose={() => setIsCreatorOpen(false)} />}
    </header>
  )
}
