# Portable room · version 1 (spike)

One room that both outputs understand. Status: experimental until P2 fixes the project schema. Example: `portable-room-v1.example.json`. Validator: `portable-room.js`. Compatibility test: `node --test platform/contracts/portable-room.test.cjs`.

| Field | Meaning |
| --- | --- |
| `format`, `version` | `gik-room`, `1`. A reader refuses unknown versions |
| `id`, `actors[].id`, `tiles.*.id` | Stable names, `[a-z0-9-]`, unique |
| `screen`, `tileSize`, `map` | 160 × 120 px, tiles of 8 or 16 px, 10 to 80 columns and 8 to 80 rows. New projects use 16 px, like MakeCode Arcade. `.` is empty, other characters are keys in `tiles` |
| `palette`, `background`, `art` | 16 colours. Art uses hexadecimal colour numbers and `.` for transparent |
| `sprites` | At most 32 × 32 px. Art touches all four edges, because its bounding box is the hitbox |
| `animations` | Optional. Per drawing: `frames` (1 to 7 extra drawings, in order after the drawing itself) and `ms` per frame, 100 to 1000. All frames have the same size and touch the four edges together. Missing means a still drawing |
| `labels` | Optional. Name shown for a drawing, at most 20 characters. The key in `sprites` stays the reference |
| `player` | Start tile, walking speed (px/s) and default gravity (px/s²) |
| `actors[].kind` | `pickup`, `enemy` (`bounce` is the upward speed after a stomp) or `goal`. Actors stand still |
| `win` | `reach-goal` with the number of pickups needed |
| `levels` | Optional, at most 7 extra levels. Each has only `map`, `player` (`col`, `row`) and `actors`. Drawings, tiles and code are shared by all levels |
| `backdrop` | Optional. A still 160 × 120 picture behind the level, as run-length text: a count and a letter `a` to `p` for a palette colour |
| `rules` | Optional. `"code"`: pickups and enemies do nothing until `game.onTouch` programs them. The goal wins until it is programmed. Missing: the fixed behaviour below |
| `texts` | `intro` at most 60 characters. `win` and `lose` at most 26, one line on the Meowbit screen |

Sprites stand with their bottom centre on the bottom centre of their tile.

## Shared rules

- Positive y points down. Movement per step uses the average of the old and new speed. Speeds stop at 500 px/s.
- Solid tiles block from all sides. Outside the map counts as solid.
- Actors touch when their rectangles overlap.
- A stomp needs a falling player whose feet are at most half the enemy's height below its top. Any other touch loses the game.
- Buttons: left and right walk, A raises the learner's `game.onPress("A")`. After the end, A restarts.

- `game.onTouch("name", (ding) => { … })` runs once per contact and replaces the fixed behaviour of every object with that name. The name is the label or the drawing key, without regard for capitals or hyphens. `ding.remove()`, `game.score`, `game.lives`, `game.win()`, `game.lose()` and `player.toStart()` belong to it. The Arcade output does not support these and says so.

- `player.x`, `player.y`, `ding.x` and `ding.y` give the bottom centre in pixels. y grows downwards, so a smaller y is higher. Objects also have `ding.vx` and `ding.vy`, in px/s. They have no gravity and stop at solid tiles.
- `game.onUpdate("name", (ding) => { … })` runs 60 times per second for every object with that name, before anything moves.
- `game.onTile("name", () => { … })` runs once per contact with tiles whose `id` has that name: standing in a decoration, or against or on a solid tile.
- `player.throw("name")` throws that drawing at 200 px/s in the walking direction, at most 10 at once. It ends at a solid tile. `game.onHit("name", (ding) => { … })` runs when a throw hits such an object; the throw then disappears. Without that rule it flies on. `game.onPress("B")` adds a second button.

- `game.onUpdate(() => { … })` without a name runs 60 times per second for the whole game.
- `game.onLevel(() => { … })` runs at the start of every level. `game.level` and `game.levels` count from 1. `game.nextLevel()` goes on after the current step and wins the game in the last level. Score and lives stay, objects start again.
- `game.tiles("name")` gives the places of all tiles with that name (`col`, `row`, `x`, `y`). `game.things("name")` gives all objects with that name. `game.place("name", place)` puts an object there and removes the tile. At most 240 objects per level. The place can also be `{ x, y }` in pixels: the middle and the bottom of the object.
- `game.random(from, to)` gives a whole number between the two, both included.
- `ding.lives` and `ding.gravity` belong to one object. An object with gravity falls and stands on solid tiles.
- `player.image = "name"` and `ding.image` show another drawing, `flip` mirrors it. The collision box does not change.
- `player.onWall()` tells whether the player pushes against a solid tile. `player.gravity` may change during the game.
- `player.say("text", ms)`, `ding.say(…)` show a balloon, 2 seconds by default. `game.splash("text")` shows a message that waits for A; the game stands still meanwhile.
- `game.sound("name")`, `game.shake()` and `ding.remove("effect")` only change what you see and hear. Reduced motion hides shaking and particles.

- Animation only changes what you see. The player animates while walking and when `player.image` is set, actors always. The collision box is the full drawing and stays equal for every frame. Frame timing is not compared between the outputs. The web version shows still drawings when reduced motion is on.

`animations` and `labels` were added in P7. Rooms without them keep their meaning. A program from before P7 ignores labels. It refuses an animated drawing when one of its frames has an empty edge, and otherwise shows it still.

## Timing tolerance

The web runtime steps at 1/60 s. Arcade steps at its own frame rate and runs overlap events between frames. A replay matches when the gameplay events (pickup, defeat, win, lose) have the same order and IDs, the movement events (jump, land) have the same order, each event falls within 100 ms and each landing within 6 px. The order between a gameplay event and a landing less than 100 ms apart is not guaranteed. 6 px is what the player walks in 100 ms.
