// Tests for the evaluation harness (RO-037). SYNTHETIC recordings only; the numbers here test the harness, not the
// detector's real-world accuracy. Run by `npm run test:tools`.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createRecording, writeSyntheticRecording } from '../recording/recording.mjs';
import { evaluateRecordings, toMarkdown } from './evaluate.mjs';

let work;
before(() => (work = mkdtempSync(join(tmpdir(), 'evaluate-'))));
after(() => rmSync(work, { recursive: true, force: true }));

const labelsOf = (dir) => JSON.parse(readFileSync(join(dir, 'labels.json'), 'utf8'));
const setLabels = (dir, labels) => writeFileSync(join(dir, 'labels.json'), JSON.stringify(labels, null, 2));
const only = (report) => report.recordings[0].streams[0];

test('a clean synthetic recording: every scored rep found, no false positives, the reference rep not scored', async () => {
  const dir = writeSyntheticRecording(join(work, 'clean'), { seed: 7 });
  const report = await evaluateRecordings([dir]);
  const s = only(report);
  assert.equal(s.evaluable, true);
  assert.equal(s.labeled.full + s.labeled.partial, 9); // 10 labeled reps minus the reference rep
  assert.equal(s.falseNegatives, 0);
  assert.equal(s.falsePositives, 0);
  assert.equal(s.recall, 1);
  assert.ok(s.timingErrorMs.maxAbs <= 250 + 2000, 'timing error is bounded by the match window');
  assert.equal(report.groups.length, 1);
  assert.equal(report.groups[0].origin, 'synthetic');
});

test('unlabeled motion is counted as false positives; a label over a pause is a miss', async () => {
  const dir = writeSyntheticRecording(join(work, 'mislabeled'), { seed: 7 });
  const labels = labelsOf(dir);
  // Drop the last two labeled reps: the detector still fires on them, so they become false positives.
  const dropped = labels.reps.slice(-2);
  const keptReps = labels.reps.slice(0, -2);
  // Label the last pause as a rep: there is no motion there, so it must be missed.
  const lastPause = labels.pauses.at(-1);
  setLabels(dir, { ...labels, reps: [...keptReps, { ...lastPause, kind: 'full' }], pauses: labels.pauses.slice(0, -1) });
  const s = only(await evaluateRecordings([dir]));
  assert.equal(s.falsePositives, dropped.length);
  assert.equal(s.falseNegatives, 1);
  assert.ok(s.precision < 1 && s.recall < 1);
  assert.deepEqual(s.missedLabelsMs, [[lastPause.startMs, lastPause.endMs]]);
});

test('an excluded span removes both its label and its detection from scoring', async () => {
  const dir = writeSyntheticRecording(join(work, 'excluded'), { seed: 7 });
  const labels = labelsOf(dir);
  const last = labels.reps.at(-1);
  setLabels(dir, { ...labels, excluded: [{ stream: 0, startMs: last.startMs, endMs: last.endMs }] });
  const s = only(await evaluateRecordings([dir]));
  assert.equal(s.labeled.full + s.labeled.partial, 8);
  assert.equal(s.falsePositives, 0);
  assert.equal(s.falseNegatives, 0);
});

test('excluding only part of a rep drops that rep and its detection alike (no false positive)', async () => {
  const dir = writeSyntheticRecording(join(work, 'partial-exclusion'), { seed: 7 });
  const labels = labelsOf(dir);
  const last = labels.reps.at(-1);
  setLabels(dir, { ...labels, excluded: [{ stream: 0, startMs: last.startMs, endMs: last.startMs + 100 }] });
  const s = only(await evaluateRecordings([dir]));
  assert.equal(s.labeled.full + s.labeled.partial, 8);
  assert.equal(s.falsePositives, 0);
  assert.equal(s.precision, 1);
});

