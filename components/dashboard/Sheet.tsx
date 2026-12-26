'use client';

// A confirm-and-write panel: a centred dialog with a mouse, a bottom sheet you can swipe away on a phone (Vaul).
import { useRef, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { useMatch } from '@/lib/use-match';
import { cn } from '@/lib/utils';

const overlay = 'dash-overlay fixed inset-0 z-50 bg-ink/50';
const title = 'text-lg leading-tight font-semibold';

export function Sheet({ open, onOpenChange, title: heading, children }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode;
}) {
  // the panels open from state, not from a Radix trigger, so closing has to give focus back to the button itself
  const opener = useRef<HTMLElement | null>(null);
  const focus = {
    onOpenAutoFocus: () => { opener.current = document.activeElement as HTMLElement | null; },
    onCloseAutoFocus: (e: Event) => { e.preventDefault(); opener.current?.focus(); },
  };
  const phone = useMatch('(max-width: 639px)');
  if (phone) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
        <Drawer.Portal>
          <Drawer.Overlay className={overlay} />
          <Drawer.Content {...focus} aria-describedby={undefined} className={cn(
            'dash-ui dash-drawer bg-background text-foreground fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col gap-4 overflow-auto overscroll-contain rounded-t-xl border-t px-6 outline-none',
            'pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]',
          )}>
            <div className="bg-muted mx-auto mt-3 h-1 w-12 shrink-0 rounded-full" aria-hidden />
            <Drawer.Title className={title}>{heading}</Drawer.Title>
            {children}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlay} />
        <Dialog.Content {...focus} aria-describedby={undefined} className={cn(
          'dash-ui dash-dialog bg-background text-foreground fixed top-1/2 left-1/2 z-50 grid w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 gap-4',
          'max-h-[calc(100dvh-3rem)] overflow-auto overscroll-contain rounded-lg border p-6 shadow-lg outline-none',
        )}>
          <Dialog.Title className={title}>{heading}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** the buttons at the foot of a panel: side by side with a mouse, full width and the main one lowest on a phone */
export function SheetActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:justify-end max-sm:[&>button]:h-11">{children}</div>;
}
