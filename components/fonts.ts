import { Figtree, Noto_Serif_Display } from 'next/font/google';

// the site's two faces (DESIGN.md): Noto Serif Display for headings and prices, Figtree for text. They stand in for the
// brand kit's TT Ramillas and Proxima Nova, which need a paid web licence; with one, swap the two faces here. next/font serves and preloads
// them from this site. display 'optional': if a face is not there within about 100 ms the page keeps the fallback for
// that visit, so text never rewraps (and moves the page) when a late font arrives. The next visit has it from cache.
export const display = Noto_Serif_Display({ subsets: ['latin', 'latin-ext'], weight: '500', variable: '--font-display', display: 'optional' });
export const text = Figtree({ subsets: ['latin', 'latin-ext'], variable: '--font-text', display: 'optional' });
