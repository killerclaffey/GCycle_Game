# Current handoff

## Combined state: Phases 1–3

- Worktree: `GCycle_Development/phase-3`, branch `setup/phase-3`. Phase 1
  (`0f31a2c`) is merged locally into Phase 3 (`f8ab755`), which includes
  Phase 2 (`d6d175e`).
- Phase 1 adds the [isolated development and release workflow](docs/development.md),
  OpenCode commands and skills, and the pre-commit hook that blocks direct
  commits on `main`. Local edits in the stable checkout, including its
  `src/main.js` edit, remain there.
- Phase 2 documents gameplay and privacy and ignores standard personal save
  and backup filenames. Keep real saves and ride exports outside the repo.
  Phase 3 adds the local test and quality commands below.
- Gameplay, existing test scripts, and `play/GrandCyclissimo.html` are unchanged.

## Commands and prerequisites

- Run `npm ci` in the worktree. Use Node 24+ (or 20.19+ on Node 20, or 22.13+
  on Node 22). ESLint and TypeScript are development-only dependencies.
- `npm run test:fast` runs the eight core scripts, including saves and physics.
  `npm test` runs those same scripts in order, followed by the existing
  three-season race simulation.
- `npm run build` writes `dist/GrandCyclissimo.html`. Run it before
  `npm run test:smoke`, which uses the existing Playwright menu test and writes
  screenshots under `shots/`. Chrome defaults to `/usr/bin/google-chrome`.
  On macOS use
  `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:smoke`.
- `npm run check:syntax` parses 208 JavaScript files with Node. `npm run lint`
  runs a small set of ESLint correctness rules. `npm run check:types` checks
  the JSDoc in `src/util.js` in strict no-emit mode. EditorConfig sets
  whitespace defaults for new files.

## Verification

- On the combined tree, `npm run check:syntax`, `npm run lint`,
  `npm run check:types`, `npm test` (including all 16 races), `npm run build`,
  and `npm run test:smoke` in Chrome 159.0.8154.113 passed on macOS with
  Node v26.15.0. The built HTML still matches `play/GrandCyclissimo.html`
  byte for byte after the smoke test. Real hardware was not tested.
- The documentation links resolve, and the pre-commit hook blocked `main`
  and allowed a task branch in a scratch repository without a commit.
- Phase 1 rehearsed packaging a byte-identical baseline in
  `dist/baseline-7da47a3/` in its own worktree. Phase 2 verified the ignore
  rules with synthetic filenames. Phase 3's clean `npm ci --offline --no-audit
  --no-fund` passed with the existing esbuild postinstall policy warning.

## Follow-up

- New regression cases and test-runner fixes are for Phase 4. GitHub Actions
  is for Phase 6. See [the earlier handoff](docs/HANDOFF.md) for parked work.
- Track the save-protection defect separately: `ahead()` in `src/save.js` can
  miss file-only purchases, personal records and power bests before
  `src/autosave.js` overwrites an existing save.
