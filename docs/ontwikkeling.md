# Development notes

Dutch game development for ages 12–14 after Blockly, JavaScript and HTML. Students change one mechanic, make their own game and website, then review AI suggestions and exhibit selected work in a class arcade.

## Start a build session

Follow the local assistant instructions first. The [design brief](../design/README.md) distinguishes teacher decisions from proposals. The [platform workspace](../platform/README.md) describes the first build. The Studio has no installed framework or development server yet.

Run from the root of the repository with Python 3 and PyYAML (install with `python -m pip install PyYAML` if missing).

    python scripts/plan.py
    python scripts/plan.py P1
    python arcade/verify.py

The planner reads [the task queue](../design/tasks.yaml), checks dependencies and prints one assignment. It never starts workers or runs submitted code. The archive verifier needs the local source archives and release ZIP. A successful check confirms preparation, not student outcomes.

## Existing work

| Area | Entry | Use |
| --- | --- | --- |
| Original | [MakeCode source](../super_marcus-main/main.ts) | Preserve Blocks, maps and Latin |
| Browser | [Super Marcus Remastered](../remastered/index.html) | Open offline. Rebuild with `python remastered/build.py` only when changing the game |
| Hardware | [Pocket](../pocket/README.md) | Manual TypeScript port. Physical board validation pending |
| Jump exercise (P1) | [Springen](../platform/jump/README.md) | Open platform/jump/index.html offline. Approved by the teacher on 2026-12-24 |
| Twin output (P11) | [Web and Meowbit](../platform/portable/README.md) | One room, two outputs. Board test pending |
| Project saving (P2) | [Save and recover](../platform/storage/README.md) | T2 passes, second computer confirmed by the teacher |
| Safe running and web export (P3) | [Run, stop and export](../platform/runtime/README.md) | T1 and T3 pass in Edge and Chrome |
| Game Studio (P6) | [Open the Studio](../platform.html) · [notes](../platform/studio/README.md) | T1, T2 and T6 pass in Edge and Chrome. Teacher review pending |
| Sprites and levels (P7) | [Open the Studio](../platform.html), then Mijn game · [notes](../platform/assets/README.md) | T2, T3 and T6 pass in Edge and Chrome. Teacher review pending |
| Website and export (P8) | [Open the Studio](../platform.html), then Mijn game · [website](../platform/website/README.md) · [export](../platform/export/README.md) | T2, T3, T4 and T6 pass in Edge and Chrome. Teacher review pending |
| Class arcade | [Open the arcade](../arcade/index.html) | Ten remasters in one file. The site links here |
| Student release player (P4) | [Open the example](../platform/arcade/index.html) · [notes](../platform/arcade/README.md) | T4 and T6 pass in Edge and Chrome. Teacher review pending |
| Compare a proposal (P5) | [Open the Studio](../platform.html), then Mijn game · [notes](../platform/reflection/README.md) | T4 and T5 pass in Edge and Chrome. Teacher review pending |
| Lessons and review (P9) | [Lessons](../platform/lessons/index.html) · [review](../platform/lessons/nakijken.html) · [notes](../platform/lessons/README.md) | Software checks pass in Edge and Chrome. Teacher review pending |
| Exhibition builder (P9) | [Make an exhibition](../platform/exhibition/index.html) · [notes](../platform/exhibition/README.md) | Software checks pass in Edge and Chrome. Teacher review pending |
| Classroom pilot (P10) | [Pilot lessons](../platform/pilot/index.html) · [device check](../platform/pilot/toestel.html) · [notes](../platform/pilot/README.md) | Prepared. Blocked until a class and school devices have tried it |
| Later work (P12–P30) | [Evidence per task](../platform/evidence/) · [task queue](../design/tasks.yaml) | Skills, blocks first, own variables, one route. Teacher review pending |
| Classroom collection | [Inventory and pipeline](../arcade/README.md) | Ten local source snapshots. Use synthetic releases for the first selector test |
| Interface | [Stitch review](../design/review-v2.md) | Visual evidence only |
| Build decisions | [Architecture](../design/architecture.md) | Web export, portable project recovery and optional hardware profile |

The site links to the retro arcade in `arcade/index.html`. The teacher approved all ten games for publication on 2026-12-27. The rest of `arcade/` (source archives, inventories and work files) stays out of the Git repository, apart from its README, catalogue and `selector.md`. After `python arcade/shared/library.py`, run `node platform/studio/vindbaar.cjs` and `node platform/pilot/pakket.cjs`. `python arcade/verify.py` therefore only works on a computer that has that folder.

Keep the games, archives, existing design evidence and release files intact during platform work. Keep real student submissions, credentials and raw run logs out of the platform tree. Publishing requires separate authorization.

## Vindbaarheid

`node platform/studio/vindbaar.cjs` schrijft de tags in de pagina's en maakt `robots.txt`, `sitemap.xml`, `llms.txt` en `resources.json`. Verandert het adres van de site, pas dan enkel `BASE` in dat bestand aan en voer het opnieuw uit. Doe dat ook als je een les verandert: een test meldt het als iets verouderd is. De voorbeeldafbeeldingen voor gedeelde links staan in `docs/beeld/social-preview*.png` (1200 × 630).
