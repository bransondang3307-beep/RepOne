# Handoff — RO-035: Sprint 2 plan (proposed), and RO-024 status

| | |
|---|---|
| **Agent** | Claude Code |
| **Date** | 2026-12-30 |
| **Task** | RO-035 (new, owner-directed: "start sprint 2"); status of RO-024 |
| **Branch** | `claude/RO-035-sprint-2-plan` (base: `main` @ `d9aaf83`) |
| **Commits** | see the PR |
| **Pull request** | see `TASKS.md` |
| **Status** | proposed (docs only) |

## Objective
Start Sprint 2 with a plan the owner can approve, and record RO-024's merge.

## What changed
- **The plan, `docs/plans/RO-035-sprint-2-plan.md`:**
  - The goal is the source of truth's H0-C gate: a baseline detector measured on labeled **physical** bench data.
  - Workstreams A–F, with proposed tasks RO-036 (recording and labeling), RO-037 (evaluation harness) and RO-038
    (first dataset and report).
  - Five owner decisions in §5.
- **`TASKS.md`:** RO-035 added, owner-directed and `in-review`. RO-024 is `done` (#53, `d9aaf83`).
  RO-036 … RO-038 are **not** added until the owner approves §5.2.
- **`PROJECT_STATUS.md`:** Sprint 2 started with the plan proposed. RO-024 and #52 are in the merged rows. Next
  steps updated.

## Tests and checks (exact results)
| Command | Result |
|---|---|
| `npm run verify` | exit 0 (docs only — no code tests required) |

## Risks
Workstream D needs the owner's bench session (RO-018). Without it, Sprint 2 ends with tested tooling and no real
numbers.

## Next steps
- After approval, Claude Code starts RO-036 (it needs no hardware).

## Owner questions
The five decisions in the plan's §5.
