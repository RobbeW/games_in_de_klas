# Exercise roadmap · draft for teacher review

Draft of 2026-12-25, with the teacher's first decisions worked in (see the end). Nothing here is built yet. Skills come from reading `super_marcus-main/main.ts`.

## How every exercise works

| Step | Where in the Studio | What the student does | Assets |
|---|---|---|---|
| **1. Kijk** | Voorbeeld | Plays one small piece of Super Marcus, predicts, then sees the code that does it | Marcus |
| **2. Doe na** | Oefening | Rebuilds it with blocks, then adjusts the code, with hints and a test that checks the behaviour | Ready-made kit |
| **3. Maak eigen** | Mijn game | Uses it in their own game, changes it, or skips it and says why | Their own |

The kit is the moon set that already exists: astronaut, crystal, robot, ship and moon tiles. Everyone draws on the same kit, so tests and class discussion stay comparable. In step 3 there is no single right answer.

## From blocks to code

Each "Doe na" exercise that involves code has two halves. Students first build the rule with blocks, then meet the same rule as code and adjust it.

| Half | What students see | What they can change |
|---|---|---|
| **Bouw met blokken** | Loose blocks to snap together. The matching code appears next to them, read-only. | Order of the blocks, values in the white fields |
| **Pas de code aan** | The code of the rule they just built, with a few marked places | Only the marked places: a number, a name or a condition. The rest is locked, so a missing bracket cannot stop them. |

The help shrinks over the course:

| Skills | Blocks | Marked places in the code |
|---|---|---|
| 2, 5 | All blocks are there, students set values | One number |
| 6, 8, 9 | Students choose and order the blocks | A number and a name |
| 10, 11, 12 | A few blocks too many, so they must choose | A condition, and one line to complete |
| 13–17 | Built as: blocks first, as in 10–12 | Two places, two hints |
| 18–25 | Blocks only as help on request | Several places, few hints |

**Mijn game** opens with blocks (decided 2026-12-27). Students copy a rule from an exercise into it and it arrives as blocks, with the JavaScript shown underneath. JavaScript is the second option, behind a switch. Going back to blocks works when every line has a block. Otherwise the Studio names the line and the code stays.

The step goes one way, from blocks to code. Turning edited code back into blocks is not planned: it breaks as soon as a student writes something the blocks do not know.

### Example: skill 8, Voorwerpen verzamelen

1. **Kijk:** Marcus walks through a pilum and it disappears. "Wat gebeurt er als Marcus ze niet aanraakt?"
2. **Doe na, blocks:** snap `verwijder kristal` into `wanneer speler … raakt` and choose `kristal`.
3. **Doe na, code:** the same rule, marked places shown here between « ». A second object, `ster`, does not react yet. Change the name so that the star disappears instead.

   ```js
   game.onTouch("«kristal»", (ding) => {
     ding.remove();
   });
   ```

4. **Maak eigen:** copy the rule and use the name of something you drew.

### What students adjust, per skill

The code names marked * are proposals and do not exist yet.

| # | Skill | Build with blocks | Adjust in the code |
|---|---|---|---|
| 1, 3, 4 | Sprite, wereld, vast of versiering | Drawing and level editor, no code | None |
| 2 | Je held besturen | `zet loopsnelheid op 60` | The number in `player.speed = «60»` * |
| 5 | Zwaartekracht | `zet zwaartekracht op 350` | The number in `player.gravity = «350»` |
| 6 | Springen | Button A, `als speler op de grond`, `zet sprongsnelheid` | The number −150, then the condition `player.onGround()` |
| 7 | Platformen | Level editor | The jump speed, until the route works |
| 8 | Verzamelen | `wanneer speler … raakt`, `verwijder` | The name in `game.onTouch("«kristal»", …)` * |
| 9 | Punten tellen | `verander score met 1` | The number in `game.score += «1»` * |
| 10 | Winnen | `als score ≥ 3`, `win` | The comparison in `if («game.score >= 3»)` * |
| 11 | Een vijand maken | `wanneer speler robot raakt`, `verlies` | The name, and the line `game.lose()` * |
| 12 | Levens en verliezen | `verander levens met −1`, `als levens = 0` | The start number and the condition `game.lives === 0` * |
| 26 | Een spelpagina maken | Title, text and list blocks | Text in the HTML, a colour in the CSS |
| 27 | Testen en verbeteren | None | One number in the proposal |
| 28 | Je game delen | None | None |

## The skills

All skills form one route for every student (decided 2026-12-27). The Studio and the lessons never call a skill optional. A student can still open any skill from the list.

Numbers in the Studio, compared with the numbers in this document: 1–12 are the same, then 13 and 14 are choices and loops, D is 15–19, E is 20–23, F is 24–27, the repairs of Super Marcus are 28 and G is 29–31.

