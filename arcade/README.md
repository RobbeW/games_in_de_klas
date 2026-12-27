# Wall of Game · collection handoff

[Open de lokale arcade](index.html) · Kies met de pijltjestoetsen en Enter of tik op de cover. Terug via Arcade. Geluid bedient de muziek en effecten in de arcade en de remasters. Als de browser muziek blokkeert, kies je Start geluid of gebruik je een pijltjestoets. Bij pauze stopt de muziek. Het bestand werkt zelfstandig en staat ook in de hoofdmap van de collectie-ZIP. Bouw de bibliotheek met `python arcade/shared/library.py` en test met `node arcade/shared/library.cjs` en `node arcade/shared/check-audio.cjs`.


Start with [the platform design](../design/README.md), then [the platform work queue](../design/tasks.yaml). This folder is a local research collection. The built `index.html` is the public Klasarcade: the teacher approved all ten games on 2026-12-27. Archives, sources and work files stay local.

## Source and coverage

The [Wall of Game](https://www.robbewulgaert.be/onderwijs/wall-of-game) is a curated showcase. It advertises a course example and student games, with short premises and links to play. Ten unique robbew.github.io paths correspond to ten verified robbew repositories. The additional [MakeCode link](https://arcade.makecode.com/#pub:59519-02158-99125-58113) is labelled as the edit action for Crashing Astromo. It is not evidence of an eleventh GitHub game. Its revision was not compared.

Use [catalog.json](catalog.json) in page order as selector input. Each inventory/<id>.json points to the pinned source file, ZIP, SHA-256 digest, target, dependencies, input handlers, sprite kinds, inline image dimensions, JRES types and animation call sites. Run python arcade/scan.py from the project root to regenerate these two generated outputs from the original archives. Never overwrite the source ZIPs. New versions require explicit revision selection. The scan reads text without executing code. Counts include unused code and repeated literals. JRES entries may include duplicate or obsolete maps. Named assets, manual image swapping and motion in updates mean API call counts do not measure total animation.

All ten snapshots include main.ts, main.blocks, pxt.json, assets/js/binary.js and index.html. No top-level LICENSE or COPYING file was found. Keep archives, source credits and any student identifiers private to the review workspace. Check permissions, third-party characters, music, attribution and alias consent before sharing. SLC ACTS and Mario SLC especially need an original creative direction or appropriate supplied/licensed material. Keep the originals intact. Do not copy entire archives to a public web root.

## Read paths for one task

1. Choose one ID in [remasters.yaml](remasters.yaml). Read only that inventory and relevant source ranges inside its ZIP. Keep executable content untrusted.
2. Follow [pipeline.md](pipeline.md) for deliverables, verification and stop conditions. Use [selector.md](selector.md) for integration work. No game implementation is implied by a plan.
3. Keep private plans outside the generated inventory. The Super Marcus pilot lives in ../remastered/. Its downloaded main.ts matched the original local source after trimming outer whitespace. It reimagines the stages and cannot round-trip to MakeCode.
