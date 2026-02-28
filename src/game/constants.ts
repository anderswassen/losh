// Names
export const LEFT_NAME = 'VIKTOR';
export const RIGHT_NAME = 'ERIC';

// Canvas
export const BG_COLOR = '#1a0a2e'; // dark purple
export const FONT_SIZE = 72;
export const LETTER_FONT = `bold ${FONT_SIZE}px 'Segoe UI', Arial, sans-serif`;
export const LETTER_SPACING = 8;

// Hit colors
export const COLOR_WHITE = '#ffffff';
export const COLOR_PINK = '#ff69b4';
export const COLOR_RED = '#ff1744';
export const COLOR_HOT_PINK = '#ff006e';

// Hits needed
export const MAX_HITS = 30;
export const HITS_PER_LETTER_PINK = 1;
export const HITS_PER_LETTER_RED = 2;

// Physics - horizontal
export const SPRING_STIFFNESS = 0.001;
export const SPRING_DAMPING = 0.96;
export const MAX_DRIFT_FRACTION = 0.35; // names close ~35% of gap during play (just visual, not enough to touch)

// Physics - vertical bobbing
export const BOB_AMPLITUDE = 80; // max vertical wander in px
export const BOB_SPRING = 0.0003;
export const BOB_DAMPING = 0.97;
export const BOB_RANDOM_IMPULSE = 0.8;

// Flee
export const FLEE_IMPULSE_X = 3.5;
export const FLEE_IMPULSE_Y = 3.5;
export const FLEE_INTERVAL_MIN = 1500; // ms
export const FLEE_INTERVAL_MAX = 3500; // ms

// Converge (when love meter fills, names rush together)
export const CONVERGE_DURATION = 1500; // ms

// Particles
export const HEARTS_PER_HIT = 5;
export const HEART_COLORS = ['#ff69b4', '#ff1744', '#ff006e', '#e91e63', '#f50057'];
export const PARTICLE_GRAVITY = -0.02; // float upward
export const PARTICLE_LIFE = 80; // frames

// Screen flash
export const FLASH_DECAY = 0.92;

// Finale
export const FINALE_HEART_COUNT = 60;

// Audio
export const SHOOT_VOLUME = 0.3;
export const HEART_POP_VOLUME = 0.5;
export const KISS_VOLUME = 0.7;
