<p align="center"><img src="assets/logo/logo-on-light.svg" alt="Grand Cyclissimo" width="420"></p>

# Grand Cyclissimo

A 3D riding game for smart trainers. It runs in one HTML file in Google Chrome or Microsoft Edge, with nothing to install.

**Play:** download [`play/GrandCyclissimo.html`](play/GrandCyclissimo.html) and open it in Chrome. Connect a trainer over Bluetooth, or ride with the keyboard.

## What works

- Bluetooth smart trainers (FTMS), built around the Wahoo KICKR CORE: hills, ERG power and ERG heart rate
- 24 virtual gears, the same on every bike: one button harder, one easier
- Zwift Play, Zwift Click, PlayStation and Xbox controllers
- One river city, eight towns, 83 routes, free roam, climbs, sprints and power challenges with personal records
- Switch between virtual gears, ERG and heart rate ERG while you ride; the shift buttons move the target
- Levels and Spare Change, earned from real rides (nothing to spend it on yet)
- Bikes and wheels that ride differently, and .fit files you can save after a ride
- Autosave to a file after every ride and purchase, in a folder you pick under Options, Save file

## Build

    npm install
    npm run build      # writes dist/GrandCyclissimo.html
    npm test           # levels, saves, controllers, gears, ride physics

The browser checks in `test/` (`ride1.mjs`, `ble.mjs`, `opts.mjs` and others) drive the built file, with simulated devices where applicable. Set `CHROME` if Chrome is not at `/usr/bin/google-chrome`. Run them from the task worktree after a build. See [Development and release candidates](docs/development.md) for the worktree, validation and promotion workflow.

## Where things are

- `src/main.js`, `src/ui.css`: game loop, menus, ride screen
- `src/trainer.js`, `src/pads.js`: Bluetooth trainer, power meter, heart rate and controllers
- `src/devices.js`: the one Connect button, works out what a device is and remembers it
- `src/clean.css`: the clean look on every screen, loaded last; `test/clean.mjs` pictures each screen and `test/contrast.py` measures how readable the words are
- `src/cave.js`, `src/cave.css`: the Pain Cave screens, and what runs while you train. A new section goes in with `cave.add`
- `src/workouts.js`: the workout library and what the builder does. A workout is one line of text, such as `10m 45-75, 3x(8m 90, 4m 55)`
- `src/drills.js`: the challenges, tutorials and FTP tests, and how each is judged
- `src/medals.js`: the medals you have won
- `src/keep.js`: makes sure the saved game is there when the game is opened as a file
- `src/bikes.js`, `src/sim.js`: gears, shift feel, ride physics
- `src/garage.js`, `src/bikekit.js`, `src/logos.js`: bikes, wheels and their logos. Everything about one bike (name, price, numbers, shape, colors, top tier) is one entry in `src/garage.js`. Its ID is its name, so `superSaga` is the Loredale Super Saga
- `src/renames.js`: IDs and saved-game fields that have been renamed. Rename an ID and add the old one here, or saved games lose it
- `src/showroom.js`, `src/cloth.js`, `src/covers.js`: the Bike Shop and the Garage, and the sheets the bikes hide under
- `src/wear.js`: how bikes wear and get dirty as you ride, and what a service puts right
- `src/parts.js`, `src/studio.js`: the parts you can fit and what each one does, and the studio they are fitted in
- `src/mapmenu.js`: the 3D map that is the main menu
- `src/races.js`: the 16 races, what they pay and how the field learns your level. `src/racesim.js` is how the other riders race: bunches, attacks, tired legs, sprints. `src/raceplay.js` puts a race in the game, and `src/race.css` is its look. `test/race.mjs` rides every race with pretend riders and fails if one gets too easy or too hard; `test/raceride.mjs` races one in Chrome
- `src/medals.js`: every medal you own, in one record
- `src/rider.js`, `src/social.js`: riders
- `src/save.js`, `src/autosave.js`: the save file. A new thing kept in the browser has to be added to the list in `src/save.js`, or the tests fail
- `src/online/`, `server/`: a scaffold for accounts, group rides and PR compares, see [docs/online.md](docs/online.md)
- `src/map.js`, `src/routes.js`, `src/segs.js`: roads, routes, climbs and sprints
- `src/world.js`, `src/kit.js`, `src/env.js`, `src/city.js`: land, models, sky, water, towns
- `src/map.js`, `src/worlds.js`: the world you are in and how to add one. `src/hubmap.js` is Crankwater Valley, `src/cloudmap.js` is Cloud County. A world on the `DRAFT` list in `src/main.js` can be reached by road but is not on the menu yet. Its landmarks on the menu map go in `SITES` in `src/mapmenu.js`, and the road signs to other worlds in `WAYS`. The roads themselves are laid by `tools/ways.mjs`, which runs after a world's network is made
- `src/house.js`, `src/studio.js`, `src/medal.js`: the house you come home to, the garage and its trophy case. The case reads the saved medals (`src/medals.js`)
- `tools/`: road network, route and map-drawing scripts

All models, textures and maps are made by the code. The music is original, and the game sounds are made by the scripts in `tools/sound/`. The brands and places are made up, and the bike brands are jokes. The game is not connected to Zwift, Wahoo, SRAM or any bike maker.
