import { createHash } from 'crypto';
import { LABELLED_SET_SCRIPT, type RawSensorSample } from '@repone/sensor-contracts';
import {
  createRecordingReplay,
  decodeCaptureText,
  labelsTemplate,
  syntheticRecording,
  validateLabels,
  validateManifest,
  type LabelSet,
  type RecordingManifest,
} from '../src';

const sha = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');
const sourceIdFor = (channel: number) => `rec-ch${channel}`;

const manifest = (overrides: Partial<RecordingManifest> = {}): RecordingManifest => ({
  format: 'imu-recording',
  version: 1,
  id: '2027-01-04-bench-rot-01',
  origin: 'physical',
  recordedAt: '2027-01-04T18:00:00Z',
  capture: { file: 'capture.txt', sha256: 'a'.repeat(64), encoding: 'serial-text-v1' },
  rig: { description: 'hinged board, 40 cm arm', motion: 'rotation' },
  protocol: '1 set of 8 reps',
  ...overrides,
});

describe('recording manifest', () => {
  it('accepts a complete manifest', () => {
    expect(validateManifest(manifest())).toEqual([]);
  });

  it('rejects missing provenance, a bad hash, a path in the file name and an unknown motion', () => {
    const bad = {
      ...manifest(),
      origin: 'sensor',
      capture: { file: '../capture.txt', sha256: 'XYZ', encoding: 'serial-text-v1' },
      rig: { description: ' ', motion: 'squat' },
    };
    const errors = validateManifest(bad);
    expect(errors).toEqual(
      expect.arrayContaining([
        'origin must be "physical" or "synthetic"',
        'capture.file must be a bare file name',
        'capture.sha256 must be 64 lowercase hex digits',
        'rig.description is required',
        'rig.motion must be "rotation" or "translation"',
      ]),
    );
  });

  it('rejects a non-object', () => {
    expect(validateManifest(null)).toEqual(['manifest is not an object']);
  });
});

describe('synthetic recording → decode (SYNTHETIC data)', () => {
  const rec = syntheticRecording(LABELLED_SET_SCRIPT, { seed: 7, gyroNoiseRadS: 0.01, accelNoiseMS2: 0.05 });
  const decoded = decodeCaptureText(rec.captureText, sourceIdFor);

  it('decodes into one stream with the device info and no errors', () => {
    expect(decoded.invalidLines).toEqual([]);
    expect(decoded.deviceErrors).toEqual([]);
    expect(decoded.streams).toHaveLength(1);
    expect(decoded.deviceInfo?.nominalRateHz).toBe(100);
    expect(decoded.samplesLost).toBe(0);
    expect(decoded.looksSynthetic).toBe(true);
  });

  it('keeps device time with the boot offset and 10 ms spacing', () => {
    const samples = decoded.streams[0]!.samples;
    expect(samples[0]!.timestamp_ms).toBe(3000);
    expect(samples.every((s, i) => i === 0 || s.timestamp_ms - samples[i - 1]!.timestamp_ms === 10)).toBe(true);
    expect(samples.every((s) => s.source_id === 'rec-ch0')).toBe(true);
  });

  it('round-trips the motion within the codec resolution', () => {
    // A full rep reaches ~1.1 rad/s on the rotation axis; quantisation at ±250 °/s is ~1.3e-4 rad/s.
    const peak = Math.max(...decoded.streams[0]!.samples.map((s) => Math.abs(s.gyro_rad_s[0])));
    expect(peak).toBeGreaterThan(0.5);
    const g = decoded.streams[0]!.samples[0]!.accel_m_s2;
    expect(Math.hypot(...g)).toBeCloseTo(9.80665, 0);
  });

  it('labels every scripted rep and pause, inside the stream, and they validate against the capture', () => {
    expect(rec.labels.reps.filter((r) => r.kind === 'full')).toHaveLength(8);
    expect(rec.labels.reps.filter((r) => r.kind === 'partial')).toHaveLength(2);
    const labels: LabelSet = { ...rec.labels, captureSha256: sha(rec.captureText) };
    expect(validateLabels(labels, { capture: decoded, captureSha256: sha(rec.captureText) })).toEqual([]);
  });

  it('a dropped sample shows up as a sequence gap, not as invented data', () => {
    const lossy = syntheticRecording(LABELLED_SET_SCRIPT, { seed: 3, dropProbability: 0.02 });
    const d = decodeCaptureText(lossy.captureText, sourceIdFor);
    expect(d.samplesLost).toBeGreaterThan(0);
    const flagged = d.streams[0]!.samples.filter((s) => s.quality_flags.includes('sample_gap'));
    expect(flagged.length).toBeGreaterThan(0);
  });
});

