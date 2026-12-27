# Stitch round 2 · comparison and handoff

**Decision proposed:** use the v2 teaching flow and light/dark layouts. Recover v1’s illustrated arcade covers. Treat both exports as visual references. Build one working lesson before expanding the editor.

Evidence: [round 2 prompt](stitch/games-in-de-klas-v2.yaml), [ZIP](../stitch_games_in_de_klas_v2.zip), [round 1 review](review.md). Numbered source citations below refer to code.html in the corresponding ZIP directory. Screenshots are byte-for-byte copies.

| Screen | Keep | Change before implementation |
|---|---|---|
| [01 Home](reference/v2/01.png) | Clear JavaScript headline, editable velocity and predicted arc | Show the outcome after changing the value. Link the family section to the sibling courses. |
| [02 Projects](reference/v2/02.png) | Local timestamp, progress and portable file explanation | Remove the Weergave switcher. First visit, invalid file and conflict are prototype states. A student should see one appropriate state. Hide shared-device details by default in shared mode. |
| [03 Studio](reference/v2/03.png) | Exercise, code, preview and results together. Three distinct workspaces. | Remove the one-click solution from the initial exercise. Stage hints. Grow the short textarea into the available centre pane. Keep line numbers tied to editing. |
| [04 Website](reference/v2/04.png) | Student HTML next to the game and controls | Bind both file tabs and preview to the actual source. The pictured heading and line numbers do not align. Show the private/public export choices in a separate review frame. |
| [05 AI](reference/v2/05.png) | Side-by-side trial, rejection and private reflection | Show the same third crystal and landing zone in each run. A higher arc alone cannot tell Nova whether the game became too easy. Keep rejection a complete outcome. |
| [06 Player](reference/v2/06.png) | Single HUD, intentional start and centered 4:3 stage | Verify running state, touch controls and return to the selected game. |
| [07 Arcade](reference/v2/07.png) | Clear selection and large play action | Four near-identical geometric covers lose v1’s individuality. Use student artwork or game captures. Keep cover art separate from the HUD. |

## Ranked implementation risks

1. **Broken journey.** All 31 literal relative HTML href occurrences (including script templates, counting repeats) resolve outside the archive inventory after stripping query and fragment. Example: 03 line 354 points to ../player/Player.html while the package contains 06_fullscreen_player/code.html. Check each of the 15 intended transitions separately. 07 line 202 hardcodes a game. 06 lines 210–222 use the origin to choose a title. Launch an alternative game and verify title, scene, release and focus on return.
2. **False confidence in saved work.** No IndexedDB or localStorage references in the seven pages. Project selection and AI status text (05 lines 239–247) illustrate intended states. Verify T2 and T5 before displaying successful persistence.
3. **Misleading feedback.** 03 line 463 checks a literal string. Equivalent spacing could fail. Test grounded, rising and landed button presses in isolation. Accept an equivalent early return. A matching comment must never pass. 04 lines 271–284 draw a preview and bind export dialog actions without implementing the full editing/export cycle.
4. **School device and offline risk.** Every page still loads Tailwind remotely (line 5) and applies a 1024 px body minimum (line 117). No separate 720 px or phone captures. Test T3 and T6. Each file now includes a reduced-motion rule, an improvement over v1.
5. **Accessibility and polish.** Copy, layout, colour hierarchy and typography inspected on supplied desktop renders. Preserve textual test outcomes next to colour. Check keyboard access and focus (WCAG 2.1.1 and 2.4.7), reflow (1.4.10), contrast (1.4.3 and 1.4.11), and announced results (4.1.3). No live browser, contrast, zoom, gesture, motion or assistive technology validation. No conformance claim.

## Evidence still needed

For a focused next review request 1280 × 720 Studio with failing and corrected code, 390 px project recovery after storage failure, the public/private export dialog, and a 24-game collection with distinct student artwork. Test working save, execution, isolation and playback separately using [T1–T6](evaluation.md). The 7 final inline scripts passed Node syntax checks only. ZIP integrity passed. No application code changed.
