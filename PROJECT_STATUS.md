# RepOne — Project Status

> **Rule:** "Verified on `main`" lists only work that is **merged into `main` and verified**, with the
> evidence. Unmerged work goes under "Open branches / PRs". Update this file in a PR only after the
> change it describes has merged. By default the agent that completed the work does so; Claude Code may also
> record the owner's device checks, Codex review tasks and owner-directed closeouts (`AGENTS.md` §3 step 9).
> Status words: see `AGENTS.md` §4.

| | |
|---|---|
| **Last updated** | 2026-12-30 by Claude Code: RO-036 (recordings) and RO-037 (evaluation harness) merged and done; Sprint 2 software for H0-B/C is ready and waits on the owner's bench session (RO-018) |
| **`main` at** | `5d1e85c` — "Merge PR #57: RO-037 offline evaluation harness (measures only)" |
| **CI on `main`** | GitHub Actions `CI` on every push and PR: Linux `verify` (boundaries, workflow policy, typecheck, tests) and a Windows job (boundary checker + script tests); handoff check on PRs. Last run on `main`: [52682090257](https://github.com/bransondang3307-beep/RepOne/actions/runs/52682090257) on `5d1e85c` — Linux ✅, Windows ✅ (the handoff check runs on PRs only) |
| **Current phase** | **Sprint 1 is closed (2026-12-30): alignment Milestones 1–5 are done.** Owner-directed closeout with two gaps recorded, not hidden: the iPhone checks of Milestones 3–4, the redesign and the v1 → v2 upgrade were **not run**, and Codex's independent Sprint 1 review was **not run** (Codex cannot start that task from GitHub; carried to Sprint 2). All rep data is still **simulated**; no physical sensor has been used. **Sprint 2 started 2026-12-30** (owner-directed): goal H0, the first real sensor data; plan [`docs/plans/RO-035-sprint-2-plan.md`](docs/plans/RO-035-sprint-2-plan.md) **approved** by the owner (2026-12-30); RO-036–RO-038 added. RO-024 (brand configuration) done. |
| **Hardware** | No real sensor connected to the software yet (source of truth §2). All rep data is simulated. The protocol, codec and Uno USB firmware are merged, but **compiled and host-tested only**: nothing has been flashed, and the MPU-6050 and a BLE-capable board are not physically verified or selected. |
| **AI cost** | **$0 additional AI API spending** (owner rule, ADR 0005): subscriptions only, no AI API keys or paid AI services; enforced in CI by `npm run check:workflows` |

## Merged into `main`

| Date (UTC) | PR | Merge commit | Task(s) | CI on `main` after the merge |
|---|---|---|---|---|
| 2026-10-15 | [PR #1](https://github.com/bransondang3307-beep/RepOne/pull/1) | `75e2814` | **RO-004** multi-agent sync setup — **done** | [38807737485](https://github.com/bransondang3307-beep/RepOne/actions/runs/38807737485) ✅ |
| 2026-10-17 | [PR #3](https://github.com/bransondang3307-beep/RepOne/pull/3) | `cd884fc` | **RO-003 / RO-005** Milestone 1 module layout — **done** (with RO-006 review and RO-007 device check) | [38986550607](https://github.com/bransondang3307-beep/RepOne/actions/runs/38986550607) ✅ |
| 2026-10-21 | [PR #11](https://github.com/bransondang3307-beep/RepOne/pull/11) | `acb9857` | **RO-019** Claude Code ↔ Codex workflow at $0 additional AI API cost — **done** | [39522348555](https://github.com/bransondang3307-beep/RepOne/actions/runs/39522348555) ✅ |
| 2026-10-22 | [PR #10](https://github.com/bransondang3307-beep/RepOne/pull/10) | `8a70565` | **RO-022** Windows CI job for the boundary checker — **done** | [39701367400](https://github.com/bransondang3307-beep/RepOne/actions/runs/39701367400) ✅ |
| 2026-10-22 | [PR #12](https://github.com/bransondang3307-beep/RepOne/pull/12) | `9b8b81a` | RO-019 / RO-022 status update (docs) | [39850789506](https://github.com/bransondang3307-beep/RepOne/actions/runs/39850789506) ✅ |
| 2026-10-28 | [PR #13](https://github.com/bransondang3307-beep/RepOne/pull/13) | `ad7e047` | **RO-003…RO-007** Milestone 1 closeout; RO-023 recorded (docs, owner-directed) | [40740559028](https://github.com/bransondang3307-beep/RepOne/actions/runs/40740559028) ✅ |
| 2026-10-28 | [PR #19](https://github.com/bransondang3307-beep/RepOne/pull/19) | `2959751` | **RO-004 follow-up:** status-update ownership (owner decision of 2026-10-28) and ADR 0004 Accepted (docs); supersedes PR #2 | [40762889708](https://github.com/bransondang3307-beep/RepOne/actions/runs/40762889708) ✅ |
| 2026-10-28 | [PR #9](https://github.com/bransondang3307-beep/RepOne/pull/9) | `4951a37` | **RO-021** record: the Windows path fix (merged in `cd884fc`) marked done (docs) | [40765879014](https://github.com/bransondang3307-beep/RepOne/actions/runs/40765879014) ✅ |
| 2026-10-28 | [PR #8](https://github.com/bransondang3307-beep/RepOne/pull/8) | `f41309c` | **RO-011** Milestone 1 architecture review (Gemini; a dated record of `40d4a22`) — **done** | [40767477040](https://github.com/bransondang3307-beep/RepOne/actions/runs/40767477040) ✅ |
| 2026-10-28 | [PR #6](https://github.com/bransondang3307-beep/RepOne/pull/6) | `81ccca6` | **RO-020** rebrandable naming rule (`AGENTS.md` §5) and ADR 0006 — **done**; RO-024 recorded | [40767822488](https://github.com/bransondang3307-beep/RepOne/actions/runs/40767822488) ✅ |
| 2026-10-28 | [PR #7](https://github.com/bransondang3307-beep/RepOne/pull/7) | `b1c6ac1` | RO-004 follow-up: Antigravity onboarding (Codex; refreshed by Claude Code at the owner's direction) | [40768087759](https://github.com/bransondang3307-beep/RepOne/actions/runs/40768087759) ✅ |
| 2026-10-29 | [PR #20](https://github.com/bransondang3307-beep/RepOne/pull/20) | `b477c71` | Milestone 1 closeout status update (docs, owner-directed) | [40826334604](https://github.com/bransondang3307-beep/RepOne/actions/runs/40826334604) ✅ |
| 2026-10-31 | [PR #21](https://github.com/bransondang3307-beep/RepOne/pull/21) | `4d6ce0c` | **RO-027** dependency security patch (Expo SDK 57.0.31 line, `node-forge` 1.4.2) — **done** | [41147866259](https://github.com/bransondang3307-beep/RepOne/actions/runs/41147866259) ✅ |
| 2026-10-31 | [PR #14](https://github.com/bransondang3307-beep/RepOne/pull/14) | `9a42cf0` | **RO-012** part 1: sensor error states, contract-suite hardening, session failure handling | [41148049113](https://github.com/bransondang3307-beep/RepOne/actions/runs/41148049113) ✅ |
| 2026-10-31 | [PR #15](https://github.com/bransondang3307-beep/RepOne/pull/15) | `9b93b32` | **RO-012** part 2: channels and the per-channel rep-engine wrapper | [41148218361](https://github.com/bransondang3307-beep/RepOne/actions/runs/41148218361) ✅ |
| 2026-10-31 | [PR #16](https://github.com/bransondang3307-beep/RepOne/pull/16) | `058bfe4` | **RO-012** part 3: `DeviceConnection` contract, `SimulatedDevice`, device contract suite | [41148386831](https://github.com/bransondang3307-beep/RepOne/actions/runs/41148386831) ✅ |
| 2026-10-31 | [PR #17](https://github.com/bransondang3307-beep/RepOne/pull/17) | `f1df6b2` | **RO-012** part 4: app device integration — **RO-012 done**; **RO-023** badge fix — **done** | [41148527229](https://github.com/bransondang3307-beep/RepOne/actions/runs/41148527229) ✅ |
| 2026-11-08 | [PR #33](https://github.com/bransondang3307-beep/RepOne/pull/33) | `b5a8538` | **RO-013** part 1: workout domain model, user-entered resistance, workout lifecycle; ADR 0010 Accepted (RO-013 stays `in-progress`) | [42461066524](https://github.com/bransondang3307-beep/RepOne/actions/runs/42461066524) ✅ |
| 2026-11-08 | [PR #34](https://github.com/bransondang3307-beep/RepOne/pull/34) | `7de56f6` | **RO-014** Milestone 4 plan, owner decisions approved 2026-11-08, and hardware-dependent acceptance tests (docs; RO-014 stays `todo`) | [42462033335](https://github.com/bransondang3307-beep/RepOne/actions/runs/42462033335) ✅ |
| 2026-11-08 | [PR #25](https://github.com/bransondang3307-beep/RepOne/pull/25) | `15471f5` | **RO-025** boundary-checker hardening (per-adapter infrastructure layers) — **done** | [42462508673](https://github.com/bransondang3307-beep/RepOne/actions/runs/42462508673) ✅ |
| 2026-11-08 | [PR #26](https://github.com/bransondang3307-beep/RepOne/pull/26) | `75322ea` | **RO-029** part 1: IMU stream protocol (ADR 0008 Proposed) and the `@repone/sensor-protocol` codec | [42462665518](https://github.com/bransondang3307-beep/RepOne/actions/runs/42462665518) ✅ |
| 2026-11-08 | [PR #27](https://github.com/bransondang3307-beep/RepOne/pull/27) | `3dbc051` | **RO-029** part 2: Uno R3 USB firmware, portable protocol layer, serial-capture decoder (RO-029 stays `in-progress`) | [42462827043](https://github.com/bransondang3307-beep/RepOne/actions/runs/42462827043) ✅ |
| 2026-11-09 | [PR #39](https://github.com/bransondang3307-beep/RepOne/pull/39) | `f16f914` | Status closeout of the 2026-11-08 merges (docs; RO-025 recorded **done**) | [42565900173](https://github.com/bransondang3307-beep/RepOne/actions/runs/42565900173) ✅ |
| 2026-11-09 | [PR #41](https://github.com/bransondang3307-beep/RepOne/pull/41) | `9664fc5` | **RO-029** firmware → decoder regression on whole streams (test only, **synthetic**; RO-029 stays `in-progress`) | [42567539063](https://github.com/bransondang3307-beep/RepOne/actions/runs/42567539063) ✅ |
| 2026-11-09 | [PR #42](https://github.com/bransondang3307-beep/RepOne/pull/42) | `96862d3` | **RO-008** ownership table aligned with `AGENTS.md` §2; routes live in `apps/mobile/app/` (docs) — **done** | [42568366149](https://github.com/bransondang3307-beep/RepOne/actions/runs/42568366149) ✅ |
| 2026-11-10 | [PR #44](https://github.com/bransondang3307-beep/RepOne/pull/44) | `4986606` | RO-034 development-host controller report (merged by its own session; recorded here as a fact of `main`) | [42675350110](https://github.com/bransondang3307-beep/RepOne/actions/runs/42675350110) ✅ |
| 2026-11-10 | [PR #48](https://github.com/bransondang3307-beep/RepOne/pull/48) | `f64eedd` | **RO-015** Milestone 5 plan, owner decisions approved 2026-11-10 (docs; RO-015 stays open) | [42806191413](https://github.com/bransondang3307-beep/RepOne/actions/runs/42806191413) ✅ |
| 2026-12-29 | [PR #29](https://github.com/bransondang3307-beep/RepOne/pull/29) | `12b1fba` | **RO-031** Expo SDK 58 — **done** (owner-directed merge; iPhone check not run) | [52503441300](https://github.com/bransondang3307-beep/RepOne/actions/runs/52503441300) ✅ |
| 2026-12-29 | [PR #30](https://github.com/bransondang3307-beep/RepOne/pull/30) | `4e24ff3` | **RO-030** UI redesign — **done**; **RO-028** **done** as superseded (PR #24 closed) (owner-directed merge; iPhone check not run) | [52504668507](https://github.com/bransondang3307-beep/RepOne/actions/runs/52504668507) ✅ |
| 2026-12-29 | [PR #35](https://github.com/bransondang3307-beep/RepOne/pull/35) | `9744a8c` | **RO-013** part 2: SQLite migration v2, history queries, recording outcome, file-backed v1 → v2 upgrade test — **RO-013 done** (owner-directed merge; phone upgrade check not run) | [52505894483](https://github.com/bransondang3307-beep/RepOne/actions/runs/52505894483) ✅ |
| 2026-12-29 | [PR #37](https://github.com/bransondang3307-beep/RepOne/pull/37) | `fb4856f` | **RO-014** PR 1 design: `WorkoutController` plan and integration-test definitions | [52506992833](https://github.com/bransondang3307-beep/RepOne/actions/runs/52506992833) ✅ |
| 2026-12-29 | [PR #45](https://github.com/bransondang3307-beep/RepOne/pull/45) | `acf25d8` | **RO-014** PR 1: `WorkoutController`, container wiring, unit and SQLite integration tests | [52508080751](https://github.com/bransondang3307-beep/RepOne/actions/runs/52508080751) ✅ |
| 2026-12-29 | [PR #46](https://github.com/bransondang3307-beep/RepOne/pull/46) | `9e16416` | **RO-014** PR 4.2: workout flow UI (one owner-directed third fix round: Stop stays available when the set's recording link fails to save) | [52509984264](https://github.com/bransondang3307-beep/RepOne/actions/runs/52509984264) ✅ |
| 2026-12-29 | [PR #47](https://github.com/bransondang3307-beep/RepOne/pull/47) | `11967e6` | **RO-014** PR 4.3: Today's workout cards and History's workouts — **RO-014 done** (owner-directed closeout; Milestone 4 acceptance on a phone not run) | [52510855446](https://github.com/bransondang3307-beep/RepOne/actions/runs/52510855446) ✅ |
| 2026-12-29 | [PR #49](https://github.com/bransondang3307-beep/RepOne/pull/49) | `a5a6336` | **RO-015** PR 5.1: docs describe `main`, Sprint 1 summary (docs; RO-015 stays open) | [52555158614](https://github.com/bransondang3307-beep/RepOne/actions/runs/52555158614) ✅ |
| 2026-12-30 | [PR #52](https://github.com/bransondang3307-beep/RepOne/pull/52) | `1223a50` | **RO-015** Sprint 1 closeout (owner-directed; docs) — **RO-015 done** | [52673925229](https://github.com/bransondang3307-beep/RepOne/actions/runs/52673925229) ✅ |
| 2026-12-30 | [PR #53](https://github.com/bransondang3307-beep/RepOne/pull/53) | `d9aaf83` | **RO-024** brand configuration (`brand.json`/`brand.ts`), `app.config.ts`, hardcoded-name guard — **done** | [52675834206](https://github.com/bransondang3307-beep/RepOne/actions/runs/52675834206) ✅ |
| 2026-12-30 | [PR #54](https://github.com/bransondang3307-beep/RepOne/pull/54) | `5f4c89d` | **RO-035** Sprint 2 plan (docs) | [52676751027](https://github.com/bransondang3307-beep/RepOne/actions/runs/52676751027) ✅ |
| 2026-12-30 | [PR #55](https://github.com/bransondang3307-beep/RepOne/pull/55) | `425e966` | **RO-035** owner approval; RO-036–RO-038 added (docs) | [52677680584](https://github.com/bransondang3307-beep/RepOne/actions/runs/52677680584) ✅ |
| 2026-12-30 | [PR #56](https://github.com/bransondang3307-beep/RepOne/pull/56) | `62d1449` | **RO-036** `@repone/recordings` + `recording` CLI — **done** (synthetic-tested) | [52680235295](https://github.com/bransondang3307-beep/RepOne/actions/runs/52680235295) ✅ |
| 2026-12-30 | [PR #57](https://github.com/bransondang3307-beep/RepOne/pull/57) | `5d1e85c` | **RO-037** evaluation harness (`npm run evaluate`, measures only) — **done** (synthetic-tested) | [52682090257](https://github.com/bransondang3307-beep/RepOne/actions/runs/52682090257) ✅ |

`TASKS.md` marks RO-003…RO-008, RO-011…RO-014, RO-019…RO-023, RO-025, RO-027, RO-028, RO-030 and RO-031 `done`, with the evidence under each task.
- **RO-006** (assigned to Codex) and **RO-007** (assigned to the owner) were reconciled by Claude Code at the owner's
  request (2026-10-23), from the reviews and the device result recorded on PR #3. Under the rule merged with PR #19,
  such updates are an allowed exception (`AGENTS.md` §3 step 9).
- **RO-011** (assigned to Gemini) is recorded by Claude Code under the owner-directed closeout exception.
- **Reviews of the 2026-10-28 merges.** Codex found no major issues on each merged head:
  - PR #13 at `8cfeb0d`;
  - PR #19 at `31908a2`, after one P2 at `2cca7bd` was fixed;
  - PR #9 at `27f9f70`, PR #8 at `d6ec607`, PR #6 at `4fa9a9f` and PR #7 at `a46e5d4`.

  The owner authorised each merge (PR #19 by its exact commit; PRs #9, #8, #6 and #7 in the closeout batch). Each was
  pinned to the verified head and followed by a passing `main` CI run before the next merge.
- **Reviews and gates of the 2026-10-31 merges.** Codex found no major issues on each merged head:
  - PR #21 at `75dcf5a`;
  - PR #14 at `44ed65e`, PR #15 at `c79a42d`, PR #16 at `3d15246` and PR #17 at `cb0e025`. These are the heads
    refreshed against `main` @ `b477c71`; the refresh changed records only, not code.

  The owner tested integration candidate `fe41d47` (#17's head merged with #21's) on an iPhone on 2026-10-30. All
  seven checklist steps passed, and the owner then authorised the merges. Each merge was pinned to its verified head
  and followed by a passing `main` CI run before the next. After the last one, `main`'s code and lockfile equal the
  tested candidate.
- **Reviews and gates of the 2026-11-08 merges.** The owner gave standing permission to merge eligible PRs on
  2026-11-08, and full authorization the same day. Each merge was checked against its exact head, its base, CI, a
  Codex review and its acceptance requirements. Each was pinned to that head and followed by a passing `main` CI run
  before the next merge. Codex found no findings on each merged head:
  - PR #33 at `dd56b3e`, after one P1 fixed at `a4b3152`; the final commit recorded ADR 0010 Accepted (docs);
  - PR #34 at `fa86eea`, which records the owner's four Milestone 4 decisions and merges `main` (docs);
  - PR #25 at `cfc2714`, PR #26 at `deba6da` and PR #27 at `b2f1f83` (PR #27 after one P1 in its serial decoder,
    fixed in `b2f1f83`).

  Before #25–#27 merged, a local combination of `main` @ `7de56f6`, PR #27's head (which contains #25 and #26) and
  PR #35's head passed a clean `npm ci` and `npm run verify`. So the stricter boundary checker accepts PR #35's
  database code. None of these merges needed a phone check: the domain package, docs, the boundary checker, the
  codec and the firmware do not change the app.
- **[PR #2](https://github.com/bransondang3307-beep/RepOne/pull/2) closed unmerged** on 2026-10-28 as superseded by PR #19, after CI passed on `main`
  ([closing comment](https://github.com/bransondang3307-beep/RepOne/pull/2#issuecomment-6479887030)). Its branch is kept as history.

## Verified on `main`

Evidence:
- **This session, 2026-11-09, after PRs #41 and #42.** Worktree of `main` @ `96862d3`, Node 22.22.0, clean `npm ci`:
  - `npm run verify`, exit 0:
    - module boundaries OK (89 files);
    - workflow policy OK;
    - script tests 67/67;
    - Jest 265/265: mobile 31, rep-engine 27, sensor-contracts 103, sensor-protocol 76, workout-domain 28.
  - `npm run test:firmware`: protocol layer 62/62, MPU-6050 driver 16/16, plus the `node --test` suites 9/9 (serial
    decoder 4, firmware → decoder boundary 5).
  - **Reviews:** Codex found no P0–P2 issues on the merged heads:
    - #41 at `f262358`, after one fix round (three P2s on payload, retry-delay and status-packet coverage);
    - #42 at `1572559`.
  - Software only: the boundary test's streams are **synthetic**, from host-compiled firmware code, never flashed.
- **This session, 2026-11-09.** Worktree of `main` @ `3dbc051`, Node 22.22.0, clean `npm ci`:
  - `npm run verify`, exit 0:
    - module boundaries OK (89 files, no circular imports);
    - workflow policy OK (1 workflow, 0 action, 6 package, 1 lock files);
    - script tests 67/67;
    - Jest 265/265: mobile 31, rep-engine 27, sensor-contracts 103, sensor-protocol 76, workout-domain 28.
  - `npm run test:firmware`: protocol layer 62/62, MPU-6050 driver 16/16 (fake `Wire` bus), serial decoder 4/4.
  - All of it is software only: the packets and traces are synthetic. The firmware is compiled and host-tested,
    never flashed.
- **This session, 2026-10-31.** Worktree of `main` @ `f1df6b2` with this PR's docs-only changes, Node 22.22.0,
  `npm ci`, then `npm run verify` (exit 0):
  - Module boundaries OK (74 files, no circular imports).
  - Workflow policy OK (1 workflow, 0 action, 5 package, 1 lock files).
  - Typecheck OK in all four workspaces.
  - Script tests **62/62**.
  - Jest **165/165**: `@repone/mobile` 31, `@repone/rep-engine` 27, `@repone/sensor-contracts` 103, `@repone/workout-domain` 4.
- **Device: Milestone 2, 2026-10-30.** The owner ran integration candidate `fe41d47` in Expo Go on an iPhone. All seven
  checklist steps passed:
  - launch with the full simulated-data warning;
  - connect and disconnect;
  - a simulated set saves;
  - connection loss and recovery;
  - History;
  - navigation and reload;
  - no runtime or native-module errors.

  `main` @ `f1df6b2` has the same code and lockfile as `fe41d47` (`git diff` is empty), so the check covers the merged
  app. Evidence: [comment on PR #17](https://github.com/bransondang3307-beep/RepOne/pull/17#issuecomment-6536155158).
  The owner also reported that the top of the home screen starts under the translucent title bar (**RO-028**).
  **Simulated data only:** this says nothing about real sensors or rep accuracy.
- **Native Windows, the owner's Lenovo laptop, `main` @ `b1c6ac1`, 2026-10-28** (before Milestone 2 merged). Node v24.22.0, npm 11.19.1,
  `npm.cmd ci`, then `npm.cmd run verify` (exit 0): boundaries OK (58 files), workflow policy OK, typecheck OK in all
  four workspaces, script tests **62/62**, Jest **48/48** (15 · 16 · 13 · 4).
  - Antigravity reported this result after PR #7 merged; its temporary worktree was removed.
  - Claude Code re-ran it independently on the same laptop, in a detached worktree of `b1c6ac1`, with the same result.
  - This is a local run, not CI. It does not repeat the iPhone check (RO-007) and adds no hardware evidence.
- **Milestone 1 at its merge commit `cd884fc`,** re-run on 2026-10-23: `npm run verify` exit 0. Boundaries OK, checker
  tests 8/8, typecheck OK, Jest 48/48.
- **CI.** Run 41148527229 on `f1df6b2` passed on both Linux (Node 22) and Windows (Node 24). So did every earlier
  `main` run in the table above.
- **Device: RO-007, 2026-10-16.** The owner ran Expo Go on an iPhone against the `sprint-1-alignment` branch
  ([result](https://github.com/bransondang3307-beep/RepOne/pull/3#issuecomment-6227338609)):
  - The app launched and counted simulated reps.
  - Stopping a set saved it, and the set appeared in History.
  - It was still in History after the app was restarted.
  - The comment names the branch, not a commit. `apps/` and `packages/` are identical at every PR #3 head from
    `40d4a22` to `6f48f1d` and at the merge `cd884fc`, so the check covers the merged app code.
  - This validates the **simulated** workflow and on-device persistence, **not** physical sensor performance or
    real rep-detection accuracy.
- **Review: RO-006.** Codex approved PR #3's final head `6f48f1d` in a written review with test output. Its first
  review's two P2 findings were fixed in `2dae11b`.

| Feature | Location on `main` | Verified by |
|---|---|---|
| Sensor contracts (`SensorSource`, samples, derived data) with a shared contract test suite | `packages/sensor-contracts/src/` (`testing/` for the suite) | `sensorSources.test.ts` |
| Sensor error states and reasons; session failure handling (ADR 0007 §1, RO-012) | `packages/sensor-contracts/src/sensor.ts`; `apps/mobile/src/application/services/` | contract suite failure tests; `WorkoutSessionController` tests |
| Channels by `source_id`, `combineChannels`; per-channel rep engine `MultiChannelRepDetector` (ADR 0007 §2–3) | `packages/sensor-contracts/src/channels.ts`; `packages/rep-engine/src/` | channel and channel-independence tests — **synthetic data only** |
| `DeviceConnection` contract, `SimulatedDevice`, device contract suite (ADR 0007 §4) | `packages/sensor-contracts/src/device.ts`, `src/simulation/`, `src/testing/` | device suite; iPhone check 2026-10-30 (simulated device) |
| App device integration: connection panel, simulate-connection-loss test control | `apps/mobile/src/features/device-connection/`, `app/index.tsx` | `deviceConnectionStore.test.ts`; iPhone check 2026-10-30 |
| Seeded synthetic motion; simulated and replay sources | `packages/sensor-contracts/src/simulation/` | `simulation.test.ts`, `sensorSources.test.ts` — **synthetic data only** |
| Rotational rep detector (FSM), full/partial classification, calibration, rep evaluation | `packages/rep-engine/src/` | `rotationalRepDetector`, `calibration`, `evaluateReps` tests — **synthetic data only** |
| Workout session and repository ports; in-memory repositories with a contract suite | `packages/workout-domain/src/` | `inMemoryRepositories.test.ts` |
| SQLite persistence (expo-sqlite adapter, migrations) | `apps/mobile/src/infrastructure/database/` | `sqliteRepositories`, `WorkoutSessionController.sqlite` tests (`node:sqlite`); iPhone via RO-007 |
| Application services (`WorkoutSessionController`, composition root) | `apps/mobile/src/application/` | `WorkoutSessionController.test.ts` |
| Mobile UI: simulated active set and history (expo-router), live-session store, provenance badge | `apps/mobile/app/`, `src/features/`, `src/shared/` | `liveSessionStore.test.ts`, `ProvenanceBadge.test.tsx`; typecheck; iPhone via RO-007 and on 2026-10-30 (badge fixed, RO-023; header overlap: RO-028) |
| Module boundary checker | `scripts/check-boundaries.mjs` | `check-boundaries.test.mjs`; CI on Linux and Windows |
| Workflow policy check: no AI API integrations, least-privilege permissions (RO-019) | `scripts/check-workflow-policy.mjs`, `.github/workflow-policy.json` | `check-workflow-policy.test.mjs`; CI "Workflow policy" step |
| CI: Linux verify, Windows script checks (RO-022), handoff check | `.github/workflows/ci.yml` | Runs listed above |
| Agent workflow: shared rules, task board, handoffs, PR template, Claude Code ↔ Codex review hand-off, status-update ownership (owner decision of 2026-10-28), rebrandable naming rule (ADR 0006), Antigravity onboarding | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ANTIGRAVITY.md`, `docs/agents/`, `TASKS.md`, `docs/handoffs/`, `docs/automation/` | Docs; Codex reviews ran on PRs #3, #6–#13 and #19 |
| Architecture, hardware protocol, ADRs 0001–0007 (ADR 0004 Accepted, Decision 4 amended 2026-10-28; ADR 0006 Accepted; ADR 0007 Accepted 2026-10-30); Milestone 1 architecture review (RO-011, dated 2026-10-16); RO-013 plan | `docs/architecture.md`, `docs/hardware-protocol.md`, `docs/decisions/`, `docs/research/`, `docs/plans/` | Docs |

**Implemented but not verified:**
- No Android device run is recorded. Only `expo export` bundles were built, in RO-005.
- No native Windows `npm run verify` has been run on `f1df6b2`. The last native runs were `main` @ `b1c6ac1` and
  PR #17's earlier head `3de7aa3` (2026-10-28), which has the same code apart from RO-027's dependency patch.
- Expo Go's built-in native gesture, animation and worklets libraries are older than the versions the app's code
  resolves (RO-027 handoff). The 2026-10-30 check showed no errors, but a development build would remove the
  mismatch.
- In CI, the full `npm run verify` (typecheck + Jest) runs on Linux only; the Windows CI job covers `scripts/` only.
  The full suite has passed natively on Windows only in local runs (above), so a Windows regression in typecheck or
  Jest would not fail CI.

## Follow-up tasks

These come from Milestone 1's and Milestone 2's reviews and device checks, and are tracked in `TASKS.md`. None blocks a
merged milestone.

| Item | Task | State | Next |
|---|---|---|---|
| Home and History content start under the translucent iOS title bar (owner, 2026-10-30) | **RO-028** | **done** as superseded: PR #30 merged `4e24ff3`; PR #24 closed unmerged | Confirm on an iPhone with the owed redesign check |
| Boundary-checker hardening: per-adapter infrastructure layers, index-only `application/` imports (RO-011 finding 2) | **RO-025** | **done**: PR #25, merged `15471f5` | None |
| Ownership table in `docs/architecture.md` §6, and the `apps/mobile/AGENTS.md` routes note (RO-011 finding 4) | **RO-008** | **done**: PR #42, merged `96862d3` | Optional: `docs/agents/ANTIGRAVITY.md` step 3 still calls the routes note a discrepancy (outside RO-008's files) |
| Record the `apps/` + `packages/` layout in source of truth §6? | RO-010 | `todo` | Owner decision (ChatGPT prepares) |
| Brand configuration for display names (ADR 0006 follow-up; RO-011 finding 5) | **RO-024** | **done**: PR #53, merged `d9aaf83` | None |
| Where simulation lives: root barrel vs a `./simulation` subpath (RO-011 §3.2) | **RO-026** | `todo`, P3; unblocked now that RO-012 has merged | Gemini proposes, owner decides |
| Brand-neutral H0 stream header (RO-011 finding 5; ADR 0006 §3) | RO-016 scope note | `todo` (with RO-016) | RO-029's protocol proposal overlaps RO-016; owner or ChatGPT to re-scope RO-016 |

## Open branches / PRs (not merged — not counted as done)

Assessed 2026-12-29 against `main` @ `a5a6336`.

| PR / branch | What it contributes | Gate | Recommended action |
|---|---|---|---|
| [PR #50](https://github.com/bransondang3307-beep/RepOne/pull/50) (RO-034 Phase 2, another session's) | Supervised local agent coordination | Codex left unresolved findings at `ef476dd` | Its owner session, or the owner |
| [PR #28](https://github.com/bransondang3307-beep/RepOne/pull/28) (`claude/RO-029-ble-adapter` @ `da05347`) | RO-029 part 3: the iPhone BLE adapter | **Parked** at its fix-round limit, with an unresolved Codex finding (owner direction) | None until the owner decides |
| [PR #31](https://github.com/bransondang3307-beep/RepOne/pull/31) (`claude/RO-032-pause-aware-rep-detection` @ `1c24f75`) | Pause-aware rep detection (ADR 0009) | **Parked** at its fix-round limit, with an unresolved Codex finding (owner direction) | None until the owner decides |
| [PR #38](https://github.com/bransondang3307-beep/RepOne/pull/38) (`codex/RO-033-level-3-automation` @ `42784e2`, Codex) | A read-only PR coordination pilot | The owner's review, security pass and merge authorization | Owner |
| `claude/RO-013-m3-phone-candidate` @ `da4493b` (no PR) | A v2-database build from before the merges: run it **before** any `main` build on a phone that still has a v1 database, to repeat the owed upgrade check in order | Kept for the owed check | Keep |
| `claude/RO-029-sdk58-integration` @ `0c089ce` (no PR) | The BLE stack merged with SDK 58 and the redesign; development-build candidate | Waits for PR #28 | Keep |
| `claude/RO-029-acceptance-candidate` @ `23addb5` (no PR) | An earlier BLE candidate | Superseded by `0c089ce` | Owner may delete it |
| `claude/RO-012-integration-candidate` @ `fe41d47` (no PR) | The candidate the owner tested on 2026-10-30 | No: `main` has the same code | Owner deletes it |
| `claude/RO-019-claude-codex-loop` @ `af8acd9` | Archive of the original API loop (PR #4, closed unmerged) | Kept on purpose (ADR 0005 §6) | Owner: archive tag (see Next steps) |
| `claude/EXP-001-autofix-experiment` @ `9629bab` | [PR #18](https://github.com/bransondang3307-beep/RepOne/pull/18), the Auto-fix trigger experiment, **closed unmerged** | Kept as evidence (owner, 2026-10-23) | None |
| `claude/RO-004-owner-decision` @ `15740e4` | [PR #2](https://github.com/bransondang3307-beep/RepOne/pull/2), closed unmerged as superseded by PR #19 | Kept as history | None |
| `claude/RO-022-preview-{40d4a22,30e2dd3,6f48f1d,ro019}` | Temporary RO-022 CI previews | No | Owner deletes; harmless meanwhile |
| Branches of merged or closed PRs, including PR #22 (closed 2026-10-31 as superseded by PR #21), PR #24 (closed 2026-12-29 as superseded by PR #30) and those of PRs #25, #26, #27, #29, #30, #33, #34, #35, #36, #37, #39, #40, #41, #42, #45, #46 and #47 | Nothing beyond what merged | No | Owner may delete them; harmless meanwhile |

## Active milestone

- **Milestones 1 and 2 are done** (closeouts on 2026-10-28 and 2026-10-31).
- **Milestones 3 and 4 are done** (owner-directed closeout, 2026-12-29).
  - Milestone 3: the workout domain (`b5a8538`, ADR 0010 Accepted) and SQLite persistence (`9744a8c`).
  - Milestone 4: `WorkoutController` (`fb4856f`, `acf25d8`), the workout flow (`9e16416`), Today and History
    (`11967e6`). Expo SDK 58 (`12b1fba`) and the redesign (`4e24ff3`) merged first.
  - **Not verified on a phone:** the owner directed these merges without the deferred iPhone checks. The v1 → v2
    upgrade is covered by the file-backed test in CI only. All rep counts remain **simulated**.
- **RO-029:**
  - The protocol, codec and firmware are merged (`75322ea`, `3dbc051`); ADR 0008 stays Proposed.
  - A firmware → decoder regression on whole streams is merged (`9664fc5`, **synthetic**). The firmware's
    `SampleBatcher` and the app's `StreamTracker` agree on these cases:
    - batching;
    - the `millis()` wrap;
    - refused packets;
    - an IMU failure, its 2 s retry and the status packets.
  - The iPhone BLE adapter (PR #28) is parked.
  - Physical validation needs the hardware (RO-018) and a BLE-capable board.
- **Milestone 5 (RO-015) is done** (2026-12-30, owner-directed): PR 5.1 (#49, `a5a6336`) and this closeout. PR 5.2,
  Codex's independent review, was not run: the owner directed closing Sprint 1 on 2026-12-30 without it. It is the first Sprint 2 item.

## Blockers

| Blocker | Blocks | Owner |
|---|---|---|
| The owner's iPhone checks are owed (merged without them, 2026-12-29): the redesign, the v1 → v2 upgrade, the Milestone 4 flow | Any phone-tested claim for Milestones 3–4 | Owner |
| Codex's independent Sprint 1 review not run (carried to Sprint 2; Codex starts it only from the Codex app, not from a GitHub comment) | An independent check of Sprint 1 | Owner starts it |
| No real sensor data yet; the GY-521 / MPU-6050 is not physically verified (RO-018) | Any accuracy claim; detector tuning; physical validation of RO-029 | Owner (hardware) |
| No BLE-capable board identified. The Uno R3 has no Bluetooth, and HC-05/HC-06/JDY-31 modules are Bluetooth Classic, which iPhone apps cannot use | A physical BLE link for RO-029 | Owner |
| A BLE app needs a development build: a Mac with Xcode (free Apple ID), or EAS with a paid membership | Running RO-029's BLE adapter on the iPhone | Owner |
| Branch protection unavailable (private repo on GitHub Free). "PR + review before merge" is a process rule, not enforced | Workflow enforcement | Owner (optional) |

## Next steps (priority order — details in `TASKS.md`)

1. **Owner:** the H0 bench bring-up (RO-018), then a first session following `docs/recording.md`. **Claude Code:**
   RO-038's analysis as soon as a labeled physical recording exists (RO-036 and RO-037 are done).
2. **Owner:** start Codex's independent Sprint 1 review from the Codex app with the prompt in the RO-015 plan's §6
   (now a Sprint 2 item); Claude Code fixes its findings.
3. **Owner, when convenient:** run the owed iPhone checks on `main` (Today / Record / History, a workout end to end,
   and the upgrade from a v1 install).
4. **Owner:** decisions on the parked PRs #28 and #31, and on Codex's PR #38.
5. **Owner, manual items this environment cannot do:**
   - delete `claude/RO-012-integration-candidate`, the `claude/RO-022-preview-*` branches and, optionally, merged
     branches;
   - create the archive tag `archive/RO-019-api-loop-v1` on `af8acd9` (ADR 0005 §6);
   - keep the account's $0 settings (ADR 0005).

## Known limitations (carried forward)

- Detector thresholds are unvalidated hypotheses; rotational machines only; drift with uncorrected bias.
- Expo's online API is blocked in cloud sessions, so dependencies were installed with SDK-matched offline versions;
  `expo-doctor` and `expo lint` have not been run.
- No project license chosen (RO-009). No ESLint config (RO-017).
- The workflow policy's AI-SDK and endpoint denylists are defense in depth and cannot be complete. The $0 guarantee
  rests on having no AI credentials and no paid usage (ADR 0005).
- `actions/checkout@v4` and `actions/setup-node@v4` trigger GitHub's "Node.js 20 is deprecated" warning; upgrading
  them is a separate change.

## Status change log

| Date | Change | By |
|---|---|---|
| 2026-10-15 | File created; reflects `main` @ `d9a7274` | Claude Code (RO-004) |
| 2026-10-22 | Reflects `main` @ `8a70565`: PRs #1, #3, #11 and #10 merged; RO-019 and RO-022 done; Milestone 2 (RO-012) paused | Claude Code (RO-019 / RO-022 status) |
| 2026-10-23 | Milestone 1 closeout on `main` @ `9b8b81a`: RO-003…RO-007 done; RO-023 recorded; remaining Milestone 1 work and the open-PR assessment added; Milestone 2 (RO-012) still paused | Claude Code (Milestone 1 closeout, at the owner's request) |
| 2026-10-28 | Status-update rule (owner decision of 2026-10-28) and ADR 0004 → Accepted, in PR #19, which supersedes PR #2; PR #2's assessment corrected. Only the rule text and these rows changed: the snapshot at the top still describes `main` @ `9b8b81a` | Claude Code (RO-004 follow-up, at the owner's direction) |
| 2026-10-28 | Reflects `main` @ `b1c6ac1`, the Milestone 1 closeout batch: PRs #13, #19, #9, #8, #6 and #7 merged with CI green on `main` after each; PR #2 closed as superseded. RO-011, RO-020 and RO-021 done; follow-up tasks RO-024…RO-026 and an RO-016 scope note recorded. Snapshot, evidence, follow-up tasks, open-PR list, milestone, blockers and next steps refreshed. Milestone 2 (RO-012) still paused | Claude Code (its own work, plus RO-011 under the owner-directed closeout exception) |
| 2026-10-28 | Added Antigravity's native Windows verification of `b1c6ac1` (PR #7's merge), with Claude Code's independent re-run on the same laptop. The owner lifted the Milestone 2 pause; RO-012 is first in next steps, with a native Windows check of #17's head. No merges or task-state changes | Claude Code (owner's ecosystem update, 2026-10-28) |
| 2026-10-29 | The owner confirmed the Milestone 2 pause-lift directly. Remaining "paused" statements reconciled: the handoff's batch-time wording and the `TASKS.md` RO-023 status (Codex P2 on PR #20). No task-state changes | Claude Code (PR #20 fix) |
| 2026-10-31 | Reflects `main` @ `f1df6b2`, the Milestone 2 closeout: PRs #21 and #14–#17 merged after the owner's iPhone check of candidate `fe41d47` (2026-10-30), with CI green on `main` after each. RO-012, RO-023 and RO-027 done; ADR 0007 Accepted. RO-028 (title-bar overlap) and RO-029 (BLE pipeline, owner priority) recorded; RO-013 plan added; duplicate PR #22 flagged | Claude Code (its own work, plus the owner's device check, under the owner-directed exception) |
| 2026-11-09 | Reflects `main` @ `3dbc051`: PRs #33, #34, #25, #26 and #27 merged on 2026-11-08 under the owner's standing merge authorization, with CI green on `main` after each. RO-025 done; RO-013 and RO-029 stay in progress; the RO-014 plan is merged with its decisions approved; ADR 0010 Accepted, ADR 0008 Proposed. Open-PR list, milestone, blockers and next steps refreshed | Claude Code (its own work) |
| 2026-11-09 | Reflects `main` @ `96862d3`: PRs #39, #41 and #42 merged under the owner's standing merge authorization, with CI green on `main` after each. RO-008 done. PR #40 merged into PR #35's branch, and #35 refreshed against `main` (`715a2a5`, CI green). #37's second and last fix round came back clean at `fd1f674`. Re-verified on `96862d3` | Claude Code (RO-008, RO-029 and RO-013 status) |
| 2026-12-29 | Reflects `main` @ `a5a6336`: PRs #29, #30, #35, #37, #45, #46, #47 and #49 merged at the owner's direction (2026-12-29) without the deferred iPhone checks, each pinned to a Codex-clean head, with CI green on `main` after each. RO-013, RO-014, RO-028, RO-030 and RO-031 done; PR #24 closed as superseded. The phone checks are recorded as not run. |
| 2026-12-30 | Sprint 1 closed at the owner's direction: RO-015 done. Codex's independent review (plan PR 5.2) and the iPhone checks of Milestones 3–4 were not run and are carried to Sprint 2. |
| 2026-12-30 | Sprint 2 started (owner-directed). RO-024 merged and done (`d9aaf83`). Sprint 2 plan RO-035 proposed. |
| 2026-12-30 | Sprint 2 plan approved by the owner (all five decisions); RO-036, RO-037, RO-038 added. |
| 2026-12-30 | RO-036 and RO-037 merged and done (synthetic-tested). Sprint 2's remaining work, RO-018 then RO-038, needs the owner's bench session. |
