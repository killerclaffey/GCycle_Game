# Current handoff

## Phase 6: GitHub Actions

- Worktree: `GCycle_Development/phase-6`, branch `setup/phase-6`, based on
  the approved handoff commit `7b7a411`. The workflow is in
  [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
- One standard `ubuntu-24.04` job uses Node 24 and `npm ci`. It runs syntax,
  lint, and type checks, the full `npm test` suite, and `npm run build`.
  Pull requests to `main` run automatically; manual runs are available once
  the workflow is on the default branch.
- The job has read-only repository access, a 10-minute timeout, and cancels
  superseded runs for the same ref. It uses no paid services, cache storage,
  artifact uploads, or release steps. This change does not require changes
  to GitHub settings. Browser and hardware checks remain separate.

## Verification

- `actionlint` 1.7.12 accepted the workflow. All npm steps passed locally on
  macOS arm64 with Node v24.24.0 and npm 11.21.3, including all 16 races.
  npm emitted the existing esbuild install-script policy warning.
- The local build matched the tracked playable byte for byte. SHA-256:
  `b7b0752d311cd9899168f404a674fc1b2833d2f2341c9b45cc7f3f7595a3f222`.
  The workflow was not run on GitHub. Browser and hardware checks were not
  repeated in Phase 6.
- Phase 5 verified two clean builds and an extra build with reversed font
  enumeration, all byte-identical to the tracked playable. See the
  [repeatability procedure](docs/development.md#check-build-repeatability).

## Remaining phases

- No phases beyond Phase 6 are defined in the current plan.

Ask the owner for explicit approval before starting any later phase,
including creating its worktree.

## Separate follow-up

- See [the earlier handoff](docs/HANDOFF.md) for parked work.
- Track the save-protection defect separately: `ahead()` in `src/save.js` can
  miss file-only purchases, personal records and power bests before
  `src/autosave.js` overwrites an existing save.
