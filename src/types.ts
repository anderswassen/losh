export interface Vec2 {
  x: number;
  y: number;
}

export interface LetterState {
  char: string;
  hitCount: number; // 0 = white, 1 = pink, 2+ = red
  bbox: { x: number; y: number; w: number; h: number };
}

export interface NameGroup {
  name: string;
  letters: LetterState[];
  totalWidth: number;
  baseX: number; // original x position
  baseY: number; // original y position
  currentX: number; // current x after drift/flee
  currentY: number; // current y after bobbing/flee
  velocityX: number;
  velocityY: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  type: 'heart' | 'spark';
  color: string;
  rotation: number;
  rotationSpeed: number;
}

export interface GameState {
  phase: 'playing' | 'converging' | 'finale';
  leftName: string;
  rightName: string;
  viktor: NameGroup;
  eric: NameGroup;
  particles: Particle[];
  totalHits: number;
  maxHits: number;
  lovePercent: number; // 0..1
  screenFlash: number; // 0..1, decays
  nextFleeTime: number; // ms timestamp for next flee impulse
  convergeStartTime: number;
}

export type GameAction =
  | { type: 'HIT_LETTER'; name: 'viktor' | 'eric'; letterIndex: number }
  | { type: 'TICK'; dt: number; now: number; canvasW: number; canvasH: number }
  | { type: 'START_CONVERGE' }
  | { type: 'START_FINALE' }
  | { type: 'RESET'; canvasW: number; canvasH: number; leftName: string; rightName: string };
