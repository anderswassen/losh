import { useCallback, useEffect, useState } from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import theme from './theme';
import StartScreen from './components/StartScreen';
import GameCanvas from './components/GameCanvas';
import HUD from './components/HUD';
import FinaleOverlay from './components/FinaleOverlay';
import { useGameState } from './hooks/useGameState';
import { useGameSounds } from './hooks/useGameSounds';
import './App.css';

function Game({ leftName, rightName, onBackToStart }: { leftName: string; rightName: string; onBackToStart: () => void }) {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setSize({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { state, dispatch, reset } = useGameState(size.w, size.h, leftName, rightName);
  const { playShoot, playHeartPop, playKiss } = useGameSounds();

  const handleHit = useCallback(() => {
    playHeartPop();
  }, [playHeartPop]);

  const handleShoot = useCallback(() => {
    playShoot();
  }, [playShoot]);

  const handleFinale = useCallback(() => {
    playKiss();
  }, [playKiss]);

  const handleRestart = useCallback(() => {
    reset();
  }, [reset]);

  return (
    <Box sx={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <GameCanvas
        state={state}
        dispatch={dispatch}
        onHit={handleHit}
        onShoot={handleShoot}
        onFinale={handleFinale}
        width={size.w}
        height={size.h}
      />
      {state.phase !== 'finale' && (
        <HUD
          lovePercent={state.lovePercent}
          totalHits={state.totalHits}
          maxHits={state.maxHits}
        />
      )}
      <FinaleOverlay
        visible={state.phase === 'finale'}
        leftName={leftName}
        rightName={rightName}
        onRestart={handleRestart}
        onNewNames={onBackToStart}
      />
    </Box>
  );
}

function App() {
  const [names, setNames] = useState<{ left: string; right: string } | null>(null);

  const handleStart = useCallback((name1: string, name2: string) => {
    setNames({ left: name1, right: name2 });
  }, []);

  const handleBackToStart = useCallback(() => {
    setNames(null);
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {names ? (
        <Game
          leftName={names.left}
          rightName={names.right}
          onBackToStart={handleBackToStart}
        />
      ) : (
        <Box sx={{ position: 'relative', width: '100vw', height: '100vh' }}>
          <StartScreen onStart={handleStart} />
        </Box>
      )}
    </ThemeProvider>
  );
}

export default App;