Status today: **Ready** = the Studio can do it. **Automatic** = it happens in the game, but students cannot program it. **New** = still to be built. Skills 1 to 7 have all three steps since 2026-12-25 (`platform/evidence/P12.md`), and skills 8 to 12 since 2026-12-26 (`platform/evidence/P13.md`). Skills 13 to 17 follow since 2026-12-26 (`platform/evidence/P14.md`) and skills 18 to 28 since 2026-12-26 (`platform/evidence/P15.md`), both waiting for teacher review. The exercises now use the drawings of Crashing Astromo: burger, wrench, alien, floating stone and flag instead of crystal, star, robot, meteor and ship. The Today column describes the situation before that.

### A · Mijn held

| # | Skill | Kijk: Marcus | Doe na: kit | Maak eigen | Code idea | Today |
|---|---|---|---|---|---|---|
| 1 | Een sprite maken | Marcus is 25 pixels wide, a tile 16: which gap does he fall through? | Finish a half-drawn astronaut, then make him narrow enough for a one-tile gap | Draw your own hero | Sprite size in pixels changes what fits in the level | Ready |
| 2 | Je held besturen | Left and right, speed 100 | Make the astronaut walk, then change the speed | Choose a speed that suits your hero | Object, property, value | Automatic |

### B · Mijn wereld

| # | Skill | Kijk: Marcus | Doe na: kit | Maak eigen | Code idea | Today |
|---|---|---|---|---|---|---|
| 3 | Een wereld bouwen | Sky, hill and ground tiles | Lay a moon floor from tiles | Draw tiles and build your own place | Grid, column and row | Ready |
| 4 | Vast of versiering | Marcus stands on the ground but walks past the hill | Fix a floor the astronaut falls through | Decide what is solid | True or false | Ready |
| 5 | Zwaartekracht | Marcus falls with gravity 350 | Compare moon and earth gravity | Choose gravity for your world | Change one variable at a time | Ready |
| 6 | Springen | A gives vertical speed −150 | Jump higher, complete the ground check, repair a faulty one | Choose your jump | Event, condition | Ready, "complete" step is new |
| 7 | Platformen om op te springen | A gap and a ledge Marcus just reaches | Measure the jump, then place a platform within reach | Build a route with an easy and a hard jump | Measure, test, adjust | Ready |

### C · Mijn spelregels

| # | Skill | Kijk: Marcus | Doe na: kit | Maak eigen | Code idea | Today |
|---|---|---|---|---|---|---|
| 8 | Voorwerpen verzamelen | Touching a pilum removes it | Make the crystal disappear on touch | Choose what there is to find | Touch event | Automatic |
| 9 | Punten tellen | Each pilum adds 1 to the score | Count crystals, then make one worth 3 | Decide what earns points | Variable that changes | New |
| 10 | Winnen | Reaching the flag: "Vincis!" | Win at the ship, only with enough crystals | Your own win rule | Condition with a comparison | Automatic |
| 11 | Een vijand maken | A barbarian costs a life | Place a robot that ends the game on touch | Draw an enemy that belongs in your world | Second touch event | Automatic |
| 12 | Levens en verliezen | Five lives, "Perdis!" at zero | Lose one life per touch, game over at zero | Choose the number of lives, or none | Variable and condition together | New |

After skill 12 every student has a complete small game: hero, world, goal, danger, win and lose.

Added on 2026-12-27 as skills 13 and 14 (`platform/evidence/P24.md`).

| # in the Studio | Skill | Kijk: Marcus | Doe na: kit | Maak eigen |
|---|---|---|---|---|
| 13 | Kiezen met anders | The flag answers when there are too few pila | Flag answers with `else`; alien speeds up with `else if`; repair the order; type the three lines | An answer for the player, or rising difficulty |
| 14 | Herhalen met lussen | One `for` hangs five pila | Trail with `herhaal`; spacing with `for`; a different level each time with `terwijl`; type both lines | A trail, a row or a series of obstacles |

### D · Meer spel

| # | Skill | Kijk: Marcus | Doe na: kit | Maak eigen | Code idea | Needs | Today |
|---|---|---|---|---|---|---|---|
| 13 | Op een vijand springen | From above: 3 points. From the side: a life lost | Give the robot two outcomes | Choose how to beat your enemy | If … else, comparing heights | 11, 12 | Automatic |
| 14 | Een vijand laten bewegen | The barbarian follows Marcus | A robot walks back and forth, then follows | Choose how your enemy behaves | Repeated check | 11 | New |
| 15 | Gevaarlijke tegels | One tile ends the game at once | Add a crater you must jump over | Lava, water, thorns … | Event on a tile | 12 | New |
| 16 | Bewegend gevaar | A fireball goes up and down | A meteor on a fixed path | Your own trap | Path and time | 12 | New |
| 17 | Iets gooien | B throws a pilum, if you have one | Shoot a crystal, using one up | Your own tool | New object, stock | 9, 11 | New |

