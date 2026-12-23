'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, DollarSign, Settings, HelpCircle, MessageSquareQuote, MessageSquarePlus, Info } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

const menuItems = [
  { href: '/how-it-works', icon: Info, label: 'Tour' },
  { href: '/pricing', icon: DollarSign, label: 'Pricing' },
  { href: '/settings', icon: Settings, label: 'Settings' },
  { href: '/suggest', icon: MessageSquarePlus, label: 'Suggest' },
  { href: '/faq', icon: MessageSquareQuote, label: 'FAQs' },
  { href: '/help', icon: HelpCircle, label: 'Help' },
];

export default function CircularMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <TooltipProvider>
      <div className="fixed bottom-28 right-4 z-50">
        <div className="relative flex items-center justify-center">
          {menuItems.map((item, index) => {
            const angle = -90 - (index * 24); // Spread items
            return (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>
                  <Link href={item.href} passHref>
                    <Button
                      asChild
                      size="icon"
                      className={cn(
                        'absolute h-12 w-12 rounded-full transition-all duration-300 ease-in-out border-2 border-black',
                        isOpen
                          ? 'opacity-100'
                          : 'opacity-0 scale-50',
                        'hover:bg-primary/90 hover:scale-110'
                      )}
                      style={ isOpen ? {
                        transform: `rotate(${angle}deg) translate(6rem) rotate(${-angle}deg) scale(1)`,
                      }: {
                        transform: 'scale(0.5)'
                      }}
                      aria-label={item.label}
                      onClick={() => setIsOpen(false)}
                    >
                        <item.icon className="h-8 w-8 text-primary-foreground" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="left">
                  <p>{item.label}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
          <Button
            onClick={() => setIsOpen(prev => !prev)}
            size="icon"
            className="relative h-16 w-16 rounded-full border-2 border-black"
            aria-expanded={isOpen}
            aria-label="Toggle menu"
          >
            <X
              className={cn(
                'absolute h-8 w-8 transition-transform duration-300',
                isOpen ? 'rotate-0 scale-100' : '-rotate-180 scale-0'
              )}
            />
            <Menu
              className={cn(
                'absolute h-8 w-8 transition-transform duration-300',
                isOpen ? 'rotate-180 scale-0' : 'rotate-0 scale-100'
              )}
            />
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
