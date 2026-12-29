---
name: two-builds
description: Build one feature twice with agents that never see each other's work, have two blind reviewers try to break both, and keep the version that passes. Use when asked for it, or for big or risky work such as a redesign or a change to booking, guests' IDs or Staff access. Not for ordinary fixes: it starts at least four agents.
---

# Two builds, two blind reviewers

pstack's **arena** and **interrogate** skills, sized for one person. Read `.claude/docs/harness/claude-code.md` first. Builders use the `arena runners` line of `.claude/rules/pstack-models.md`, reviewers the `interrogate reviewers` line. You run every step yourself except building, reviewing and fixing.

1. **Frame.** Write the goal and 3 to 6 checks that a guest or Staff could see pass. Both go to every agent word for word. Note the base commit, the newest `origin/main`.
2. **Build.** Make two checkouts outside the repository with `git worktree add --detach <folder> <base>`. Start both builders in one message with the same brief: the goal, the checks, their own folder, `npm ci` first, commit there, push nothing, look at no other checkout or branch. Give them different dev server ports. They do not run `npm run e2e`, because it uses port 3000 and one shared database.
3. **Gate.** For each build in turn, run `npm run check`, `npm run build` and `npm run e2e -- --trace off`. A build that fails goes back to its builder before anyone reviews it.
4. **Blind.** Run `.claude/skills/two-builds/blind.sh <base> <build 1> <build 2> <new folder>`. It gives each reviewer an unmarked copy of A and B in random order. Never tell a reviewer the line it prints, or anything a builder said.
5. **Review.** Start two fresh agents in one message, each with its own folder, the goal, the checks and this brief: "Try to break A and B. Report a bug only with a command or failing test you ran, what it printed, and what the goal needs instead. Leave out style, structure and anything you did not run. No bugs is a valid answer. Look at nothing outside your folder." Rerun every reported command. A finding you cannot reproduce is dropped.
6. **Fix.** Give each version's reproduced bugs to a fresh agent in that build's checkout. Then repeat steps 3 to 5 once, with a new folder and new reviewers. Two rounds is the limit. A version with a reproduced bug still open after that is out.
7. **Keep one.** If both pass, keep the one with less code to maintain. If neither does, push nothing and show the open bugs. Add the reviewers' failing tests that apply to the kept version. Put it on the newest `main` as one commit, repeat step 3, and push. If the person asked to see it first, show it instead of pushing.
8. **Report.** Lead with what was kept and why. List every reproduced bug: which version, the command, the round, and whether it was fixed. Give the number of dropped findings. Remove the worktrees.
