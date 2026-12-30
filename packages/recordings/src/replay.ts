import { ReplaySensorSource, type Scheduler } from '@repone/sensor-contracts';
import type { DecodedCapture } from './capture';

export interface RecordingReplayOptions {
  /** The contract source id for the replay. */
  readonly id: string;
  /** Which capture stream to replay. Default 0. */
  readonly stream?: number;
  /** `immediate` for offline evaluation (default), `realtime` to pace by timestamps. */
  readonly mode?: 'immediate' | 'realtime';
  readonly scheduler?: Scheduler;
}

/**
 * Replay one stream of a decoded recording through the `SensorSource` contract. The source's provenance is
 * always `replay`: replayed data is never presented as a live sensor, whatever the recording's origin. Keep the
 * manifest's `origin` alongside any result (physical vs synthetic).
 */
export function createRecordingReplay(capture: DecodedCapture, options: RecordingReplayOptions): ReplaySensorSource {
  const index = options.stream ?? 0;
  const stream = capture.streams[index];
  if (!stream) throw new RangeError(`stream ${index} is not in the recording (it has ${capture.streams.length})`);
  return new ReplaySensorSource({
    id: options.id,
    samples: stream.samples,
    mode: options.mode ?? 'immediate',
    scheduler: options.scheduler,
    provenance: 'replay',
  });
}
