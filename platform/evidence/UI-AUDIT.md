# UI audit, 2026-12-24

All 28 findings are fixed. Ranked list with evidence per finding: `.harness/runs/UI-AUDIT-2026-12-24/FINDINGS.md`. Before and after: `UI-AUDIT/desktop-*.png`, `UI-AUDIT/telefoon-*.png`. `brand_motion.md` was identical to the harness template, so nothing was merged.

## Measured before and after

| Check | Before | After |
|---|---|---|
| Code editor starts at (phone 375 × 740) | 442 px | 354 px |
| A button inside the preview frame, 375, 768 and 1440 px | cut off | visible |
| Level grid on a phone | lines missing in half the level | complete |
| Lessons page, layout shift | 0.164 on 11 of 16 loads | below 0.02 on every load |
| Gap between exhibition cards | 0 px | 16 px |
| Success message | warning colours | own green tone |
| Body text at 200 % text size | did not grow | grows, also the code and the error line |

## Checks

- Probe on 27 screens at 320, 375, 768, 1440 and 1920 px, and at ten widths from 600 to 1200 px: no page overflow, no low contrast, no small targets. Two messages remain and are intended: the Proefles table scrolls inside its own frame on a phone, and one label on the runtime test page is for screen readers only.
- Unit tests 82 of 82. In Edge and Chrome: Studio 17, lessons 17, arcade 15, runtime 15, export 14, reflection 11, pilot 13, a11y 18, new UI checks 7. In Edge: assets 15, jump 21, storage 9.
- Dialogs closed after 60 ms, four times in a row: nothing stays open, focus returns.
- One Edge check in `pilot/browser.cjs` failed once in the full run. Its block on workers could arrive too late in the nested frame. It now sits in the frame source; passed 4 of 4 repeats and the full run.

## Reproduce

    node platform/pilot/ui.cjs          (PLAYWRIGHT, CHANNEL=msedge|chrome)
    node .harness/runs/UI-AUDIT-2026-12-24/audit.cjs <folder>

## Left open and not verified

- Launch mark: built on 2026-12-25, see LAUNCH.md.
- Hyphens in very long words: the rule is set, but the test browser broke the word without a hyphen. It needs a Dutch hyphenation list in the browser.
- Not tested: Firefox, Safari, a real touch screen, Chromebook, digital board, a real screen reader, pupils.
