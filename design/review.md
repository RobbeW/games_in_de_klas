# Stitch review · keep the visual direction, revise the learning flow

Reviewed the four supplied screen.png renders, design overview and code.html files inside [the original ZIP](../stitch_games_in_de_klas.zip). Links below open unmodified PNG copies. HTML line references use the four numbered folders inside the ZIP.

## What transfers

- [Home](reference/01_home.png) pairs a concrete question and an immediately visible example. Keep the compact family header, split hero and five-step path. Replace “Bouw je eigen game met blokken” and the promise of twelve lessons. The course now follows JavaScript and HTML.
- [Studio](reference/02_game_studio.png) gives the simulator a stable position next to the work. “Probeer −180. Wat verandert er?” is the right kind of prompt. Use the empty dotted workspace for code and observable feedback. The original prompt explicitly requested blocks, so the change comes from the later curriculum decision.
- [Player](reference/03_fullscreen_player.png) keeps controls visible against a quiet backdrop. Preserve its 4:3 stage and key legend.
- [Arcade](reference/04_class_arcade.png) is the strongest fit. Six distinct covers, a selected game, a mission and one clear play action make browsing easy to understand. Preserve this hierarchy as the collection grows.

## Ranked changes

| Priority | Where and evidence | Consequence and response |
|---|---|---|
| 1 · blocks classroom use | Studio shows “Mijn ruimteavontuur”, selected Super Marcus and static “Opgeslagen” together (line 136). Lines 398–431 switch example images and show a dialog. | Learners cannot tell whose code they are editing or what they can recover. Separate example, exercise and personal drafts. Show local and portable save states independently. |
| 2 · blocks navigation | Home 134, 157, 161, Studio 328, Arcade 252 and Player 122 refer to named HTML pages absent from this ZIP. Player links only to Studio. | Connect real routes. Pass selected game, version and return destination. Restore focus. |
| 3 · blocks offline play | All pages request CDN styling and fonts. Home 290/295 and Studio 420/425 swap remote images. Player 150 is a still image. | Use the ZIP for composition. Package the actual runtime and local assets separately. |
| 4 · risks exclusion | Studio 110, Player and Arcade 106 set a 1024 px minimum height with large-screen overflow hidden. Renders are 1440 × 1024. | Controls may be unreachable on a 720 px laptop. Test reflow and keyboard reachability (WCAG 1.4.10, 2.1.1). |
| 5 · misleading game state | Player screenshot shows hearts and Dutch counters obscuring baked-in English counters. The cliff and character also change from Studio. | Reuse the active scene and render one live HUD. Separate cover art from gameplay. |
| 6 · polish | Studio wraps Volledig scherm awkwardly. Home and Studio show different contexts for jump instructions. | Shorten the control or give it its own row. Keep the same example and input labels. |

Layout, typography, colour direction and copy checked visually from supplied renders. Purple, paper and white establish continuity. Focus-visible classes exist. No explicit reduced-motion query found in the four HTML files. Live keyboard behaviour, contrast ratios, assistive technology, zoom, narrow layouts, motion and error states were not verified. These are mock-ups, not evidence of working software or WCAG compliance.
