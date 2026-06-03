import { AppBar, Toolbar, Typography, Box, IconButton, alpha, Chip } from '@mui/material';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import LogoutIcon from '@mui/icons-material/Logout';
import StepperNav from './StepperNav';
import useScanStore from '../stores/useScanStore';

/**
 * App shell — header with branding + stepper + content area.
 */
export default function Layout({ children }) {
  const { student, studentVerified, currentStep, uploadStatus, resetSession } = useScanStore();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Header */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 40%, #1976D2 100%)',
          borderBottom: '1px solid',
          borderColor: alpha('#fff', 0.1),
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #42A5F5, #26C6DA)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(66,165,245,0.4)',
              }}
            >
              <DocumentScannerIcon sx={{ fontSize: 22, color: '#fff' }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '1rem', sm: '1.15rem' },
                  letterSpacing: '-0.01em',
                  lineHeight: 1.2,
                }}
              >
                DigiAssess Scanner
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: alpha('#fff', 0.65),
                  fontSize: '0.65rem',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                Smart Answer Paper Scanner
              </Typography>
            </Box>
          </Box>

          {/* Student info + logout */}
          {studentVerified && student && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Chip
                label={`${student.name} · ${student.id}`}
                size="small"
                sx={{
                  bgcolor: alpha('#fff', 0.15),
                  color: '#fff',
                  fontWeight: 500,
                  fontSize: '0.75rem',
                  '& .MuiChip-label': { px: 1.5 },
                  display: { xs: 'none', sm: 'flex' },
                }}
              />
              <IconButton
                id="btn-logout"
                onClick={resetSession}
                size="small"
                sx={{
                  color: alpha('#fff', 0.7),
                  '&:hover': {
                    color: '#fff',
                    bgcolor: alpha('#fff', 0.1),
                  },
                }}
                title="Start new session"
              >
                <LogoutIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Stepper */}
      {studentVerified && (
        <Box
          sx={{
            bgcolor: alpha('#1565C0', 0.03),
            borderBottom: '1px solid',
            borderColor: 'divider',
            py: 0,
          }}
        >
          {(() => {
            // Map internal step IDs to stepper visual index:
            // 0 = Verify, 1/2 = Scan, 3 = Review, upload = Upload
            let stepperIndex = 0;
            if (uploadStatus === 'uploading' || uploadStatus === 'success' || uploadStatus === 'error') {
              stepperIndex = 3;
            } else if (currentStep === 3) {
              stepperIndex = 2; // Review
            } else if (currentStep === 1 || currentStep === 2) {
              stepperIndex = 1; // Scan
            }
            return <StepperNav activeStep={stepperIndex} />;
          })()}
        </Box>
      )}

      {/* Content */}
      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
