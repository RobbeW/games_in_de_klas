# Learning goals

Dutch-language capstone for Flemish students aged 12–14 after Blockly, JavaScript and HTML. Start with [Super Marcus](../super_marcus-main/main.ts), the teacher’s Roman platformer. The original MakeCode source remains available for comparison. Support students who need syntax reminders without forcing them to repeat Blockly.

| ID | Learner outcome | Observable evidence |
|---|---|---|
| G1 | Predict how changing a parameter affects motion | Prediction, two runs and explanation |
| G2 | Read, modify and debug a JS event and condition | Working jump, grounded check and explanation of a failed case |
| G3 | Transfer a mechanic to an original world | Own sprite, level and justified rule change |
| G4 | Present and share a game using HTML and CSS | Editable page, instructions and offline play |
| G5 | Evaluate assistance after independent work | Original snapshot, review of a suggestion and a repeatable comparison |

## Pilot · Springen en zwaartekracht

1. **Voorspel** — “Wat gebeurt er als je de verticale snelheid van −150 naar −180 verandert?” Record a prediction before running. Keep gravity at 350. Negative velocity points upwards.
2. **Pas aan** — Edit the number in a copy. Compare maximum height from the same launch point. Reveal the event snippet on request.
3. **Vul aan** — Complete the ground condition in the A-button handler. Offer a conceptual hint, then a method name, then a partial example.
4. **Herstel** — Invert a faulty condition. Test presses on the floor, in the air and after landing. Explain the failure. Accept equivalent implementations.
5. **Ontwerp** — “Kies een sprong die bij jouw wereld past. Toon waar de speler landt.” (Since 2026-12-26 students no longer explain their choices in their own game; the code and the level are the evidence.) Remove the scaffold by default. Keep help available.

This lesson deliberately drops Marcus’s wall climbing and velocity-only jump guard. The original is a comparison case. Later introduce collectibles, enemy overlap, level functions and the student’s own HTML page. Freeze a playable baseline before AI feedback. Students can reject a suggestion and explain why. Exhibit only the selected public release.
