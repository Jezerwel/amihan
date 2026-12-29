# pstack model configuration. One line per role. Delete a line to fall back to the skill default.
# `inherit-parent` or `auto` as a value: the role runs on the parent chat model (omit Agent `model`). Alias entries in a panel list still count toward its fan-out.
# Available models: opus, sonnet, haiku. Fable is not on this plan, so never pass `fable`, even where a pstack skill or default names it. Use `opus` instead.
# defaults: 3
# budget: medium (high)
feature, refactoring: opus high
bug-fix: opus high
perf-issue: opus high
hillclimb: opus high
judgment and prose: opus high
arena runners: sonnet medium, opus medium, inherit-parent
arena cross-judge pool: opus medium, inherit-parent
swarm workers: opus medium
interrogate reviewers: sonnet medium, opus medium, inherit-parent
