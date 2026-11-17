# Orchestration skill reuse assessment — 2026-11-16

## Result

Reuse PR #50's controller and add a small repository skill for preparing/verifying handoffs.
No external runner, plugin, hook, dependency or global skill was installed. This is a
project-specific adaptation of workflow patterns, not a vendored upstream runtime.
The skill lives at `.agents/skills/repone-handoff/SKILL.md`; an agent can read it explicitly
even if its host does not discover repository skills automatically.

## Sources inspected

| Source, pinned revision (MIT license at each revision) | Useful pattern | RepOne adaptation / omitted behavior |
|---|---|---|
| [Superpowers: executing-plans](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/executing-plans/SKILL.md) | Bounded briefs, durable progress, test evidence before completion | Use existing handoffs and journal; avoid its additional helper stack, automatic reviewer dispatch and workspace cleanup. |
| [Codex Orchestrator](https://github.com/alexzh3/codex-orchestrator/blob/14aeca170895e37caaa427e243459fcf19969964/skills/orchestrate/SKILL.md) | Execution records, explicit roles, verification distinct from process completion | Keep RepOne's durable reservations and Claude-implements/Codex-reviews roles. Omit background execution, transcript collection and model/service-tier policy. |
| [Claude Orchestrate Skill](https://github.com/danielrahman/claude-orchestrate-skill/blob/ea2545841375a92b0a28d784be9f036e7fd253f1/.codex/skills/orchestrate/SKILL.md) | File ownership, dependency-aware briefs and observable acceptance criteria | Use one bounded task in existing worktrees. Omit mandatory multi-agent lanes, hardcoded models and automatic retries. |

Inspected source files and LICENSE files at these exact commits. Attribution/license notices
are in [the skill's notices](../../.agents/skills/repone-handoff/THIRD_PARTY_NOTICES.md).
No claim is made that these projects have been security-audited or locally executed.
Reading an orchestration skill is not proof of subscription eligibility or billing controls.

## Existing implementation reused

- Phase 1: paginated read-only GitHub client, trusted review/round parsing and owner reports.
- Phase 2 / PR #50: explicit queue, enrollment, separate worktrees, pinned executables,
  interactive approval, durable reservation, repository lock, conservative recovery and round cap.
- Existing CI: workflow policy, boundaries, typechecks, script/workspace tests and handoff gate.

Replacing these with a new orchestration framework would duplicate working policy and
introduce a second source of execution authority. The useful missing layer is a consistent
task brief and evidence-based handoff, supplied by the small skill.

## Narrow executable improvement

The controller previously selected review before testing its CI gate. It could also wait for
a first review when CI already needed repair. The revised policy is:

- Preserve draft implementation, incomplete-data, dependency, worktree and recovery gates.
- Preserve pending-review waiting and current-head owner escalation.
- Route known CI failure to a supervised fix only while fewer than two rounds are used.
- Wait for incomplete/pending CI before offering review or acting on review findings.
- Once CI is green for the current head, request the missing review once per head, or process
  its findings. Only complete current-head evidence can reach the owner merge decision.

The approval refresh uses this same policy, so a CI change while approval is entered prevents
reservation/launch. All new regression tests use fake evidence/launch ports.

This orders the local controller's review offer. GitHub's independently configured review-on-open
integration may still run concurrently with CI; this change does not reconfigure that integration.

## Core product priority and rollout

Keep core RepOne work in the existing PRs. Do not enroll parked hardware/device-dependent work,
unmerged dependency stacks, exhausted tasks or a new duplicate PR. Use an eligible owner-approved
task after its prerequisites are met; the skill does not pick one or enroll it automatically.

PR #50 remains unmerged and execution remains disabled. Native CLI compatibility, actual subscription
settings and a supervised pilot are still separate rollout gates. $0 additional AI API spending,
no extra usage/credits, owner-only merges, and Antigravity outside the core loop remain unchanged.
