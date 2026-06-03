import { useState, useCallback, useRef } from 'react';
import { Box } from '@mui/material';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import StudentIdEntry from './features/auth/StudentIdEntry';
import StudentVerify from './features/auth/StudentVerify';
import ScannerView from './features/scanner/ScannerView';
import ImageEditor from './features/editor/ImageEditor';
import PageManager from './features/pages/PageManager';
import UploadReview from './features/upload/UploadReview';
import UploadProgress from './features/upload/UploadProgress';
import UploadComplete from './features/upload/UploadComplete';
import useScanStore from './stores/useScanStore';
import { uploadPages } from './services/uploadService';
import { createThumbnail, loadImage } from './utils/imageUtils';

/**
 * Main application — orchestrates the multi-step scanning workflow.
 *
 * Flow:
 * 1. Student ID entry → Verification
 * 2. Camera scanner → Capture
 * 3. Image editor → Accept/Retake
 * 4. Page manager → Add more / Proceed
 * 5. Upload review → Confirm
 * 6. Upload progress → Complete
 */
export default function App() {
  const {
    student,
    studentVerified,
    currentStep,
    pages,
    uploadStatus,
    sessionId,
    addPage,
    setStep,
    setUploadStatus,
    setUploadProgress,
    setUploadError,
    setSubmissionId,
    resetSession,
  } = useScanStore();

  const [showScanner, setShowScanner] = useState(false);
  const [editingImage, setEditingImage] = useState(null); // { dataUrl, thumbnail }
  const abortControllerRef = useRef(null);

  // --- Scanner handlers ---
  const handleOpenScanner = useCallback(() => {
    setShowScanner(true);
  }, []);

  const handleCloseScanner = useCallback(() => {
    setShowScanner(false);
    if (pages.length > 0) {
      setStep(2); // Go to page manager
    }
  }, [pages.length, setStep]);

  const handleCapture = useCallback((imageDataUrl, thumbnail) => {
    // Show editor for the captured image
    setEditingImage({ dataUrl: imageDataUrl, thumbnail });
    setShowScanner(false);
  }, []);

  // --- Editor handlers ---
  const handleEditorAccept = useCallback(async (editedDataUrl, proceedToUpload = false) => {
    const img = await loadImage(editedDataUrl);
    const thumb = createThumbnail(img);
    addPage(editedDataUrl, thumb);
    setEditingImage(null);
    if (proceedToUpload) {
      setStep(2); // Go to scanned pages review (PageManager) first
    } else {
      setShowScanner(true); // Go back to scanner for next page
    }
  }, [addPage, setStep]);

  const handleEditorRetake = useCallback(() => {
    setEditingImage(null);
    setShowScanner(true);
  }, []);

  // --- Upload handlers ---
  const handleUpload = useCallback(async () => {
    setUploadStatus('uploading');
    setUploadProgress(0);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const result = await uploadPages({
      student,
      sessionId,
      pages,
      signal: controller.signal,
      onProgress: (progress) => setUploadProgress(progress),
    });

    abortControllerRef.current = null;

    if (result.success) {
      setUploadStatus('success');
      setSubmissionId(result.submissionId);
    } else {
      setUploadError(result.error);
    }
  }, [student, sessionId, pages, setUploadStatus, setUploadProgress, setSubmissionId, setUploadError]);

  const handleCancelUpload = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setUploadStatus('idle');
    setStep(3);
  }, [setUploadStatus, setStep]);

  const handleRetryUpload = useCallback(() => {
    setUploadStatus('idle');
    setStep(3);
  }, [setUploadStatus, setStep]);

  const handleNewSession = useCallback(() => {
    resetSession();
  }, [resetSession]);

  // --- Determine what to render ---
  const renderContent = () => {
    // Scanner overlay (full-screen)
    if (showScanner) {
      return (
        <ScannerView
          onCapture={handleCapture}
          onClose={handleCloseScanner}
        />
      );
    }

    // Image editor — pass already-accepted pages as capturedPages for the slider
    if (editingImage) {
      return (
        <ImageEditor
          imageDataUrl={editingImage.dataUrl}
          onAccept={handleEditorAccept}
          onRetake={handleEditorRetake}
          capturedPages={pages}
        />
      );
    }

    // Upload states
    if (uploadStatus === 'uploading') {
      return <UploadProgress onCancel={handleCancelUpload} />;
    }

    if (uploadStatus === 'success' || uploadStatus === 'error') {
      return (
        <UploadComplete
          onRetry={handleRetryUpload}
          onNewSession={handleNewSession}
        />
      );
    }

    // Not verified — show auth flow
    if (!studentVerified) {
      return <StudentIdEntry />;
    }

    // Step-based routing
    switch (currentStep) {
      case 0:
        return <StudentVerify />;
      case 1:  // Scan step — show page list, user opens camera via Add More
      case 2:  // Scan step resumed after returning from camera
        return (
          <PageManager
            onAddMore={handleOpenScanner}
            onProceed={() => setStep(3)}
          />
        );
      case 3:
        return (
          <UploadReview
            onUpload={handleUpload}
            onBack={() => setStep(2)}
          />
        );
      default:
        return <StudentIdEntry />;
    }
  };

  return (
    <ErrorBoundary>
      <Layout>
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {renderContent()}
        </Box>
      </Layout>
    </ErrorBoundary>
  );
}
