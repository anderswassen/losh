import type { GameState, Particle, NameGroup } from '../types';
import {
  BG_COLOR,
  LETTER_FONT,
  COLOR_WHITE,
  COLOR_PINK,
  COLOR_RED,
  HITS_PER_LETTER_PINK,
  HITS_PER_LETTER_RED,
} from './constants';

/** Get color for a letter based on hit count */
function getLetterColor(hitCount: number): string {
  if (hitCount >= HITS_PER_LETTER_RED) return COLOR_RED;
  if (hitCount >= HITS_PER_LETTER_PINK) return COLOR_PINK;
  return COLOR_WHITE;
}

/** Draw a heart shape */
function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size / 2;
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(-s, -s * 0.5, -s, -s, 0, -s * 0.5);
  ctx.bezierCurveTo(s, -s, s, -s * 0.5, 0, s * 0.3);
  ctx.fill();
  ctx.restore();
}

/** Render name group letters with X and Y offsets */
function renderNameGroup(
  ctx: CanvasRenderingContext2D,
  group: NameGroup
) {
  ctx.font = LETTER_FONT;
  ctx.textBaseline = 'top';
  const offsetX = group.currentX - group.baseX;
  const offsetY = group.currentY - group.baseY;

  for (const letter of group.letters) {
    const color = getLetterColor(letter.hitCount);
    ctx.fillStyle = color;

    // Glow effect for hit letters
    if (letter.hitCount > 0) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 8 + letter.hitCount * 4;
    } else {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    ctx.fillText(
      letter.char,
      letter.bbox.x + offsetX,
      letter.bbox.y + offsetY
    );
  }
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

/** Render all particles */
function renderParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    if (p.type === 'heart') {
      drawHeart(ctx, p.x, p.y, p.size, p.color, alpha, p.rotation);
    } else {
      // Spark
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

/** Draw crosshair at position */
function drawCrosshair(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.strokeStyle = 'rgba(255, 105, 180, 0.7)';
  ctx.lineWidth = 2;
  const size = 15;

  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, size * 0.6, 0, Math.PI * 2);
  ctx.stroke();
}

/** Main render function */
export function render(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  canvasW: number,
  canvasH: number,
  mouseX: number,
  mouseY: number
) {
  // Clear with background
  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Screen flash overlay
  if (state.screenFlash > 0.01) {
    ctx.fillStyle = `rgba(255, 105, 180, ${state.screenFlash * 0.3})`;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  // Draw subtle background stars/dots
  drawBackgroundDots(ctx, canvasW, canvasH);

  // Render names
  if (state.phase !== 'finale') {
    renderNameGroup(ctx, state.viktor);
    renderNameGroup(ctx, state.eric);
  }

  // Render particles (not during finale — overlay handles it)
  if (state.phase !== 'finale') {
    renderParticles(ctx, state.particles);
  }

  // Crosshair (only during playing phase)
  if (state.phase === 'playing') {
    drawCrosshair(ctx, mouseX, mouseY);
  }
}

/** Draw subtle decorative background dots */
function drawBackgroundDots(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let i = 0; i < 50; i++) {
    const x = ((i * 137.5) % w);
    const y = ((i * 73.1) % h);
    const r = ((i * 3.7) % 3) + 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
