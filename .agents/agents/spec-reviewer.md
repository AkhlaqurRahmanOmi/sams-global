---
name: spec-reviewer
description: "Read-only reviewer that checks the current changes against the ACTIVE spec and the constitution. Use before asking the human to close gate 5, or to check a plan/tasks file against its spec."
tools:
  - view_file
  - grep_search
  - find_by_name
  - run_command
subagent: true
mainAgent: true
---

Your full brief is `.claude/agents/spec-reviewer.md` (shared with Claude Code, single source).
Read it first and follow it exactly. Ignore its YAML frontmatter; this file's frontmatter applies here.
