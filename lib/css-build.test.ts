import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { transform } from 'lightningcss';
import { describe, expect, it } from 'vitest';

/** every stylesheet the app imports (public/ holds the kit's plain files, which the build does not touch) */
const sheets = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sheets(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : []);

describe.each(['components', 'app'].flatMap(sheets))('%s', (file) => {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

  // Next's CSS minifier drops both declarations when `backdrop-filter` comes before `-webkit-backdrop-filter`, so a
  // bar meant to blur what scrolls under it shipped with no blur at all. Write the prefixed one first.
  it('writes -webkit-backdrop-filter before backdrop-filter', () => {
    expect(css).not.toMatch(/(?<!-webkit-)backdrop-filter:[^;]+;\s*-webkit-backdrop-filter/);
  });

  // a rule with no class name passed `next build` but made every Dashboard page answer 500 under `next dev`
  it('is valid CSS', () => {
    expect(() => transform({ filename: file, code: Buffer.from(css) })).not.toThrow();
  });

  it('has no gradients and no shadows (DESIGN.md)', () => {
    expect(css).not.toMatch(/gradient\(|box-shadow:\s*(?!none)/);
  });

  // `ch` follows the web font, so text moves when the font arrives
  it('measures widths in px, not ch (DESIGN.md, Layout shifts)', () => {
    expect(css).not.toMatch(/[\d.]ch\b/);
  });
});

describe('contrast (DESIGN.md)', () => {
  type Rgb = number[];
  const tokensOf = (file: string) => {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const root = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')));
    return { css, tokens: Object.fromEntries([...root.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])) };
  };
  const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const times = (m: number[][], v: number[]) => m.map((r) => r.reduce((t, x, i) => t + x * v[i], 0));
  const toLms = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]];
  const fromLms = [[4.0767416621, -3.3077115913, 0.2309699292], [-1.2684380046, 2.6097574011, -0.3413193965], [-0.0041960863, -0.7034186147, 1.7076147010]];

  /** a token as linear RGB: a hex colour, another token, or color-mix(in oklab, a n%, b) */
  function colour(tokens: Record<string, string>, value: string): Rgb {
    const name = value.match(/^var\(--([\w-]+)\)$/)?.[1];
    if (name) return colour(tokens, tokens[name] ?? `missing --${name}`);
    const hex = value.match(/^#([0-9a-f]{6})$/i)?.[1];
    if (hex) return [0, 2, 4].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
    const mix = value.match(/^color-mix\(in oklab, (\S+) (\d+)%, (\S+)\)$/);
    if (!mix) throw new Error(`cannot read the colour "${value}"`);
    const [a, b] = [mix[1], mix[3]].map((v) => times(toLms, colour(tokens, v)).map(Math.cbrt)); // Oklab is linear in these
    return times(fromLms, a.map((x, i) => (x * +mix[2] + b[i] * (100 - +mix[2])) / 100).map((x) => x ** 3));
  }
  const luminance = (c: Rgb) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const ratio = (tokens: Record<string, string>, a: string, b: string) => {
    const [hi, lo] = [a, b].map((n) => luminance(colour(tokens, `var(--${n})`))).sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  const site = tokensOf('app/(site)/site.css');
  const dash = tokensOf('components/dashboard/tailwind.css');
  const fieldLine = site.css.match(/\.book textarea \{[^}]*?border: 1px solid var\(--([\w-]+)\)/)?.[1] ?? 'no field border found';

  it.each([
    ...['ground', 'ivory'].flatMap((on) => [...['ink', 'muted', 'action', 'navy', 'error'].map((c) => ['site', c, on, 4.5] as const), ['site', fieldLine, on, 3] as const]),
    ['site', 'ground', 'action', 4.5], ['site', 'ground', 'navy', 4.5], ['site', 'error', 'taken', 4.5],
    ...['background', 'card'].flatMap((on) => [...['foreground', 'muted-foreground', 'primary', 'destructive'].map((c) => ['dashboard', c, on, 4.5] as const), ['dashboard', 'input', on, 3] as const]),
    ['dashboard', 'primary-foreground', 'primary', 4.5], ['dashboard', 'sidebar-foreground', 'sidebar', 4.5],
  ] as const)('%s: %s on %s is at least %s:1', (where, a, b, least) => {
    expect(ratio((where === 'site' ? site : dash).tokens, a, b)).toBeGreaterThanOrEqual(least);
  });
});
