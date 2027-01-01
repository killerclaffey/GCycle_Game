# Grand Cyclissimo: notes for coding agents

A 3D smart-trainer riding game that ships as one HTML file. Read `README.md` for the feature list and where things live, and `docs/HANDOFF.md` for what is parked or unfinished.

**This repository is public.** Never commit personal information: names, ride data, GPX files, reference photos, or which real bikes and brands anyone owns or likes. Private notes live outside the repo.

## Commands

    npm install
    npm run build    # writes dist/GrandCyclissimo.html
    npm test         # about 10 minutes

- `play/GrandCyclissimo.html` is the committed copy people download. After a change to the game, build and copy `dist/GrandCyclissimo.html` over it.
- Browser checks in `test/` need a build and Chrome. Set `CHROME` to its path if it is not `/usr/bin/google-chrome`. On a Mac:
  `export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
- While fixing a failure, re-run only the test that failed.

## How to work

- One branch and pull request per piece of work. Merge only when the owner says so.
- "Later", "parked" and "just thinking it through" mean write it down and change nothing until told to go.
- The owner watches model usage. Keep work to what was asked.
- Pick the model by the size of the work, and say which tier a task needs when the current model does not fit:
  - small, fast model: text, numbers, small tweaks
  - mid-tier model: normal features
  - strongest model: 3D models, game engine work, tricky bugs

## Rules in the code

- A new thing kept in the browser goes in the list in `src/save.js`, or the tests fail.
- Renaming an ID or a saved field: add the old one to `src/renames.js`, or saved games lose it.
- Everything about one bike is one entry in `src/garage.js`.
- Everything runs from one HTML file opened from disk.

## Design rules

- Original game. Brands and places are made up, bike brands are friendly parodies, logos are drawn from scratch and never copy a real one.
- Menus and bikes are serious in tone. The jokes live in the world, friendly, never crude.
- Roads: nothing steeper than 15%, at most four roads at a junction, routes connect with few dead ends, harder routes have a way to bail out. Each road suits its surroundings.
- Personal records, no public leaderboards. No power-ups or robopacers.
- Spare Change is meant to be hard earned.
