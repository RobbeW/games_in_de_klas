# Interface specification · proposed revision

Use the existing brand tokens. Use the pixel controller as the logo (32 by 20 px, white on dark; chosen by the teacher on 2026-12-27, replaces the stepped flag) in the Studio, not on the landing pages: those show the title only, as on the sibling sites (teacher decision, 2026-12-27) and keep the warm light Home/Studio, dark Player/Arcade split. Roboto for reading, monospace for code, pixel type only for short titles. White accent, 10–16 px radii, visible focus, flat active fill with inset straight bar. Preserve the RW favicon. Use real sprite thumbnails.

## Home → project
The landing page is `index.html`, the Studio is `platform.html`, as on the sibling sites (teacher decision, 2026-12-27). `en.html` is the English landing page with an NL | ENG switch; the Studio stays Dutch.

“Bouw je eigen game met JavaScript” with a working jump preview. “Begin met bouwen” offers Nieuw project, Ga verder (local draft with timestamp) and Open projectbestand. “Bekijk de klasarcade” goes directly to the collection. Provide an empty first visit and a recoverable invalid-file message. Avoid exposing another student’s work on shared devices.

## Studio → test → save
Keep the project name and active workspace distinct. Voorbeeld is resettable, Oefening saves by exercise ID, Mijn game owns editable files. Switching never replaces another draft. Offer an explicit preview and confirmation for copying code. Mijn game opens with blocks; JavaScript is the second option. Switching never loses blocks or code. Students make their own variables with “Maak een variabele…” in Variabelen, as in MakeCode; a variable is a red pill that fits a number field. The route never calls a skill optional.

At 1280 × 720 use a collapsible left task panel, flexible central JS editor and a right 320 × 240 preview. Show the instruction, Run and Stop together. A block inserts editable JS at the caret by click or keyboard, with undo. Offer a drag shortcut. Blocks and their toolbox follow MakeCode and Blockly in de Klas, which students know (teacher decision, 2026-12-24): category list with colour stripe left of the editor, flyout beside it, notched statements, hexagonal conditions, C-shapes around code and round white value fields. Text code stays authoritative. Show failures beside the relevant line with a Dutch explanation. Sprites and Wereld edit personal assets. Website opens index.html and style.css with the live game. AI appears only at the final milestone.

Show “Lokaal bewaard om 10.34” separately from “Projectbestand downloaden”. After another edit show “Nieuwere wijzigingen op dit toestel”. On storage failure show “Lokaal bewaren lukt niet. Download nu je project.” Keep the editor intact. Before leaving, offer a portable copy. A download request alone cannot prove a durable save.

## Player ↔ Arcade
Test opens the current scene. Play starts on user input. Show one HUD, mission and actual bindings. Escape pauses, resume restores focus. Return to the invoking editor or selected arcade cover. Standalone HTML has no application back link. Touch controls stay outside the playfield.

Keep six visible covers when space permits. Filter by title or alias. Show version choice only when both releases exist. Support empty collection, no matches, corrupt game and retry. A failed launch leaves the library usable. On phones use two columns and expandable detail. For Studio use Opdracht / Bouwen / Testen tabs, preserving edits. No hover-only actions.

## Next mock-ups in order
1. Studio with a filled-in exercise, failed airborne check and corrected personal version.
2. Project opener, local-only change, failed write and restored draft.
3. Website editor with export preview and private/public distinction.
4. Arcade return, empty search and original/remaster comparison.
