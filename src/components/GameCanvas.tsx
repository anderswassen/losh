import { useRef, useEffect, useCallback } from 'react';
import type { GameState, GameAction } from '../types';
import { useGameLoop } from '../hooks/useGameLoop';
import { render } from '../game/renderer';
import { hitTestName } from '../game/collision';

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  onHit: () => void;
  onShoot: () => void;
  onFinale: () => void;
  width: number;
  height: number;
}

export default function GameCanvas({
  state,
  dispatch,
  onHit,
  onShoot,
  onFinale,
  width,
  height,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const finaleTriggeredRef = useRef(false);

  // Reset finale trigger when game resets
  useEffect(() => {
    if (state.phase === 'playing') {
      finaleTriggeredRef.current = false;
    }
  }, [state.phase]);

  // Handle mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  // Handle click (shoot)
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (state.phase !== 'playing') return;

      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      onShoot();

      // Test hits on Viktor
      const viktorHit = hitTestName(state.viktor, px, py);
      if (viktorHit >= 0) {
        dispatch({ type: 'HIT_LETTER', name: 'viktor', letterIndex: viktorHit });
        onHit();
        return;
      }

      // Test hits on Eric
      const ericHit = hitTestName(state.eric, px, py);
      if (ericHit >= 0) {
        dispatch({ type: 'HIT_LETTER', name: 'eric', letterIndex: ericHit });
        onHit();
        return;
      }
    },
    [state.phase, state.viktor, state.eric, dispatch, onHit, onShoot]
  );

  // Game loop: update + render
  useGameLoop(
    useCallback(
      (dt: number, now: number) => {
        dispatch({
          type: 'TICK',
          dt,
          now,
          canvasW: width,
          canvasH: height,
        });

        // Trigger finale callback once
        if (state.phase === 'finale' && !finaleTriggeredRef.current) {
          finaleTriggeredRef.current = true;
          onFinale();
        }

        // Render
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;
        render(ctx, state, width, height, mouseRef.current.x, mouseRef.current.y);
      },
      [state, dispatch, width, height, onFinale]
    ),
    state.phase !== 'finale'
  );

  // Trigger finale callback + final render when entering finale
  useEffect(() => {
    if (state.phase === 'finale') {
      if (!finaleTriggeredRef.current) {
        finaleTriggeredRef.current = true;
        onFinale();
      }
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        render(ctx, state, width, height, 0, 0);
      }
    }
  }, [state.phase, state, width, height, onFinale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      style={{
        display: 'block',
        cursor: state.phase === 'playing' ? 'none' : 'default',
      }}
    />
  );
}
