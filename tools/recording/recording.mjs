// Session recordings for the H0 bench prototype (RO-036). Run from the repository root:
//
//   npm run recording -- create capture.txt --out recordings/2027-01-04-bench-rot-01 \
//       --motion rotation --rig "hinged board, 40 cm arm" --protocol "3 sets x 8 reps, 10 s pause"
//   npm run recording -- check recordings/2027-01-04-bench-rot-01
//   npm run recording -- csv recordings/2027-01-04-bench-rot-01 --out samples.csv   # for plotting and labeling
//   npm run recording -- synthetic out-dir --seed 7                                  # a SYNTHETIC labeled fixture
//
// `create` takes a capture saved by any serial monitor at 115200 baud (Arduino IDE, `arduino-cli monitor`, PuTTY),
// copies it unchanged, and writes manifest.json and an empty labels.json next to it. `origin` defaults to
// "physical" for create and is always "synthetic" for the generator: the two are never mixed.
// Recordings can hold personal movement data: keep them out of git unless the owner decides otherwise.
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

// The packages are TypeScript with extension-less relative imports (written for Jest and Metro).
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

const rec = await import(new URL('../../packages/recordings/src/index.ts', import.meta.url).href);
const contracts = await import(new URL('../../packages/sensor-contracts/src/index.ts', import.meta.url).href);

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const sourceIdFor = (id) => (channel) => `${id}-ch${channel}`;
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);

/** Summary lines for a decoded capture. */
function describe(decoded) {
  const lines = [`streams: ${decoded.streams.length}`];
  for (const s of decoded.streams) {
    const span = (s.endMs - s.startMs) / 1000;
    const rate = span > 0 ? ((s.samples.length - 1) / span).toFixed(1) : 'n/a';
    lines.push(`  stream ${s.index}: channel ${s.channel}, ${s.samples.length} samples, ${s.startMs}–${s.endMs} ms (${span.toFixed(1)} s, ~${rate} Hz)`);
  }
  lines.push(`samples lost: ${decoded.samplesLost}; invalid lines: ${decoded.invalidLines.length}; device errors: ${decoded.deviceErrors.length}`);
  if (decoded.deviceInfo) {
    const i = decoded.deviceInfo;
    lines.push(`device: firmware ${i.firmwareVersion.major}.${i.firmwareVersion.minor}, nominal ${i.nominalRateHz} Hz, ${i.channelCount} channel(s)`);
  }
  return lines;
}

/** Create a recording directory from a capture. Returns { dir, manifest, decoded }. Throws on unusable input. */
export function createRecording({ capture, out, id, origin = 'physical', motion, rig, protocol, mounting, notes, recordedAt, labeler = 'owner' }) {
  const bytes = readFileSync(capture);
  const decoded = rec.decodeCaptureText(bytes.toString('utf8'), sourceIdFor(id ?? 'rec'));
  if (decoded.streams.length === 0) throw new Error(`${capture} has no sample stream: is it a capture of the IMU firmware at 115200 baud?`);
  if (decoded.looksSynthetic && origin !== 'synthetic') {
    throw new Error(`${capture} is a synthetic capture (generator header or device serial): it cannot be filed as ${origin} data`);
  }
  const dir = resolve(out);
  const recordingId = id ?? basename(dir);
  if (existsSync(join(dir, 'manifest.json'))) throw new Error(`${dir} already holds a recording; refusing to overwrite it`);
  const manifest = {
    format: rec.RECORDING_FORMAT,
    version: rec.RECORDING_VERSION,
    id: recordingId,
    origin,
    recordedAt: recordedAt ?? new Date().toISOString(),
    capture: { file: 'capture.txt', sha256: sha256(bytes), encoding: 'serial-text-v1' },
    rig: { description: rig, motion, ...(mounting ? { mounting } : {}) },
    protocol,
    ...(notes ? { notes } : {}),
  };
  const problems = rec.validateManifest(manifest);
  if (problems.length) throw new Error(`manifest is not valid:\n  ${problems.join('\n  ')}`);
  mkdirSync(dir, { recursive: true });
  copyFileSync(capture, join(dir, 'capture.txt'));
  writeJson(join(dir, 'manifest.json'), manifest);
  writeJson(join(dir, 'labels.json'), rec.labelsTemplate(manifest.capture.sha256, labeler));
  return { dir, manifest, decoded };
}

/** Load and check a recording directory. Returns { ok, problems, manifest, decoded, labels }. */
export function checkRecording(dir) {
  const problems = [];
  const manifestFile = join(dir, 'manifest.json');
  if (!existsSync(manifestFile)) return { ok: false, problems: [`${manifestFile} is missing`] };
  let manifest;
  try {
    manifest = readJson(manifestFile);
  } catch (error) {
    return { ok: false, problems: [`manifest.json is not JSON: ${error.message}`] };
  }
  problems.push(...rec.validateManifest(manifest).map((p) => `manifest: ${p}`));
  if (problems.length) return { ok: false, problems, manifest };
  const captureFile = join(dir, manifest.capture.file);
  if (!existsSync(captureFile)) return { ok: false, problems: [`${captureFile} is missing`], manifest };
  const bytes = readFileSync(captureFile);
  const hash = sha256(bytes);
  if (hash !== manifest.capture.sha256) problems.push(`capture: SHA-256 ${hash} does not match the manifest: the file changed after it was recorded`);
  const decoded = rec.decodeCaptureText(bytes.toString('utf8'), sourceIdFor(manifest.id));
  if (decoded.streams.length === 0) problems.push('capture: no sample stream');
  if (decoded.looksSynthetic && manifest.origin !== 'synthetic') problems.push(`capture: carries the synthetic generator's marks, but the manifest says origin "${manifest.origin}"`);
  let labels = null;
  const labelsFile = join(dir, 'labels.json');
  if (existsSync(labelsFile)) {
    try {
      labels = readJson(labelsFile);
      problems.push(...rec.validateLabels(labels, { capture: decoded, captureSha256: manifest.capture.sha256 }).map((p) => `labels: ${p}`));
      if (labels.method === 'generated' && manifest.origin !== 'synthetic') problems.push('labels: "generated" labels belong to synthetic recordings only');
    } catch (error) {
      problems.push(`labels.json is not JSON: ${error.message}`);
    }
  }
  return { ok: problems.length === 0, problems, manifest, decoded, labels };
}

