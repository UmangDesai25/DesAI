
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { BackendClientProvider } from '@/lib/sdk/client-provider';
import { ModeProvider } from '@/components/mode-context';
import { HubShell } from '@/components/hub-shell';
import MobileNav from '@/components/mobile-nav';
import ClientShell from '@/components/client-shell';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'DesAI Hub | Multi-Agent Logic Architect',
  description: 'The central hub for high-trust AI systems and autonomous project verification.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'DesAI Hub',
  },
  formatDetection: { telephone: false },
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/icon-192x192.png',
  },
};

export const viewport = {
  themeColor: '#09090b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import { NeuralGlow } from '@/components/layout/neural-glow';
import { NeuralBackground } from '@/components/layout/neural-background';

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="overflow-x-hidden no-scrollbar">
      <body className={cn('min-h-screen bg-zinc-950 font-sans antialiased selection:bg-primary/20', inter.variable)}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <BackendClientProvider>
            <ModeProvider>
              <NeuralBackground />
              <NeuralGlow />
              <ClientShell>
                <HubShell>
                  <main className="flex-grow pb-16 md:pb-0">{children}</main>
                </HubShell>
                <MobileNav />
              </ClientShell>
              <Toaster />
            </ModeProvider>
          </BackendClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
