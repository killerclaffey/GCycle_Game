# Accounts, cloud saves and group rides

## Live group rides

Pick a bike and a route. Open Options → Online, enter a nickname and create a ride.
Share the ten-character code privately. Each rider joins and presses Ride.
The hosted game uses its own relay. In the standalone HTML, enter the trusted
server origin (including https://) before connecting. Solo play needs no network.
Rooms hold up to 12 and expire when the last connection leaves. A dropped
connection leaves you riding solo. Rejoin from Options after ending the ride.

The relay sees your nickname, appearance and live riding telemetry. It never
needs your save. When embedded by Bikely, the game runs with an isolated
in-memory profile and sends only version, XP, Spare Change, bikes, wheels and
the selected bike to the parent frame. Other details are session-only.
Run GAME_URL=https://your-host/cyclissimo/ node test/multiplayer.mjs against a running relay.

## Local account prototype

The separate email, friend and full-save prototype runs in two windows of one browser.

## Try it

1. Open the built game with `?online=local` at the end of the address, twice, in two windows of the same browser.
2. In each, go to Options, Online, and sign in with any made-up email. The code is shown on screen, because nothing is sent.
3. In one, press Make a group ride. Join it in the other with the code, then press Ride in both.
4. Add the friend code `PRACT2` to compare PRs with a made-up rider.

Keep both windows visible. Chrome stops drawing hidden ones, so a rider in a hidden window stands still.

## The parts

| File | What it does |
| --- | --- |
| `src/save.js` | What a save holds, reading one safely, joining two together |
| `src/autosave.js` | The save file, the wheel in the corner, the Save file page. For everyone, not part of the scaffold |
| `src/online/account.js` | Signing in, and syncing progress with the cloud |
| `src/online/compare.js` | What friends can see, and PRs side by side |
| `src/online/protocol.js` | The position message riders send, and placing others on your road |
| `src/online/group.js` | Puts the other riders into the game's list of riders, so draft, tags and the map work |
| `src/online/backend-local.js` | The pretend server |
| `src/online/screen.js` | The Online page |
| `server/` | Database tables and rules for the real server. `sh test/schema.sh` checks them |

## Extending the local account prototype

Write one class with the same methods as `LocalBackend`, and return it from `backendFor` in `screen.js`. Errors carry a plain message and, for a save that lost a race, `code: 'conflict'`.

- Session: `session`, `requestCode`, `verify`, `signOut`, `saveProfile`, `deleteAccount`
- Progress: `pull`, `push(save, rev)`, `publish`, `myStats`
- Friends: `friends`, `addFriend`, `acceptFriend`, `removeFriend`
- Group rides: `createGroup`, `joinGroup`, `leaveGroup`, `groups`, `channel(id, on)`, `now`

`server/schema.sql` is written for Supabase and has a function for each step that needs a check. `server/realtime.sql` limits the live line to a ride's members; it has not been run, because it needs a real Supabase project. Deleting an account needs a small server function, since the browser may not delete a sign-in.

## Decisions already made

- **Sign-in is a code by email.** It works when the game is opened as a file, where sign-in links and Google buttons can not return to the game.
- **The game never waits for the network.** Progress is in the browser first, then the file, then the cloud.
- **Joining two devices keeps the best of both:** PRs, power, stamps, kits, bikes, rides and the higher XP. Spare Change and settings follow the newer save.
- **One browser belongs to one account.** A second person signing in there does not get the first one's progress.
- **Positions are a road and a distance along it**, sent once a second. Riders on different routes meet where the roads are shared. You see riders going your way on your path, not on side roads or coming toward you.
- **Friends see** name, look, level, PRs, best power and totals. Never email, weight, FTP or heart rate.

## Not done yet

- A held start: the start time is shown, but nothing waits for it
- Keeping the group together, chat, a results table, and finding public rides
- Oncoming riders, and riders on side roads
- Cheating: PRs and positions are whatever a rider's own game says. Friends-only compares can live with that. A public leaderboard needs the server to check rides
- In the local prototype a message's sender is checked for being in the group, not for being who the message says
