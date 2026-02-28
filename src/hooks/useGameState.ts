import { useReducer, useCallback } from 'react';
import type { GameState, GameAction, NameGroup, LetterState } from '../types';
import {
  FONT_SIZE,
  LETTER_FONT,
  LETTER_SPACING,
  FLASH_DECAY,
  CONVERGE_DURATION,
} from '../game/constants';
import { updateNamePhysics, applyFleeImpulse, getNextFleeTime, convergeNames } from '../game/physics';
import { createHeartBurst, createFinaleExplosion, updateParticles } from '../game/particles';

/** Measure letter bounding boxes using an offscreen canvas */
function measureLetters(
  name: string,
  startX: number,
  y: number
): { letters: LetterState[]; totalWidth: number } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.font = LETTER_FONT;

  let x = startX;
  const letters = name.split('').map((char) => {
    const metrics = ctx.measureText(char);
    const w = metrics.width + LETTER_SPACING;
    const letter: LetterState = {
      char,
      hitCount: 0,
      bbox: { x, y, w, h: FONT_SIZE * 1.2 },
    };
    x += w;
    return letter;
  });
  return { letters, totalWidth: x - startX };
}

function createNameGroup(
  name: string,
  canvasW: number,
  canvasH: number,
  side: 'left' | 'right'
): NameGroup {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.font = LETTER_FONT;

  let totalW = 0;
  for (const ch of name) {
    totalW += ctx.measureText(ch).width + LETTER_SPACING;
  }

  const y = canvasH / 2 - FONT_SIZE * 0.6;
  let baseX: number;
  if (side === 'left') {
    baseX = canvasW * 0.12;
  } else {
    baseX = canvasW * 0.88 - totalW;
  }

  const { letters, totalWidth } = measureLetters(name, baseX, y);

  return {
    name,
    letters,
    totalWidth,
    baseX,
    baseY: y,
    currentX: baseX,
    currentY: y,
    velocityX: 0,
    velocityY: 0,
  };
}

function createInitialState(canvasW: number, canvasH: number, leftName: string, rightName: string): GameState {
  const viktor = createNameGroup(leftName, canvasW, canvasH, 'left');
  const eric = createNameGroup(rightName, canvasW, canvasH, 'right');
  return {
    phase: 'playing',
    leftName,
    rightName,
    viktor,
    eric,
    particles: [],
    totalHits: 0,
    maxHits: (viktor.letters.length + eric.letters.length) * 2, // 2 hits per letter
    lovePercent: 0,
    screenFlash: 0,
    nextFleeTime: performance.now() + 3000,
    convergeStartTime: 0,
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'HIT_LETTER': {
      if (state.phase !== 'playing') return state;

      const group = state[action.name];
      const letter = group.letters[action.letterIndex];

      // Max 2 hits per letter (1 = pink, 2 = red). Ignore if already red.
      if (letter.hitCount >= 2) return state;

      const newLetters = [...group.letters];
      newLetters[action.letterIndex] = {
        ...letter,
        hitCount: letter.hitCount + 1,
      };
      const newGroup = { ...group, letters: newLetters };

      // Spawn heart particles at letter center
      const offsetX = group.currentX - group.baseX;
      const offsetY = group.currentY - group.baseY;
      const cx = letter.bbox.x + offsetX + letter.bbox.w / 2;
      const cy = letter.bbox.y + offsetY + letter.bbox.h / 2;
      const newParticles = [...state.particles, ...createHeartBurst(cx, cy)];

      // Count all hits across both names (each letter has 0-2 hits)
      const updatedViktor = action.name === 'viktor' ? newGroup : state.viktor;
      const updatedEric = action.name === 'eric' ? newGroup : state.eric;
      const totalHitCount =
        updatedViktor.letters.reduce((sum, l) => sum + l.hitCount, 0) +
        updatedEric.letters.reduce((sum, l) => sum + l.hitCount, 0);
      const totalLetters = updatedViktor.letters.length + updatedEric.letters.length;
      const maxTotalHits = totalLetters * 2; // 2 hits per letter

      const newTotalHits = totalHitCount;
      const newLovePercent = totalHitCount / maxTotalHits;

      const newState: GameState = {
        ...state,
        viktor: updatedViktor,
        eric: updatedEric,
        particles: newParticles,
        totalHits: newTotalHits,
        lovePercent: newLovePercent,
        screenFlash: 0.5,
        maxHits: maxTotalHits,
      };

      // All letters red (all at hitCount 2) → trigger converge!
      if (totalHitCount >= maxTotalHits) {
        return { ...newState, phase: 'converging', convergeStartTime: 0 };
      }

      return newState;
    }

    case 'TICK': {
      const { dt, now, canvasW, canvasH } = action;
      const centerX = canvasW / 2;
      const centerY = canvasH / 2 - FONT_SIZE * 0.6;

      let newState = { ...state };

      // Update particles
      newState.particles = updateParticles(state.particles);

      // Decay screen flash
      newState.screenFlash = state.screenFlash * FLASH_DECAY;

      if (state.phase === 'playing') {
        // Physics for both names (with vertical bobbing)
        newState.viktor = updateNamePhysics(state.viktor, centerX, state.lovePercent, dt, canvasH);
        newState.eric = updateNamePhysics(state.eric, centerX, state.lovePercent, dt, canvasH);

        // Flee impulses
        if (now >= state.nextFleeTime && state.lovePercent < 0.95) {
          newState.viktor = applyFleeImpulse(newState.viktor, centerX, state.lovePercent);
          newState.eric = applyFleeImpulse(newState.eric, centerX, state.lovePercent);
          newState.nextFleeTime = getNextFleeTime(now);
        }
      } else if (state.phase === 'converging') {
        // Lazily set start time on first tick
        if (state.convergeStartTime === 0) {
          newState.convergeStartTime = now;
        }
        const startTime = newState.convergeStartTime || now;
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / CONVERGE_DURATION, 1);

        const viktorMeetX = centerX - state.viktor.totalWidth / 2 - 20;
        const ericMeetX = centerX + 20;
        const ericLetterStartOffset = state.eric.letters[0].bbox.x - state.eric.baseX;

        newState.viktor = convergeNames(state.viktor, viktorMeetX, centerY, progress);
        newState.eric = convergeNames(state.eric, ericMeetX - ericLetterStartOffset, centerY, progress);

        if (progress >= 1) {
          const explosionParticles = createFinaleExplosion(centerX, canvasH / 2);
          newState.particles = [...newState.particles, ...explosionParticles];
          newState.phase = 'finale';
        }
      }

      return newState;
    }

    case 'RESET': {
      return createInitialState(action.canvasW, action.canvasH, action.leftName, action.rightName);
    }

    default:
      return state;
  }
}

export function useGameState(canvasW: number, canvasH: number, leftName: string, rightName: string) {
  const [state, dispatch] = useReducer(
    gameReducer,
    { canvasW, canvasH, leftName, rightName },
    (args) => createInitialState(args.canvasW, args.canvasH, args.leftName, args.rightName)
  );

  const reset = useCallback(() => {
    dispatch({ type: 'RESET', canvasW, canvasH, leftName, rightName });
  }, [canvasW, canvasH, leftName, rightName]);

  return { state, dispatch, reset };
}
