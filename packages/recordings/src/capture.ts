import type { RawSensorSample } from '@repone/sensor-contracts';
import { parseSerialLine, StreamTracker, type DeviceInfoPacket } from '@repone/sensor-protocol';

/** One device stream: a run of samples from one channel between stream starts. Its clock is the device's own. */
export interface CaptureStream {
  /** Position of this stream in the capture, from 0. Labels refer to streams by this index. */
  readonly index: number;
  readonly channel: number;
  readonly streamId: number;
  readonly samples: readonly RawSensorSample[];
  /** First and last sample `timestamp_ms` (device time, unwrapped). */
  readonly startMs: number;
  readonly endMs: number;
}

export interface DecodedCapture {
  readonly streams: readonly CaptureStream[];
  /** The last device-info packet, if the capture has one. */
  readonly deviceInfo: DeviceInfoPacket | null;
  readonly deviceErrors: readonly { readonly line: number; readonly status: number; readonly text: string }[];
  readonly invalidLines: readonly { readonly line: number; readonly reason: string }[];
  /** Samples the stream tracker counted as lost (sequence gaps). */
  readonly samplesLost: number;
  readonly lineCount: number;
}

/** Strips the timestamp prefix some serial monitors add ("12:00:00.123 -> "), as the decode tool does. */
const MONITOR_PREFIX = /^\s*\d{1,2}:\d{2}:\d{2}(?:\.\d+)?\s*->\s?/;

/**
 * Decode a serial capture (ADR 0008 §USB text: S/I/E/# lines) into per-stream contract samples with the app's own
 * codec. It reports what the capture contains and never repairs, invents or interpolates data.
 * `sourceIdFor` gives each channel's contract `source_id`.
 */
export function decodeCaptureText(text: string, sourceIdFor: (channel: number) => string): DecodedCapture {
  const tracker = new StreamTracker({ sourceIdFor });
  const streams: { index: number; channel: number; streamId: number; samples: RawSensorSample[] }[] = [];
  const current = new Map<number, (typeof streams)[number]>();
  const deviceErrors: { line: number; status: number; text: string }[] = [];
  const invalidLines: { line: number; reason: string }[] = [];
  let deviceInfo: DeviceInfoPacket | null = null;
  let samplesLost = 0;
  const lines = text.split(/\r?\n/);

  lines.forEach((raw, i) => {
    const parsed = parseSerialLine(raw.replace(MONITOR_PREFIX, ''));
    if (parsed.kind === 'empty' || parsed.kind === 'diagnostic') return;
    if (parsed.kind === 'device_error') return void deviceErrors.push({ line: i + 1, status: parsed.status, text: parsed.text });
    if (parsed.kind === 'invalid') return void invalidLines.push({ line: i + 1, reason: parsed.reason });
    const packet = parsed.packet;
    if (packet.type === 'device_info') return void (deviceInfo = packet);
    const result = tracker.accept(packet);
    for (const event of result.events) {
      if (event.kind === 'samples_lost') samplesLost += event.count;
      if (event.kind === 'stream_started' || event.kind === 'stream_restarted') {
        const stream = { index: streams.length, channel: event.channel, streamId: event.streamId, samples: [] };
        streams.push(stream);
        current.set(event.channel, stream);
      }
    }
    const stream = current.get(packet.channel);
    if (stream) stream.samples.push(...result.samples);
  });

  return {
    streams: streams
      .filter((s) => s.samples.length > 0)
      .map((s, index) => ({
        ...s,
        index,
        startMs: s.samples[0]!.timestamp_ms,
        endMs: s.samples[s.samples.length - 1]!.timestamp_ms,
      })),
    deviceInfo,
    deviceErrors,
    invalidLines,
    samplesLost,
    lineCount: lines.length,
  };
}
