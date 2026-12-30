import type { DecodedCapture } from './capture';

/**
 * Ground truth for a recording (RO-036): which spans are reps, partial reps or pauses, in the capture's own device
 * time. Labels are made by a person (or, for synthetic fixtures, by the generator) and are never derived from the
 * rep detector's output, so they can be used to measure it.
 */
export const LABELS_FORMAT = 'imu-labels';
export const LABELS_VERSION = 1;

export type RepKind = 'full' | 'partial';

export interface LabeledSpan {
  /** Index of the capture stream (see `decodeCaptureText`). Device time restarts with each stream. */
  readonly stream: number;
  /** Device time, `timestamp_ms` of the decoded samples. */
  readonly startMs: number;
  readonly endMs: number;
}

export interface LabeledRep extends LabeledSpan {
  readonly kind: RepKind;
}

export interface LabelSet {
  readonly format: typeof LABELS_FORMAT;
  readonly version: typeof LABELS_VERSION;
  /** SHA-256 of the capture these labels describe (the manifest's `capture.sha256`). */
  readonly captureSha256: string;
  /** How the labels were made. `generated` is only for synthetic recordings. */
  readonly method: 'manual' | 'protocol' | 'generated';
  /** Who labeled it, e.g. "owner". Not personal data beyond that. */
  readonly labeler: string;
  readonly reps: readonly LabeledRep[];
  readonly pauses: readonly LabeledSpan[];
  /** Spans left out of evaluation (setup, handling the rig, a known glitch). */
  readonly excluded: readonly LabeledSpan[];
}

const SPAN_LISTS = ['reps', 'pauses', 'excluded'] as const;

/**
 * Validate untrusted labels. With `capture`, also checks that every span lies inside its stream, and with
 * `captureSha256` that the labels pin that capture. Returns a list of problems; empty means valid.
 */
export function validateLabels(value: unknown, context: { capture?: DecodedCapture; captureSha256?: string } = {}): string[] {
  const errors: string[] = [];
  if (typeof value !== 'object' || value === null) return ['labels are not an object'];
  const l = value as Record<string, any>;
  if (l.format !== LABELS_FORMAT) errors.push(`format must be "${LABELS_FORMAT}"`);
  if (l.version !== LABELS_VERSION) errors.push(`version must be ${LABELS_VERSION}`);
  if (typeof l.captureSha256 !== 'string' || !/^[0-9a-f]{64}$/.test(l.captureSha256)) errors.push('captureSha256 must be 64 lowercase hex digits');
  else if (context.captureSha256 !== undefined && l.captureSha256 !== context.captureSha256) errors.push('captureSha256 does not match the capture: these labels are for a different file');
  if (!['manual', 'protocol', 'generated'].includes(l.method)) errors.push('method must be "manual", "protocol" or "generated"');
  if (typeof l.labeler !== 'string' || l.labeler.trim() === '') errors.push('labeler is required');

  for (const list of SPAN_LISTS) {
    const spans = l[list];
    if (!Array.isArray(spans)) {
      errors.push(`${list} must be a list`);
      continue;
    }
    spans.forEach((s: any, i: number) => {
      const at = `${list}[${i}]`;
      if (typeof s !== 'object' || s === null) return void errors.push(`${at} is not an object`);
      if (!Number.isInteger(s.stream) || s.stream < 0) errors.push(`${at}.stream must be a stream index`);
      if (!Number.isFinite(s.startMs) || !Number.isFinite(s.endMs) || s.endMs <= s.startMs) errors.push(`${at} needs startMs < endMs`);
      if (list === 'reps' && s.kind !== 'full' && s.kind !== 'partial') errors.push(`${at}.kind must be "full" or "partial"`);
      const stream = context.capture?.streams[s.stream];
      if (context.capture && Number.isInteger(s.stream)) {
        if (!stream) errors.push(`${at}.stream ${s.stream} is not in the capture (it has ${context.capture.streams.length})`);
        else if (s.startMs < stream.startMs || s.endMs > stream.endMs) {
          errors.push(`${at} (${s.startMs}–${s.endMs} ms) is outside stream ${s.stream} (${stream.startMs}–${stream.endMs} ms)`);
        }
      }
    });
  }
  // Reps and pauses are exclusive: two reps, or a rep and a pause, may not overlap within a stream.
  if (Array.isArray(l.reps) && Array.isArray(l.pauses)) {
    const spans = [
      ...l.reps.map((s: any, i: number) => ({ ...s, name: `reps[${i}]` })),
      ...l.pauses.map((s: any, i: number) => ({ ...s, name: `pauses[${i}]` })),
    ].filter((s) => Number.isFinite(s.startMs) && Number.isFinite(s.endMs));
    spans.sort((a, b) => a.stream - b.stream || a.startMs - b.startMs);
    for (let i = 1; i < spans.length; i++) {
      const prev = spans[i - 1]!;
      const cur = spans[i]!;
      if (cur.stream === prev.stream && cur.startMs < prev.endMs) errors.push(`${cur.name} overlaps ${prev.name}`);
    }
  }
  return errors;
}

/** An empty label file for a decoded capture, to be filled in by hand. */
export function labelsTemplate(captureSha256: string, labeler: string): LabelSet {
  return { format: LABELS_FORMAT, version: LABELS_VERSION, captureSha256, method: 'manual', labeler, reps: [], pauses: [], excluded: [] };
}
