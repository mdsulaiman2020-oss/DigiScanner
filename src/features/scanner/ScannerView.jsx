import { useRef, useState, useEffect, useCallback } from 'react';
import { Box, Typography, IconButton, Fab, alpha, Chip, Snackbar, Alert } from '@mui/material';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import FlipCameraAndroidIcon from '@mui/icons-material/FlipCameraAndroid';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import FlashOffIcon from '@mui/icons-material/FlashOff';
import CloseIcon from '@mui/icons-material/Close';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useCamera } from '../../hooks/useCamera';
import { detectEdges, captureFrame, extractDocument } from '../../services/scannerService';
import { createThumbnail } from '../../utils/imageUtils';
import { EDGE_COLORS, MAX_PAGES } from '../../utils/constants';
import useScanStore from '../../stores/useScanStore';

/**
 * Full-screen camera scanner view with real-time edge detection overlay.
 */
export default function ScannerView({ onCapture, onClose }) {
  const { videoRef, isActive, error: cameraError, startCamera, stopCamera, switchCamera } = useCamera();
  const canvasRef = useRef(null);
  const workCanvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const [edgeState, setEdgeState] = useState('none'); // none | partial | ready
  const [cornersRef] = useState({ current: null });
  const [flashOn, setFlashOn] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const pages = useScanStore((s) => s.pages);

  // Start camera on mount
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  // Real-time edge detection loop
  useEffect(() => {
    if (!isActive) return;

    const detect = () => {
      const video = videoRef.current;
      const workCanvas = workCanvasRef.current;
      if (!video || !workCanvas || video.readyState < 2) {
        animFrameRef.current = requestAnimationFrame(detect);
        return;
      }

      const result = detectEdges(video, workCanvas);
      setEdgeState(result.confidence);
      cornersRef.current = result.corners;

      // Draw overlay on visible canvas
      drawOverlay(result);

      animFrameRef.current = requestAnimationFrame(detect);
    };

    animFrameRef.current = requestAnimationFrame(detect);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isActive, videoRef]);

  const drawOverlay = useCallback((result) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (result.corners && result.corners.length === 4) {
      const color = EDGE_COLORS[result.confidence] || EDGE_COLORS.none;

      ctx.beginPath();
      ctx.moveTo(result.corners[0][0], result.corners[0][1]);
      for (let i = 1; i < result.corners.length; i++) {
        ctx.lineTo(result.corners[i][0], result.corners[i][1]);
      }
      ctx.closePath();

      // Fill with semi-transparent color
      ctx.fillStyle = alpha(color, 0.08);
      ctx.fill();

      // Draw border
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      ctx.stroke();

      // Draw corner circles
      ctx.fillStyle = color;
      result.corners.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }, [videoRef]);

  const handleCapture = useCallback(() => {
    if (capturing || pages.length >= MAX_PAGES) {
      if (pages.length >= MAX_PAGES) {
        setSnackbar({ open: true, message: `Maximum ${MAX_PAGES} pages reached`, severity: 'warning' });
      }
      return;
    }

    setCapturing(true);
    setShowFlash(true);

    const video = videoRef.current;
    if (!video) {
      setCapturing(false);
      return;
    }

    try {
      let canvas;
      if (cornersRef.current) {
        canvas = extractDocument(video, cornersRef.current);
      } else {
        canvas = captureFrame(video);
      }

      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const thumbnail = createThumbnail(canvas);

      onCapture(imageDataUrl, thumbnail);

      setSnackbar({
        open: true,
        message: `Page ${pages.length + 1} captured`,
        severity: 'success',
      });
    } catch (err) {
      console.error('Capture error:', err);
      setSnackbar({ open: true, message: 'Capture failed. Please try again.', severity: 'error' });
    } finally {
      setTimeout(() => {
        setCapturing(false);
        setShowFlash(false);
      }, 300);
    }
  }, [capturing, pages.length, videoRef, cornersRef, onCapture]);

  const edgeColor = EDGE_COLORS[edgeState] || EDGE_COLORS.none;
  const edgeLabel = edgeState === 'ready' ? 'Document detected' : edgeState === 'partial' ? 'Detecting...' : 'Position document';

  if (cameraError) {
    return (
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 1200,
          bgcolor: '#000',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          p: 3,
          textAlign: 'center',
        }}
      >
        <CameraAltIcon sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
        <Typography variant="h5" gutterBottom>Camera Access Required</Typography>
        <Typography variant="body1" sx={{ mb: 3, opacity: 0.7, maxWidth: 400 }}>
          {cameraError}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <IconButton onClick={onClose} sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
            <CloseIcon />
          </IconButton>
          <Fab
            variant="extended"
            color="primary"
            onClick={() => startCamera()}
          >
            Try Again
          </Fab>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'fixed', inset: 0, zIndex: 1200, bgcolor: '#000' }}>
      {/* Shutter flash effect */}
      {showFlash && <div className="shutter-flash" />}

      {/* Video feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Edge detection overlay canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          pointerEvents: 'none',
        }}
      />

      {/* Hidden work canvas */}
      <canvas ref={workCanvasRef} style={{ display: 'none' }} />

      {/* Top bar */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          p: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)',
          zIndex: 10,
        }}
      >
        <IconButton id="btn-close-scanner" onClick={onClose} sx={{ color: '#fff' }}>
          <CloseIcon />
        </IconButton>

        <Chip
          label={`${pages.length} / ${MAX_PAGES} Pages`}
          sx={{
            bgcolor: alpha('#000', 0.5),
            color: '#fff',
            fontWeight: 600,
            backdropFilter: 'blur(8px)',
          }}
        />

        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            onClick={() => setFlashOn(!flashOn)}
            sx={{ color: '#fff' }}
          >
            {flashOn ? <FlashOnIcon /> : <FlashOffIcon />}
          </IconButton>
          <IconButton onClick={switchCamera} sx={{ color: '#fff' }}>
            <FlipCameraAndroidIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Bottom controls */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          pb: 4,
          pt: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)',
          zIndex: 10,
        }}
      >
        {/* Edge detection status */}
        <Chip
          icon={<AutoFixHighIcon sx={{ color: `${edgeColor} !important` }} />}
          label={edgeLabel}
          sx={{
            bgcolor: alpha('#000', 0.5),
            color: '#fff',
            fontWeight: 500,
            backdropFilter: 'blur(8px)',
            border: `1px solid ${alpha(edgeColor, 0.4)}`,
            transition: 'all 0.3s ease',
          }}
        />

        {/* Control layout row */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, width: '100%', maxWidth: 400, px: 3 }}>
          {/* Left Thumbnail Preview (if pages scanned) */}
          <Box sx={{ width: 64, display: 'flex', justifyContent: 'center' }}>
            {pages.length > 0 && pages[pages.length - 1] && (
              <Box
                sx={{
                  width: 44,
                  height: 56,
                  borderRadius: 1.5,
                  overflow: 'hidden',
                  border: '2px solid #fff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                  cursor: 'pointer',
                  opacity: 0.85,
                  '&:hover': { opacity: 1, transform: 'scale(1.05)' },
                  transition: 'all 0.2s ease',
                }}
                onClick={onClose}
              >
                <img
                  src={pages[pages.length - 1].thumbnail}
                  alt="Last scan"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Box>
            )}
          </Box>

          {/* Capture button */}
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              border: '4px solid #fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'scale(1.05)',
              },
              '&:active': {
                transform: 'scale(0.95)',
              },
            }}
            onClick={handleCapture}
            role="button"
            id="btn-capture"
            aria-label="Capture page"
          >
            <Box
              className={edgeState === 'ready' ? 'pulse-animate' : ''}
              sx={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: edgeState === 'ready'
                  ? 'linear-gradient(135deg, #66BB6A, #43A047)'
                  : 'linear-gradient(135deg, #fff, #e0e0e0)',
                transition: 'background 0.3s ease',
                boxShadow: edgeState === 'ready'
                  ? '0 0 20px rgba(102,187,106,0.5)'
                  : '0 2px 8px rgba(0,0,0,0.3)',
              }}
            />
          </Box>

          {/* Right Done/Review Button */}
          <Box sx={{ width: 64, display: 'flex', justifyContent: 'center' }}>
            {pages.length > 0 && (
              <IconButton
                onClick={onClose}
                sx={{
                  bgcolor: 'success.main',
                  color: '#fff',
                  width: 48,
                  height: 48,
                  boxShadow: '0 4px 12px rgba(76,175,80,0.4)',
                  '&:hover': {
                    bgcolor: 'success.dark',
                    transform: 'scale(1.08)',
                  },
                  transition: 'all 0.2s ease',
                }}
                id="btn-done-review"
                title="Go to Review"
              >
                <CheckCircleIcon sx={{ fontSize: 28 }} />
              </IconButton>
            )}
          </Box>
        </Box>
      </Box>

      {/* Snackbar notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 2, fontWeight: 500 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
