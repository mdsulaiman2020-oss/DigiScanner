import {
  Box,
  Typography,
  LinearProgress,
  Button,
  alpha,
  Card,
  CardContent,
  Fade,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CancelIcon from '@mui/icons-material/Cancel';
import useScanStore from '../../stores/useScanStore';

/**
 * Upload progress screen — shows real-time upload progress.
 */
export default function UploadProgress({ onCancel }) {
  const { uploadProgress, pages } = useScanStore();

  const currentPage = Math.min(
    Math.ceil((uploadProgress / 100) * pages.length),
    pages.length
  );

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
      <Fade in timeout={500}>
        <Card elevation={2} sx={{ maxWidth: 480, width: '100%', borderRadius: 4 }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
            {/* Animated upload icon */}
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: `conic-gradient(
                  #1565C0 ${uploadProgress * 3.6}deg,
                  ${alpha('#1565C0', 0.1)} ${uploadProgress * 3.6}deg
                )`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                transition: 'background 0.3s ease',
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: 'background.paper',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CloudUploadIcon
                  sx={{
                    fontSize: 32,
                    color: 'primary.main',
                    animation: 'pulse 1.5s ease infinite',
                  }}
                />
              </Box>
            </Box>

            <Typography variant="h5" fontWeight={700} gutterBottom>
              Uploading...
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Uploading page {currentPage} of {pages.length}
            </Typography>

            {/* Progress bar */}
            <Box sx={{ mb: 1 }}>
              <LinearProgress
                variant="determinate"
                value={uploadProgress}
                sx={{ height: 10, borderRadius: 5 }}
              />
            </Box>
            <Typography variant="h4" fontWeight={800} color="primary.main" sx={{ mb: 3 }}>
              {uploadProgress}%
            </Typography>

            {/* Cancel button */}
            <Button
              variant="text"
              color="inherit"
              startIcon={<CancelIcon />}
              onClick={onCancel}
              sx={{ color: 'text.secondary' }}
            >
              Cancel Upload
            </Button>
          </CardContent>
        </Card>
      </Fade>
    </Box>
  );
}
