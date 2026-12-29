// Plants one small bug at a time in a copy of the booking rules and runs their tests. A bug no test notices is a gap.
// Run it after changing lib/booking: node scripts/planted-bugs.mjs
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const files = ['rules.ts', 'dates.ts', 'ical.ts'].map((f) => join('lib/booking', f));
const swaps = [
  [/ < /g, ' <= '], [/ <= /g, ' < '], [/ > /g, ' >= '], [/ >= /g, ' > '], [/ && /g, ' || '], [/ \|\| /g, ' && '],
  [/ === /g, ' !== '], [/ !== /g, ' === '], [/ \+ /g, ' - '], [/ - /g, ' + '], [/ \* /g, ' / '],
  [/(?<=(?:= |, ))\d+(?=[;)])/g, (n) => String(+n + 1)],
];

// these change nothing anyone could see, so no test can catch them
const harmless = [
  ['t.checkIn < limit', '"<" to "<="'], // sets the limit to the value it already has
  ['if (colon < 0) continue;', '"<" to "<="'], // a line that starts with a colon names no field
  ['while (rest.length > 74)', '">" to ">="'], ['while (rest.length > 74)', '"74" to "75"'], // lines of up to 75 are allowed
];

const bugs = files.flatMap((file) => {
  const source = readFileSync(file, 'utf8');
  return swaps.flatMap(([find, put]) => [...source.matchAll(find)].map((m) => {
    const line = source.slice(0, m.index).split('\n').length;
    const text = source.split('\n')[line - 1];
    const isComment = /^\s*(\/\/|\/?\*)/.test(text) || text.slice(0, m.index - source.lastIndexOf('\n', m.index - 1)).includes('//');
    const bad = typeof put === 'string' ? put : put(m[0]);
    return { file, line, isComment, change: `"${m[0].trim()}" to "${bad.trim()}"`, text: text.trim(), broken: source.slice(0, m.index) + bad + source.slice(m.index + m[0].length) };
  }));
}).filter((b) => !b.isComment && !harmless.some(([text, change]) => b.text.includes(text) && b.change === change));

const vitest = resolve('node_modules/vitest/vitest.mjs');
const passes = (cwd) => new Promise((done) => {
  const run = spawn(process.execPath, [vitest, 'run', 'lib/booking'], { cwd, stdio: 'ignore' });
  const stop = setTimeout(() => run.kill(), 15_000); // a bug that never ends is noticed too
  run.on('close', (code) => { clearTimeout(stop); done(code === 0); });
});

const root = mkdtempSync(join(tmpdir(), 'planted-'));
const missed = [];
try {
  const queue = [...bugs];
  await Promise.all([0, 1, 2, 3].map(async (n) => {
    const cwd = join(root, String(n));
    cpSync('lib', join(cwd, 'lib'), { recursive: true });
    for (const f of ['package.json', 'tsconfig.json', 'vitest.config.ts']) cpSync(f, join(cwd, f));
    symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'junction');
    if (n === 0 && !(await passes(cwd))) throw new Error('The tests fail before any bug is planted.');
    for (let bug = queue.shift(); bug; bug = queue.shift()) {
      const original = readFileSync(bug.file, 'utf8');
      writeFileSync(join(cwd, bug.file), bug.broken);
      if (await passes(cwd)) missed.push(bug);
      writeFileSync(join(cwd, bug.file), original);
    }
  }));
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(`${bugs.length - missed.length} of ${bugs.length} planted bugs were caught.`);
for (const b of missed) console.log(`missed  ${b.file}:${b.line}  ${b.change}  in  ${b.text}`);
process.exitCode = missed.length ? 1 : 0;
