import axios from 'axios';
import config from '../config/api';

/**
 * Creates an Axios instance with retry and correlation ID support.
 */
const apiClient = axios.create({
  baseURL: config.api.baseUrl,
  timeout: config.api.timeout,
});

// Add correlation ID to every request
apiClient.interceptors.request.use((reqConfig) => {
  reqConfig.headers['X-Correlation-ID'] = crypto.randomUUID();
  return reqConfig;
});

/**
 * Uploads scanned pages to the cloud.
 * 
 * @param {object} params
 * @param {object} params.student - Verified student info
 * @param {string} params.sessionId - Session UUID
 * @param {Array<{ pageNumber: number, imageDataUrl: string }>} params.pages - Scanned pages
 * @param {function} params.onProgress - Progress callback (0-100)
 * @param {AbortSignal} [params.signal] - Cancellation signal
 * @returns {Promise<{ success: boolean, submissionId?: string, error?: string }>}
 */
export async function uploadPages({ student, sessionId, pages, onProgress, signal }) {
  const useMock = !import.meta.env.VITE_API_BASE_URL;

  if (useMock) {
    return mockUpload({ student, sessionId, pages, onProgress, signal });
  }

  return realUpload({ student, sessionId, pages, onProgress, signal });
}

/**
 * Mock upload — simulates upload progress for development.
 */
async function mockUpload({ student, sessionId, pages, onProgress, signal }) {
  const totalSteps = pages.length * 5;
  let currentStep = 0;

  for (let i = 0; i < pages.length; i++) {
    for (let j = 0; j < 5; j++) {
      if (signal?.aborted) {
        return { success: false, error: 'Upload cancelled' };
      }
      await new Promise((resolve) => setTimeout(resolve, 150 + Math.random() * 100));
      currentStep++;
      onProgress?.(Math.round((currentStep / totalSteps) * 100));
    }
  }

  const submissionId = `SUB-${Date.now().toString(36).toUpperCase()}-${sessionId.slice(0, 8).toUpperCase()}`;
  return { success: true, submissionId };
}

/**
 * Real upload — posts FormData to the API with retry logic.
 */
async function realUpload({ student, sessionId, pages, onProgress, signal }) {
  let lastError = null;

  for (let attempt = 1; attempt <= config.api.maxRetries; attempt++) {
    try {
      const formData = new FormData();
      formData.append('studentId', student.id);
      formData.append('studentName', student.name);
      formData.append('sessionId', sessionId);
      formData.append('totalPages', String(pages.length));
      formData.append('uploadedAt', new Date().toISOString());

      // Convert data URLs to blobs and append
      for (const page of pages) {
        const response = await fetch(page.imageDataUrl);
        const blob = await response.blob();
        formData.append(`page_${page.pageNumber}`, blob, `page_${page.pageNumber}.jpg`);
      }

      const result = await apiClient.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        signal,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded / progressEvent.total) * 100);
            onProgress?.(pct);
          }
        },
      });

      return {
        success: true,
        submissionId: result.data.submissionId || result.data.id,
      };
    } catch (err) {
      lastError = err;

      if (axios.isCancel(err) || signal?.aborted) {
        return { success: false, error: 'Upload cancelled' };
      }

      // Don't retry on client errors (4xx)
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        return {
          success: false,
          error: `Upload rejected: ${err.response.data?.message || err.response.statusText}`,
        };
      }

      // Wait before retry with exponential backoff
      if (attempt < config.api.maxRetries) {
        const delay = config.api.retryDelay * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  return {
    success: false,
    error: lastError?.message || 'Upload failed after multiple attempts. Please try again.',
  };
}
