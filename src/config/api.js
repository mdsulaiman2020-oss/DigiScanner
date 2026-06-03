// API configuration — all endpoints defined here for single source of truth
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const config = {
  api: {
    baseUrl: API_BASE_URL,
    endpoints: {
      verifyStudent: (id) => `${API_BASE_URL}/students/${encodeURIComponent(id)}`,
      upload: `${API_BASE_URL}/uploads`,
    },
    timeout: 30000,
    maxRetries: 3,
    retryDelay: 1000,
  },
  scanner: {
    maxPages: 15,
    imageQuality: 0.92, // JPEG quality 0-1
    maxImageWidth: 2480,  // A4 at ~300 DPI
    maxImageHeight: 3508,
    edgeDetectionInterval: 150, // ms between detection frames
    autoCaptureSteadyFrames: 8, // stable frames before auto-capture
  },
  upload: {
    maxFileSize: 50 * 1024 * 1024, // 50MB total
    chunkSize: 2 * 1024 * 1024,    // 2MB per chunk (for future chunked upload)
    allowedTypes: ['image/jpeg', 'image/png'],
  },
};

export default config;
