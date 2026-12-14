import { text } from '@/components/fonts';

// The dashboard uses the site's text face (Albert Sans) for everything, with tabular numbers for figures. The layout
// sets it on the page root as --dash-sans, so a dialog or toast outside the layout gets it too.
export const dashFaces = `:root:has(.dash-ui){--dash-sans:${text.style.fontFamily}}`;
