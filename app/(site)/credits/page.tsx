import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import credits from '@/public/assets/img/credits.json';

export const metadata: Metadata = { title: 'Photo credits | Amihan', alternates: { canonical: '/credits' } };

export default function CreditsPage() {
  return (
    <SiteShell back={{ href: '/', label: 'Home' }}>
      <article className="wrap prose">
        <h1>Photo credits</h1>
        <p>These photographs come from Wikimedia Commons. We resized them and cropped some.</p>
        <ul>
          {credits.photos.map((p) => (
            <li key={p.id}><a href={p.page}>{p.alt}</a> by {p.by}, <a href={p.licenceUrl}>{p.licence}</a></li>
          ))}
        </ul>
      </article>
    </SiteShell>
  );
}
