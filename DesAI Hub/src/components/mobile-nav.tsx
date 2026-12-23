
'use client';

/**
 * @fileOverview Mobile-specific Bottom Navigation Bar (Thumb-friendly UX).
 * Features core neural mode toggles and primary app routing.
 */

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, Zap, Wand2, Users, Layout } from 'lucide-react';
import { useNeuralMode } from './mode-context';

export default function MobileNav() {
  const pathname = usePathname();
  const { mode } = useNeuralMode();

  const navItems = [
    { icon: Home, label: 'Hub', href: '/' },
    { icon: Wand2, label: 'Builder', href: '/builder' },
    { icon: mode === 'fast' ? Zap : Layout, label: mode === 'fast' ? 'Fast' : 'Trust', href: mode === 'fast' ? '/fast-mode' : '/canvas' },
    { icon: Users, label: 'Community', href: '/community' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 block md:hidden bg-background/80 border-t border-primary/10 backdrop-blur-xl dark:bg-zinc-950/80 px-4 pb-safe">
      <div className="flex h-16 items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 transition-all duration-300 relative px-4 py-2",
                isActive ? "text-primary scale-110" : "text-muted-foreground hover:scale-105"
              )}
            >
              {isActive && (
                <div className="absolute -top-1 w-1 h-1 bg-primary rounded-full animate-pulse shadow-[0_0_10px_#2563eb]" />
              )}
              <Icon className={cn(
                "h-5 w-5",
                isActive && mode === 'fast' && "text-yellow-500",
                isActive && mode === 'trust' && "text-primary"
              )} />
              <span className="text-[10px] font-bold tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
