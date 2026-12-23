'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Wand2, 
  BrainCircuit, 
  Zap, 
  Users, 
  CreditCard, 
  Layout, 
  Terminal, 
  Store, 
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Home,
  ShieldCheck
} from 'lucide-react';
import { useNeuralMode } from './mode-context';
import { TiltCard } from './spatial/tilt-card';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

function MagneticItem({ children }: { children: React.ReactNode }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150 };
  const mouseX = useSpring(x, springConfig);
  const mouseY = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;
    
    // Magnet pull range
    x.set(distanceX * 0.3);
    y.set(distanceY * 0.3);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: mouseX, y: mouseY }}
    >
      {children}
    </motion.div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { mode } = useNeuralMode();
  const [isCollapsed, setIsCollapsed] = useState(true);

  const navItems = [
    { icon: Home, label: 'Hub', href: '/' },
    { icon: Wand2, label: 'Builder', href: '/builder' },
    { 
      icon: mode === 'trust' ? ShieldCheck : (mode === 'expert' ? BrainCircuit : Zap), 
      label: mode === 'trust' ? 'Neural Trust' : (mode === 'expert' ? 'Expert Chain' : 'Specialists'), 
      href: mode === 'trust' ? '/trust' : (mode === 'expert' ? '/custom-loop' : '/fast-mode') 
    },
    { icon: Users, label: 'Community', href: '/community' },
    { icon: CreditCard, label: 'Pricing', href: '/pricing' },
    { icon: Layout, label: 'Canvas', href: '/canvas' },
    { icon: Terminal, label: 'API Portal', href: '/developer' },
    { icon: Store, label: 'Marketplace', href: '/marketplace' },
    { icon: BarChart2, label: 'Analytics', href: '/analytics' },
  ];

  return (
    <aside 
      className={cn(
        "hidden md:flex flex-col sticky top-0 h-screen border-r border-white/5 bg-zinc-950/40 backdrop-blur-3xl transition-all z-40 group relative",
        isCollapsed ? "w-20" : "w-64"
      )}
      style={{ 
        transition: "width 0.5s cubic-bezier(0.4, 0, 0.2, 1)" // Custom ease for sidebar
      }}
    >
      {/* Toggle Button */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-24 w-6 h-6 rounded-full bg-primary border border-white/10 flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform cursor-pointer z-50"
      >
        {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>

      <div className={cn(
        "flex flex-col h-full py-8 overflow-y-auto no-scrollbar overscroll-contain",
        isCollapsed ? "px-2" : "px-4"
      )}>

        {/* Neural Branding (Mini) */}
        <div className="mb-12 flex justify-center">
            <MagneticItem>
                <div className={cn(
                    "w-10 h-10 rounded-2xl flex items-center justify-center bg-gradient-to-br from-primary to-blue-600 shadow-lg shadow-primary/20",
                    mode === 'fast' && "from-yellow-400 to-orange-500"
                )}>
                    <ShieldCheck className="h-6 w-6 text-white" />
                </div>
            </MagneticItem>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <TooltipProvider key={item.href} delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href={item.href} className="block w-full">
                      <MagneticItem>
                        <TiltCard depth={5} className={cn(
                            "relative group/item flex items-center transition-all duration-300 rounded-2xl",
                            isCollapsed ? "justify-center p-2.5" : "gap-4 p-3 justify-start",
                            isActive ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.1)]" : "text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent"
                        )}>
                            <div className={cn(
                                "p-1.5 rounded-xl transition-all duration-300 shrink-0",
                                isActive ? "bg-primary text-white shadow-lg shadow-primary/40 animate-neural-pulse" : "group-hover/item:text-primary"
                            )}>
                            <Icon className="h-4 w-4" />
                            </div>
                            
                            {!isCollapsed && (
                            <motion.span 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                className="text-[11px] font-black uppercase tracking-widest whitespace-nowrap overflow-hidden"
                            >
                                {item.label}
                            </motion.span>
                            )}
                        </TiltCard>
                      </MagneticItem>
                    </Link>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right" sideOffset={20} className="bg-zinc-900 border-white/10 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 shadow-2xl">
                        {item.label}
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </nav>

        {/* Footer Meta */}
        {!isCollapsed && (
            <div className="pt-8 border-t border-white/5">
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-600 text-center">
                    DesAI Operating System v2.0
                </p>
            </div>
        )}
      </div>
    </aside>
  );
}
