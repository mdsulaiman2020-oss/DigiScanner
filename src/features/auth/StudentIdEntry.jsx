import { useState, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  alpha,
  InputAdornment,
  Alert,
  Fade,
  Chip,
} from '@mui/material';
import BadgeIcon from '@mui/icons-material/Badge';
import SearchIcon from '@mui/icons-material/Search';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import SecurityIcon from '@mui/icons-material/Security';
import { validateStudentId } from '../../utils/validators';
import { verifyStudent } from '../../services/studentService';
import useScanStore from '../../stores/useScanStore';
import LoadingOverlay from '../../components/LoadingOverlay';

/**
 * Step 1: Student enters their ID to begin the scanning session.
 */
export default function StudentIdEntry() {
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef(null);
  const { setStudent, setStep } = useScanStore();

  useEffect(() => {
    // Auto-focus the input on mount
    const timer = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    setStudentId(value);
    if (touched) {
      const { error: validationError } = validateStudentId(value);
      setError(validationError || '');
    }
  };

  const handleBlur = () => {
    setTouched(true);
    if (studentId) {
      const { error: validationError } = validateStudentId(studentId);
      setError(validationError || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { valid, sanitized, error: validationError } = validateStudentId(studentId);
    if (!valid) {
      setError(validationError);
      setTouched(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await verifyStudent(sanitized);

      if (result.success) {
        setStudent(result.student);
        setStep(0); // Will show StudentVerify via parent routing
      } else {
        setError(result.error || 'Student not found');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <LoadingOverlay open={loading} message="Verifying Student ID..." />

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          py: 4,
          background: `
            radial-gradient(ellipse at 30% 20%, ${alpha('#42A5F5', 0.08)} 0%, transparent 60%),
            radial-gradient(ellipse at 70% 80%, ${alpha('#26C6DA', 0.06)} 0%, transparent 50%),
            #F5F7FA
          `,
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        {/* Hero section */}
        <Fade in timeout={600}>
          <Box sx={{ textAlign: 'center', mb: 4, maxWidth: 500 }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '24px',
                background: 'linear-gradient(135deg, #1565C0, #42A5F5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                boxShadow: '0 8px 32px rgba(21,101,192,0.3)',
                transform: 'rotate(-5deg)',
                transition: 'transform 0.3s ease',
                '&:hover': { transform: 'rotate(0deg) scale(1.05)' },
              }}
            >
              <DocumentScannerIcon sx={{ fontSize: 42, color: '#fff' }} />
            </Box>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #0D47A1, #1565C0, #42A5F5)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
                fontSize: { xs: '1.8rem', sm: '2.2rem' },
              }}
            >
              DigiAssess Scanner
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 360, mx: 'auto', lineHeight: 1.6 }}
            >
              Scan your exam answer papers with intelligent edge detection and upload securely to DigiAssess.
            </Typography>
          </Box>
        </Fade>

        {/* ID Entry Card */}
        <Fade in timeout={800}>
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


            <CardContent sx={{ p: { xs: 3, sm: 4 }, pt: { xs: 4, sm: 5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <FingerprintIcon sx={{ color: 'primary.main', fontSize: 28 }} />
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    Student Verification
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Enter your Student ID to begin
                  </Typography>
                </Box>
              </Box>

              <Box component="form" onSubmit={handleSubmit}>
                <TextField
                  id="input-student-id"
                  inputRef={inputRef}
                  fullWidth
                  label="Student ID"
                  placeholder="e.g. STU001"
                  value={studentId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={!!error && touched}
                  helperText={touched && error ? error : 'Enter your Student ID'}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  slotProps={{
                    htmlInput: {
                      maxLength: 20,
                      style: { fontSize: '1.1rem', letterSpacing: '0.05em' },
                    },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeIcon sx={{ color: error && touched ? 'error.main' : 'primary.main' }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{ mb: 3 }}
                />

                {error && touched && (
                  <Fade in>
                    <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                      {error}
                    </Alert>
                  </Fade>
                )}

                <Button
                  id="btn-verify-student"
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading || !studentId.trim()}
                  startIcon={<SearchIcon />}
                  sx={{ py: 1.5, fontSize: '1rem' }}
                >
                  Verify Identity
                </Button>
              </Box>

              {/* Demo hint */}
              <Box sx={{ mt: 3, pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  Demo IDs for testing:
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                  {['STU001', 'STU002', 'STU003'].map((id) => (
                    <Chip
                      key={id}
                      label={id}
                      size="small"
                      variant="outlined"
                      onClick={() => { setStudentId(id); setError(''); }}
                      sx={{
                        cursor: 'pointer',
                        fontSize: '0.72rem',
                        '&:hover': { bgcolor: alpha('#1565C0', 0.06) },
                      }}
                    />
                  ))}
                </Box>
              </Box>
            </CardContent>

            {/* Security badge */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
                py: 1.5,
                bgcolor: alpha('#1565C0', 0.03),
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              <SecurityIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary" fontSize="0.7rem">
                Secure verification · Data encrypted in transit
              </Typography>
            </Box>
          </Card>
        </Fade>
      </Box>
    </>
  );
}
