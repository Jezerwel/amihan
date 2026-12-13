import type { Metadata, Viewport } from 'next';
import { Suspense, type ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Toaster } from 'sonner';
import { IconExternalLink, IconLogout } from '@tabler/icons-react';
import { destinations, directChannelOn } from '@/lib/site';
import { requireStaff } from '@/lib/server/staff';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Crumb, PlaceNav, SideNav, TabBar } from '@/components/dashboard/DashboardNav';
import { dashFaces } from '@/components/dashboard/fonts';
import { signOutAction } from './actions';
import '@/components/dashboard/tailwind.css';

export const metadata: Metadata = { title: 'Dashboard | Amihan', robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };

function Emblem() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/assets/brand/amihan-emblem.svg" alt="" width={24} height={24} className="size-6" />;
}

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!directChannelOn) notFound();
  const staff = await requireStaff();
  const places = destinations.map((p) => ({ slug: p.slug, name: p.name }));
  const signOut = (
    <form action={signOutAction}>
      <Button type="submit" variant="ghost" size="icon" className="size-8" aria-label="Sign out" title="Sign out"><IconLogout /></Button>
    </form>
  );

  return (
    <>
      <style>{dashFaces}</style>
      <div className="dash-ui bg-background text-foreground flex min-h-dvh font-sans antialiased">
        <aside className="bg-sidebar text-sidebar-foreground sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r lg:flex">
          <a href="/dashboard" className="flex h-14 items-center gap-2 px-4" aria-label="Amihan Dashboard">
            <Emblem />
            <span className="font-semibold">Amihan</span>
            <Badge variant="outline" className="text-muted-foreground ml-auto font-normal">Staff</Badge>
          </a>
          <SideNav />
          <Separator className="mx-4 w-auto" />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Suspense><PlaceNav places={places} first={destinations[0].slug} /></Suspense>
          </div>
          <div className="flex items-center gap-2 border-t p-3">
            <Avatar><AvatarFallback>{staff.email.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-medium">Signed in</span>
              <span className="text-muted-foreground truncate text-xs" title={staff.email}>{staff.email}</span>
            </div>
            <div className="ml-auto">{signOut}</div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-20 flex h-[calc(3.5rem+env(safe-area-inset-top,0px))] items-center gap-3 border-b px-4 pt-[env(safe-area-inset-top,0px)] backdrop-blur lg:px-6">
            <a href="/dashboard" className="lg:hidden" aria-label="Amihan Dashboard"><Emblem /></a>
            <Separator orientation="vertical" className="h-4 lg:hidden" />
            <Crumb />
            <div className="ml-auto flex items-center gap-1">
              <a href="/" target="_blank" rel="noopener" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'text-muted-foreground' })}>
                <IconExternalLink /><span className="hidden sm:inline">Open site</span>
              </a>
              <div className="lg:hidden">{signOut}</div>
            </div>
          </header>
          <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:p-6">{children}</main>
        </div>
        <TabBar />
      </div>
      <Toaster position="top-center" toastOptions={{ style: { fontFamily: 'var(--dash-sans), system-ui, sans-serif' } }} />
    </>
  );
}
