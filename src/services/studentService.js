import config from '../config/api';

/**
 * Mock student database for development.
 * In production, this would be replaced with a real API call.
 */
const MOCK_STUDENTS = {
  STU001: { id: 'STU001', name: 'Aarav Sharma', class: '10-A', section: 'Science', rollNumber: '01' },
  STU002: { id: 'STU002', name: 'Priya Patel', class: '10-B', section: 'Commerce', rollNumber: '15' },
  STU003: { id: 'STU003', name: 'Rahul Gupta', class: '12-A', section: 'Science', rollNumber: '08' },
  STU004: { id: 'STU004', name: 'Ananya Singh', class: '12-B', section: 'Arts', rollNumber: '22' },
  STU005: { id: 'STU005', name: 'Vikram Reddy', class: '11-A', section: 'Science', rollNumber: '11' },
  STU006: { id: 'STU006', name: 'Sneha Iyer', class: '11-B', section: 'Commerce', rollNumber: '19' },
  STU007: { id: 'STU007', name: 'Arjun Nair', class: '9-A', section: 'Science', rollNumber: '03' },
  STU008: { id: 'STU008', name: 'Kavya Menon', class: '9-B', section: 'Arts', rollNumber: '27' },
};

/**
 * Verifies a student by ID.
 * Uses mock data in development; real API in production.
 *
 * @param {string} studentId - Sanitized student ID
 * @returns {Promise<{ success: boolean, student?: object, error?: string }>}
 */
export async function verifyStudent(studentId) {
  const useMock = !import.meta.env.VITE_API_BASE_URL;

  if (useMock) {
    // Simulate network latency
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 400));

    const student = MOCK_STUDENTS[studentId.toUpperCase()];
    if (student) {
      return { success: true, student };
    }
    return { success: false, error: 'Student not found. Please check your ID.' };
  }

  // Production API call
  try {
    const response = await fetch(config.api.endpoints.verifyStudent(studentId), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Correlation-ID': crypto.randomUUID(),
      },
      signal: AbortSignal.timeout(config.api.timeout),
    });

    if (!response.ok) {
      if (response.status === 404) {
        return { success: false, error: 'Student not found. Please check your ID.' };
      }
      throw new Error(`Verification failed: ${response.status}`);
    }

    const student = await response.json();
    return { success: true, student };
  } catch (err) {
    if (err.name === 'AbortError' || err.name === 'TimeoutError') {
      return { success: false, error: 'Request timed out. Please try again.' };
    }
    return { success: false, error: 'Unable to verify student. Please check your connection.' };
  }
}
