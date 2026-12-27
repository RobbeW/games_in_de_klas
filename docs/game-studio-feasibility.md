# Game Studio feasibility

**Recommendation.** Own the editor and offline player. Treat MakeCode Arcade as a second, tested destination for a defined curriculum. Start with one-way transfer. Keep Microsoft’s editor available for every lesson.

## What we verified

- The local Blockly in de Klas assessment bundle reports Blockly 13.3.0. In Node a new custom jump block with default −150 was changed to −180, serialized to JSON and restored into a separate workspace. Both its type and edited number survived. This checks data persistence only.
- Super Marcus has 316 XML block elements across 53 types, excluding shadow elements. These include variable references, animation, tilemap fields and sprite overlaps. Its pxt.json requests device and animation. A generic XML reader alone cannot supply their semantics.
- The archived assets/js/loader.js sets simframe.src from assets/js/binary.js metadata, pointing to https://trg-arcade.userpxt.io/v1.12.3/---simulator. The existing HTML uses a site template. This bundle relies on a hosted simulator. The PXT CLI is absent from PATH.
- No editor UI, MakeCode compilation, offline browser execution or hardware test was performed.

## Architecture

1. Save a versioned project.json containing Blockly workspace JSON, stable sprite and tile IDs, indexed art, collision layers, controls, lesson state and metadata. Preserve disconnected blocks and layout. Never use compiled output as the only editable copy.
2. Walk connected, enabled blocks into a small typed list of events, conditions and actions. Validate values and references. Attach source block IDs for Dutch error messages. Distinguish A pressed from held. Define units, collisions, update order and overlap behaviour explicitly.
3. Preview and export share the same Canvas 2D interpreter. Use a fixed simulation step, 160 × 120 logical pixels, integer scaling where possible, nearest-neighbour rendering, and an Arcade-compatible palette with transparency at index 0. Keep editable sprite dimensions independent of screen dimensions.
4. A separate generator emits MakeCode TypeScript using known block-compatible patterns. Start with copying into a fresh Arcade project, then switching to Blocks. Introduce project packaging and tilemap resources only after manual transfer succeeds. Flag unsupported features before export and highlight the relevant block. Save the original when branching into MakeCode. Do not promise import of arbitrary edited Arcade projects.
5. Export a ZIP with index.html, project.json, game.json and cover.png. The HTML embeds a bundled classic script, styles, safe encoded data, sprites, levels and sounds. Avoid network calls, remote fonts, runtime module imports and fetching adjacent files. Provide the HTML separately for double-click play.
6. Build the classroom collection from selected project data and covers in a teacher import step. Validate schema, resource limits and aliases. Generate a static catalogue at collection time. Render only validated actions through a trusted, versioned player. Do not execute arbitrary submitted HTML or AI-generated scripts in the library. Keep an original project snapshot before the optional AI chapter.

## First decision test

Use one original student sprite, one platform, movement at 100 px/s, gravity 350 px/s² and A to jump at −150 px/s when grounded. This deliberately simplifies the original wall-climbing rules. Repeat at −180. For an ideal continuous jump the rises are about 32 and 46 pixels. Use these as sanity checks, not exact frame requirements.

| Check | Pass condition |
| --- | --- |
| Save and reopen | Edited values, sprite pixels, block connections and positions survive a browser restart. |
| Arcade transfer | Paste generated code into a clean project. Switch to Blocks, edit jump strength, run, switch back. No grey blocks, lost artwork or missing event handlers. |
| Behaviour | Both players clear the same test gaps, land on the same platform and reject a second airborne jump. Compare apex, landing and collision edges. |
| Offline | Extract the ZIP, disconnect the network and open index.html in a fresh profile on school devices. Verify input, restart, sound after user action and zero external requests. |
| Collection | Import two games with different controls. Switch between them and return without stale keyboard handlers or audio. Reject malformed files with a useful message. |
| Next risk | Test one custom tilemap with walls and one overlap before scaling the curriculum. Record the Arcade version and browser versions tested. |

If native editable MakeCode Blocks or exact Arcade physics is required from day one, favour an Arcade-first authoring flow and investigate packaging the simulator separately. Keep the offline player decision independent of the look of the studio.

## Technical references

- [Blockly custom blocks](https://developers.google.com/blockly/guides/create-custom-blocks/overview) and [workspace serialization](https://developers.google.com/blockly/guides/configure/web/serialization)
- [MakeCode project files](https://arcade.makecode.com/save), [grey blocks](https://arcade.makecode.com/blocks/javascript-blocks), [palette](https://arcade.makecode.com/developer/images)
- [Movement](https://arcade.makecode.com/reference/controller/move-sprite), [button events](https://arcade.makecode.com/reference/controller/button/on-event), [tile contact](https://arcade.makecode.com/reference/scene/is-hitting-tile)
- [Embedding](https://arcade.makecode.com/share) and [PXT static editor packaging](https://makecode.com/cli/staticpkg)

## Architecture update following the course sequence clarification

This course follows Blockly, JavaScript and HTML. Prefer testing a JS-first studio with optional visual instruction cards before investing in a general visual editor. Students own index.html, style.css and game.js. Bundle the same local game library into the offline edition. Keep the visual layer useful for inserting snippets and inspecting event flow. Never rewrite unsupported student code or execute arbitrary submissions in the teacher page. The earlier data-only interpreter design applies only to restricted projects. Free JS requires separate isolated execution and a different review path.

Source snapshot 29da381f035c6e5278de0ee89469629e3543e1f7 passed Python ZIP integrity testing. The [Arcade manifest](https://github.com/microsoft/pxt-arcade/blob/29da381f035c6e5278de0ee89469629e3543e1f7/package.json) pins pxt-core 13.3.3 and pxt-common-packages 14.2.1. Inspect [PXT controller](https://github.com/microsoft/pxt/blob/master/pxteditor/editorcontroller.ts), [decompiler](https://github.com/microsoft/pxt/blob/master/pxtcompiler/emitter/decompiler.ts) and [physics](https://github.com/microsoft/pxt-common-packages/blob/master/libs/game/physics.ts) separately. No upstream code was installed or run.

Use a paired jump lesson to decide between native Arcade authoring and JS-first authoring. Require equivalent playable MakeCode examples for lessons. If every student project must reopen in native Blocks, prefer Arcade authoring and independently validate offline packaging before adopting it.
