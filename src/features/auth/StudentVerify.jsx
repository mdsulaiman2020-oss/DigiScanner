import { useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Fade,
  alpha,
  Divider,
  Chip,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import SchoolIcon from '@mui/icons-material/School';
import useScanStore from '../../stores/useScanStore';

/**
 * Step 2: Student confirms their identity after ID lookup.
 */
export default function StudentVerify() {
  const { student, clearStudent, setStep } = useScanStore();

  // Scroll to top on component mount to prevent staying scrolled down from ID entry screen
  useEffect(() => {
    window.scrollTo(0, 0);
    const mainContent = document.querySelector('main');
    if (mainContent) {
      mainContent.scrollTop = 0;
    }
  }, []);

  if (!student) return null;

  const handleConfirm = () => {
    setStep(1); // Go to scanner
  };

  const handleReject = () => {
    clearStudent();
  };

  // Generate initials for avatar
  const initials = student.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 2,
        background: `
          radial-gradient(ellipse at 50% 30%, ${alpha('#42A5F5', 0.06)} 0%, transparent 60%),
          #F5F7FA
        `,
      }}
    >
      <Fade in timeout={500}>
        <Card
          elevation={3}
          sx={{
            maxWidth: 440,
            width: '100%',
            borderRadius: 4,
            overflow: 'visible',
            position: 'relative',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3 }, pt: { xs: 3, sm: 3.5 } }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <CheckCircleOutlineIcon sx={{ color: 'success.main', fontSize: 26 }} />
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Identity Found
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Please confirm this is you
                </Typography>
              </Box>
            </Box>

            {/* Student Profile Card */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                borderRadius: 3,
                bgcolor: alpha('#1565C0', 0.04),
                border: '1px solid',
                borderColor: alpha('#1565C0', 0.08),
                mb: 2,
              }}
            >
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  background: 'linear-gradient(135deg, #1565C0, #42A5F5)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 14px rgba(21,101,192,0.3)',
                }}
              >
                {initials}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.3, mb: 0.25 }}>
                  {student.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Student ID: <strong>{student.id}</strong>
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                  <Chip
                    icon={<SchoolIcon />}
                    label={`Class ${student.class}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.68rem', height: 20 }}
                  />
                  <Chip
                    label={student.section}
                    size="small"
                    sx={{
                      bgcolor: alpha('#1565C0', 0.08),
                      color: 'primary.dark',
                      fontSize: '0.68rem',
                      fontWeight: 500,
                      height: 20,
                    }}
                  />
                </Box>
              </Box>
            </Box>

            {/* Unified Compact Details Box */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                p: 1.25,
                borderRadius: 2.5,
                bgcolor: alpha('#1565C0', 0.02),
                border: '1px solid',
                borderColor: alpha('#1565C0', 0.05),
                mb: 2,
              }}
            >
              <Box sx={{ textAlign: 'center', flex: 1 }}>
                <Typography variant="caption" color="text.secondary" fontSize="0.65rem" display="block" sx={{ mb: 0.25 }}>
                  Roll Number
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {student.rollNumber}
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
              <Box sx={{ textAlign: 'center', flex: 1 }}>
                <Typography variant="caption" color="text.secondary" fontSize="0.65rem" display="block" sx={{ mb: 0.25 }}>
                  Class & Sec
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {student.class} - {student.section}
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
              <Box sx={{ textAlign: 'center', flex: 1 }}>
                <Typography variant="caption" color="text.secondary" fontSize="0.65rem" display="block" sx={{ mb: 0.25 }}>
                  Status
                </Typography>
                <Typography variant="body2" fontWeight={600} color="success.main">
                  Active
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button
                id="btn-not-me"
                variant="outlined"
                color="inherit"
                fullWidth
                size="medium"
                startIcon={<PersonOffIcon />}
                onClick={handleReject}
                sx={{
                  color: 'text.secondary',
                  borderColor: alpha('#000', 0.12),
                  '&:hover': {
                    borderColor: 'error.light',
                    color: 'error.main',
                    bgcolor: alpha('#C62828', 0.04),
                  },
                  py: 0.8,
                }}
              >
                Not Me
              </Button>
              <Button
                id="btn-confirm-proceed"
                variant="contained"
                fullWidth
                size="medium"
                endIcon={<ArrowForwardIcon />}
                onClick={handleConfirm}
                sx={{
                  py: 0.8,
                  background: 'linear-gradient(135deg, #1565C0, #1976D2)',
                  boxShadow: '0 4px 12px rgba(25,118,210,0.3)',
                }}
              >
                Confirm & Scan
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Fade>
    </Box>
  );
}
