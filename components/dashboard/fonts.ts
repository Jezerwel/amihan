import { Geist, Geist_Mono } from 'next/font/google';

// The dashboard's faces: Geist for the work, Geist Mono for figures, dates and references. The layout sets them on the
// page root as --dash-sans and --dash-mono, so a dialog or toast outside the layout gets them too.
const sans = Geist({ subsets: ['latin'], display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], display: 'swap' });

export const dashFaces = `:root:has(.dash-ui){--dash-sans:${sans.style.fontFamily};--dash-mono:${mono.style.fontFamily}}`;
