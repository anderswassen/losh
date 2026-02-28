import type { NameGroup } from '../types';

/**
 * Check if point (px, py) hits any letter in the name group.
 * Accounts for both X and Y offset from drift/bobbing.
 * Returns the letter index or -1.
 */
export function hitTestName(
  group: NameGroup,
  px: number,
  py: number
): number {
  const offsetX = group.currentX - group.baseX;
  const offsetY = group.currentY - group.baseY;

  for (let i = 0; i < group.letters.length; i++) {
    const b = group.letters[i].bbox;
    const lx = b.x + offsetX;
    const ly = b.y + offsetY;
    if (px >= lx && px <= lx + b.w && py >= ly && py <= ly + b.h) {
      return i;
    }
  }
  return -1;
}
