# Evaluation · proposed criteria

## Student learning
Use three descriptive levels per goal. “Nog te tonen” means no repeatable demonstration yet. “Met hulp” means the learner can demonstrate with prompts. “Zelfstandig” requires the evidence below plus an explanation in the learner’s own words. Record unavailable evidence separately. No numeric weights are agreed.

| Goal | Independent demonstration | Follow-up question |
|---|---|---|
| G1 | Reproduce two jumps and explain the role of velocity | Wat hield je gelijk? |
| G2 | Fix the guard and demonstrate floor, air and landing cases | Waarom werkte de vorige voorwaarde niet? |
| G3 | Transfer to a personal level and justify an original choice | Wat veranderde je voor je eigen held? |
| G4 | Open the game offline, explain the HTML controls and adjust the CSS | Waar pas je de uitleg aan? |
| G5 | Compare a preserved baseline with a tested suggestion, accepted or rejected | Welke test bepaalde je keuze? |

Review code, play and explanation together. Client-side history is formative. Never infer authorship from counters or penalize hint use. Provide a teacher-supplied suggestion if AI access is unavailable.

## Product checks · all pending
Record fixture, device, browser, action, expected and actual result, evidence and remaining risk. Mark pass, fail or untested per check.

- T1 · G1/G2. Predict, edit −150 to −180, run and compare height. A second airborne press fails to jump, a press after landing works. An inverted guard produces actionable feedback.
- T2 · G2/G3. Edit an exercise and personal sprite, reset the example, reload, export and reopen in a clean profile on another device. Compare source, assets, answers, current task and milestones. Corrupt import and denied storage leave live edits intact.
- T3 · G3/G4. Stop a nonterminating test in an isolated fixture. Host remains responsive. Extract website and open single HTML separately offline. Test controls, sound after input and restart without network requests.
- T4 · G4/G5. Mark private fields with synthetic sentinels. Verify absence in public artefacts. Switch between two games and back. No stale controls or audio. A rejected project never executes.
- T5 · G5. Preserve original, accept or reject a suggestion and restore original. Both revisions remain playable and the student explains the difference.
- T6 · All. Review each route at 375, 768, 1280 × 720, 1440 and 1920 px, keyboard only, touch, 200% zoom and reduced motion. Check empty, error, long Dutch titles and full collections. Measure 4.5:1 body text and 3:1 control boundaries and focus, 44 px touch targets. Verify visible focus and that controls remain reachable.

## Twin output acceptance

- T7 Replay a shared room with the same input sequence in the browser and Arcade simulator. Compare landing, pickup count, enemy defeat and win state. Introduce a browser-only API and verify a Dutch diagnostic identifies it while Web export and original source remain intact.
- T8 Compile for STM32F401, record flash headroom, verify UF2 family and recover the embedded project. On a real Meowbit verify cold boot, controls, peak memory under load, victory, loss and restart. Keep simulator evidence separate from board results.
