# Current handoff

## Status

- Phase 1 is recorded in the owner-approved local commit on
  `setup/isolated-development`, based on `7da47a3` (merged PR #14).
  Check the actual worktree, branch and status before continuing.
- The original `GCycle_App` checkout remains on `main` with its original
  uncommitted `AGENTS.md`, `CLAUDE.md`, `HANDOFF.md` and six OpenCode drafts.
  Phase 1 copied those drafts into the task worktree and refined them there.
- An unrelated uncommitted edit to `src/main.js` appeared in the stable
  checkout during Phase 1. It was left in place and was not included in the
  isolated build. Verify its ownership before any future Git operations there.
- [Development workflow](docs/development.md) covers isolation, validation,
  checksum-verified promotion and rollback. The shared local pre-commit hook
  is installed and was exercised on both branches without a commit. GitHub
  branch protection and CI are future work.
- [Claude's handoff](docs/HANDOFF.md) still owns the parked work. Private
  references are outside the repository and were not used.

## Verification

- In the task worktree on Node v26.15.0: `npm ci --offline --no-audit --no-fund`,
  `npm run build`, `npm test`, and `node test/menu.mjs` with macOS Chrome
  passed. npm warned about esbuild's install-script policy; the build passed.
- The baseline rehearsal package in `dist/baseline-7da47a3/` matches both the
  tested build and the unchanged stable download. Its SHA-256 is
  `b7b0752d311cd9899168f404a674fc1b2833d2f2341c9b45cc7f3f7595a3f222`.
- The original handoff records a previous simulated `test/ble.mjs` pass.
  Phase 1 did not rerun that check or verify real trainer/controller hardware.

## Next safe action

- Phase 2 is committed on `setup/phase-2` at `d6d175e`, and `setup/phase-3`
  starts from that commit. Neither branch includes Phase 1 yet. Get approval
  before integrating the two lines of work; keep the original drafts safe in
  the stable checkout. Use Sol / Sonnet for infrastructure follow-up.
- Track the confirmed save protection defect separately: `src/save.js`
  `ahead()` can miss file-only purchases, personal records and power bests
  before `src/autosave.js` overwrites an existing save. No game code changed
  in Phase 1. Use Astra / Opus for the separately approved fix.
