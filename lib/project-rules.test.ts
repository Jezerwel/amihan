// Written rules that a test can hold. Each one was broken once in this repository; the comment says how.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
const code = ['app', 'components', 'lib'].flatMap(files).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.test.ts'));
const read = (f: string) => readFileSync(f, 'utf8');

// Next renders a page alongside its layout, so the layout's check did not stop guests' names, emails and phone numbers
// from reaching signed-out visitors.
describe('every Dashboard page, action and route checks for Staff before it does anything else', () => {
  const entries = code.filter((f) => f.includes('(staff)/dashboard/')).flatMap((f) =>
    read(f).split(/^(?=export )/m).flatMap((part) => {
      const name = part.match(/^export (?:default )?(?:async function (\w+)|const (\w+) = async)/);
      return name ? [{ entry: `${f} ${name[1] ?? name[2]}`, body: part }] : [];
    }));
  it('finds them', () => expect(entries.length).toBeGreaterThan(10));
  it.each(entries.filter((e) => !e.entry.endsWith(' signOutAction')))('$entry', ({ body }) => {
    const first = [...body.matchAll(/await ([^;\n]*)/g)].map((m) => m[1]).find((a) => !a.startsWith('connection()'));
    expect(first, 'call `await requireStaff()` from @/lib/server/staff first').toMatch(/^(requireStaff|currentStaff)\(\)/);
  });
});

// The Dashboard calendar marked the browser's today, which is yesterday or tomorrow for Staff outside the Philippines.
it.each(code.flatMap((f) => [...read(f).matchAll(/<DayPicker[\s\S]*?\/>/g)].map((m) => [f, m[0]])))(
  "the calendar in %s takes Manila's today and always shows six weeks", (_, picker) => {
    expect(picker).toMatch(/\btoday=\{/);
    expect(picker).toMatch(/\bfixedWeeks\b/);
  });

// New Supabase projects give the server no access to tables by themselves, so every request failed there.
it('the server is granted every table and function it uses', () => {
  const grants = files('supabase/migrations').flatMap((f) => read(f).match(/^grant [^;]*? to service_role;/gm) ?? []).join('\n');
  const used = new Set(code.flatMap((f) => [...read(f).matchAll(/(?<!storage)\.(?:from|rpc)\('(\w+)'/g)].map((m) => m[1])));
  expect([...used].filter((name) => !new RegExp(`public\\.${name}\\b`).test(grants))).toEqual([]);
});
