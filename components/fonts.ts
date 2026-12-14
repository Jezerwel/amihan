import { Albert_Sans, Gloock } from 'next/font/google';

// the site's two faces (DESIGN.md): Gloock for headings and prices, Albert Sans for text. next/font serves and preloads
// them from this site. display 'optional': if a face is not there within about 100 ms the page keeps the fallback for
// that visit, so text never rewraps (and moves the page) when a late font arrives. The next visit has it from cache.
export const display = Gloock({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-display', display: 'optional' });
export const text = Albert_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-text', display: 'optional' });
