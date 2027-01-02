'use client';

// The Dashboard's three screens: a sidebar on a wide screen, a tab bar at the thumb on a phone.
import { Fragment } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { IconCalendarEvent, IconInbox, IconSettings } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { NavLink } from './LoadingBar';

const items = [
  { href: '/dashboard', label: 'Requests', Icon: IconInbox },
  { href: '/dashboard/calendar', label: 'Calendar', Icon: IconCalendarEvent },
  { href: '/dashboard/settings', label: 'Settings', Icon: IconSettings },
];

const isHere = (href: string, path: string) => (href === '/dashboard' ? path === href : path.startsWith(href));

const row = (here: boolean) => cn(
  'flex h-9 items-center gap-2 rounded-md px-2 text-sm transition-colors',
  here ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
);

/** the three screens, with each place's calendar under Calendar */
export function SideNav({ places }: { places: { slug: string; where: string }[] }) {
  const path = usePathname();
  const place = useSearchParams().get('place') ?? places[0].slug;
  return (
    <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 py-2" aria-label="Dashboard">
      {items.map(({ href, label, Icon }) => {
        const here = isHere(href, path);
        const nested = href === '/dashboard/calendar';
        return (
          <Fragment key={href}>
            {/* on a calendar the marked row is the place's own */}
            <NavLink href={href} aria-current={here && !nested ? 'page' : undefined} className={cn(row(here && !nested), here && 'font-medium')}>
              <Icon className="size-4" aria-hidden />{label}
            </NavLink>
            {nested && places.map((p) => {
              const open = here && place === p.slug;
              return (
                <NavLink key={p.slug} href={`/dashboard/calendar?place=${p.slug}`} aria-current={open ? 'page' : undefined} className={cn(row(open), 'pl-8')}>
                  {p.where}
                </NavLink>
              );
            })}
          </Fragment>
        );
      })}
    </nav>
  );
}

export function TabBar() {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className={cn(
      'bg-background fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t lg:hidden',
      'pb-[env(safe-area-inset-bottom,0px)]',
    )}>
      {items.map(({ href, label, Icon }) => {
        const here = isHere(href, path);
        return (
          <NavLink key={href} href={href} aria-current={here ? 'page' : undefined} className={cn(
            'flex min-h-14 flex-col items-center justify-center gap-1 text-xs touch-manipulation select-none active:bg-accent [-webkit-tap-highlight-color:transparent]',
            here ? 'text-primary font-medium' : 'text-muted-foreground',
          )}>
            <Icon className="size-5" aria-hidden />{label}
          </NavLink>
        );
      })}
    </nav>
  );
}
