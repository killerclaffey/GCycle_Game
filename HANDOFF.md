# Current handoff

## Phase 5: reproducible builds

- Worktree: `GCycle_Development/phase-5`, branch `setup/phase-5`, based on
  Phase 4 commit `0196512`. `build.mjs` now sorts bundled font filenames
  before embedding them so filesystem enumeration cannot reorder the CSS.
  The [development workflow](docs/development.md#check-build-repeatability)
  documents how to repeat the check.
- The source game, `package-lock.json`, and `play/GrandCyclissimo.html` are
  unchanged. No dependencies were added.

## Verification

- macOS 27.2.1 (arm64), Node v26.15.0, npm 11.21.3. Both runs started with
  no existing `dist/GrandCyclissimo.html` and used `npm ci --offline --no-audit
  --no-fund` followed by `npm run build`. npm emitted the existing esbuild
  install-script policy warning; both builds succeeded.
- Both builds (`dist/reproducibility/first.html` and
  `dist/GrandCyclissimo.html`), an extra build with reversed font enumeration
  (`dist/reproducibility/reversed-fonts.html`), and the tracked playable
  matched byte for byte. Their SHA-256 is
  `b7b0752d311cd9899168f404a674fc1b2833d2f2341c9b45cc7f3f7595a3f222`.
  The unchanged lockfile SHA-256 is
  `f4f0af614d917f1a42135cf92999f4a34621febe06ff42c8cd491e8209d91a5e`.
- The second clean build passed the menu smoke test (`menu ok`) in
  Chrome 159.0.8154.113:
  `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:smoke`.
  Its checksum was unchanged afterward. Syntax, lint and `git diff --check`
  also passed. Other platforms and toolchain versions were not checked.
- Phase 4 passed the full logic suite and the synthetic browser save and
  local group-ride tests. These and real hardware checks were not run in
  Phase 5.

## Remaining phases

- **Phase 6 — GitHub Actions:** automate the existing build and validation
  checks in CI. Confirm which checks and triggers to use with the owner.
- No phases beyond Phase 6 are defined in the current plan.

Ask the owner for explicit approval before starting any later phase,
including creating its worktree.

## Separate follow-up

- See [the earlier handoff](docs/HANDOFF.md) for parked work.
- Track the save-protection defect separately: `ahead()` in `src/save.js` can
  miss file-only purchases, personal records and power bests before
  `src/autosave.js` overwrites an existing save.
