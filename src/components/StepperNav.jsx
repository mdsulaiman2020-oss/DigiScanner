import {
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  Box,
  useMediaQuery,
  useTheme,
  alpha,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import PreviewIcon from '@mui/icons-material/Preview';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { STEPS } from '../utils/constants';

const stepIcons = [
  <VerifiedUserIcon />,
  <DocumentScannerIcon />,
  <PreviewIcon />,
  <CloudUploadIcon />,
];

const GradientConnector = styled(StepConnector)(({ theme }) => ({
  '& .MuiStepConnector-line': {
    borderTopWidth: 3,
    borderRadius: 2,
    borderColor: alpha(theme.palette.primary.main, 0.12),
    transition: 'border-color 0.4s ease',
  },
  '&.Mui-active .MuiStepConnector-line, &.Mui-completed .MuiStepConnector-line': {
    borderColor: theme.palette.primary.main,
  },
}));

const StepIconRoot = styled('div')(({ theme, ownerState }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 32,
  height: 32,
  borderRadius: '50%',
  transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
  color: ownerState.completed
    ? '#fff'
    : ownerState.active
    ? '#fff'
    : alpha(theme.palette.primary.main, 0.4),
  background: ownerState.completed
    ? 'linear-gradient(135deg, #2E7D32, #43A047)'
    : ownerState.active
    ? 'linear-gradient(135deg, #1565C0, #42A5F5)'
    : alpha(theme.palette.primary.main, 0.06),
  boxShadow: ownerState.active
    ? '0 4px 14px rgba(21,101,192,0.35)'
    : ownerState.completed
    ? '0 4px 14px rgba(46,125,50,0.3)'
    : 'none',
  '& svg': {
    fontSize: '1rem',
  },
}));

function CustomStepIcon({ active, completed, icon }) {
  const idx = Number(icon) - 1;
  return (
    <StepIconRoot ownerState={{ active, completed }}>
      {completed ? <CheckCircleIcon /> : stepIcons[idx]}
    </StepIconRoot>
  );
}

/**
 * Progress stepper showing the 4-step scan workflow.
 */
export default function StepperNav({ activeStep }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 700,
        mx: 'auto',
        px: { xs: 1, sm: 2 },
        py: 0,
      }}
    >
      <Stepper
        activeStep={activeStep}
        alternativeLabel={!isMobile}
        orientation={isMobile ? 'horizontal' : 'horizontal'}
        connector={<GradientConnector />}
        sx={{
          '& .MuiStepLabel-label': {
            fontSize: { xs: '0.7rem', sm: '0.85rem' },
            fontWeight: 500,
            mt: 0.2,
            transition: 'color 0.3s ease',
            '&.Mui-active': {
              color: 'primary.main',
              fontWeight: 700,
            },
            '&.Mui-completed': {
              color: 'success.main',
              fontWeight: 600,
            },
          },
        }}
      >
        {STEPS.map((step) => (
          <Step key={step.label}>
            <StepLabel StepIconComponent={CustomStepIcon}>
              {step.label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
}
