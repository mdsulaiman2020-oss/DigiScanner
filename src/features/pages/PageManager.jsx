import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  IconButton,
  alpha,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
  Tooltip,
  Fade,
} from '@mui/material';
import AddAPhotoIcon from '@mui/icons-material/AddAPhoto';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DescriptionIcon from '@mui/icons-material/Description';
import useScanStore from '../../stores/useScanStore';
import { MAX_PAGES } from '../../utils/constants';

/**
 * Page manager — displays all scanned pages with reorder and delete capabilities.
 */
export default function PageManager({ onAddMore, onProceed }) {
  const { pages, removePage, reorderPages, setStep } = useScanStore();
  const [deleteDialog, setDeleteDialog] = useState({ open: false, pageId: null, pageNum: 0 });
  const [previewPage, setPreviewPage] = useState(null);

  const handleMoveUp = (index) => {
    if (index <= 0) return;
    const newPages = [...pages];
    [newPages[index - 1], newPages[index]] = [newPages[index], newPages[index - 1]];
    reorderPages(newPages);
  };

  const handleMoveDown = (index) => {
    if (index >= pages.length - 1) return;
    const newPages = [...pages];
    [newPages[index], newPages[index + 1]] = [newPages[index + 1], newPages[index]];
    reorderPages(newPages);
  };

  const confirmDelete = (page) => {
    setDeleteDialog({ open: true, pageId: page.id, pageNum: page.pageNumber });
  };

  const handleDelete = () => {
    if (deleteDialog.pageId) {
      removePage(deleteDialog.pageId);
    }
    setDeleteDialog({ open: false, pageId: null, pageNum: 0 });
  };

  const handleProceed = () => {
    setStep(3); // Go to upload review
    onProceed?.();
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        px: { xs: 2, sm: 3 },
        py: 1,
        maxWidth: 800,
        mx: 'auto',
        width: '100%',
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', flexDirection: 'column', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
          <Typography
            variant="h5"
            fontWeight={700}
            sx={{ fontSize: { xs: '1.35rem', sm: '1.75rem' } }}
          >
            Scanned Pages
          </Typography>
          <Chip
            icon={<DescriptionIcon />}
            label={`${pages.length} Pages`}
            color="primary"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600, height: 22 }}
          />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.85rem' } }}>
          {pages.length} of {MAX_PAGES} pages scanned · Reorder or delete as needed
        </Typography>
      </Box>

      {/* Empty State */}
      {pages.length === 0 && (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 4,
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              bgcolor: alpha('#1565C0', 0.06),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
            }}
          >
            <AddAPhotoIcon sx={{ fontSize: 48, color: alpha('#1565C0', 0.3) }} />
          </Box>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No pages scanned yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Start scanning your answer papers
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddAPhotoIcon />}
            onClick={onAddMore}
            size="large"
          >
            Start Scanning
          </Button>
        </Box>
      )}

      {/* Page Grid */}
      {pages.length > 0 && (
        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1.5 }}>
            {pages.map((page, index) => (
              <Fade in key={page.id} timeout={300 + index * 50}>
                <Card
                  elevation={1}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    p: 1,
                    borderRadius: 3,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      elevation: 3,
                      transform: 'translateX(4px)',
                      boxShadow: '0 4px 16px rgba(21,101,192,0.12)',
                    },
                  }}
                >
                  {/* Page number */}
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #1565C0, #42A5F5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mr: 2,
                      flexShrink: 0,
                    }}
                  >
                    <Typography variant="body2" sx={{ color: '#fff', fontWeight: 700 }}>
                      {page.pageNumber}
                    </Typography>
                  </Box>

                  {/* Thumbnail */}
                  <Box
                    sx={{
                      width: 56,
                      height: 72,
                      borderRadius: 1.5,
                      overflow: 'hidden',
                      mr: 2,
                      flexShrink: 0,
                      border: '1px solid',
                      borderColor: 'divider',
                      cursor: 'pointer',
                    }}
                    onClick={() => setPreviewPage(page)}
                  >
                    <img
                      src={page.thumbnail}
                      alt={`Page ${page.pageNumber}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </Box>

                  {/* Info */}
                  <Box sx={{ flex: 1, minWidth: 0, mr: 1 }}>
                    <Typography variant="body2" fontWeight={600}>
                      Page {page.pageNumber}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(page.capturedAt).toLocaleTimeString()}
                    </Typography>
                  </Box>

                  {/* Actions */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Tooltip title="Preview">
                      <IconButton size="small" onClick={() => setPreviewPage(page)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Move up">
                      <span>
                        <IconButton size="small" disabled={index === 0} onClick={() => handleMoveUp(index)}>
                          <ArrowUpwardIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Move down">
                      <span>
                        <IconButton size="small" disabled={index === pages.length - 1} onClick={() => handleMoveDown(index)}>
                          <ArrowDownwardIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        onClick={() => confirmDelete(page)}
                        sx={{ color: 'error.light', '&:hover': { color: 'error.main' } }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Card>
              </Fade>
            ))}
          </Box>

          {/* Bottom actions */}
          <Box sx={{ display: 'flex', gap: 1.5, mt: 'auto', pt: 1 }}>
            {pages.length < MAX_PAGES && (
              <Button
                id="btn-add-more-pages"
                variant="outlined"
                startIcon={<AddAPhotoIcon />}
                onClick={onAddMore}
                fullWidth
                size="medium"
                sx={{ py: 0.8 }}
              >
                Add More ({MAX_PAGES - pages.length} left)
              </Button>
            )}
            <Button
              id="btn-proceed-upload"
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              onClick={handleProceed}
              fullWidth
              size="medium"
              disabled={pages.length === 0}
              sx={{ py: 0.8 }}
            >
              Proceed to Upload
            </Button>
          </Box>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, pageId: null, pageNum: 0 })}
        maxWidth="xs"
      >
        <DialogTitle>Delete Page {deleteDialog.pageNum}?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            This page will be permanently removed from your scan session. This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, pageId: null, pageNum: 0 })}>
            Cancel
          </Button>
          <Button id="btn-confirm-delete" onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog
        open={!!previewPage}
        onClose={() => setPreviewPage(null)}
        maxWidth="md"
        fullWidth
      >
        {previewPage && (
          <>
            <DialogTitle>
              Page {previewPage.pageNumber} Preview
            </DialogTitle>
            <DialogContent sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
              <img
                src={previewPage.imageDataUrl}
                alt={`Page ${previewPage.pageNumber}`}
                style={{
                  maxWidth: '100%',
                  maxHeight: '70vh',
                  objectFit: 'contain',
                  borderRadius: 8,
                }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setPreviewPage(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