### E · Leven en verhaal

| # | Skill | Kijk: Marcus | Doe na: kit | Maak eigen | Code idea | Needs | Today |
|---|---|---|---|---|---|---|---|
| 18 | Animatie | The pilum spins | Two frames for a walking astronaut | Animate your hero or an object | Frames and time | 1 | Ready |
| 19 | Beeld past bij beweging | Two versions of Marcus turn round: where can you see it? | Show a jump picture in the air | Poses for your hero | Several conditions in order | 6, 18 | New |
| 20 | Personages laten praten | The oracle gives advice in Latin | The robot gives a hint | Your own dialogue or story | Text, sequence | 8 | New; start, win and lose texts are ready |
| 21 | Geluid en effect | The screen shakes when Marcus loses | A sound on pickup, a shake on losing | Your own feedback | Calling a function | 8 | New; fixed sounds exist |

### F · Een grotere game

| # | Skill | Kijk: Marcus | Doe na: kit | Maak eigen | Code idea | Needs | Today |
|---|---|---|---|---|---|---|---|
| 22 | Een wereld groter dan het scherm | The camera follows Marcus | Extend the moon by one screen | A longer level | Position in world and on screen | 7 | New |
| 23 | Meer levels | Five levels, chosen by `CurrentLevel` | The ship leads to a second room | A level that is harder in one way | Own function, state | 10 | New |
| 24 | Veel tegelijk plaatsen | One loop puts a pilum on every marked tile | Place ten crystals with a loop | Fill your level | Loop | 8 | New |
| 25 | Een eindbaas | Three hits, "Et tu, Marcus?" | A robot boss with three lives | Your own final challenge | Combining everything | 12, 14, 17 | New |

### G · Tonen en verbeteren

These already work in the Studio. They need an exercise, not new technology.

| # | Skill | Kijk | Doe na | Maak eigen |
|---|---|---|---|---|
| 26 | Een spelpagina maken | A page about Super Marcus | Add the missing controls to a moon page | Your own page in HTML and CSS |
| 27 | Testen en verbeteren | A proposal that makes Marcus worse | Compare two versions of the moon game | Test a proposal and decide with a reason |
| 28 | Je game delen | What becomes public | Find the private detail before exporting | Export and add to the class arcade |

## Repair exercises hidden in Super Marcus

Built on 2026-12-26 as "Herstel Super Marcus" (group "Fouten uit het origineel"), skill 28 in the Studio. Each mistake was checked in the original code and in Microsoft's public MakeCode source. It was not replayed in MakeCode itself.

| Exercise | Mistake in the original | Belongs to |
|---|---|---|
| Eén aanraking, één leven | Touching the boss costs a life again and again while they overlap, so one touch costs all lives | 12 |
| De juiste barbaar | The check looks at the last barbarian made, not at the one Marcus touches | 13 |
| Alles opruimen | The next level clears types that never exist, but not the fireballs | 23 |
| Springen aan het plafond | The jump checks for speed 0. That is also true when Marcus bumps his head. The earlier note about the highest point was wrong: there the speed is almost never exactly 0 | 6 |

Our engine counts one touch once, so the first exercise imitates MakeCode's repetition with `onUpdate`.

Climbing walls, also in Super Marcus, is left out: it hides the ground check that skill 6 teaches. It could become an extra.

## Order of building

Each step is usable in class on its own.

1. **Exercise frame, with A and B.** Lessons with their own room, kit and tests. Blocks that snap together, and code with marked places. These two are new; the drawing and level editors already exist. Walking becomes something students program.
2. **C.** Touch, score, win, lives. This is the biggest step for "this is my game".
3. **D and E.** Enemy behaviour, traps, poses, dialogue and sound.
4. **F.** Camera, levels, loops and boss. The largest change to the game engine.

G gets its exercises alongside step 2, because students then have a game worth showing.

Projects made with the current version must keep opening after every step.

## Decisions

Teacher, 2026-12-25:

- Every skill is for everyone. There are plenty of lessons. (First 1–12 and 26–28; all skills since 2026-12-27.)
- The moon set is the kit for "Doe na", and "Mijn game" starts nearly empty.
- Students go from blocks to code in which they adjust certain elements. Director reading, to confirm: they therefore program collecting, winning and enemies themselves.

Teacher, 2026-12-27:

- The former choice skills are part of the one route, without any mention that they were optional. Lessons 5, 6 and 7 cover them (`platform/evidence/P26.md`).
- Students make their own variables with blocks in Mijn game.
