import { useState, useRef, useCallback, useEffect } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Box,
  Button,
  IconButton,
  Typography,
  alpha,
} from '@mui/material';
import CropIcon from '@mui/icons-material/Crop';
import CloseIcon from '@mui/icons-material/Close';

/**
 * Extracts the cropped region from an img element using canvas.
 * Returns a data URL (jpeg) of the cropped area.
 */
async function getCroppedImage(imgEl, pixelCrop, quality = 0.95) {
  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');

  const scaleX = imgEl.naturalWidth / imgEl.width;
  const scaleY = imgEl.naturalHeight / imgEl.height;

  ctx.drawImage(
    imgEl,
    pixelCrop.x * scaleX,
    pixelCrop.y * scaleY,
    pixelCrop.width * scaleX,
    pixelCrop.height * scaleY,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * CropModal — a full-screen modal dialog wrapping react-image-crop.
 *
 * Props:
 *   open         — boolean
 *   imageSrc     — data URL of the current (filtered) canvas image to crop
 *   onApply(dataUrl) — called with the cropped image data URL
 *   onClose      — called when the modal is dismissed without cropping
 */
export default function CropModal({ open, imageSrc, onApply, onClose }) {
  const imgRef = useRef(null);
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);

  // When the image loads, centre a 90% crop by default
  const onImageLoad = useCallback((e) => {
    const { width, height } = e.currentTarget;
    const defaultCrop = centerCrop(
      makeAspectCrop({ unit: '%', width: 90 }, width / height, width, height),
      width,
      height,
    );
    setCrop(defaultCrop);
    setCompletedCrop(null);
  }, []);

  // Reset state when modal re-opens
  useEffect(() => {
    if (open) {
      setCrop(undefined);
      setCompletedCrop(null);
    }
  }, [open]);

  const handleApply = useCallback(async () => {
    if (!completedCrop || !imgRef.current) return;
    const dataUrl = await getCroppedImage(imgRef.current, completedCrop);
    onApply(dataUrl);
  }, [completedCrop, onApply]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: '#0A0E17',
            borderRadius: 3,
            border: '1px solid',
            borderColor: alpha('#fff', 0.08),
            m: 1,
          },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: alpha('#fff', 0.08),
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CropIcon sx={{ color: '#AB47BC', fontSize: 18 }} />
          <Typography variant="body2" fontWeight={600} sx={{ color: '#fff' }}>
            Crop Image
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={onClose}
          sx={{ color: alpha('#fff', 0.5), '&:hover': { color: '#fff', bgcolor: alpha('#fff', 0.08) } }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Crop area */}
      <DialogContent
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#0A0E17',
          minHeight: 280,
        }}
      >
        {imageSrc && (
          <ReactCrop
            crop={crop}
            onChange={(_, pct) => setCrop(pct)}
            onComplete={(c) => setCompletedCrop(c)}
            ruleOfThirds
            style={{ maxWidth: '100%', maxHeight: '65vh' }}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              onLoad={onImageLoad}
              style={{
                maxWidth: '100%',
                maxHeight: '65vh',
                objectFit: 'contain',
                display: 'block',
                borderRadius: 4,
              }}
            />
          </ReactCrop>
        )}
      </DialogContent>

      {/* Actions */}
      <DialogActions
        sx={{
          px: 2,
          py: 1.25,
          gap: 1,
          borderTop: '1px solid',
          borderColor: alpha('#fff', 0.08),
        }}
      >
        <Button
          variant="outlined"
          size="small"
          startIcon={<CloseIcon />}
          onClick={onClose}
          sx={{
            flex: 1,
            py: 0.6,
            color: alpha('#fff', 0.7),
            borderColor: alpha('#fff', 0.2),
            '&:hover': { borderColor: alpha('#fff', 0.4), bgcolor: alpha('#fff', 0.05) },
          }}
        >
          Cancel
        </Button>
        <Button
          id="btn-apply-crop"
          variant="contained"
          size="small"
          onClick={handleApply}
          disabled={!completedCrop?.width || !completedCrop?.height}
          sx={{
            flex: 1.5,
            py: 0.6,
            background: 'linear-gradient(135deg, #6A1B9A, #AB47BC)',
            boxShadow: '0 3px 10px rgba(106,27,154,0.4)',
            '&:hover': { background: 'linear-gradient(135deg, #4A148C, #6A1B9A)' },
            '&.Mui-disabled': { opacity: 0.5 },
          }}
        >
          Apply Crop
        </Button>
      </DialogActions>
    </Dialog>
  );
}
