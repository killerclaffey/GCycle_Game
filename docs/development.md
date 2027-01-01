# Development and release candidates

`main` is the working game. The download linked from the README is
`play/GrandCyclissimo.html`. Keep the stable checkout available for riding
and reference. Use a separate branch **and** Git worktree for every task.

## Isolate the work

1. Check the current branch, Git status, worktrees and relevant diffs. Identify
   the approved stable commit. Leave existing changes where they are; bring
   across only task-relevant drafts after reviewing them. Do not use a stash
   to clear the stable checkout.
2. From the stable checkout, create a worktree at an unused sibling path. For
   example, if the local `main` is the approved baseline:

   ```sh
   git worktree add -b task/example ../GCycle_Development/example main
   ```

3. Open that directory in your editor or move the current OpenCode session
   there. Confirm the worktree path and branch before writing files. Install
   dependencies in that worktree with `npm ci`. Keep builds, test outputs and
   test browser profiles there or in dedicated scratch directories. Never
   reuse the stable game's browser profile or real save folder for testing.

The local [pre-commit hook](../tools/git-hooks/pre-commit) blocks
ordinary direct commits on `main`. Install a copy in the common Git hooks
directory from the task worktree, where the hook source is available. The
installed copy applies to all linked worktrees:

```sh
(
    set -eu
    if git config --show-origin --get-all core.hooksPath; then
        echo 'A custom hooks path is configured. Review it before installing.' >&2
        exit 1
    fi
    hook="$(git rev-parse --path-format=absolute --git-common-dir)/hooks/pre-commit"
    if [ -e "$hook" ] || [ -L "$hook" ]; then
        echo 'A pre-commit hook already exists. Review it before installing.' >&2
        exit 1
    fi
    set -C
    cat tools/git-hooks/pre-commit > "$hook"
    chmod +x "$hook"
)
```

The hook is a local guardrail. GitHub branch protection and required CI checks
are separate controls and require owner approval. A worktree shares Git refs
and history with the stable checkout; keep all Git write operations within
the task's authorization.

## Check build repeatability

Use the same source and `package-lock.json` for both builds. Record the OS and
architecture, `node --version`, and `npm --version`; use those same versions
for both runs.

1. Start without a `dist/GrandCyclissimo.html` from an earlier build. Run
   `npm ci` and `npm run build`. Move the first HTML to a fresh scratch path.
2. Run `npm ci` and `npm run build` again in the same task worktree. Compare
   both HTML files with `cmp` and record their SHA-256 checksums. A mismatch
   means the builds are not repeatable under these conditions.
3. Smoke-test the second build in place and confirm its checksum is unchanged
   afterward. Keep that exact HTML if it becomes a release candidate.

## Validate and keep the exact candidate

For a game change, build and test inside the task worktree. At minimum run
`npm run build`, `npm test` (including saves and physics), and a Chrome smoke
test of the local HTML using a clean profile. Follow [Validation](../.opencode/skills/gc-validation/SKILL.md)
for additional checks by subsystem. Tooling-only tasks need checks relevant
to their changes; they don't need a new playable.

After building, record the SHA-256 of `dist/GrandCyclissimo.html` before
browser testing. Do not rebuild it between testing and packaging. After
the checks pass, confirm the hash is unchanged, then copy that HTML into a
fresh candidate directory (for example, under the ignored `dist/` in the
task worktree). Write `SHA256SUMS.txt` beside it with
`shasum -a 256 GrandCyclissimo.html > SHA256SUMS.txt` from that directory.
Check the packaged hash against the tested hash. On Linux, `sha256sum` is
an alternative. A changed build needs fresh verification.

Record in the handoff or candidate report: stable commit and playable hash;
candidate source commit or base commit plus uncommitted changes; candidate
path and hash; environment; and checks passed, failed, or not run. Keep the
previous verified download recoverable by commit or checksum. A failed or
missing required check leaves the candidate unready for promotion.

## Promote and recover

- Share the candidate and validation report for owner testing. Get explicit
  approval before replacing `play/GrandCyclissimo.html`, even on a task
  branch. After approval, copy the exact tested file on that branch and
  verify its checksum again. Never rebuild as part of copying it.
- Commit, push, merge, tag, draft a GitHub Release, publish, or deploy only
  with explicit approval for that action. Bring changes to `main` through a
  reviewed pull request. If source or candidate bytes change after validation,
  verify the affected checks again before promotion.
- For rollback, identify a verified earlier playable and hash. Check
  save-format compatibility with synthetic data. Prepare a rollback candidate
  in a separate worktree and use the same approval process; keep newer saves
  safe and avoid rewriting history.

## OpenCode

Use `/gc/onboard`, `/gc/plan`, `/gc/isolate`, `/gc/resume`, `/gc/review`,
`/gc/validate`, `/gc/handoff`, `/gc/checkpoint`, and `/gc/finish` for local
development. Use `/gc/candidate`, `/gc/promote`, `/gc/release`, and
`/gc/rollback` for candidate and release work. These commands run in the
current session. `AGENTS.md` and `HANDOFF.md` apply across providers; the
commands and skills are shortcuts to the same workflow.
