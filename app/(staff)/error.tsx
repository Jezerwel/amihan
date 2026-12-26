'use client';

import { Button } from '@/components/ui/button';
import { dashFaces } from '@/components/dashboard/fonts';
import '@/components/dashboard/tailwind.css';

// what Staff see when a Dashboard screen fails, e.g. when the database cannot be reached
export default function StaffError({ retry }: { error: Error; retry: () => void }) {
  return (
    <>
      <style>{dashFaces}</style>
      <main className="dash-ui bg-background text-foreground grid min-h-dvh place-content-center justify-items-start gap-4 p-4 font-sans" role="alert">
        <h1 className="text-2xl font-semibold">The Dashboard could not load</h1>
        <p>Check your connection and try again.</p>
        <Button onClick={() => retry()}>Try again</Button>
      </main>
    </>
  );
}
