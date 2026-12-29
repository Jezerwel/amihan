// A link that takes the search in this page's address with it: from a place to its request page, or back to the places.
// The place pages are built ahead, so only the browser knows the search. A small script in the page itself writes it
// into the links, because a guest can tap one before the page's own code has arrived.
import { type ReactNode } from 'react';

const carry = `(() => {
  const q = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => ['in', 'out', 'guests', 'where'].includes(k)));
  if (String(q)) for (const a of document.querySelectorAll('a[data-carry]')) a.setAttribute('href', a.getAttribute('href') + '?' + q);
})()`;

export const SearchLink = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) =>
  <a className={className} href={href} data-carry="" suppressHydrationWarning>{children}</a>;

/** once per page, after its links */
export const CarrySearch = () => <script dangerouslySetInnerHTML={{ __html: carry }} />;
