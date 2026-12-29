import type { Metadata, Viewport } from 'next';
import { Suspense, type ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Toaster } from 'sonner';
import { IconExternalLink, IconLogout } from '@tabler/icons-react';
import { destinations, directChannelOn } from '@/lib/site';
import { requireStaff } from '@/lib/server/staff';
import { Button, buttonVariants } from '@/components/ui/button';
import { SideNav, TabBar } from '@/components/dashboard/DashboardNav';
import { dashFaces } from '@/components/dashboard/fonts';
import { whereOf } from '@/components/places';
import { signOutAction } from './actions';
import '@/components/dashboard/tailwind.css';

export const metadata: Metadata = { title: 'Dashboard | Amihan', robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: '#013160', colorScheme: 'light' };

function Emblem() {
  return <img src="/assets/brand/amihan-emblem-white.svg" alt="" width={24} height={24} className="size-6 object-contain" />;
}

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!directChannelOn) notFound();
  const staff = await requireStaff();
  const places = destinations.map((p) => ({ slug: p.slug, where: whereOf(p) }));
  const signOut = (
    <form action={signOutAction}>
      <Button type="submit" variant="ghost" size="icon" aria-label="Sign out" title="Sign out"><IconLogout /></Button>
    </form>
  );

  const openSite = (
    <a href="/" target="_blank" rel="noopener" className={buttonVariants({ variant: 'ghost', size: 'icon' })} aria-label="Open the site" title="Open the site"><IconExternalLink /></a>
  );

  return (
    <>
      <style>{dashFaces}</style>
      <div className="dash-ui bg-background text-foreground flex min-h-dvh font-sans antialiased">
        <aside className="bg-sidebar text-sidebar-foreground sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r lg:flex">
          <a href="/dashboard" className="flex h-14 items-center gap-2 px-4" aria-label="Amihan Dashboard">
            <Emblem />
            <span className="font-semibold">Amihan</span>
          </a>
          <Suspense><SideNav places={places} /></Suspense>
          <div className="flex items-center border-t py-2 pr-2 pl-4">
            <span className="min-w-0 truncate text-sm" title={staff.email}>{staff.email}</span>
            <div className="ml-auto flex">{openSite}{signOut}</div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* a phone has no sidebar: the same two links sit at the top of the page and scroll away with it */}
          <header className="bg-sidebar text-sidebar-foreground flex h-[calc(3.5rem+env(safe-area-inset-top,0px))] items-center border-b pt-[env(safe-area-inset-top,0px)] pr-2 pl-4 lg:hidden">
            <a href="/dashboard" className="flex h-11 items-center gap-2" aria-label="Amihan Dashboard"><Emblem /><span className="font-semibold">Amihan</span></a>
            <div className="ml-auto flex">{openSite}{signOut}</div>
          </header>
          <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:px-6 lg:py-8">{children}</main>
        </div>
        <TabBar />
      </div>
      <Toaster position="top-center" toastOptions={{ style: { fontFamily: 'var(--dash-sans), system-ui, sans-serif' } }} />
    </>
  );
}
