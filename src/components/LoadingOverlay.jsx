import { Box, CircularProgress, Typography, alpha } from '@mui/material';

/**
 * Full-screen loading overlay with glassmorphism effect.
 */
export default function LoadingOverlay({ message = 'Processing...', open = true }) {
  if (!open) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: alpha('#000', 0.4),
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2.5,
          p: 4,
          borderRadius: 3,
          bgcolor: alpha('#fff', 0.92),
          boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
          minWidth: 200,
        }}
      >
        <CircularProgress size={48} thickness={3} />
        <Typography variant="body1" fontWeight={500} color="text.primary">
          {message}
        </Typography>
      </Box>
    </Box>
  );
}
