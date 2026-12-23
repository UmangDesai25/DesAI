'use client';

import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { useRouter } from 'next/navigation';
import { 
    Search, Flame, Users, Grid, Settings, HelpCircle, User, Bot, Zap, 
    BrainCircuit, ArrowRightLeft, Workflow, Swords, Network, Terminal, 
    Layout, Keyboard, Hand, MousePointer2, Type, Move, Mic, Send, ShieldCheck
} from 'lucide-react';

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const navigateTo = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity" 
        onClick={() => setOpen(false)}
      />
      
      {/* Cmdk Dialog overlay */}
      <Command 
        className="relative z-50 flex w-full max-w-[600px] flex-col overflow-hidden rounded-xl border border-primary/10 bg-background/95 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex items-center border-b border-primary/10 px-3">
          <Search className="mr-2 h-5 w-5 shrink-0 text-muted-foreground" />
          <Command.Input 
            autoFocus
            className="flex h-14 w-full rounded-md bg-transparent py-3 text-lg outline-none placeholder:text-muted-foreground" 
            placeholder="Type a command or search..." 
          />
        </div>
        
        <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden p-2">
          <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
            No results found.
          </Command.Empty>

          <Command.Group heading="Navigation">
            <Command.Item 
              onSelect={() => navigateTo('/')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
            >
              <Grid className="mr-2 h-4 w-4" />
              <span>Dashboard / Home</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/community')}
              className="relative flex justify-between cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary"
            >
              <div className="flex items-center"><Users className="mr-2 h-4 w-4" /> Community</div>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/trust')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary"
            >
              <ShieldCheck className="mr-2 h-4 w-4" />
              <span>Neural Trust Network</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Ecosystem & Architecture" className="mt-2">
            <Command.Item 
              onSelect={() => navigateTo('/canvas')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors font-bold"
            >
              <Layout className="mr-2 h-4 w-4 text-blue-500" />
              <span>DesAI Canvas (Live Preview)</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/developer')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors font-bold"
            >
              <Terminal className="mr-2 h-4 w-4 text-emerald-500" />
              <span>Developer API Portal</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Advanced Tools & Automation" className="mt-2">
            <Command.Item 
              onSelect={() => navigateTo('/flows')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors font-bold"
            >
              <Workflow className="mr-2 h-4 w-4 text-emerald-500" />
              <span>Neural Flows (Pipelines)</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/arena')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors font-bold"
            >
              <Swords className="mr-2 h-4 w-4 text-orange-500" />
              <span>Blind Model Arena</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/studio')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors mt-1"
            >
              <ArrowRightLeft className="mr-2 h-4 w-4 text-primary" />
              <span>A/B Prompt Studio</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/memory')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors"
            >
              <Network className="mr-2 h-4 w-4 text-blue-500" />
              <span>Global Memory Stream</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/custom-loop')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors"
            >
              <BrainCircuit className="mr-2 h-4 w-4 text-purple-500" />
              <span>Expert Reasoning Chain</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Settings & Account" className="mt-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/50">
            <Command.Item 
              onSelect={() => navigateTo('/profile')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary"
            >
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/settings')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary"
            >
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </Command.Item>
            <Command.Item 
              onSelect={() => navigateTo('/help')}
              className="relative flex cursor-default select-none items-center rounded-sm px-2 py-2.5 text-sm outline-none aria-selected:bg-primary/10 aria-selected:text-primary"
            >
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>Help & FAQ</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Shortcuts & Gestures" className="mt-4 border-t border-primary/5 pt-2">
            <div className="px-2 py-2 grid grid-cols-2 gap-4">
                <div className="space-y-3">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                        <Keyboard className="h-3 w-3" /> Keyboard
                    </h4>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-[11px]">
                            <span className="text-muted-foreground">Command Menu</span>
                            <kbd className="px-1.5 py-0.5 rounded bg-muted text-[9px] font-mono border border-white/10 uppercase">Ctrl + K</kbd>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                            <span className="text-muted-foreground">Send Message</span>
                            <kbd className="px-1.5 py-0.5 rounded bg-muted text-[9px] font-mono border border-white/10 uppercase">Enter</kbd>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                            <span className="text-muted-foreground">Neural Search</span>
                            <kbd className="px-1.5 py-0.5 rounded bg-muted text-[9px] font-mono border border-white/10 uppercase">Ctrl + /</kbd>
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                        <Hand className="h-3 w-3" /> Hand Gestures
                    </h4>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-[11px]">
                            <span className="text-muted-foreground">Expert Specialist</span>
                            <span className="text-primary font-bold">Brain Scan / Bot</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                            <span className="text-muted-foreground">Neural Trust Network</span>
                            <span className="text-primary font-bold">Trust Trinity</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                            <span className="text-muted-foreground">Send Prompt</span>
                            <span className="text-primary font-bold">Hold Thumb Up</span>
                        </div>
                    </div>
                </div>
            </div>
          </Command.Group>

        </Command.List>
      </Command>
    </div>
  );
}
