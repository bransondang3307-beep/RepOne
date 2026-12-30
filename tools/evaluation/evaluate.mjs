// Offline evaluation harness (RO-037). Runs the rep detector over labeled recordings (RO-036) and reports how its
// output compares with the labels. It MEASURES only: the detector, its thresholds and the rep-counting algorithm
// are used exactly as shipped (changing them needs an ADR, AGENTS.md §5). Run from the repository root:
//
//   npm run evaluate -- recordings/<id> [recordings/<id> ...] [--md report.md] [--json report.json]
//
// Results are grouped by origin (physical / synthetic) and motion (rotation / translation) and never pooled across
// origins: a synthetic score is not evidence about the real sensor.
//
// Calibration: per stream, from the labels themselves: the first labeled pause supplies the rest samples (gyro bias)
// and the first labeled full rep is the reference rep (axis and range of motion), as a user would calibrate in the
// app. That reference rep is NOT scored. A stream without a pause before scoring or without a full rep is reported
// as not evaluable rather than guessed.
import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (error?.code === 'ERR_MODULE_NOT_FOUND' && specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)) {
        return nextResolve(`${specifier}.ts`, context);
      }
      throw error;
    }
  },
});

const engine = await import(new URL('../../packages/rep-engine/src/index.ts', import.meta.url).href);
const rec = await import(new URL('../../packages/recordings/src/index.ts', import.meta.url).href);
const { checkRecording } = await import(new URL('../recording/recording.mjs', import.meta.url).href);

/** A detection counts for a label when it completes within [start, end + tolerance] (rep-engine's evaluateReps). */
export const TOLERANCE_MS = 250;

const inside = (t, spans) => spans.some((s) => t >= s.startMs && t <= s.endMs);
const between = (samples, span) => samples.filter((s) => s.timestamp_ms >= span.startMs && s.timestamp_ms <= span.endMs);

