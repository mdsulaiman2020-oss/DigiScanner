import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Slider,
  Button,
  IconButton,
  alpha,
  Chip,
  Divider,
} from '@mui/material';
import BrightnessHighIcon from '@mui/icons-material/BrightnessHigh';
import ContrastIcon from '@mui/icons-material/Contrast';
import DeblurIcon from '@mui/icons-material/Deblur';
import Rotate90DegreesCwIcon from '@mui/icons-material/Rotate90DegreesCw';
import CropIcon from '@mui/icons-material/Crop';
import CheckIcon from '@mui/icons-material/Check';
import ReplayIcon from '@mui/icons-material/Replay';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import ImageIcon from '@mui/icons-material/Image';
import PaletteIcon from '@mui/icons-material/Palette';
import { FILTER_PRESETS } from '../../utils/constants';
import { loadImage, applyFilters, applySharpen, rotateCanvas } from '../../utils/imageUtils';
import PageSlider from './PageSlider';
import CropModal from './CropModal';

/**
 * Image editor — post-capture editing with brightness, contrast, sharpen,
 * rotation, crop, and filter presets.
 * Shows a thumbnail strip of previously captured pages for context.
 */
export default function ImageEditor({ imageDataUrl, onAccept, onRetake, capturedPages = [] }) {
  const canvasRef = useRef(null);
  const sourceImageRef = useRef(null);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [sharpen, setSharpen] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [activePreset, setActivePreset] = useState('original');
  const [imageLoaded, setImageLoaded] = useState(false);

  // Crop state
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState(null);

  /* ── Load source image ─────────────────────────────────────────────── */
  useEffect(() => {
    setImageLoaded(false);
    setBrightness(0);
    setContrast(0);
    setSharpen(0);
    setRotation(0);
    setCropModalOpen(false);
    setCropImageSrc(null);
    setActivePreset('original');
    loadImage(imageDataUrl).then((img) => {
      sourceImageRef.current = img;
      setImageLoaded(true);
    });
  }, [imageDataUrl]);

  /* ── Re-render canvas on filter change ────────────────────────────── */
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = sourceImageRef.current;
    if (!canvas || !img) return;

    let sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = img.naturalWidth;
    sourceCanvas.height = img.naturalHeight;
    sourceCanvas.getContext('2d').drawImage(img, 0, 0);

    if (rotation > 0) {
      sourceCanvas = rotateCanvas(sourceCanvas, rotation);
    }

    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;
    applyFilters(canvas, sourceCanvas, { brightness, contrast });

    if (sharpen > 0) {
      applySharpen(canvas, sharpen);
    }
  }, [brightness, contrast, sharpen, rotation]);

  useEffect(() => {
    if (imageLoaded) renderCanvas();
  }, [imageLoaded, renderCanvas]);

  /* ── Handlers ─────────────────────────────────────────────────────── */
  const handlePreset = (presetKey) => {
    const preset = FILTER_PRESETS[presetKey];
    if (!preset) return;
    setActivePreset(presetKey);
    setBrightness(preset.brightness);
    setContrast(preset.contrast);
    setSharpen(preset.sharpen);
  };

  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  /* Open crop modal — snapshot the current canvas into an img src */
  const handleEnterCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Use the current filtered canvas output as the crop source
    setCropImageSrc(canvas.toDataURL('image/jpeg', 0.95));
    setCropModalOpen(true);
  };

  /* Called by CropModal with the already-cropped jpeg data URL */
  const handleApplyCrop = useCallback(async (croppedDataUrl) => {
    const newImg = await loadImage(croppedDataUrl);
    sourceImageRef.current = newImg;
    // Reset filters so user can re-adjust on the cropped image
    setBrightness(0);
    setContrast(0);
    setSharpen(0);
    setActivePreset('original');
    setImageLoaded(false);
    setCropModalOpen(false);
    setCropImageSrc(null);
    setTimeout(() => setImageLoaded(true), 10);
  }, []);

  const getEditedDataUrl = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.toDataURL('image/jpeg', 0.92);
  };

  const handleAcceptOnly = () => {
    const dataUrl = getEditedDataUrl();
    if (!dataUrl) return;
    onAccept(dataUrl, false);
  };

  const handleAcceptAndProceed = () => {
    const dataUrl = getEditedDataUrl();
    if (!dataUrl) return;
    onAccept(dataUrl, true);
  };

  /* ── Presets ──────────────────────────────────────────────────────── */
  const presetEntries = Object.entries(FILTER_PRESETS);
  const presetIcons = {
    original: <ImageIcon fontSize="small" />,
    enhanced: <AutoFixHighIcon fontSize="small" />,
    bw: <ContrastIcon fontSize="small" />,
    vivid: <PaletteIcon fontSize="small" />,
  };

  const pageNum = capturedPages.length + 1;

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: '#0A0E17', overflow: 'hidden' }}>

      {/* ── Dark Zone: current image + page strip ─────────────────────── */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>

        {/* Page label */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, pt: 1 }}>
          <Typography variant="caption" sx={{ color: alpha('#fff', 0.55), fontSize: '0.7rem', letterSpacing: '0.05em' }}>
            {`EDITING — PAGE ${pageNum}`}
          </Typography>
          {!imageLoaded && (
            <Typography variant="caption" sx={{ color: alpha('#fff', 0.35), fontSize: '0.65rem' }}>
              Loading…
            </Typography>
          )}
        </Box>

        {/* Current capture canvas + crop overlay */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 1.5,
            py: 1,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <canvas
            ref={canvasRef}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              borderRadius: 8,
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              transition: 'opacity 0.2s ease',
              opacity: imageLoaded ? 1 : 0,
              display: 'block',
            }}
          />

          {/* CropModal — react-image-crop powered */}
          <CropModal
            open={cropModalOpen}
            imageSrc={cropImageSrc}
            onApply={handleApplyCrop}
            onClose={() => { setCropModalOpen(false); setCropImageSrc(null); }}
          />

          {/* Shimmer placeholder */}
          {!imageLoaded && (
            <Box
              sx={{ position: 'absolute', width: 180, height: 240, borderRadius: 2, bgcolor: alpha('#fff', 0.05) }}
              className="shimmer"
            />
          )}
        </Box>

        {/* Page strip */}
        <PageSlider pages={capturedPages} totalPages={capturedPages.length + 1} />
      </Box>

      {/* ── Controls Panel ────────────────────────────────────────────── */}
      <Box
        sx={{
          bgcolor: '#ffffff',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -6px 24px rgba(0,0,0,0.12)',
          overflowY: 'auto',
          maxHeight: '55vh',
        }}
      >
        <Box sx={{ p: { xs: 2, sm: 2.5 } }}>

          {/* ════════════════════════════════════════════
              NORMAL EDITING CONTROLS
              ════════════════════════════════════════════ */}
          <>
            {/* Row 1: Rotate | Crop | Retake | Accept */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
              {/* Rotate */}
              <IconButton
                onClick={handleRotate}
                title="Rotate 90°"
                sx={{
                  border: '1.5px solid', borderColor: 'divider', borderRadius: 2,
                  p: 1, bgcolor: alpha('#1565C0', 0.05), color: 'primary.main',
                  '&:hover': { bgcolor: alpha('#1565C0', 0.12) }, flexShrink: 0,
                }}
              >
                <Rotate90DegreesCwIcon sx={{ fontSize: 20 }} />
              </IconButton>

              {/* Crop */}
              <IconButton
                onClick={handleEnterCrop}
                title="Crop"
                sx={{
                  border: '1.5px solid', borderColor: 'divider', borderRadius: 2,
                  p: 1, bgcolor: alpha('#6A1B9A', 0.05), color: '#6A1B9A',
                  '&:hover': { bgcolor: alpha('#6A1B9A', 0.12) }, flexShrink: 0,
                }}
              >
                <CropIcon sx={{ fontSize: 20 }} />
              </IconButton>

              <Button
                id="btn-retake"
                variant="outlined"
                size="small"
                startIcon={<ReplayIcon />}
                onClick={onRetake}
                sx={{
                  flex: 1, py: 0.9,
                  color: 'text.secondary', borderColor: alpha('#000', 0.15),
                  '&:hover': { borderColor: 'error.light', color: 'error.main' },
                }}
              >
                Retake
              </Button>

              <Button
                id="btn-accept"
                variant="contained"
                size="small"
                startIcon={<CheckIcon />}
                onClick={handleAcceptOnly}
                sx={{
                  flex: 1.6, py: 0.9,
                  background: 'linear-gradient(135deg, #2E7D32, #43A047)',
                  boxShadow: '0 3px 10px rgba(46,125,50,0.3)',
                  '&:hover': { background: 'linear-gradient(135deg, #1B5E20, #2E7D32)' },
                }}
              >
                Accept
              </Button>
            </Box>

            {/* Row 2: Accept & Proceed */}
            <Button
              id="btn-accept-proceed"
              variant="contained"
              fullWidth
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={handleAcceptAndProceed}
              sx={{
                py: 0.9, mb: 2,
                background: 'linear-gradient(135deg, #1565C0, #1976D2)',
                boxShadow: '0 3px 10px rgba(25,118,210,0.3)',
              }}
            >
              Accept &amp; Proceed to Review
            </Button>

            <Divider sx={{ mb: 1.75 }} />

            {/* Filter Presets */}
            <Box sx={{ mb: 1.75 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}
                sx={{ mb: 0.75, display: 'block', letterSpacing: '0.05em', fontSize: '0.65rem' }}>
                PRESETS
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.75, overflowX: 'auto' }} className="hide-scrollbar">
                {presetEntries.map(([key, preset]) => (
                  <Chip
                    key={key}
                    icon={presetIcons[key]}
                    label={preset.label}
                    onClick={() => handlePreset(key)}
                    variant={activePreset === key ? 'filled' : 'outlined'}
                    color={activePreset === key ? 'primary' : 'default'}
                    size="small"
                    sx={{ fontWeight: activePreset === key ? 600 : 400, transition: 'all 0.2s ease', '&:hover': { transform: 'translateY(-1px)' } }}
                  />
                ))}
              </Box>
            </Box>

            <Divider sx={{ mb: 1.75 }} />

            {/* Adjustment Sliders */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              {/* Brightness */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <BrightnessHighIcon sx={{ color: 'primary.main', fontSize: 17, flexShrink: 0 }} />
                <Typography variant="caption" sx={{ minWidth: 58, fontWeight: 500, fontSize: '0.72rem' }}>Brightness</Typography>
                <Slider value={brightness} min={-50} max={50}
                  onChange={(_, v) => { setBrightness(v); setActivePreset(null); }} size="small" sx={{ flex: 1 }} />
                <Typography variant="caption" sx={{ minWidth: 26, textAlign: 'right', fontFamily: 'monospace', fontSize: '0.68rem' }}>
                  {brightness > 0 ? `+${brightness}` : brightness}
                </Typography>
              </Box>

              {/* Contrast */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <ContrastIcon sx={{ color: 'primary.main', fontSize: 17, flexShrink: 0 }} />
                <Typography variant="caption" sx={{ minWidth: 58, fontWeight: 500, fontSize: '0.72rem' }}>Contrast</Typography>
                <Slider value={contrast} min={-50} max={50}
                  onChange={(_, v) => { setContrast(v); setActivePreset(null); }} size="small" sx={{ flex: 1 }} />
                <Typography variant="caption" sx={{ minWidth: 26, textAlign: 'right', fontFamily: 'monospace', fontSize: '0.68rem' }}>
                  {contrast > 0 ? `+${contrast}` : contrast}
                </Typography>
              </Box>

              {/* Sharpen */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <DeblurIcon sx={{ color: 'primary.main', fontSize: 17, flexShrink: 0 }} />
                <Typography variant="caption" sx={{ minWidth: 58, fontWeight: 500, fontSize: '0.72rem' }}>Sharpen</Typography>
                <Slider value={sharpen} min={0} max={80}
                  onChange={(_, v) => { setSharpen(v); setActivePreset(null); }} size="small" sx={{ flex: 1 }} />
                <Typography variant="caption" sx={{ minWidth: 26, textAlign: 'right', fontFamily: 'monospace', fontSize: '0.68rem' }}>
                  {sharpen}
                </Typography>
              </Box>
            </Box>
          </>
        </Box>
      </Box>
    </Box>
  );
}
