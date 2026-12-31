// The frame of every public page: the logo, the links, the page, and the footer.
import type { ReactNode } from 'react';
import { FadePhotos } from '@/components/places';
import { CarrySearch, SearchLink } from '@/components/SearchLink';
import { directChannelOn, site } from '@/lib/site';

export function SiteShell({ children, home = false, back = { href: '/', label: 'All places' } }: {
  children: ReactNode; home?: boolean; back?: { href: string; label: string };
}) {
  return (
    <div className={home ? 'page page--home' : 'page'}>
      <FadePhotos />
      <a className="skip" href="#top">Skip to content</a>
      <header className="top">
        <div className="wrap top__bar">
          <a href="/" className="top__logo" aria-label={`${site.name}, home`}>
            <img src="/assets/brand/amihan-lockup.svg" alt="" width={170} height={52} />
          </a>
          <nav aria-label="Main" className="top__nav">
            {home ? <><a href="#places">Places</a><a href="#booking">How to book</a></> : <SearchLink href={back.href}>{back.label}</SearchLink>}
          </nav>
        </div>
      </header>
      <main id="top" tabIndex={-1}>{children}</main>
      <footer className="foot">
        <div className="wrap foot__in">
          <div className="foot__brand">
            <img src="/assets/brand/amihan-logo-white.svg" alt="" width={160} height={162} />
            <p className="foot__tagline">{site.tagline}</p>
          </div>
          <ul>
            <li><a href="/about">About</a></li>
            <li><a href="/house-rules">House rules</a></li>
            {directChannelOn && <li><a href="/cancellation">Cancellation</a></li>}
            {directChannelOn && <li><a href="/privacy">Privacy</a></li>}
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href="/credits">Photo credits</a></li>
          </ul>
          <p>&copy; 2026 {site.name}</p>
        </div>
      </footer>
      {!home && <CarrySearch />}
    </div>
  );
}
