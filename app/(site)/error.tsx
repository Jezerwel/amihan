'use client';

import { SiteShell } from '@/components/SiteShell';
import { site } from '@/lib/site';

// what a guest sees when a page fails, e.g. when the free nights cannot be read: a way to try again and a way to reach us
export default function SiteError({ retry }: { error: Error; retry: () => void }) {
  return (
    <SiteShell>
      <div className="wrap sorry" role="alert">
        <h1>We could not open this page</h1>
        <p>Please try again in a moment, or email us at <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.</p>
        <button type="button" className="btn" onClick={() => retry()}>Try again</button>
      </div>
    </SiteShell>
  );
}
