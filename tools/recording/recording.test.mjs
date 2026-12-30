// Tests for the recording CLI (RO-036). SYNTHETIC captures only: no hardware is involved.
// Run by `npm run test:tools`.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkRecording, createRecording, sha256, toCsv, writeSyntheticRecording } from './recording.mjs';

const CLI = fileURLToPath(new URL('./recording.mjs', import.meta.url));
let work;
before(() => (work = mkdtempSync(join(tmpdir(), 'recording-'))));
after(() => rmSync(work, { recursive: true, force: true }));

const runCli = (...args) =>
  spawnSync(process.execPath, ['--experimental-transform-types', '--disable-warning=ExperimentalWarning', CLI, ...args], { encoding: 'utf8' });

test('a synthetic recording checks clean, with generated labels and origin synthetic', () => {
  const dir = writeSyntheticRecording(join(work, 'syn'), { seed: 7 });
  const result = checkRecording(dir);
  assert.deepEqual(result.problems, []);
  assert.equal(result.manifest.origin, 'synthetic');
  assert.equal(result.labels.method, 'generated');
  assert.equal(result.labels.reps.length, 10);
});

test('create bundles a capture unchanged, as physical, with an empty labels template', () => {
  const syn = writeSyntheticRecording(join(work, 'src'), { seed: 3 });
  const capture = join(syn, 'capture.txt');
  const { dir, manifest } = createRecording({
    capture,
    out: join(work, 'phys'),
    motion: 'rotation',
    rig: 'hinged board, 40 cm arm',
    protocol: '1 set',
    recordedAt: '2027-01-04T18:00:00Z',
  });
  assert.equal(manifest.origin, 'physical');
  assert.equal(manifest.id, 'phys');
  assert.equal(readFileSync(join(dir, 'capture.txt'), 'utf8'), readFileSync(capture, 'utf8'));
  assert.equal(manifest.capture.sha256, sha256(readFileSync(capture)));
  const result = checkRecording(dir);
  assert.deepEqual(result.problems, []);
  assert.equal(result.labels.reps.length, 0);
  assert.equal(result.labels.method, 'manual');
});

test('create refuses a file with no sample stream, an invalid manifest, and overwriting a recording', () => {
  const junk = join(work, 'junk.txt');
  writeFileSync(junk, 'hello\nworld\n');
  assert.throws(() => createRecording({ capture: junk, out: join(work, 'j'), motion: 'rotation', rig: 'x', protocol: 'y' }), /no sample stream/);
  const capture = join(writeSyntheticRecording(join(work, 'src2')), 'capture.txt');
  assert.throws(() => createRecording({ capture, out: join(work, 'k'), motion: 'squat', rig: 'x', protocol: 'y' }), /rig.motion/);
  createRecording({ capture, out: join(work, 'once'), motion: 'translation', rig: 'slide', protocol: 'p' });
  assert.throws(() => createRecording({ capture, out: join(work, 'once'), motion: 'translation', rig: 'slide', protocol: 'p' }), /refusing to overwrite/);
});

test('check catches a capture edited after recording', () => {
  const dir = writeSyntheticRecording(join(work, 'edited'));
  appendFileSync(join(dir, 'capture.txt'), '# a late edit\n');
  const result = checkRecording(dir);
  assert.equal(result.ok, false);
  assert.match(result.problems.join('\n'), /does not match the manifest/);
});

test('check refuses generated labels on a physical recording', () => {
  const dir = writeSyntheticRecording(join(work, 'relabel'));
  const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ ...manifest, origin: 'physical' }));
  assert.match(checkRecording(dir).problems.join('\n'), /"generated" labels belong to synthetic recordings only/);
});

test('csv has one row per sample with SI units and flags', () => {
  const dir = writeSyntheticRecording(join(work, 'csv'));
  const result = checkRecording(dir);
  const rows = toCsv(result.decoded).trim().split('\n');
  assert.equal(rows[0], 'timestamp_ms,accel_x_m_s2,accel_y_m_s2,accel_z_m_s2,gyro_x_rad_s,gyro_y_rad_s,gyro_z_rad_s,flags');
  assert.equal(rows.length - 1, result.decoded.streams[0].samples.length);
  assert.equal(rows[1].split(',')[0], '3000');
});

test('the command line: synthetic, check ok, check failure exit code, usage', () => {
  const dir = join(work, 'cli');
  assert.equal(runCli('synthetic', dir, '--seed', '5').status, 0);
  const ok = runCli('check', dir);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /origin synthetic/);
  assert.match(ok.stdout, /labels: 10 reps/);
  appendFileSync(join(dir, 'capture.txt'), 'S zz\n');
  const bad = runCli('check', dir);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /does not match the manifest/);
  assert.equal(runCli().status, 2);
});
