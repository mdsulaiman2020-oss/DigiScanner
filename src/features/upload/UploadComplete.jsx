import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  alpha,
  Chip,
  Fade,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import AddAPhotoIcon from '@mui/icons-material/AddAPhoto';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import useScanStore from '../../stores/useScanStore';
import { useState } from 'react';

/**
 * Upload complete — shows success or failure state with next actions.
 */
export default function UploadComplete({ onRetry, onNewSession }) {
  const { uploadStatus, uploadError, submissionId, student, pages } = useScanStore();
  const [copied, setCopied] = useState(false);

  const isSuccess = uploadStatus === 'success';

  const handleCopyId = () => {
    if (submissionId) {
      navigator.clipboard.writeText(submissionId).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
      }}
    >
      <Fade in timeout={600}>
        <Card elevation={2} sx={{ maxWidth: 480, width: '100%', borderRadius: 4, overflow: 'visible' }}>


          <CardContent sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
            {/* Status icon */}
            <Box
              sx={{
                width: 88,
                height: 88,
                borderRadius: '50%',
                bgcolor: isSuccess ? alpha('#2E7D32', 0.08) : alpha('#C62828', 0.08),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              {isSuccess ? (
                <CheckCircleIcon sx={{ fontSize: 52, color: 'success.main' }} />
              ) : (
                <ErrorOutlineIcon sx={{ fontSize: 52, color: 'error.main' }} />
              )}
            </Box>

            <Typography variant="h4" fontWeight={800} gutterBottom>
              {isSuccess ? 'Upload Successful!' : 'Upload Failed'}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 350, mx: 'auto' }}>
              {isSuccess
                ? `${pages.length} pages for ${student?.name} have been uploaded successfully.`
                : uploadError || 'Something went wrong. Please try again.'
              }
            </Typography>

            {/* Submission ID */}
            {isSuccess && submissionId && (
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: alpha('#2E7D32', 0.04),
                  border: '1px solid',
                  borderColor: alpha('#2E7D32', 0.12),
                  mb: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary" fontSize="0.7rem">
                    SUBMISSION ID
                  </Typography>
                  <Typography variant="body1" fontWeight={700} sx={{ fontFamily: 'monospace', letterSpacing: '0.05em' }}>
                    {submissionId}
                  </Typography>
                </Box>
                <IconButtonCopy onClick={handleCopyId} copied={copied} />
              </Box>
            )}

            {/* Details chips */}
            {isSuccess && (
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mb: 3, flexWrap: 'wrap' }}>
                <Chip label={`${pages.length} Pages`} size="small" variant="outlined" />
                <Chip label={student?.id} size="small" variant="outlined" />
                <Chip label={new Date().toLocaleString()} size="small" variant="outlined" />
              </Box>
            )}

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 1.5, flexDirection: { xs: 'column', sm: 'row' } }}>
              {!isSuccess && (
                <Button
                  id="btn-retry-upload"
                  variant="contained"
                  fullWidth
                  startIcon={<ReplayIcon />}
                  onClick={onRetry}
                  color="error"
                >
                  Retry Upload
                </Button>
              )}
              <Button
                id="btn-new-session"
                variant={isSuccess ? 'contained' : 'outlined'}
                fullWidth
                startIcon={<AddAPhotoIcon />}
                onClick={onNewSession}
                sx={isSuccess ? { py: 1.4 } : {}}
              >
                Scan Another Student
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Fade>
    </Box>
  );
}

function IconButtonCopy({ onClick, copied }) {
  return (
    <Button
      size="small"
      onClick={onClick}
      startIcon={<ContentCopyIcon fontSize="small" />}
      sx={{
        fontSize: '0.72rem',
        color: copied ? 'success.main' : 'text.secondary',
      }}
    >
      {copied ? 'Copied!' : 'Copy'}
    </Button>
  );
}
