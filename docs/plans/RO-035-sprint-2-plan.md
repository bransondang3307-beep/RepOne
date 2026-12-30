# Sprint 2 plan — H0: the first real sensor data (proposed)

| | |
|---|---|
| **Task** | RO-035 (owner-directed: "start sprint 2", 2026-12-30) |
| **Status** | **Approved** by the owner on 2026-12-30 (all five §5 decisions). Nothing here is a result |
| **Base** | `main` @ `d9aaf83` (Sprint 1 closed in `1223a50`; RO-024 merged in `d9aaf83`) |
| **Source of truth** | §4 (H0 before H1), §8 (H0-A … H0-E exit gates), §11 (immediate next action) |

## 1. Goal

Get from **simulated** to **physical** data on the wired bench prototype (H0), then measure the rep detector
against labeled real movement.
- The Sprint 2 exit is the source of truth's **H0-C** gate: a baseline detector evaluated on labeled real trials,
  with precision, recall and false positives reported.
- **H0-D** (calibration and partial movement) and **H0-E** (the 20-minute wired demo) are stretch goals.
- Wireless (H1) stays out of scope until H0 evidence exists.

Rules carried from Sprint 1:
- simulated, replayed, phone-tested and physical results stay labelled separately;
- no accuracy claim without measured validation;
- the sensor never measures weight;
- $0 extra AI cost;
- no hardware purchases by agents.

## 2. Workstreams

| # | Work | Who | Needs | Exit evidence |
|---|---|---|---|---|
| A | **H0-A bring-up** (RO-018): find the parts, check the GY-521's markings and supply, I²C scan, flash `firmware/uno-usb`, stream to the computer | Owner (hardware) | The kit | A serial capture decoded by `npm run decode:serial`, with values that change with movement. Labelled **physical** |
| B | **Session recording and labeling** (H0-B), proposed **RO-036**: a recording format (raw packets plus metadata: rig, motion type, sample rate, firmware version, provenance `physical`); a capture command that writes it from the serial port; a labeling file for rep start and end, and pauses; replay into the existing `SensorSource` | Claude Code | Nothing; built and tested on synthetic captures first | Round-trip and replay tests; a synthetic labeled fixture set |
| C | **Offline evaluation harness** (H0-C), proposed **RO-037**: run the rep engine over labeled recordings and report precision, recall, false positives and timing error per recording, split by rotation and translation | Claude Code | B | Harness tests on synthetic labeled traces with known answers. Real numbers only after A and B |
| D | **First real dataset and report** (H0-B/C), proposed **RO-038**: controlled rotational rig first (source of truth §12.3); a fixed protocol of N sets × reps with pauses; recorded, labeled, evaluated | Owner records; Claude Code runs the harness and writes the report | A, B, C | `docs/research/<date>-h0-baseline.md`, labelled **physical, bench rig**; no product claim |
| E | **Sprint 1 carry-overs** | Owner / Codex | — | Codex's independent Sprint 1 review (RO-015 plan §6, started from the Codex app); the owed iPhone checks |
| F | **Housekeeping already on the board** | Codex (RO-017 ESLint), Gemini (RO-016 re-scope, RO-026) | — | As each task row says |

**Order:** A runs in parallel with B → C. D starts when A, B and C are done. E and F run in parallel.

## 3. Not in Sprint 2

- **BLE (H1):**
  - the iPhone adapter (#28, parked);
  - the board choice (source of truth §4 lists the XIAO nRF52840 Sense as a candidate; not purchased).
- **Detector tuning:**
  - pause-aware detection (#31, parked);
  - tuning waits for D's baseline, so changes are measured, not guessed.
- **App features** beyond what B needs, such as importing a recording to view it in History.

## 4. Risks

- **A blocks D.** Without the owner's bench session, Sprint 2 ends with tested tooling and no real numbers. The plan
  says so rather than filling the gap with synthetic results.
- **The GY-521 may be missing or different from the kit listing** (source of truth §12.1). A replacement is an
  owner purchase.
- **Rep-count changes need an ADR** (`AGENTS.md` §5). The evaluation harness only measures; it changes no detector
  behaviour.

## 5. Owner decisions

1. **Sprint 2 goal:** approve the H0-C exit (§1), with H1/BLE out of scope.
2. **New tasks:** add RO-036 (recording and labeling, Claude Code, P1), RO-037 (evaluation harness, Claude Code,
   P1) and RO-038 (first dataset and report, owner and Claude Code, P1) to `TASKS.md`.
3. **Parked PRs:** #28 and #31 stay parked through Sprint 2.
4. **Bench rig:** start with a controlled rotational movement (for example a hinged board or a
   selectorized-machine arm), not active gym equipment (`AGENTS.md`: no experimental mounts on active equipment).
5. **Carry-overs:** the owner starts Codex's independent Sprint 1 review from the Codex app, and runs the owed
   iPhone checks when convenient. Neither blocks B or C.

**Approved 2026-12-30** by the owner ("Approve all five"): decisions 1–5 as written. RO-036, RO-037 and RO-038
are added to `TASKS.md`.
