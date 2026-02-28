import { useState } from 'react';
import { Box, TextField, Button, Typography } from '@mui/material';

interface Props {
  onStart: (name1: string, name2: string) => void;
}

export default function StartScreen({ onStart }: Props) {
  const [name1, setName1] = useState('');
  const [name2, setName2] = useState('');

  const canStart = name1.trim().length > 0 && name2.trim().length > 0;

  const handleStart = () => {
    if (canStart) {
      onStart(name1.trim().toUpperCase(), name2.trim().toUpperCase());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canStart) {
      handleStart();
    }
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at center, rgba(255,20,68,0.15) 0%, #1a0a2e 70%)',
        zIndex: 20,
      }}
    >
      <Typography
        variant="h2"
        sx={{
          color: '#fff',
          fontWeight: 'bold',
          textShadow: '0 0 30px rgba(255, 105, 180, 0.8)',
          mb: 1,
          fontSize: { xs: '2rem', sm: '3rem', md: '3.75rem' },
          textAlign: 'center',
        }}
      >
        Love Shooter 💘
      </Typography>

      <Typography
        sx={{
          color: '#ff69b4',
          mb: 5,
          fontSize: { xs: '0.9rem', sm: '1.1rem' },
          fontStyle: 'italic',
        }}
      >
        Enter two names and shoot them together!
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 3,
          alignItems: 'center',
          mb: 4,
        }}
      >
        <TextField
          label="Name 1"
          value={name1}
          onChange={(e) => setName1(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          variant="outlined"
          inputProps={{ maxLength: 10 }}
          sx={{
            width: 200,
            '& .MuiOutlinedInput-root': {
              color: '#fff',
              '& fieldset': { borderColor: '#ff69b4' },
              '&:hover fieldset': { borderColor: '#ff1744' },
              '&.Mui-focused fieldset': { borderColor: '#ff1744' },
            },
            '& .MuiInputLabel-root': { color: '#ff69b4' },
            '& .MuiInputLabel-root.Mui-focused': { color: '#ff1744' },
          }}
        />

        <Typography
          sx={{
            fontSize: '2rem',
            animation: 'pulse 1s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.3)' },
            },
          }}
        >
          ❤️
        </Typography>

        <TextField
          label="Name 2"
          value={name2}
          onChange={(e) => setName2(e.target.value)}
          onKeyDown={handleKeyDown}
          variant="outlined"
          inputProps={{ maxLength: 10 }}
          sx={{
            width: 200,
            '& .MuiOutlinedInput-root': {
              color: '#fff',
              '& fieldset': { borderColor: '#ff69b4' },
              '&:hover fieldset': { borderColor: '#ff1744' },
              '&.Mui-focused fieldset': { borderColor: '#ff1744' },
            },
            '& .MuiInputLabel-root': { color: '#ff69b4' },
            '& .MuiInputLabel-root.Mui-focused': { color: '#ff1744' },
          }}
        />
      </Box>

      <Button
        variant="contained"
        size="large"
        disabled={!canStart}
        onClick={handleStart}
        sx={{
          backgroundColor: '#ff1744',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: '1.2rem',
          px: 6,
          py: 2,
          borderRadius: 4,
          boxShadow: '0 0 30px rgba(255, 23, 68, 0.5)',
          '&:hover': {
            backgroundColor: '#ff006e',
            transform: 'scale(1.05)',
            boxShadow: '0 0 40px rgba(255, 23, 68, 0.7)',
          },
          '&.Mui-disabled': {
            backgroundColor: 'rgba(255, 23, 68, 0.3)',
            color: 'rgba(255, 255, 255, 0.4)',
          },
          transition: 'all 0.3s ease',
        }}
      >
        Start Game 🎯
      </Button>
    </Box>
  );
}
