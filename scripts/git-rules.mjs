// The git rules, run by the hooks in .githooks/ (`npm ci` turns them on).
import { execFileSync, execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

/** what is wrong with a commit, in words that say how to fix it */
function problems(message, people) {
  const text = message.split(/^# -+ >8 -+$/m)[0].replace(/^#.*$/gm, '').trim();
  const found = [];
  if (!/^(Merge|Revert|fixup!|squash!) /.test(text) && !/^(feat|fix|style|refactor|perf|test|docs|chore|build|ci|revert)\([a-z0-9-]+\)!?: \S/.test(text)) {
    found.push(`Start the message with a type and a scope, such as "fix(booking): ...", not "${text.split('\n')[0]}".`);
  }
  if (/^(co-authored-by: *claude|claude-session:)|generated with \[?claude|noreply@anthropic\.com/im.test(text)) {
    found.push('Take the lines that credit Claude out of the message.');
  }
  if (/^claude\b|@anthropic\.com/im.test(people)) {
    found.push('The commit is in Claude\'s name. Run: git config user.name Jezerwel && git config user.email 112219714+Jezerwel@users.noreply.github.com');
  }
  return found;
}

function refuse(lines) {
  console.error(['Refused:', ...lines.map((l) => `  ${l}`)].join('\n'));
  process.exit(1);
}

const [hook, file] = process.argv.slice(2);

if (hook === 'commit-msg') {
  const found = problems(readFileSync(file, 'utf8'), `${git('var', 'GIT_AUTHOR_IDENT')}\n${git('var', 'GIT_COMMITTER_IDENT')}`);
  if (found.length) refuse(found);
}

if (hook === 'pre-push') {
  const gone = /^0+$/;
  const pushes = readFileSync(0, 'utf8').trim().split('\n').filter(Boolean).map((l) => l.split(' '))
    .map(([, sha, ref]) => ({ sha, ref })).filter((p) => !gone.test(p.sha));
  const found = pushes.filter((p) => p.ref.startsWith('refs/heads/claude/'))
    .map((p) => `Name the branch feat/..., fix/... or chore/..., not ${p.ref.slice('refs/heads/'.length)}.`);
  // commits made before the hooks were on, or by a rebase, have not been checked yet
  for (const { sha } of pushes) {
    for (const c of git('rev-list', sha, '--not', '--remotes').split('\n').filter(Boolean)) {
      found.push(...problems(git('log', '-1', '--format=%B', c), git('log', '-1', '--format=%an <%ae>%n%cn <%ce>', c)).map((p) => `${c.slice(0, 7)}: ${p}`));
    }
  }
  if (found.length) refuse(found);

  // a push to main goes live, so what is checked must be exactly what is pushed
  const main = pushes.find((p) => p.ref === 'refs/heads/main');
  if (main) {
    if (main.sha !== git('rev-parse', 'HEAD') || git('status', '--porcelain')) {
      refuse(['Only a clean checkout of the commit you push can be checked. Check it out, and commit or stash the rest.']);
    }
    try {
      execSync('npm run check', { stdio: 'inherit' });
    } catch {
      refuse(['`npm run check` failed, so nothing was pushed to main. If its tools are missing, run `npm ci` first.']);
    }
  }
}
