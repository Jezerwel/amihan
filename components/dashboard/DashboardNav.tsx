'use client';

// The Dashboard's three screens: a sidebar with a mouse (with each place's calendar under them), a tab bar at the thumb
// on a phone, and the screen's name in the header.
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { IconCalendarEvent, IconInbox, IconSettings } from '@tabler/icons-react';
import { cn } from '@/lib/utils';

const items = [
  { href: '/dashboard', label: 'Requests', Icon: IconInbox },
  { href: '/dashboard/calendar', label: 'Calendar', Icon: IconCalendarEvent },
  { href: '/dashboard/settings', label: 'Settings', Icon: IconSettings },
];

const isHere = (href: string, path: string) => (href === '/dashboard' ? path === href : path.startsWith(href));

export function SideNav() {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1 px-2 py-2" aria-label="Dashboard">
      {items.map(({ href, label, Icon }) => {
        const here = isHere(href, path);
        return (
          <Link key={href} href={href} aria-current={here ? 'page' : undefined} className={cn(
            'flex h-9 items-center gap-2 rounded-md px-2 text-sm transition-colors',
            here ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          )}>
            <Icon className="size-4" aria-hidden />{label}
          </Link>
        );
      })}
    </nav>
  );
}

/** each place's calendar; the open one is marked */
export function PlaceNav({ places, first }: { places: { slug: string; name: string }[]; first: string }) {
  const path = usePathname();
  const place = useSearchParams().get('place');
  const open = path.startsWith('/dashboard/calendar') ? (place ?? first) : null;
  return (
    <nav className="flex flex-col gap-1 px-2 py-3" aria-labelledby="dash-places">
      <span id="dash-places" className="text-muted-foreground px-2 pb-1 text-xs font-medium">Calendars</span>
      {places.map((p) => {
        const here = open === p.slug;
        return (
          <Link key={p.slug} href={`/dashboard/calendar?place=${p.slug}`} aria-current={here ? 'page' : undefined} className={cn(
            'flex h-8 items-center gap-2 rounded-md px-2 text-sm transition-colors',
            here ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          )}>
            <span className={cn('size-2 shrink-0 rounded-full', here ? 'bg-primary' : 'bg-border')} aria-hidden />
            <span className="truncate" title={p.name}>{p.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function TabBar() {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className={cn(
      'bg-background/95 supports-[backdrop-filter]:bg-background/80 fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t backdrop-blur lg:hidden',
      'pb-[env(safe-area-inset-bottom,0px)]',
    )}>
      {items.map(({ href, label, Icon }) => {
        const here = isHere(href, path);
        return (
          <Link key={href} href={href} aria-current={here ? 'page' : undefined} className={cn(
            'flex min-h-14 flex-col items-center justify-center gap-1 text-xs [-webkit-tap-highlight-color:transparent]',
            here ? 'text-primary font-medium' : 'text-muted-foreground',
          )}>
            <Icon className="size-5" aria-hidden />{label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Crumb() {
  const path = usePathname();
  const here = items.find(({ href }) => isHere(href, path))?.label ?? 'Dashboard';
  return (
    <p className="text-muted-foreground flex items-center gap-2 text-sm">
      <span className="hidden sm:inline">Dashboard</span><span className="hidden sm:inline" aria-hidden>/</span>
      <span className="text-foreground font-medium">{here}</span>
    </p>
  );
}
