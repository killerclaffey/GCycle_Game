# Current handoff

## Phase 2: documentation and privacy

- Phase 2 lives in `GCycle_Development/phase-2`, branch `setup/phase-2`,
  based on `main` at `7da47a3`.
- `README.md` now describes the three worlds, bike gearing, races, rider
  progression and spending, ride exports, save-folder setup and privacy,
  and the build and Chrome test commands.
- `.gitignore` now covers the current and legacy game save names, numbered
  browser downloads and dated backups in any directory. The existing ride
  export rules are unchanged. Keep real saves and exports outside the repo;
  custom filenames may not match the ignore rules.
- Phase 1 drafts stay in `GCycle_Development/isolated-development`. Local
  changes in the stable checkout stay on `main`. See
  [the earlier handoff](docs/HANDOFF.md) for parked gameplay work.

## Verification

- Cross-checked the README against the current source, lockfile and browser
  test scripts; verified its relative links resolve.
- `git check-ignore --no-index -v` passed for six synthetic save filenames
  (current and legacy originals, numbered copies and dated backups), plus
  `.fit`, `.tcx` and `.gpx` exports. Seven negative examples, including both
  package manifests and synthetic fixtures, remained visible to Git.
- `git diff --check` passed. No gameplay code or playable HTML changed; build,
  browser, gameplay and hardware tests were not run.
