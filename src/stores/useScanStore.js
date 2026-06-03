import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { MAX_PAGES } from '../utils/constants';

/**
 * Central store for the entire scan session.
 * Manages student identity, scanned pages, and upload state.
 */
const useScanStore = create((set, get) => ({
  // Session
  sessionId: uuidv4(),
  currentStep: 0,

  // Student
  student: null,    // { id, name, class, section, rollNumber }
  studentVerified: false,

  // Pages
  pages: [],        // [{ id, imageDataUrl, thumbnail, editState, pageNumber, capturedAt }]

  // Upload
  uploadStatus: 'idle',  // idle | uploading | success | error
  uploadProgress: 0,
  uploadError: null,
  submissionId: null,

  // ----- Student Actions -----
  setStudent: (student) =>
    set({ student, studentVerified: true }),

  clearStudent: () =>
    set({ student: null, studentVerified: false, currentStep: 0 }),

  // ----- Navigation -----
  setStep: (step) => set({ currentStep: step }),

  nextStep: () => set((state) => ({
    currentStep: Math.min(state.currentStep + 1, 3),
  })),

  prevStep: () => set((state) => ({
    currentStep: Math.max(state.currentStep - 1, 0),
  })),

  // ----- Page Actions -----
  addPage: (imageDataUrl, thumbnail) => {
    const { pages } = get();
    if (pages.length >= MAX_PAGES) {
      return false;
    }
    const newPage = {
      id: uuidv4(),
      imageDataUrl,
      thumbnail,
      editState: { brightness: 0, contrast: 0, sharpen: 0, rotation: 0 },
      pageNumber: pages.length + 1,
      capturedAt: new Date().toISOString(),
    };
    set({ pages: [...pages, newPage] });
    return true;
  },

  updatePageImage: (pageId, imageDataUrl, thumbnail) =>
    set((state) => ({
      pages: state.pages.map((p) =>
        p.id === pageId ? { ...p, imageDataUrl, thumbnail } : p
      ),
    })),

  updatePageEditState: (pageId, editState) =>
    set((state) => ({
      pages: state.pages.map((p) =>
        p.id === pageId ? { ...p, editState: { ...p.editState, ...editState } } : p
      ),
    })),

  removePage: (pageId) =>
    set((state) => ({
      pages: state.pages
        .filter((p) => p.id !== pageId)
        .map((p, idx) => ({ ...p, pageNumber: idx + 1 })),
    })),

  reorderPages: (newPages) =>
    set({
      pages: newPages.map((p, idx) => ({ ...p, pageNumber: idx + 1 })),
    }),

  // ----- Upload Actions -----
  setUploadStatus: (status) => set({ uploadStatus: status }),
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
  setUploadError: (error) => set({ uploadError: error, uploadStatus: 'error' }),
  setSubmissionId: (id) => set({ submissionId: id }),

  // ----- Session Reset -----
  resetSession: () =>
    set({
      sessionId: uuidv4(),
      currentStep: 0,
      student: null,
      studentVerified: false,
      pages: [],
      uploadStatus: 'idle',
      uploadProgress: 0,
      uploadError: null,
      submissionId: null,
    }),

  // ----- Computed -----
  canAddMore: () => get().pages.length < MAX_PAGES,
  pageCount: () => get().pages.length,
}));

export default useScanStore;
