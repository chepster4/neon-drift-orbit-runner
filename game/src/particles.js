// particles.js — short-lived sparks: pickup bursts, explosion debris,
// and floating score text. Purely visual; nothing here affects play.
import { range } from './random.js';

export function burst(particles, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = range(Math.random, speed * 0.3, speed);
    particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: range(Math.random, 0.35, 0.8),
      maxLife: 0.8,
      size: range(Math.random, 1.5, 4),
      color,
    });
  }
}

export function floater(particles, x, y, text, color) {
  particles.push({ x, y, vx: 0, vy: -42, life: 1.1, maxLife: 1.1, text, color, size: 0 });
}

export function updateParticles(particles, dt) {
  for (const p of particles) {
    p.x += (p.vx || 0) * dt;
    p.y += (p.vy || 0) * dt;
    if (p.vx) { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; }
    p.life -= dt;
  }
  return particles.filter((p) => p.life > 0);
}
