# Architecture · proposal for validation

Student-owned JS, HTML and CSS are authoritative. Visual cards insert snippets. Preserve comments, unfamiliar syntax and incomplete drafts exactly. Keep MakeCode Arcade examples alongside each lesson. Native import, block conversion and automatic synchronization remain research questions.

## Boundaries
- Lesson content supplies stable chapter/exercise IDs, versioned starter files, hints and behavioural checks. The immutable example, exercise drafts and personal game use distinct storage keys.
- Studio edits text and indexed assets. A shared versioned Canvas engine powers preview and export at 160 × 120 logical pixels. Start with one platform, gravity, collision and button events. Record physics units and deterministic input traces. UI code never owns game physics.
- Student code is untrusted. Keep the host, storage and teacher UI separate from execution. Prototype a terminable worker for student logic with bounded messages to a trusted renderer. Isolate HTML preview separately, restrict network and navigation, and test termination. If isolation is unproven, keep previews disabled for submitted work. Do not execute arbitrary submissions in the teacher page.
- Keep provider credentials and identifiable records out of student files. Start with teacher-mediated AI review. Remote integration and publication require separate decisions.

## Proposed portable .gik contract
A ZIP containing project.json (formatVersion, projectId, revision, courseVersion, engineVersion, title, active workspace and exercise ID), code/ (game.js, index.html, style.css), assets/ (stable sprite and level IDs), exercises/ (answers and drafts by ID), progress.json (attempts, hints and completion), history/ (named snapshots) and private reflections/. Record references to immutable assets per snapshot. Use synthetic fixtures.

Autosave each revision transactionally in IndexedDB. A late write must never mark newer edits saved. Offer recovery after reload and a clear local-copy action on shared devices. The downloaded file is the cross-device handoff. Import into temporary storage, bound expanded sizes, reject duplicate or unsafe paths, unknown future versions and unresolved asset references. Migrate a copy. Preserve the active project on failure. Open conflicting revisions as separate copies. Restore milestones by creating a new revision. Store the pre-AI original independently.

## Release boundary
- Private project includes learning records. A teacher opens it locally for review.
- Editable website folder includes student source, local engine, approved assets and visible controls. Single HTML embeds its dependencies for offline play.
- Arcade builder consumes an explicit allowlist of public metadata, cover and approved game payload. Inspect visible text and embedded assets before publishing. Never copy the private archive. Build the catalogue at collection time. Require isolation testing before supporting unrestricted JS submissions.
- Verify portability, code isolation and HTML export independently. No production engine, migration or export path has been validated.

## Twin output roadmap · Web and Pocket

A student should be able to exhibit a game online or offline in the class arcade and play its portable core on a Meowbit. Web export remains available to every project. Hardware export applies to an explicitly supported subset. Preserve every draft, including browser-specific code.

1. Define a versioned portable profile inside .gik with stable IDs for levels, tile collisions, actors, frame timings, input actions, dialogue and win conditions. Map A/B and direction buttons explicitly. Store original artwork alongside approved palette conversions.
2. Start with one shared room. Implement movement, jump and pickup in the web runtime and generate Arcade TypeScript for the same room. Replay identical button sequences and compare gameplay outcomes with documented timing tolerances.
3. Show students Dutch diagnostics for unsupported JS, browser APIs, extra controls, missing asset mappings and resource limits. Link each warning to its source. Require an explicit replacement or keep the feature web-only. Never overwrite student JS or quietly discard behaviour.
4. Export the existing standalone HTML package and a separate MakeCode source package. Compile the latter for STM32F401 with a pinned toolchain. Check flash size, UF2 family, peak RAM on hardware, physical buttons and cold boot. Record each result per project revision. Keep executable firmware out of the web selector.

Super Marcus Pocket (../pocket/) is a manual reference port from the original maps. The browser remaster has different maps. These examples inform the portable profile and do not establish automatic conversion, Blocks round-trip or hardware certification.