describe('capture decoding of real-world text', () => {
  const rec = syntheticRecording({ segments: [{ kind: 'rest', durationMs: 200 }] }, { seed: 1 });

  it('ignores serial-monitor timestamp prefixes, diagnostics and blank lines', () => {
    const prefixed = rec.captureText
      .split('\n')
      .map((l, i) => (l ? `12:00:0${i % 10}.123 -> ${l}` : l))
      .join('\n');
    const d = decodeCaptureText(`# boot\n\n${prefixed}`, sourceIdFor);
    expect(d.invalidLines).toEqual([]);
    expect(d.streams[0]!.samples.length).toBe(decodeCaptureText(rec.captureText, sourceIdFor).streams[0]!.samples.length);
  });

  it('reports a corrupted line and a device error instead of hiding them', () => {
    const lines = rec.captureText.split('\n');
    const sLine = lines.findIndex((l) => l.startsWith('S '));
    lines[sLine] = lines[sLine]!.slice(0, -2) + (lines[sLine]!.endsWith('00') ? '11' : '00'); // break the checksum
    lines.push('E 2 IMU not responding');
    const d = decodeCaptureText(lines.join('\n'), sourceIdFor);
    expect(d.invalidLines).toHaveLength(1);
    expect(d.deviceErrors).toEqual([{ line: lines.length, status: 2, text: 'IMU not responding' }]);
  });

  it('a capture without the generator marks does not look synthetic', () => {
    const plain = rec.captureText.split('\n').filter((l) => !l.startsWith('#') && !l.startsWith('I ')).join('\n');
    expect(decodeCaptureText(plain, sourceIdFor).looksSynthetic).toBe(false);
  });

  it('a stream restart is a new stream with its own clock', () => {
    const second = syntheticRecording({ segments: [{ kind: 'rest', durationMs: 200 }] }, { seed: 2, streamId: 0x1234, bootOffsetMs: 100 })
      .captureText.split('\n')
      .filter((l) => l.startsWith('S '))
      .join('\n');
    const d = decodeCaptureText(rec.captureText + second, sourceIdFor);
    expect(d.streams).toHaveLength(2);
    expect(d.streams.map((s) => s.index)).toEqual([0, 1]);
    expect(d.streams[1]!.startMs).toBe(100); // the second run's clock, not a continuation of the first
  });
});

describe('labels', () => {
  const rec = syntheticRecording(LABELLED_SET_SCRIPT, { seed: 7 });
  const decoded = decodeCaptureText(rec.captureText, sourceIdFor);
  const hash = sha(rec.captureText);
  const base: LabelSet = { ...rec.labels, captureSha256: hash };

  it('the template is valid and empty', () => {
    const t = labelsTemplate(hash, 'owner');
    expect(validateLabels(t, { capture: decoded, captureSha256: hash })).toEqual([]);
    expect(t.reps).toEqual([]);
    expect(t.method).toBe('manual');
  });

  it('rejects labels for a different capture', () => {
    expect(validateLabels(base, { captureSha256: 'b'.repeat(64) })).toContain(
      'captureSha256 does not match the capture: these labels are for a different file',
    );
  });

  it('rejects overlapping reps, a rep overlapping a pause, a span outside its stream, and a bad kind', () => {
    const r0 = base.reps[0]!;
    const bad = {
      ...base,
      reps: [...base.reps, { ...r0, startMs: r0.startMs + 10 }, { stream: 0, startMs: 1, endMs: 2, kind: 'half' }],
      pauses: [...base.pauses, { stream: 3, startMs: 0, endMs: 10 }],
    };
    const errors = validateLabels(bad, { capture: decoded });
    expect(errors.some((e) => /overlaps/.test(e))).toBe(true);
    expect(errors.some((e) => /outside stream 0/.test(e))).toBe(true);
    expect(errors).toContain('reps[11].kind must be "full" or "partial"');
    expect(errors.some((e) => /stream 3 is not in the capture/.test(e))).toBe(true);
  });

  it('rejects empty or reversed spans', () => {
    const errors = validateLabels({ ...base, excluded: [{ stream: 0, startMs: 5000, endMs: 5000 }] });
    expect(errors).toContain('excluded[0] needs startMs < endMs');
  });
});

describe('replay through the SensorSource contract', () => {
  const rec = syntheticRecording(LABELLED_SET_SCRIPT, { seed: 7 });
  const decoded = decodeCaptureText(rec.captureText, sourceIdFor);

  it('delivers every sample of the chosen stream, in order, as provenance "replay"', async () => {
    const source = createRecordingReplay(decoded, { id: 'replay-1' });
    const seen: RawSensorSample[] = [];
    source.subscribe((s) => seen.push(s));
    await source.start();
    expect(source.provenance).toBe('replay');
    expect(source.kind).toBe('replay');
    expect(seen).toEqual(decoded.streams[0]!.samples);
    expect(source.getStatus()).toBe('stopped');
  });

  it('refuses a stream that is not in the recording', () => {
    expect(() => createRecordingReplay(decoded, { id: 'x', stream: 4 })).toThrow(/stream 4 is not in the recording/);
  });
});
