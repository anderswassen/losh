import type { NameGroup } from '../types';
import {
  SPRING_STIFFNESS,
  SPRING_DAMPING,
  MAX_DRIFT_FRACTION,
  BOB_SPRING,
  BOB_DAMPING,
  BOB_RANDOM_IMPULSE,
  BOB_AMPLITUDE,
  FLEE_IMPULSE_X,
  FLEE_IMPULSE_Y,
  FLEE_INTERVAL_MIN,
  FLEE_INTERVAL_MAX,
  FONT_SIZE,
} from './constants';

/** Calculate the target X based on love percentage (drift toward center) */
function getTargetX(
  group: NameGroup,
  centerX: number,
  lovePercent: number
): number {
  const drift = (centerX - group.baseX) * MAX_DRIFT_FRACTION * lovePercent;
  return group.baseX + drift;
}

/** Apply spring physics + damping + vertical bobbing */
export function updateNamePhysics(
  group: NameGroup,
  centerX: number,
  lovePercent: number,
  dt: number,
  canvasH: number
): NameGroup {
  // -- Horizontal: spring toward target --
  const targetX = getTargetX(group, centerX, lovePercent);
  const displacementX = targetX - group.currentX;
  const springForceX = displacementX * SPRING_STIFFNESS * dt;
  let newVelX = (group.velocityX + springForceX) * SPRING_DAMPING;
  let newX = group.currentX + newVelX * dt;

  // -- Vertical: spring back to baseY + random wander --
  const displacementY = group.baseY - group.currentY;
  const springForceY = displacementY * BOB_SPRING * dt;
  // Add small random impulse each frame for organic movement
  const randomY = (Math.random() - 0.5) * BOB_RANDOM_IMPULSE * 0.05;
  let newVelY = (group.velocityY + springForceY + randomY) * BOB_DAMPING;
  let newY = group.currentY + newVelY * dt;

  // Clamp Y within canvas bounds
  const margin = FONT_SIZE;
  if (newY < margin) { newY = margin; newVelY = Math.abs(newVelY) * 0.5; }
  if (newY > canvasH - margin * 2) { newY = canvasH - margin * 2; newVelY = -Math.abs(newVelY) * 0.5; }

  // Clamp vertical wander amplitude
  if (Math.abs(newY - group.baseY) > BOB_AMPLITUDE) {
    newY = group.baseY + Math.sign(newY - group.baseY) * BOB_AMPLITUDE;
    newVelY *= -0.3;
  }

  return {
    ...group,
    currentX: newX,
    currentY: newY,
    velocityX: newVelX,
    velocityY: newVelY,
  };
}

/** Apply a flee impulse (name tries to run away from center, also vertically) */
export function applyFleeImpulse(
  group: NameGroup,
  centerX: number,
  lovePercent: number
): NameGroup {
  // Flee strength decreases as love increases
  const fleeScale = 1 - lovePercent * 0.7;
  const dirX = group.baseX < centerX ? -1 : 1; // flee away from center
  const dirY = Math.random() > 0.5 ? 1 : -1; // random vertical direction

  return {
    ...group,
    velocityX: group.velocityX + dirX * FLEE_IMPULSE_X * fleeScale,
    velocityY: group.velocityY + dirY * FLEE_IMPULSE_Y * fleeScale,
  };
}

/** Get next flee time */
export function getNextFleeTime(now: number): number {
  const interval =
    FLEE_INTERVAL_MIN + Math.random() * (FLEE_INTERVAL_MAX - FLEE_INTERVAL_MIN);
  return now + interval;
}

/** Converge animation: direct lerp from start to meet point */
export function convergeNames(
  group: NameGroup,
  meetX: number,
  meetY: number,
  progress: number // 0..1
): NameGroup {
  const eased = easeInOutCubic(progress);
  // Store the starting position on first call (progress ~0)
  // We lerp directly: startPos + (meetPos - startPos) * eased
  const newX = group.currentX + (meetX - group.currentX) * eased;
  const newY = group.currentY + (meetY - group.currentY) * eased;
  return {
    ...group,
    currentX: newX,
    currentY: newY,
    velocityX: 0,
    velocityY: 0,
  };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
