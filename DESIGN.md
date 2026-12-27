# Design: Games in de Klas

How this project applies `brand_motion.md`. It never redefines the palette.

## Deliberate exceptions

| Scope | Exception | Reason | Agreed (date) |
| --- | --- | --- | --- |
| Launch screen | Mark and title only, no caption or subtitle | Teacher's choice: "no subtitles" | 2026-12-25 |

## Components and states

- **Launch mark "De sprong"** (`platform/studio/launch.js`, `launch.css`): Marcus jumps the gap, a coin appears. It comes from the start page experiment and lesson 1. Once per visit, start page only, 1.2 s, then a 240 ms fade. Any key, click or tap closes it. Reduced motion: fades only. The other two sketches are in `design/launch-marks/index.html`.