function median(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Evaluate one stream. Returns a stream result, or { evaluable: false, reason }. */
async function evaluateStream({ manifest, decoded, labels, streamIndex }) {
  const stream = decoded.streams[streamIndex];
  const reps = labels.reps.filter((r) => r.stream === streamIndex).sort((a, b) => a.startMs - b.startMs);
  const pauses = labels.pauses.filter((p) => p.stream === streamIndex).sort((a, b) => a.startMs - b.startMs);
  const excluded = labels.excluded.filter((e) => e.stream === streamIndex);
  const reference = reps.find((r) => r.kind === 'full');
  if (!reference) return { stream: streamIndex, evaluable: false, reason: 'no labeled full rep to calibrate from' };
  const rest = pauses.find((p) => p.endMs <= reference.startMs);
  if (!rest) return { stream: streamIndex, evaluable: false, reason: 'no labeled pause before the reference rep (needed for the gyro bias)' };

  const restSamples = between(stream.samples, rest);
  const referenceRepSamples = between(stream.samples, reference);
  if (restSamples.length < 2) return { stream: streamIndex, evaluable: false, reason: 'the labeled pause holds too few samples to estimate the gyro bias' };
  if (referenceRepSamples.length < 2) return { stream: streamIndex, evaluable: false, reason: 'the reference rep holds too few samples' };
  let calibration;
  try {
    calibration = engine.calibrateFromReferenceRep({
      calibrationId: `${manifest.id}-s${streamIndex}-ref`,
      restSamples,
      referenceRepSamples,
      provenance: manifest.origin === 'synthetic' ? 'synthetic' : 'user_reference_rep',
      createdAtEpochMs: 0,
    });
  } catch (error) {
    // An unusable reference (e.g. no rotation in a translation trial) makes this stream unevaluable, not the run.
    return { stream: streamIndex, evaluable: false, reason: `calibration failed: ${error.message}` };
  }

  // Replay through the SensorSource contract, as the app would feed the detector.
  const detector = new engine.RotationalRepDetector(`${manifest.id}-s${streamIndex}`, calibration);
  const source = rec.createRecordingReplay(decoded, { id: `${manifest.id}-s${streamIndex}`, stream: streamIndex });
  const detections = [];
  source.subscribe((sample) => detections.push(...detector.push(sample)));
  await source.start();

  // Not scored: the reference rep (it calibrated the detector) and any rep touching an excluded span. Exclusion is
  // applied to labels and detections alike (Codex review on PR #57): match every label first, with evaluateReps'
  // greedy rule, then drop the unscored labels together with the detections matched to them, and any other
  // detection inside an excluded span.
  const toTruth = (r) => ({ startMs: r.startMs, endMs: r.endMs, classification: r.kind, amplitudeRad: null });
  const unscored = new Set(reps.filter((r) => r === reference || excluded.some((e) => r.startMs < e.endMs && r.endMs > e.startMs)));
  const claimed = new Set();
  const dropped = new Set();
  for (const r of reps) {
    const k = detections.findIndex((d, i) => !claimed.has(i) && d.timestamp_ms >= r.startMs && d.timestamp_ms <= r.endMs + TOLERANCE_MS);
    if (k === -1) continue;
    claimed.add(k);
    if (unscored.has(r)) dropped.add(k);
  }
  const scoredLabels = reps.filter((r) => !unscored.has(r)).map(toTruth);
  const scoredDetections = detections.filter((d, i) => !dropped.has(i) && !(!claimed.has(i) && inside(d.timestamp_ms, excluded)));
  const result = engine.evaluateReps(scoredDetections, scoredLabels, TOLERANCE_MS);

  // The same greedy one-to-one matching as rep-engine's evaluateReps, to pair each matched label with its detection.
  const used = new Set();
  const timingErrors = [];
  for (const label of scoredLabels) {
    const i = scoredDetections.findIndex((d, k) => !used.has(k) && d.timestamp_ms >= label.startMs && d.timestamp_ms <= label.endMs + TOLERANCE_MS);
    if (i === -1) continue;
    used.add(i);
    timingErrors.push(scoredDetections[i].timestamp_ms - label.endMs);
  }
  if (timingErrors.length !== result.truePositives) throw new Error('internal: timing pairs disagree with evaluateReps');

  return {
    stream: streamIndex,
    evaluable: true,
    calibration: { axis: calibration.axis, fullRomRad: calibration.full_rom_rad, provenance: calibration.provenance },
    labeled: { full: scoredLabels.filter((l) => l.classification === 'full').length, partial: scoredLabels.filter((l) => l.classification === 'partial').length },
    detected: { full: scoredDetections.filter((d) => d.classification === 'full').length, partial: scoredDetections.filter((d) => d.classification === 'partial').length },
    truePositives: result.truePositives,
    falsePositives: result.falsePositives,
    falseNegatives: result.falseNegatives,
    precision: result.precision,
    recall: result.recall,
    classificationAgreement: result.classificationAgreement,
    timingErrorMs: { median: median(timingErrors), maxAbs: timingErrors.length ? Math.max(...timingErrors.map(Math.abs)) : null },
    falsePositiveTimesMs: result.unmatchedDetections.map((d) => d.timestamp_ms),
    missedLabelsMs: result.missedLabels.map((l) => [l.startMs, l.endMs]),
  };
}

/** Evaluate recording directories. Throws if a recording is invalid or unlabeled. */
export async function evaluateRecordings(dirs) {
  const recordings = [];
  for (const dir of dirs) {
    const checked = checkRecording(dir);
    if (!checked.ok) throw new Error(`${dir} does not check clean:\n  ${checked.problems.join('\n  ')}`);
    if (!checked.labels || checked.labels.reps.length === 0) throw new Error(`${dir} has no labeled reps: label it first (docs/recording.md)`);
    const streams = [];
    for (const s of checked.decoded.streams) {
      if (checked.labels.reps.some((r) => r.stream === s.index)) streams.push(await evaluateStream({ ...checked, streamIndex: s.index }));
    }
    recordings.push({ id: checked.manifest.id, origin: checked.manifest.origin, motion: checked.manifest.rig.motion, labelMethod: checked.labels.method, streams });
  }

  // Group by origin and motion; never pool across origins.
  const groups = new Map();
  for (const r of recordings) {
    const key = `${r.origin}/${r.motion}`;
    const g = groups.get(key) ?? { origin: r.origin, motion: r.motion, recordings: 0, tp: 0, fp: 0, fn: 0, labeledFull: 0, detectedFull: 0, agree: 0 };
    g.recordings += 1;
    for (const s of r.streams.filter((x) => x.evaluable)) {
      g.tp += s.truePositives;
      g.fp += s.falsePositives;
      g.fn += s.falseNegatives;
      g.labeledFull += s.labeled.full;
      g.detectedFull += s.detected.full;
      g.agree += Math.round((s.classificationAgreement ?? 0) * s.truePositives);
    }
    groups.set(key, g);
  }
  const ratio = (a, b) => (b === 0 ? null : a / b);
  return {
    algorithmVersion: engine.ROTATIONAL_REP_ALGORITHM_VERSION,
    toleranceMs: TOLERANCE_MS,
    recordings,
    groups: [...groups.values()].map((g) => ({
      ...g,
      precision: ratio(g.tp, g.tp + g.fp),
      recall: ratio(g.tp, g.tp + g.fn),
      classificationAgreement: ratio(g.agree, g.tp),
    })),
  };
}

const pct = (v) => (v === null || v === undefined ? 'n/a' : `${(v * 100).toFixed(1)}%`);

/** A Markdown report. Every table names its data origin. */
export function toMarkdown(report) {
  const lines = [
    '# Rep detector evaluation',
    '',
    `Detector \`${report.algorithmVersion}\`, default thresholds, unchanged. Match window: label start to label end + ${report.toleranceMs} ms.`,
    'Calibration per stream from the first labeled pause and the first labeled full rep; that rep is not scored.',
    '',
  ];
  if (report.groups.some((g) => g.origin === 'synthetic')) {
    lines.push('> **Synthetic data present.** Synthetic results test the harness and the pipeline. They say nothing about accuracy on the real sensor.', '');
  }
  lines.push('| Origin | Motion | Recordings | TP | FP | FN | Precision | Recall | Full/partial agreement | Full reps labeled / detected |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const g of report.groups) {
    lines.push(`| **${g.origin}** | ${g.motion} | ${g.recordings} | ${g.tp} | ${g.fp} | ${g.fn} | ${pct(g.precision)} | ${pct(g.recall)} | ${pct(g.classificationAgreement)} | ${g.labeledFull} / ${g.detectedFull} |`);
  }
  lines.push('', '## Per recording', '');
  for (const r of report.recordings) {
    lines.push(`### ${r.id} (${r.origin}, ${r.motion}, labels: ${r.labelMethod})`, '');
    for (const s of r.streams) {
      if (!s.evaluable) {
        lines.push(`- stream ${s.stream}: **not evaluable**: ${s.reason}`);
        continue;
      }
      lines.push(
        `- stream ${s.stream}: TP ${s.truePositives}, FP ${s.falsePositives}, FN ${s.falseNegatives}; precision ${pct(s.precision)}, recall ${pct(s.recall)}; ` +
          `timing error median ${s.timingErrorMs.median ?? 'n/a'} ms, max |${s.timingErrorMs.maxAbs ?? 'n/a'}| ms; ` +
          `calibration axis ${s.calibration.axis}, ROM ${s.calibration.fullRomRad.toFixed(3)} rad (${s.calibration.provenance})`,
      );
      if (s.falsePositiveTimesMs.length) lines.push(`  - false positives at ${s.falsePositiveTimesMs.join(', ')} ms`);
      if (s.missedLabelsMs.length) lines.push(`  - missed reps at ${s.missedLabelsMs.map(([a, b]) => `${a}–${b}`).join(', ')} ms`);
    }
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

async function main(argv) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: { md: { type: 'string' }, json: { type: 'string' } } });
  if (positionals.length === 0) {
    console.error('usage: evaluate <recording-dir> [...] [--md report.md] [--json report.json]');
    return 2;
  }
  const report = await evaluateRecordings(positionals);
  const md = toMarkdown(report);
  if (values.md) writeFileSync(values.md, md);
  if (values.json) writeFileSync(values.json, `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(md);
  return 0;
}

if (process.argv[1]?.endsWith('evaluate.mjs')) {
  try {
    process.exitCode = await main(process.argv.slice(2));
  } catch (error) {
    console.error(`error: ${error.message}`);
    process.exitCode = 1;
  }
}
