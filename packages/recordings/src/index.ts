// Session recordings and labels for offline work (RO-036). Brand-free and platform-free: no React Native, no Node
// file system (the CLI in tools/recording/ does the file handling).
export { decodeCaptureText, type CaptureStream, type DecodedCapture } from './capture';
export {
  RECORDING_FORMAT,
  RECORDING_VERSION,
  validateManifest,
  type MotionKind,
  type RecordingManifest,
  type RecordingOrigin,
} from './manifest';
export {
  LABELS_FORMAT,
  LABELS_VERSION,
  labelsTemplate,
  validateLabels,
  type LabeledRep,
  type LabeledSpan,
  type LabelSet,
  type RepKind,
} from './labels';
export { createRecordingReplay, type RecordingReplayOptions } from './replay';
export {
  SYNTHETIC_CAPTURE_HEADER,
  SYNTHETIC_DEVICE_SERIAL,
  syntheticRecording,
  type SyntheticRecording,
  type SyntheticRecordingOptions,
} from './synthetic';
