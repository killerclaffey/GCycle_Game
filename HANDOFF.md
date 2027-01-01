# Current handoff

## Phase 4: regression coverage and test runners

- Worktree: `GCycle_Development/phase-4`, branch `setup/phase-4`, based on
  `007e46e` (Phases 1–3 combined). See the
  [development workflow](docs/development.md) for worktree isolation,
  validation, and playable promotion.
- `test/race.mjs` rejects invalid season counts and unknown race IDs. An
  interrupted race subprocess now fails the full simulation run.
- New regression cases cover merging overlapping saves into the newest 60
  rides and rejecting a malformed import without changing browser progress.
  The browser save test passes synthetic files to Chrome from memory instead
  of writing to a shared temporary filename.
- Gameplay and `play/GrandCyclissimo.html` are unchanged. Keep real saves and
  exports outside the public repo.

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
- With the same build and `CHROME` setting, `node test/saveui.mjs` runs the
  synthetic save and local group-ride browser checks. Append `save` or
  `online` to run only that part.
- `npm run check:syntax` parses 208 JavaScript files with Node. `npm run lint`
  runs a small set of ESLint correctness rules. `npm run check:types` checks
  the JSDoc in `src/util.js` in strict no-emit mode. EditorConfig sets
  whitespace defaults for new files.

## Verification

- On macOS with Node v26.15.0: clean `npm ci --offline --no-audit --no-fund`
  passed with the existing esbuild install-script policy warning. Syntax,
  lint, type checks, `git diff --check`, and `npm test` passed, including all
  16 races. The race runner returned a failure for bad arguments and when a
  race subprocess was deliberately terminated.
- The clean build, menu smoke test, and both halves of `test/saveui.mjs`
  passed with Chrome 159.0.8154.113. The built HTML matched
  `play/GrandCyclissimo.html` byte for byte. Real hardware was not tested.

## Follow-up

- GitHub Actions is for Phase 6. See [the earlier handoff](docs/HANDOFF.md)
  for parked work.
- Track the save-protection defect separately: `ahead()` in `src/save.js` can
  miss file-only purchases, personal records and power bests before
  `src/autosave.js` overwrites an existing save.
