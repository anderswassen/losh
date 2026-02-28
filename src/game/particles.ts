import type { Particle } from '../types';
import {
  HEARTS_PER_HIT,
  HEART_COLORS,
  PARTICLE_GRAVITY,
  PARTICLE_LIFE,
  FINALE_HEART_COUNT,
} from './constants';

/** Create heart particles at a position (on letter hit) */
export function createHeartBurst(x: number, y: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < HEARTS_PER_HIT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 2.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5, // bias upward
      life: PARTICLE_LIFE,
      maxLife: PARTICLE_LIFE,
      size: 28 + Math.random() * 24,
      type: 'heart',
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
    });
  }
  return particles;
}

/** Create a big heart explosion for the finale */
export function createFinaleExplosion(x: number, y: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < FINALE_HEART_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: PARTICLE_LIFE * 1.5,
      maxLife: PARTICLE_LIFE * 1.5,
      size: 14 + Math.random() * 20,
      type: 'heart',
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.15,
    });
  }
  return particles;
}

/** Update all particles: move, apply gravity, decrease life */
export function updateParticles(particles: Particle[]): Particle[] {
  return particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + PARTICLE_GRAVITY, // float up
      vx: p.vx * 0.99,
      life: p.life - 1,
      rotation: p.rotation + p.rotationSpeed,
    }))
    .filter((p) => p.life > 0);
}
