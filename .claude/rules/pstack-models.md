# pstack model configuration. One line per role. Delete a line to fall back to the skill default.
# `inherit-parent` or `auto` as a value: the role runs on the parent chat model (omit Agent `model`). Alias entries in a panel list still count toward its fan-out.
# Available models: opus (Opus 5.6), sonnet (Sonnet 5.6), haiku. Fable is not on this plan, so never pass `fable`, even where a pstack skill or default names it. Use `opus` instead.
# defaults: 3
# budget: custom, chosen per role
feature, refactoring: opus medium
bug-fix: opus medium
perf-issue: opus medium
hillclimb: opus medium
judgment and prose: opus medium
arena runners: opus high, opus high
arena cross-judge pool: opus high
swarm workers: sonnet high
interrogate reviewers: opus high, opus high
