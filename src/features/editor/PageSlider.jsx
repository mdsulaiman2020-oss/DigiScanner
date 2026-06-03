import { useState } from 'react';
import {
  Box,
  Typography,
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  alpha,
  Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import LayersIcon from '@mui/icons-material/Layers';

/**
 * PageSlider — horizontal scrollable strip of all previously accepted pages.
 * Shown in the ImageEditor dark zone so the user can review captured pages
 * without leaving the current capture/edit flow.
 */
export default function PageSlider({ pages, totalPages }) {
  const [previewIndex, setPreviewIndex] = useState(null); // null = closed

  if (!pages || pages.length === 0) return null;

  const handleOpenPreview = (idx) => setPreviewIndex(idx);
  const handleClosePreview = () => setPreviewIndex(null);

  const handlePrev = () =>
    setPreviewIndex((i) => (i > 0 ? i - 1 : pages.length - 1));
  const handleNext = () =>
    setPreviewIndex((i) => (i < pages.length - 1 ? i + 1 : 0));

  const previewPage = previewIndex !== null ? pages[previewIndex] : null;

  return (
    <>
      {/* Thumbnail Strip */}
      <Box
        sx={{
          px: 1.5,
          pb: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.75,
        }}
      >
        {/* Strip header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LayersIcon sx={{ color: alpha('#fff', 0.5), fontSize: 14 }} />
          <Typography
            variant="caption"
            sx={{ color: alpha('#fff', 0.5), fontSize: '0.65rem', letterSpacing: '0.06em' }}
          >
            CAPTURED PAGES
          </Typography>
          <Chip
            label={`${pages.length} / ${totalPages ?? pages.length}`}
            size="small"
            sx={{
              height: 16,
              fontSize: '0.6rem',
              bgcolor: alpha('#42A5F5', 0.25),
              color: '#90CAF9',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        </Box>

        {/* Scrollable thumbnails */}
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            overflowX: 'auto',
            pb: 0.5,
            '&::-webkit-scrollbar': { height: 3, borderRadius: 2 },
            '&::-webkit-scrollbar-track': { bgcolor: alpha('#fff', 0.05) },
            '&::-webkit-scrollbar-thumb': { bgcolor: alpha('#fff', 0.2), borderRadius: 2 },
          }}
        >
          {pages.map((page, idx) => (
            <Box
              key={page.id}
              onClick={() => handleOpenPreview(idx)}
              sx={{
                flexShrink: 0,
                cursor: 'pointer',
                position: 'relative',
                transition: 'transform 0.15s ease',
                '&:hover': { transform: 'scale(1.06)' },
                '&:active': { transform: 'scale(0.96)' },
              }}
            >
              {/* Thumbnail frame */}
              <Box
                sx={{
                  width: 44,
                  height: 58,
                  borderRadius: 1.5,
                  overflow: 'hidden',
                  border: '2px solid',
                  borderColor: alpha('#42A5F5', 0.5),
                  boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                }}
              >
                <img
                  src={page.thumbnail}
                  alt={`Page ${page.pageNumber}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </Box>

              {/* Page number badge */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 3,
                  right: 3,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  bgcolor: '#1565C0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255,255,255,0.4)',
                }}
              >
                <Typography sx={{ color: '#fff', fontSize: '0.5rem', fontWeight: 700 }}>
                  {page.pageNumber}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Full Preview Modal */}
      <Dialog
        open={previewIndex !== null}
        onClose={handleClosePreview}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              bgcolor: '#0A0E17',
              borderRadius: 3,
              border: '1px solid',
              borderColor: alpha('#42A5F5', 0.15),
            },
          },
        }}
      >
        {previewPage && (
          <>
            {/* Modal header */}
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
              <Typography variant="body2" fontWeight={600} sx={{ color: alpha('#fff', 0.9) }}>
                Page {previewPage.pageNumber} of {pages.length}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <IconButton
                  size="small"
                  onClick={handlePrev}
                  sx={{ color: alpha('#fff', 0.7), '&:hover': { color: '#fff' } }}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={handleNext}
                  sx={{ color: alpha('#fff', 0.7), '&:hover': { color: '#fff' } }}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={handleClosePreview}
                  sx={{ color: alpha('#fff', 0.5), '&:hover': { color: '#fff' }, ml: 0.5 }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            {/* Full image */}
            <DialogContent
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                p: 2,
                bgcolor: '#0A0E17',
              }}
            >
              <img
                src={previewPage.imageDataUrl}
                alt={`Page ${previewPage.pageNumber}`}
                style={{
                  maxWidth: '100%',
                  maxHeight: '65vh',
                  objectFit: 'contain',
                  borderRadius: 8,
                  boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
                }}
              />
            </DialogContent>

            {/* Dot indicators */}
            <DialogActions sx={{ justifyContent: 'center', pb: 1.5, pt: 0 }}>
              <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
                {pages.map((_, i) => (
                  <Box
                    key={i}
                    onClick={() => setPreviewIndex(i)}
                    sx={{
                      width: i === previewIndex ? 20 : 6,
                      height: 6,
                      borderRadius: 3,
                      bgcolor: i === previewIndex ? '#42A5F5' : alpha('#fff', 0.25),
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                    }}
                  />
                ))}
              </Box>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}
