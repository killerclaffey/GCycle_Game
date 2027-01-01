# Current handoff

## Phase 3: tests and local quality checks

- Worktree: `GCycle_Development/phase-3`, branch `setup/phase-3`, based on the
  approved Phase 2 documentation and privacy commit `d6d175e`. Phase 1 drafts
  stay in `GCycle_Development/isolated-development`; local changes on `main`
  stay in the stable checkout.
- Gameplay, the existing tests and `play/GrandCyclissimo.html` are unchanged.
  New regression cases and test-runner fixes are for Phase 4. GitHub Actions
  is for Phase 6. See [the earlier handoff](docs/HANDOFF.md) for parked work.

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

- On macOS with Node v26.15.0 and npm 11.21.3: clean `npm ci --offline
  --no-audit --no-fund` passed. npm reported the existing esbuild postinstall
  policy warning.
- `npm run check:syntax`, `npm run lint`, `npm run check:types`,
  `npm run test:fast`, and `npm test` passed, including all 16 races.
- Clean `npm run build` passed. `npm run test:smoke` passed against that build
  in Chrome 159.0.8154.113 (`menu ok`). The built HTML is byte-identical to
  `play/GrandCyclissimo.html`.
- `git diff --check` passed. No pre-existing failures were observed in these
  checks. Real trainer and controller hardware were not tested.
