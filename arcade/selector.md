# Selector fixtures · pending integration tests

Use catalog.json as read-only local input. Keep release metadata in an independent overlay keyed by ID and revision. Null cover means an accessible title fallback. Null launch means “Nog niet speelbaar”. Never substitute the source URL for a local executable. Run these checks when P4 is built.

| Case | Fixture and action | Expected |
|---|---|---|
| S1 | Render all ten in page order. Search “klimii”, then clear. | Exactly one match then ten. Wrap the long title without losing access to play. |
| S2 | Select with arrows, Enter, Escape and touch. Try an entry without artwork or a launch path. | Visible focus, stable detail region, no broken image, descriptive unavailable state. |
| S3 | Use Super Marcus as an approved local test candidate and a second synthetic game with different bindings. | Switch controls, clear timers, stop old sound, restore selected cover and scroll on return. |
| S4 | Create an in-memory 24-card test set with unique synthetic IDs. Test 0, 1, 6, 10 and 24 at 375, 768, 1280 × 720, 1440 and 1920. | No inaccessible rows. Preserve search and handle an empty class separately from zero matches. |
| S5 | Simulate missing file, unavailable network, corrupt release, duplicate IDs and blocked execution. | Isolated failure, useful Dutch message, retry and return without losing other games. |
| S6 | Offer two approved versions of one ID. Launch each. | Correct title, art, bindings and version. Scores and saves stay separate. Hide version picker for single releases. |
| S7 | Include synthetic private sentinels in a mock submission. | Public export omits answers, AI reflections, real names, source archives and teacher notes. |

Use the separate platform checks T3, T4 and T6. These scenarios are specifications, not passing browser results.
