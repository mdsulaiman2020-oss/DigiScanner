// Application-wide constants

export const STEPS = [
  { label: 'Verify', description: 'Student Identity' },
  { label: 'Scan', description: 'Answer Papers' },
  { label: 'Review', description: 'Scanned Pages' },
  { label: 'Upload', description: 'To Cloud' },
];

export const FILTER_PRESETS = {
  original: { brightness: 0, contrast: 0, sharpen: 0, label: 'Original', icon: 'image' },
  enhanced: { brightness: 10, contrast: 15, sharpen: 30, label: 'Enhanced', icon: 'auto_fix_high' },
  bw: { brightness: 5, contrast: 40, sharpen: 20, label: 'B & W', icon: 'contrast' },
  vivid: { brightness: 5, contrast: 10, sharpen: 15, label: 'Vivid', icon: 'palette' },
};

export const EDGE_COLORS = {
  none: '#EF5350',     // red - no document
  partial: '#FFB74D',  // amber - partial detection
  ready: '#66BB6A',    // green - ready to capture
};

export const UPLOAD_STATUS = {
  IDLE: 'idle',
  UPLOADING: 'uploading',
  SUCCESS: 'success',
  ERROR: 'error',
};

export const MAX_PAGES = 15;

export const STUDENT_ID_PATTERN = /^[A-Za-z0-9]{3,20}$/;
