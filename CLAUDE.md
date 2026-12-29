# Amihan

- Commit and push all finished work directly to `main`, without asking first. No pull request is needed.
- Run `npm ci` before you commit: it turns on the git hooks. They, `npm run check` and the Vercel build hold the rules, and each failure says what to fix. Never go around them with `--no-verify`.
- When a mistake is corrected and a test, a type or a hook could have caught it, add that check in the same change, not a line here. See `lib/project-rules.test.ts`, `lib/css-build.test.ts` and `scripts/git-rules.mjs`.
- For big or risky work (a redesign, or a change to booking, guests' IDs or Staff access), or when asked for two builders, follow `.claude/skills/two-builds/SKILL.md`. Do everything else with one agent and the checks.
- Before a choice the checks leave open, read the skill for it in `.claude/skills/`: `design-principles` (how to decide), `project-goals` (what matters first), `empirical-research` (whether an idea holds up, or a skill edit is worth keeping).
