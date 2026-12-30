# RepOne architecture

> Status: describes **`main`** at the end of Sprint 1, after PRs #29, #30, #35, #37 and #45–#47 merged (2026-12-29).
> Items marked *planned* do not exist yet. Decisions: [`docs/decisions/`](decisions/).

## 1. Layers and dependency direction

```
 Mobile UI  (apps/mobile/app routes, src/features/*, src/shared)
     ↓  feature hooks only
 Application services  (apps/mobile/src/application)
     ↓  dependency injection
 Domain + Rep engine  (@repone/workout-domain, @repone/rep-engine)
     ↓
 Interfaces / contracts  (@repone/sensor-contracts)
     ↑
 Infrastructure adapters  (apps/mobile/src/infrastructure/*)
```

Infrastructure implements contract/domain interfaces; only the composition root
(`src/application/createAppContainer.ts`) chooses concrete implementations.

## 2. Modules

| Module (spec) | Location | Public API | Status |
|---|---|---|---|
| A — Sensor contracts | `packages/sensor-contracts/src/{common,sensor,derived}.ts` | `@repone/sensor-contracts` | Implemented, including error states and reasons ([ADR 0007](decisions/0007-sensor-errors-channels-device-connections.md) §1), and channels identified by `source_id`. `combineChannels` rejects colliding sensors within a session (§2) |
| B — Sensor simulation | `packages/sensor-contracts/src/simulation/` | same package | Implemented, with deterministic scripted faults (ADR 0007 §1) and a multi-channel `SimulatedDevice` (§4) |
| C — Rep engine | `packages/rep-engine/src/` | `@repone/rep-engine` | Implemented: the rotational detector, plus `MultiChannelRepDetector`, one independent detector per channel (ADR 0007 §3) |
| A2 — Sensor wire protocol (RO-029) | `packages/sensor-protocol/src/` | `@repone/sensor-protocol` | Implemented, **Proposed** ([ADR 0008](decisions/0008-imu-stream-wire-protocol.md)): packet codec, unit conversion at the transport boundary, stream tracking; golden fixtures shared with firmware. No transport uses it on `main` yet |
| A3 — Session recordings (RO-036) | `packages/recordings/src/`, CLI `tools/recording/` | `@repone/recordings` | Implemented: recording manifest with `origin` (`physical` / `synthetic`), capture decoding over `@repone/sensor-protocol`, rep/pause label files pinned to the capture's SHA-256, replay through `ReplaySensorSource` (provenance `replay`), synthetic labeled fixtures. Tested on **synthetic** captures only; no physical recording exists yet |
| A4 — Offline evaluation (RO-037) | `tools/evaluation/` | — (tool) | Implemented: replays labeled recordings through the shipped `RotationalRepDetector` (unchanged) and reports TP/FP/FN, precision, recall, full/partial agreement and timing error, grouped by origin and motion, never pooled. Tested on **synthetic** recordings only |
| D — Workout domain | `packages/workout-domain/src/` | `@repone/workout-domain` | Implemented ([ADR 0010](decisions/0010-workout-domain-model.md)): workout → exercise → set, machines with a motion type, user-entered resistance (kg / lb, always `user_entered`), and the lifecycle (start, pause between sets, resume, finish). A set's reps are its recording's rep events, counted on read. Repository ports and an in-memory implementation with a shared contract suite |
| E — Persistence | `apps/mobile/src/infrastructure/database/` | `infrastructure/database/index.ts` | SQLite adapter (expo-sqlite in the app, `node:sqlite` in tests). Migrations implemented: v2 adds the workout tables, the recording outcome and each rep event's `source_id`, and refuses a database newer than the app |
| F — Mobile UI | `apps/mobile/app/`, `src/features/`, `src/shared/` | feature `index.ts` files | Today, Record and History tabs (light and dark). The workout flow (`app/workout.tsx`, opened from Today): exercise and machine picker, resistance entry, recording sets, pause and resume between sets, finish. History lists workouts with their sets, and every recorded set ("All sets"). Every rep count shows its provenance |
| G — Device connectivity | contract `packages/sensor-contracts/src/device.ts`; app `src/features/device-connection/`, `src/infrastructure/<transport>/` | `@repone/sensor-contracts`; feature `index.ts` | `DeviceConnection` contract, `SimulatedDevice`, and the app's connection panel implemented (ADR 0007 §4). Real transports (`infrastructure/<transport>/`) *planned*; no native BLE/serial deps in Sprint 1 |
| Application services | `apps/mobile/src/application/` | `application/index.ts` | `WorkoutSessionController` (one recording at a time), `WorkoutController` (a workout's lifecycle; records its sets through `WorkoutSessionController`), composition root |

Folders from the spec tree that have no code yet (`shared/hooks`, `shared/utils`, `infrastructure/sensors`,
`infrastructure/bluetooth`) are created when their milestone adds content: git does not track empty folders.
Exercises and machines live in `features/workouts` rather than separate feature folders. The BLE adapter that would
add `infrastructure/bluetooth` is parked (PR #28).

## 3. Boundary rules (enforced by `npm run check:boundaries`)

| From | May import | Must not import |
|---|---|---|
| `@repone/sensor-contracts` | nothing internal | any `@repone/*`; React, RN, Expo, Zustand, SQLite, BLE |
| `@repone/rep-engine`, `@repone/workout-domain`, `@repone/sensor-protocol` | `@repone/sensor-contracts` | each other; platform libraries |
| `@repone/recordings` | `@repone/sensor-contracts`, `@repone/sensor-protocol` | other packages; platform libraries |
| `application/services` | `@repone/*` packages | React/RN/Expo/Zustand, features, shared, infrastructure |
| `application` (composition root, providers) | packages, services, infrastructure — via each adapter's `index.ts` | features, shared, routes; an adapter's internal files |
| `features/<x>` | packages, `application` (index), `shared` (index), own files | other features, infrastructure |
| `shared` | packages, React/RN, own files | features, application, infrastructure |
| `infrastructure/<x>` (each adapter is its own layer) | packages, driver libraries, own files | application, features, shared, other adapters (`infrastructure/<y>`) |
| routes (`app/`) | features, shared, application — via their `index.ts` | infrastructure |

Additional rules: no deep imports into packages (`@repone/x/src/...`); `@repone/x/testing` only
from tests; no relative imports across packages; **no circular imports** — cycle detection follows relative
imports *and* `@repone/*` imports (resolved through each package's `exports`), so cycles through a package
barrel are caught. The checker has its own regression tests (`npm run test:scripts`). Tests may import the
internals of the unit they exercise. No global event bus or module-level singletons — the
container is created once at boot and passed through React context.

## 4. Data flow — recording a set

1. Route calls `useLiveSession().startSimulatedSet()` (feature hook → Zustand store).
2. Store gets the sensor from `AppContainer.getSessionSensor()`, which connects the device (`DeviceConnection`,
   ADR 0007 §4) if needed and returns its channel's `SensorSource`. It then calls
   `WorkoutSessionController.start({ sensor, calibration })` (application service). The device's state is shown by
   `features/device-connection`.
3. Controller subscribes to the `SensorSource`; each `RawSensorSample` is batched to
   `RawSampleRepository` and pushed to the `MotionDetector` (`RotationalRepDetector`).
4. Emitted `RepEvent`s are appended to `RepEventRepository`; the controller publishes a
   `SessionSnapshot`; the store mirrors it; the screen re-renders.
5. All writes go through one ordered queue. A stop, or a finite stream ending, finishes the set. A sensor failure
   (`SensorError`, ADR 0007), a failed start or a failed write ends the recording in `status: 'error'`: the sensor is
   released, what was received is flushed and the session is marked ended.
6. **A workout's set** (RO-014) is recorded the same way, through `WorkoutController.recordSet(setId)`. That call:
   - checks the domain rules;
   - holds the workout's lock, so pause, finish and other sets are refused;
   - starts the recording through `WorkoutSessionController`;
   - links the set to it once the recording exists;
   - completes the set exactly once when the recording ends, after a sensor error too.

   A quick set started from Record stays a standalone recording. See
   [`docs/plans/RO-014-pr1-workout-controller.md`](plans/RO-014-pr1-workout-controller.md) §3.

## 5. Contracts and testing

- Data contracts: raw IMU samples and derived rep events per source-of-truth §7 and
  [ADR 0002](decisions/0002-sensor-contract-and-rep-detector.md); hardware side in
  [`hardware-protocol.md`](hardware-protocol.md).
- Shared suites any new implementation must pass:
  `describeSensorSourceContract` (`@repone/sensor-contracts/testing`) and
  `describeRepositoriesContract` (`@repone/workout-domain/testing`).
  - The sensor suite covers the lifecycle, idempotent `start()`/`stop()` and listener unsubscription.
  - Its options declare continuous sources (`finite: false`) and the minimum sample rate, and supply sources that
    fail mid-stream or at start, which enable the failure tests (ADR 0007 §1).
  - Device connections pass `describeDeviceConnectionContract` (same `testing` entry, ADR 0007 §4), and each of a
    device's channels passes the sensor suite.
- Packages test with ts-jest under Node; the app tests with jest-expo. SQLite repositories are
  tested against Node's `node:sqlite` through the same `SqlDatabase` port used with expo-sqlite.
- `npm run verify` = boundaries + workflow policy (`npm run check:workflows`: no AI API integrations,
  least-privilege Actions — ADR 0005) + typecheck + all tests.

## 6. Multi-agent ownership

Roles are defined in [`AGENTS.md` §2](../AGENTS.md#2-roles); this section maps them onto the codebase. Paths are
**not** owned per directory. Each task in [`TASKS.md`](../TASKS.md) assigns its agent and lists its files ("Files"),
and one agent works on a file at a time. (The Sprint 1 brief's suggestion, with Codex owning `packages/rep-engine/`
and Gemini owning `docs/`, was replaced by these roles.)

| Area | Paths | Role (`AGENTS.md` §2) |
|---|---|---|
| Sensor contracts | `packages/sensor-contracts/src/{common,sensor,derived}.ts` | Shared: changed only through an ADR in `docs/decisions/` and with a Codex review (the rule ADR 0007 cites); implemented by the task's assigned agent |
| Implementation: app, packages, firmware and their integration, with tests for each change | `apps/mobile/`, `packages/`, `firmware/` | Claude Code (main software developer), per task |
| Testing, debugging and code review | every code PR; added tests and reproduced fixes on its own branch | OpenAI Codex |
| Research, architecture and UX critique; proposed ADRs and design docs | `docs/research/`, `docs/decisions/` (status *Proposed*), design docs | Gemini (`packages/` and `apps/` code only when a task assigns it) |
| Priorities, sequencing, task proposals and agent prompts | roadmap proposals for `TASKS.md`, committed by the owner or an agent at the owner's direction | ChatGPT |
| Scope and architecture approval, merges, hardware and device testing | — | Owner |

Work on separate branches or worktrees; tests and review before merge; breaking interface changes require an ADR in
`docs/decisions/`.
