# Recording an H0 bench session (RO-036)

How to turn a session on the wired bench prototype into a recording that can be labeled and replayed. These are
software steps: the hardware bring-up itself is RO-018, and recordings are kept out of git (`/recordings/` is
ignored) unless the owner decides otherwise.

## 1. Capture
1. Flash `firmware/uno-usb` (see `firmware/README.md`) and connect the Uno R3 by USB.
2. Open a serial monitor at **115200 baud** and save everything it prints to a text file. Any of these works:
   - the Arduino IDE serial monitor (copy the output into a file);
   - `arduino-cli monitor -p <port> -c baudrate=115200 > capture.txt`;
   - PuTTY with session logging.

   Timestamp prefixes such as `12:00:00.123 -> ` are fine.
3. Do the movement protocol on the rig. Write down what you did as you go: sets, reps, pauses, anything unusual.
   - Use a controlled rig, such as a hinged board.
   - Never mount the sensor on gym equipment someone else is using.

## 2. Bundle
```
npm run recording -- create capture.txt --out recordings/2027-01-04-bench-rot-01 \
  --motion rotation --rig "hinged board, 40 cm arm" --protocol "3 sets x 8 reps, 10 s pause"
```
This command:
- copies the capture unchanged;
- writes `manifest.json` with `origin: "physical"` and the capture's SHA-256;
- writes an empty `labels.json`;
- prints the streams it found, the sample rate, and any losses or errors.

It refuses a file with no sample stream, and it refuses to overwrite an existing recording.

## 3. Label
1. Export the samples to plot them:
   ```
   npm run recording -- csv recordings/<id> --out samples.csv
   ```
   Plot `gyro_*` against `timestamp_ms` in a spreadsheet.
2. In `labels.json`, add each rep as `{ "stream": 0, "startMs": …, "endMs": …, "kind": "full" | "partial" }`.
   - Use the CSV's `timestamp_ms` values, which are device time.
   - Add rests to `pauses`, and handling or glitches to `excluded`.
3. Label from the movement and your notes, **never from the detector's output**.
4. Set `method` to `manual`. Use `protocol` instead if you labeled from the planned protocol and the plot.

## 4. Check
```
npm run recording -- check recordings/<id>
```
This checks:
- the manifest;
- that the capture is unchanged since it was bundled (SHA-256);
- that every label falls inside its stream;
- that no reps overlap each other, and no rep overlaps a pause.

## Synthetic recordings
`npm run recording -- synthetic <dir>` writes a **synthetic** labeled recording for tests and dry runs.
- Its manifest says `origin: "synthetic"`, and its labels say `method: "generated"`.
- Every synthetic capture carries a header line and a fixed device serial.
  - `create` refuses to file such a capture as physical.
  - `check` flags a manifest that claims otherwise, and refuses generated labels on a physical recording.
- `synthetic` refuses to write into a directory that already holds a recording.
- A synthetic recording is never evidence about the real sensor.

## 5. Evaluate (RO-037)
```
npm run evaluate -- recordings/<id> [recordings/<id> ...] --md report.md --json report.json
```
- **What it does:** runs the shipped rep detector over each labeled stream, unchanged, and compares its output
  with the labels.
- **What it reports:**
  - true positives, false positives and misses;
  - precision and recall;
  - full/partial agreement;
  - timing error (detection time minus label end);
  - the time of every false positive and every missed rep.
- **Calibration:** each stream is calibrated from its first labeled pause and its first labeled full rep, as a user
  would calibrate in the app. That rep is not scored.
- **Grouping:** results are grouped by origin and motion. Physical and synthetic results are **never pooled**, and
  a report with synthetic data says so at the top.
- **What it does not do:** it measures only. Tuning the detector needs an ADR (`AGENTS.md` §5).
