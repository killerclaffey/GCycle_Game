---
description: Build and verify a local playable candidate
subagent: false
---

Load `gc-release` and follow “Validate and keep the exact candidate” in `docs/development.md`. Build and test in the task worktree. If validation passes, package the exact tested HTML locally with its checksum and verification record. Leave the tracked playable in place. Scope: $ARGUMENTS
