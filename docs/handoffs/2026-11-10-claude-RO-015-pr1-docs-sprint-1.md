# Handoff — RO-015 PR 5.1: docs sync and the Sprint 1 summary (draft)

| | |
|---|---|
| **Agent** | Claude Code |
| **Date** | 2026-11-10 |
| **Task** | RO-015 (`TASKS.md`), Milestone 5 PR 5.1. Plan: `docs/plans/RO-015-milestone-5-plan.md` (PR #48, §5 approved by the owner 2026-11-10) |
| **Branch** | `claude/RO-015-pr1-docs-sprint1`. Base: `claude/RO-014-pr3-history` (PR #47) @ `4c6eee7` |
| **Pull request** | the draft PR that adds this file |
| **Status** | written; a **draft**. It describes the state after Milestone 4. It merges after #29, #30, #35, #37, #45, #46 and #47, and is refreshed then with the final merge commits and counts |

## Objective
Plan §1.4 and §4: correct the docs that no longer match the code, and write `docs/sprint-1-summary.md`. The owner
approved the plan's decisions and said "keep going on the milestones".

## What changed
- **`README.md`:**
  - "Actual state" rewritten for the end of Sprint 1: hardware not connected; firmware host-tested and never flashed;
    ADR 0008 Proposed; BLE parked; workouts; resistance entered; SQLite v2; the SDK 58 app.
  - The layout lists the real features and services.
- **`docs/architecture.md`:**
  - the status line now covers Sprint 1;
  - the module rows D (workout domain), E (persistence), F (mobile UI) and application services describe the code;
  - the folder note is corrected (`features/device-connection` exists);
  - the data flow gains step 6, a workout's set through `WorkoutController`.
- **`docs/agents/ANTIGRAVITY.md`, `ANTIGRAVITY_WINDOWS_SETUP.md`:**
  - the "Milestone 2 paused" statements are removed: the pause was lifted 2026-10-28 and Milestone 2 merged
    2026-10-31;
  - so is the routes "discrepancy", which RO-008 resolved;
  - the guides now point to `PROJECT_STATUS.md` instead of a dated snapshot.
- **`docs/sprint-1-summary.md`** (new):
  - what was built, by milestone, with merge commits where merged and reviewed heads where pending;
  - how it was verified;
  - what is simulated only;
  - what is carried to Sprint 2, per the owner's decisions of 2026-11-10.

## Tests and checks (exact results)
Docs only — no code tests required.

| Command | Result |
|---|---|
| `npm run check:boundaries`, `npm run check:workflows` | OK |
| `npm run verify` | exit 0 (unchanged code) |

## Review round 1 (Codex at `d213a02`, 2026-11-10)
- **P2:** `docs/architecture.md`'s status line said "implemented on `main`" while the content describes the unmerged
  Milestone 4 stack.
- **Fix:** the line now says it describes the stack candidate and names the PRs not merged yet. `README.md`'s
  "Actual state" gets the same note. Both switch to `main` at this PR's refresh after those merges.

## Decisions / ADRs
None new. The text follows the owner's plan §5 decisions (2026-11-10).

## Known limitations / risks
- **Final numbers come later.** The merge commits for #29, #30, #35, #45, #46 and #47, the final test counts and
  the owner's device-check dates are added when this PR is refreshed after those merges.
- **Agent guides.** The Antigravity guides belong to Antigravity's onboarding; only the stale statements changed.

## Next steps
1. After the Milestone 4 merges:
   1. retarget to `main` and refresh with the merge commits and final counts;
   2. run the plan §1.2 full run on `main`;
   3. Codex review, then merge.
2. **Owner:** start Codex's independent review (PR 5.2) with plan §6's prompt.
3. PR 5.3: closeout status.

## Questions for the owner
None.

## Refresh, 2026-12-29 (after the merges)

- The owner directed merging the Milestone 3/4 stack without the planned iPhone checks. Merged in order, each pinned
  to a Codex-clean head with green CI, and each followed by green CI on `main`: #29 `12b1fba`, #30 `4e24ff3`,
  #35 `9744a8c`, #37 `fb4856f`, #45 `acf25d8`, #46 `9e16416` (one owner-directed third fix round: Stop stays
  available when the set's link to its recording fails to save), #47 `11967e6`. #24 was closed as superseded by #30.
- `README.md` and `docs/architecture.md` now describe `main`. `docs/sprint-1-summary.md` cites merge commits and
  the counts on `main` at `11967e6`, and records the iPhone checks as **not run** and owed.
- `npm run verify` on this head: script tests 124 pass; Jest mobile 175, rep engine 27, sensor contracts 103,
  sensor protocol 76, workout domain 38, all passing. `npm run test:firmware`: passing.
