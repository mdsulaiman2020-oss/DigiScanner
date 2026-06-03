import { STUDENT_ID_PATTERN } from './constants';

/**
 * Validates and sanitizes student ID input.
 * @param {string} id - Raw student ID input
 * @returns {{ valid: boolean, sanitized: string, error: string|null }}
 */
export function validateStudentId(id) {
  if (!id || typeof id !== 'string') {
    return { valid: false, sanitized: '', error: 'Student ID is required' };
  }

  const sanitized = id.trim().replace(/[<>'";&]/g, '');

  if (sanitized.length < 3) {
    return { valid: false, sanitized, error: 'Student ID must be at least 3 characters' };
  }

  if (sanitized.length > 20) {
    return { valid: false, sanitized, error: 'Student ID must not exceed 20 characters' };
  }

  if (!STUDENT_ID_PATTERN.test(sanitized)) {
    return { valid: false, sanitized, error: 'Student ID must contain only letters and numbers' };
  }

  return { valid: true, sanitized, error: null };
}

/**
 * Validates a page image blob
 * @param {Blob} blob
 * @returns {{ valid: boolean, error: string|null }}
 */
export function validateImageBlob(blob) {
  if (!blob || !(blob instanceof Blob)) {
    return { valid: false, error: 'Invalid image data' };
  }

  const maxSize = 10 * 1024 * 1024; // 10MB per image
  if (blob.size > maxSize) {
    return { valid: false, error: 'Image exceeds maximum size of 10MB' };
  }

  if (!['image/jpeg', 'image/png'].includes(blob.type)) {
    return { valid: false, error: 'Only JPEG and PNG images are supported' };
  }

  return { valid: true, error: null };
}
