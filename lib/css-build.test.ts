import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** every stylesheet the app imports (public/ holds the kit's plain files, which the build does not touch) */
const sheets = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sheets(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : []);

describe('stylesheets survive the CSS build', () => {
  // Next's CSS minifier drops both declarations when `backdrop-filter` comes before `-webkit-backdrop-filter`, so a
  // bar meant to blur what scrolls under it shipped with no blur at all. Write the prefixed one first.
  it.each(['components', 'app'].flatMap(sheets))('%s writes -webkit-backdrop-filter before backdrop-filter', (file) => {
    const css = readFileSync(file, 'utf8');
    expect(css).not.toMatch(/(?<!-webkit-)backdrop-filter:[^;]+;\s*-webkit-backdrop-filter/);
  });
});