/** Per-sample CSV of one stream (device time, SI units, flags), for plotting and labeling by hand. */
export function toCsv(decoded, stream = 0) {
  const s = decoded.streams[stream];
  if (!s) throw new Error(`stream ${stream} is not in the recording (it has ${decoded.streams.length})`);
  const rows = ['timestamp_ms,accel_x_m_s2,accel_y_m_s2,accel_z_m_s2,gyro_x_rad_s,gyro_y_rad_s,gyro_z_rad_s,flags'];
  for (const x of s.samples) rows.push([x.timestamp_ms, ...x.accel_m_s2, ...x.gyro_rad_s, x.quality_flags.join('|')].join(','));
  return `${rows.join('\n')}\n`;
}

/** Write a SYNTHETIC labeled recording (the labelled set script) for tests and dry runs. */
export function writeSyntheticRecording(out, { seed = 7, dropProbability = 0, motion = 'rotation' } = {}) {
  const dir = resolve(out);
  // Never overwrite: the target may be a physical session (Codex review on PR #56).
  for (const file of ['manifest.json', 'capture.txt', 'labels.json']) {
    if (existsSync(join(dir, file))) throw new Error(`${join(dir, file)} exists; refusing to overwrite a recording with a synthetic one`);
  }
  const s = rec.syntheticRecording(contracts.LABELLED_SET_SCRIPT, { seed, gyroNoiseRadS: 0.01, accelNoiseMS2: 0.05, dropProbability });
  mkdirSync(dir, { recursive: true });
  const captureFile = join(dir, 'capture.txt');
  writeFileSync(captureFile, s.captureText);
  const hash = sha256(readFileSync(captureFile));
  writeJson(join(dir, 'manifest.json'), {
    format: rec.RECORDING_FORMAT,
    version: rec.RECORDING_VERSION,
    id: basename(dir),
    origin: 'synthetic',
    recordedAt: '2000-01-01T00:00:00Z',
    capture: { file: 'capture.txt', sha256: hash, encoding: 'serial-text-v1' },
    rig: { description: 'software simulator (no rig)', motion },
    protocol: 'LABELLED_SET_SCRIPT: 8 full reps, 2 partials, pauses',
    notes: `SYNTHETIC, seed ${seed}. Not physical data.`,
  });
  writeJson(join(dir, 'labels.json'), { ...s.labels, captureSha256: hash });
  return dir;
}

async function main(argv) {
  const [command, target, ...rest] = argv;
  const { values } = parseArgs({
    args: rest,
    options: {
      out: { type: 'string' },
      id: { type: 'string' },
      motion: { type: 'string' },
      rig: { type: 'string' },
      protocol: { type: 'string' },
      mounting: { type: 'string' },
      notes: { type: 'string' },
      labeler: { type: 'string' },
      stream: { type: 'string' },
      seed: { type: 'string' },
    },
  });
  if (command === 'create' && target) {
    if (!values.out) throw new Error('--out <dir> is required');
    const { dir, decoded } = createRecording({ capture: target, ...values });
    console.log([`created ${dir} (origin physical)`, ...describe(decoded), 'next: fill labels.json, then run `check`'].join('\n'));
    return 0;
  }
  if (command === 'check' && target) {
    const result = checkRecording(target);
    if (result.decoded) console.log([`${result.manifest.id} (origin ${result.manifest.origin}, ${result.manifest.rig.motion})`, ...describe(result.decoded)].join('\n'));
    if (result.labels) console.log(`labels: ${result.labels.reps.length} reps, ${result.labels.pauses.length} pauses (${result.labels.method})`);
    if (!result.ok) {
      console.error(`problems:\n  ${result.problems.join('\n  ')}`);
      return 1;
    }
    console.log('ok');
    return 0;
  }
  if (command === 'csv' && target) {
    const result = checkRecording(target);
    if (!result.decoded) throw new Error(result.problems.join('; '));
    const csv = toCsv(result.decoded, Number(values.stream ?? 0));
    if (values.out) writeFileSync(values.out, csv);
    else process.stdout.write(csv);
    return 0;
  }
  if (command === 'synthetic' && target) {
    console.log(`wrote SYNTHETIC recording ${writeSyntheticRecording(target, { seed: Number(values.seed ?? 7) })}`);
    return 0;
  }
  console.error('usage: recording <create capture.txt --out dir --motion rotation|translation --rig text --protocol text | check dir | csv dir [--stream n] [--out file] | synthetic dir [--seed n]>');
  return 2;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('recording.mjs')) {
  try {
    process.exitCode = await main(process.argv.slice(2));
  } catch (error) {
    console.error(`error: ${error.message}`);
    process.exitCode = 1;
  }
}