test('a reference rep with no rotation makes that stream not evaluable without aborting the run', async () => {
  const { syntheticRecording } = await import(new URL('../../packages/recordings/src/index.ts', import.meta.url).href);
  const flat = writeSyntheticRecording(join(work, 'flat-src'), { seed: 1 });
  // Rebuild the directory's capture and labels from a script whose only "rep" has zero amplitude.
  const s0 = syntheticRecording(
    { segments: [{ kind: 'rest', durationMs: 1000 }, { kind: 'rep', durationMs: 2000, amplitudeRad: 0, label: 'full' }, { kind: 'rest', durationMs: 1000 }] },
    { seed: 1 },
  );
  writeFileSync(join(flat, 'capture.txt'), s0.captureText);
  const { createHash } = await import('node:crypto');
  const sha = createHash('sha256').update(readFileSync(join(flat, 'capture.txt'))).digest('hex');
  const manifest = JSON.parse(readFileSync(join(flat, 'manifest.json'), 'utf8'));
  writeFileSync(join(flat, 'manifest.json'), JSON.stringify({ ...manifest, capture: { ...manifest.capture, sha256: sha } }));
  setLabels(flat, { ...s0.labels, captureSha256: sha });
  const good = writeSyntheticRecording(join(work, 'good'), { seed: 7 });
  const report = await evaluateRecordings([flat, good]);
  assert.equal(report.recordings[0].streams[0].evaluable, false);
  assert.match(report.recordings[0].streams[0].reason, /calibration failed: Reference rep produced no measurable rotation/);
  assert.equal(report.recordings[1].streams[0].evaluable, true);
  assert.match(toMarkdown(report), /not evaluable/);
});

test('a stream with no pause before its first full rep is reported as not evaluable, not guessed', async () => {
  const dir = writeSyntheticRecording(join(work, 'nopause'), { seed: 7 });
  setLabels(dir, { ...labelsOf(dir), pauses: [] });
  const s = only(await evaluateRecordings([dir]));
  assert.equal(s.evaluable, false);
  assert.match(s.reason, /no labeled pause/);
});

test('physical and synthetic results are never pooled', async () => {
  const syn = writeSyntheticRecording(join(work, 'syn'), { seed: 7 });
  // Stand-in for a physical session: the same motion with the generator's marks removed, labeled by hand.
  const plain = join(work, 'plain.txt');
  writeFileSync(plain, readFileSync(join(syn, 'capture.txt'), 'utf8').split('\n').filter((l) => !l.startsWith('#') && !l.startsWith('I ')).join('\n'));
  const { dir: phys, manifest } = createRecording({ capture: plain, out: join(work, 'phys'), motion: 'rotation', rig: 'test stand-in', protocol: 'p' });
  setLabels(phys, { ...labelsOf(syn), method: 'manual', labeler: 'test', captureSha256: manifest.capture.sha256 });
  const report = await evaluateRecordings([phys, syn]);
  assert.deepEqual(report.groups.map((g) => g.origin).sort(), ['physical', 'synthetic']);
  assert.ok(report.groups.every((g) => g.recordings === 1));
  const md = toMarkdown(report);
  assert.match(md, /\*\*Synthetic data present\.\*\*/);
  assert.match(md, /\| \*\*physical\*\* \| rotation \|/);
  assert.match(md, /\| \*\*synthetic\*\* \| rotation \|/);
});

test('refuses an unlabeled recording and one that does not check clean', async () => {
  const dir = writeSyntheticRecording(join(work, 'unlabeled'), { seed: 7 });
  setLabels(dir, { ...labelsOf(dir), reps: [] });
  await assert.rejects(evaluateRecordings([dir]), /no labeled reps/);
  writeFileSync(join(dir, 'capture.txt'), '# edited\n');
  await assert.rejects(evaluateRecordings([dir]), /does not check clean/);
});

test('the command line writes Markdown and JSON reports', () => {
  const dir = writeSyntheticRecording(join(work, 'cli'), { seed: 9 });
  const md = join(work, 'r.md');
  const json = join(work, 'r.json');
  const run = spawnSync(
    process.execPath,
    ['--experimental-transform-types', '--disable-warning=ExperimentalWarning', '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', fileURLToPath(new URL('./evaluate.mjs', import.meta.url)), dir, '--md', md, '--json', json],
    { encoding: 'utf8' },
  );
  assert.equal(run.status, 0, run.stderr);
  assert.match(readFileSync(md, 'utf8'), /# Rep detector evaluation/);
  assert.equal(JSON.parse(readFileSync(json, 'utf8')).recordings[0].origin, 'synthetic');
});
