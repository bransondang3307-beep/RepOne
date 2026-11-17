# Handoff — RO-034: reuse orchestration skills and gate review on CI

| | |
|---|---|
| Agent | Codex, owner-directed continuation |
| Date | 2026-11-16 |
| Task | RO-034 Phase 2; task-board registration remains deferred as in PR #50 |
| Branch | `codex/RO-034-supervised-controller`; starting head `e3a406ba3a8c22c822a73f35c05fd3b92eefb12f` |
| Commits | This commit: `RO-034: reuse handoff patterns and gate review on exact-head CI` |
| Pull request | https://github.com/bransondang3307-beep/RepOne/pull/50 |
| Status | implemented and locally verified; fresh hosted CI/review required; not activated |

## Objective

The owner requested online/GitHub research into premade orchestration skills, reuse of compatible
patterns, and carrying the result through a push to the current project. Reuse the existing PR,
queue and journal while preserving subscription-only costs and supervised operation.

## What changed

- Assessed three pinned MIT-licensed skills: Superpowers, Codex Orchestrator and Claude Orchestrate
  Skill. Adapted bounded briefs, durable evidence, explicit file ownership and verification gates.
  No external scripts, plugins, hooks, dependencies or global skills installed.
- Added a repository handoff skill, attribution notices and a source/compatibility assessment.
- Corrected the policy so local review waits for green exact-head CI. Known CI failure can offer
  a bounded fix without a first review. Pending reviews and current-head owner escalations retain
  precedence; the same policy is rechecked before durable reservation and launch.
- Added five fake-only regression tests, including CI changes during approval.

## Files changed

- `.agents/skills/repone-handoff/{SKILL,THIRD_PARTY_NOTICES}.md` — added.
- `docs/automation/orchestration-skill-reuse.md` — added research and adoption decisions.
- `scripts/dev-host-supervised/{core,controller.test}.mjs` — gate ordering and regressions.
- `docs/automation/dev-host-supervised.md` — skill usage and local CI-first sequence.
- `docs/decisions/0011-supervised-development-host.md` — refinement; status remains Proposed.
- This handoff — added. Application, Phase 1, PR #38, task/status boards and workflows unchanged.

## Tests and checks (exact results)

Environment: Windows, Node v26.13.0; existing installed dependencies, no install/update performed.

| Check | Result |
|---|---|
| New tests against original policy | 31/35 passed, 4 failed; reproduced early review, missing-review CI repair, pending-CI finding handling and approval race |
| Focused controller tests after correction | 35/35 passed; no real agents launched |
| `npm.cmd run verify` | exit 0; boundaries 89 files; workflow policy passed; five workspace typechecks; 159/159 script tests; 265/265 Jest tests |
| Skill structure and local Markdown links | Passed via Node plus existing YAML parser; name/description/frontmatter/placeholders and references checked |
| Bundled Python skill validator | Could not run: neither Python nor `py` available; Node fallback used, no runtime installed |
| `git diff --check` | Passed |

Manual decision review: task authority is not inferred from comments; existing open PR reused;
CI/approval races fail closed; round reservations and recovery untouched; no automatic merge or
activation path added. This is author review, not independent Codex review of the new head.

## Decisions / ADRs

Owner authorized research, implementation and push. No integration, billing or activation change.
ADR 0011 stays Proposed. Count this continuation conservatively as **round 2/2**, including the
owner-directed CI sequencing fix. The earlier round 1 reservation is not reset. Further unresolved
findings require an owner decision, not a third automatic fix.

## Known limitations / risks

- New head needs hosted CI and independent current-head review; prior clean review covers `e3a406b` only.
- GitHub review-on-open can still run alongside CI; the new ordering governs local controller offers.
- Skill prose guides humans/agents; the executable controller enforces its machine-checkable gates.
- No live Claude/Codex pilot. Native executable compatibility, subscription login and extra usage/credits
  settings remain rollout gates. No claim of unattended Claude Pro triggering.
- Antigravity remains optional outside the core loop. Existing core product PRs retain priority;
  no parked hardware/device-dependent task has been enrolled or launched.

## Next steps

1. Verify hosted CI on the pushed SHA and obtain independent review of that same SHA.
2. Resolve any findings through an owner decision (2/2 used); the owner decides whether to merge.
3. After a separate activation decision, use one eligible existing core task for a supervised pilot.

## Questions for the owner

None needed for the authorized push. Merge and live activation remain separate decisions.
