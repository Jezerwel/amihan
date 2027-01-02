# pstack in this repository

pstack is by Lauren Tan, MIT licensed ([pstack-LICENSE](./pstack-LICENSE)). These files are version 0.15.51, copied from `harness/pstack/claude-code` in [cursor/plugins](https://github.com/cursor/plugins) at commit `572c11662fb2a377c3704d21a73bd0ab1034459f`.

They are copied, not declared as a plugin, because Claude Code cloud sessions ignore marketplaces that a repository declares and skip plugin folders in `.claude/skills/`.

Everything in `.claude/skills/` except `ghost` and [Emil's skills](./emil-skills.md), both files in `.claude/agents/`, `.claude/docs/` and `.claude/README.md` come from pstack.

## Changed from upstream

- Left out pstack's own tests, the guide's pictures and the plugin manifests.
- `docs/harness/claude-code.md`: no `pstack:` prefix, model choices in `.claude/rules/` so they can be committed, and `CLAUDE.md` wins over a playbook.
- `agents/poteto-agent.md`: no Cursor model name, and the path of `poteto-mode` here.
- `README.md`, `skills/poteto-help/SKILL.md` and `docs/guide/01-setup.md`: install wording for this repository.

To update, copy the folder again from a newer commit, read the diff, then make these changes again.
