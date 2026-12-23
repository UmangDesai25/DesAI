'use client';

import { usePathname } from 'next/navigation';
import Header from './header';
import SearchBar from './search-bar';
import CircularMenu from './circular-menu';
import { CommandMenu } from './command-menu';
import Sidebar from './sidebar';

export function HubShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWishlist = pathname === '/wishlist' || pathname.startsWith('/wishlist/');

  if (isWishlist) {
    return <div className="flex-1">{children}</div>;
  }

  return (
    <div className="flex min-h-screen relative">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 pb-24 md:pb-28">{children}</main>
        <SearchBar />
        <CircularMenu />
        <CommandMenu />
      </div>
    </div>
  );
}
