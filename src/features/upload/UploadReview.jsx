import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
  alpha,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fade,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonIcon from '@mui/icons-material/Person';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import useScanStore from '../../stores/useScanStore';

/**
 * Upload review — final confirmation before submission to cloud.
 */
export default function UploadReview({ onUpload, onBack }) {
  const { student, pages, sessionId } = useScanStore();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!student || pages.length === 0) return null;

  const handleUpload = () => {
    setConfirmOpen(false);
    onUpload?.();
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        px: 2,
        py: 0.5,
        maxWidth: 600,
        mx: 'auto',
        width: '100%',
      }}
    >
      <Fade in timeout={400}>
        <Box sx={{ width: '100%' }}>
          {/* Header */}
          <Typography variant="h4" fontWeight={700} sx={{ mb: 0.5 }}>
            Review & Upload
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Confirm details before uploading to cloud
          </Typography>

          {/* Student Info Card */}
          <Card elevation={1} sx={{ mb: 1, borderRadius: 3 }}>
            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 }, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{
                  width: 48,
                  height: 48,
                  background: 'linear-gradient(135deg, #1565C0, #42A5F5)',
                  fontWeight: 700,
                }}
              >
                {student.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body1" fontWeight={600}>
                  {student.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {student.id} · Class {student.class} · {student.section}
                </Typography>
              </Box>
              <Chip icon={<PersonIcon />} label="Verified" color="success" size="small" variant="outlined" />
            </CardContent>
          </Card>

          {/* Pages Summary */}
          <Card elevation={1} sx={{ mb: 1, borderRadius: 3 }}>
            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <DescriptionIcon sx={{ color: 'primary.main' }} />
                <Typography variant="body1" fontWeight={600}>
                  {pages.length} Answer Pages
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  overflowX: 'auto',
                  py: 0.5,
                }}
                className="hide-scrollbar"
              >
                {pages.map((page) => (
                  <Box
                    key={page.id}
                    sx={{
                      flexShrink: 0,
                      width: 60,
                      textAlign: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        width: 56,
                        height: 72,
                        borderRadius: 1.5,
                        overflow: 'hidden',
                        border: '2px solid',
                        borderColor: alpha('#1565C0', 0.15),
                        mb: 0.5,
                      }}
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
                    <Typography variant="caption" fontSize="0.65rem" color="text.secondary">
                      Page {page.pageNumber}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>

          {/* Session Info */}
          <Card elevation={0} sx={{ mb: 1.5, borderRadius: 3, bgcolor: alpha('#1565C0', 0.03) }}>
            <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
              <Typography variant="caption" color="text.secondary">
                Session ID: <code style={{ fontSize: '0.7rem' }}>{sessionId.slice(0, 8)}...</code>
              </Typography>
            </CardContent>
          </Card>

          {/* Actions */}
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={onBack}
              sx={{ color: 'text.secondary', borderColor: alpha('#000', 0.12) }}
            >
              Back
            </Button>
            <Button
              id="btn-upload-submit"
              variant="contained"
              fullWidth
              size="large"
              startIcon={<CloudUploadIcon />}
              onClick={() => setConfirmOpen(true)}
              sx={{ py: 1.4 }}
            >
              Upload {pages.length} Pages
            </Button>
          </Box>
        </Box>
      </Fade>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <WarningAmberIcon color="warning" />
          Confirm Upload
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            You are about to upload <strong>{pages.length} pages</strong> for student{' '}
            <strong>{student.name} ({student.id})</strong>. Please ensure all pages are correct
            before proceeding.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button
            id="btn-confirm-upload"
            onClick={handleUpload}
            variant="contained"
            startIcon={<CloudUploadIcon />}
          >
            Upload Now
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
