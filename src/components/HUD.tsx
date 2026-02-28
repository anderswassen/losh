import { Box, LinearProgress, Typography } from '@mui/material';

interface Props {
  lovePercent: number;
  totalHits: number;
  maxHits: number;
}

export default function HUD({ lovePercent, totalHits, maxHits }: Props) {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '50%',
        maxWidth: 500,
        minWidth: 280,
        pointerEvents: 'none',
        textAlign: 'center',
      }}
    >
      <Typography
        variant="h6"
        sx={{
          color: '#ff69b4',
          fontWeight: 'bold',
          mb: 1,
          textShadow: '0 0 10px rgba(255, 105, 180, 0.5)',
          fontSize: { xs: '0.9rem', sm: '1.25rem' },
        }}
      >
        Love Meter {Math.round(lovePercent * maxHits)}/{maxHits}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={lovePercent * 100}
        sx={{
          height: 16,
          borderRadius: 8,
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          '& .MuiLinearProgress-bar': {
            borderRadius: 8,
            background: `linear-gradient(90deg, #ff69b4 0%, #ff1744 100%)`,
            transition: 'transform 0.3s ease',
          },
        }}
      />
    </Box>
  );
}
