# Platform workspace

Create each implementation directory when its task starts. Paths in design/tasks.yaml are relative to the repository root. Read paths there are relative to design/. Keep tests beside their feature. Shared interfaces belong in platform/contracts/ with a version, one synthetic example and a compatibility test. The Director resolves changes across areas.

## First assignment · P1

Build a small browser exercise in platform/jump/ with a local entry page, reproducible launch instructions and a test. Keep it independent of the final framework. Use original learner-facing copy in Flemish Dutch.

1. In Voorbeeld show a working jump and ask “Wat verandert er als je −150 vervangt door −180?” Record the prediction before revealing the comparison.
2. In Oefening let the learner edit a real JavaScript jump assignment, run both values and compare measured peak height. Use a constrained parser and trusted simulation for this first exercise. Explain unsupported edits and retain them. Never evaluate arbitrary input in the host page.
3. Demonstrate the grounded check. An airborne press has no effect, a landing enables the next jump and an inverted condition gets a Dutch hint near the line.
4. In Mijn game start with an independent draft. Preview and confirm before copying. Switching or resetting the example must leave both drafts intact. Describe in-memory state honestly until P2 implements recovery.
5. Apply T1 and T6 from design/evaluation.md. Capture the three workspaces at 1280 × 720, include keyboard and touch evidence, and document anything untested. Stop before implementing accounts, full persistence, a general compiler or live AI.

## Integration order

After P1, investigate P11 before freezing the shared schema. Keep hardware test failures visible without blocking independent web work. P2 and P3 establish recovery and isolated execution. Integrate these in P6. The selector and AI comparison have separate prerequisites. Follow the dependency graph for the remaining work.

## Session protocol

Run `python scripts/plan.py` and inspect one ready assignment. The Director marks it active, records a bounded packet in .harness/runs/<ID>/ and assigns at most one worker after verifying model support. Workers never delegate. Treat owner as an area of responsibility. The Director reviews source and actual checks.

Use pending, active, blocked or done in design/tasks.yaml. For blocked add a reason and the next unblock action in the reason field. For done add evidence pointing to a repository-relative Markdown report under platform/evidence/ with changed paths, reproduction commands, measured results for each required check and remaining limitations. Keep private captures local. Never infer a pass from a screenshot or a compile alone. Run the planner and archive verifier after updating state.
