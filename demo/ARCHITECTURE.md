# How the demo is built

For anyone who changes the code. What the game should do is in [`design/`](../design/overview.md).

## The run

A **run** is one game from start to end, written as plain JSON: [`RunRecord`](src/run/runRecord.ts). The board opens a run and can write itself back to one. A new game is only a run that nobody has played yet, so there is one way in, not two.

| File | Holds |
|------|-------|
| [run/runRecord.ts](src/run/runRecord.ts) | The whole run, `newRun`, and `runProblem`, which refuses damaged ones |
| [run/cardState.ts](src/run/cardState.ts) | What one card carries besides its catalog values: health, meal, kit, seats, planned move |
| [run/cardChanges.ts](src/run/cardChanges.ts) | What play changed on the catalog values: level, skills, rounds, decay, uses |
| [save.ts](src/save.ts) | The save slot, its backup, versions, and clear errors when writing fails |
| [settings.ts](src/settings.ts) | Settings. They belong to the browser, not to a run |

`captureRun()` in [board.ts](src/board.ts) gives the open run, or says why not: `busy` while a quest story is open, `failed` after an error in the game loop. **Never store a board that answers `failed`.** It may be half changed, and the last good save is worth more.

**Not wired up yet:** nothing calls `captureRun` or `writeSave` during play. Continue opens a stored run, but no run is stored.

### Rules that keep saves working

- **New state for a card goes in `CardState`.** `saveCardState` does not compile until it is saved too.
- **New catalog values that play can change go in `cardChanges.ts`.** Otherwise they are back to normal after a load.
- **New state in a simulation goes in its `snapshot` and `restore`**: production, engineering, combat, and land.
- **A save holds ids and changes, never whole cards.** New art, names, and balance then reach old saves. Catalog ids are forever: a card whose id is gone is left out.
- **When an old save can no longer be read as it is,** raise `SAVE_VERSION` and add a step to `UPGRADES`.
- **Hunger hours are saved with the clock.** Without them a loaded camp would pay for all its past hours at once.

## Cards on the board

- **Made in one place.** `buildCard` is the only function that makes a card. `addCard` puts a new one on the mat, `addToKit` in a kit.
- **Always in one place.** On the mat, in a kit, or with a thief. `allCards()` lists them all. `cards` is only the mat, and only `putOnMat` and `takeOffMat` change it.
- **Found by number.** `cardById(id)` looks on the mat. Simulations know cards only by this number.
- **Two positions.** `stackX` and `stackZ` are where a card belongs. `group.position` is where it is drawn while it moves.
- **Removed for good** with `removeBoardCard` or `disposeTableCard`. Both free the memory on the graphics card.

## Time

[clock.ts](src/clock.ts) counts at most `MAX_FRAME_MS` per frame. A hidden tab draws no frames, so time stands still there.

## Pictures

- **On the mat, a face is 768×1024.** The zoom paints 1536×2048 when the screen can show it ([cards/faceCanvas.ts](src/cards/faceCanvas.ts)).
- **Equal cards share one picture** ([cards/faceLibrary.ts](src/cards/faceLibrary.ts)): items, places, templates, and most backs. Never paint over a shared picture. People, blueprints, and quests have their own.
- **Images load through [`loadImage`](src/images.ts)**, which fetches each one once.
- **Art:** the originals are PNG files in `art-src/`. `npm run art` makes the WebP files in `public/art/` that the game loads. It also runs before `npm run dev` and `npm run build`. Never put a PNG in `public/art/`. Terrain is the exception: its tool writes WebP straight to `public/art/terrain/`.

## Styles

One file per part of the screen in [src/styles/](src/styles/). [index.html](index.html) loads them in an order that matters.

## Tests

| Command | Time | Checks |
|---------|------|--------|
| `npm run check` | 10 s | Types, in the game and the tests |
| `npm test` | 15 s | Rules without a browser: combat, hunger, work, engineering, saving |
| `npm run test:browser` | 1 min | The real game in a hidden Chrome or Edge: play, new game, library, memory, and a busy camp written down and opened again |

Browser tests start their own server and browser, and do not touch a running `npm run dev`. `inside("…")` runs code within the board, so tests can read and do anything there. Set `BROWSER_PATH` when Chrome or Edge is not found.
