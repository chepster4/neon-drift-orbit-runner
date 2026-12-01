// enemies.js — asteroids. They spawn just off-screen, aim at a point
// near the reactor core with a random spread, and fly straight through
// the rings, so the player reads their line and gets out of the way.
// A hit costs a life, clears the rocks near the ship, and the ship gets
// a short flashing grace period. Every death names its cause.
import { ASTEROID, BOARD } from './config.js';
import { range, randomAngle } from './random.js';

export function createAsteroid(rng, wave, time) {
  // Pick an entry edge and a target near the core; the line between them
  // is the rock's path, so its threat is readable at a glance.
  const edge = Math.floor(rng() * 4);
  const margin = 60;
  let x, y;
  if (edge === 0) { x = range(rng, -margin, BOARD.width + margin); y = -margin; }
  else if (edge === 1) { x = BOARD.width + margin; y = range(rng, -margin, BOARD.height + margin); }
  else if (edge === 2) { x = range(rng, -margin, BOARD.width + margin); y = BOARD.height + margin; }
  else { x = -margin; y = range(rng, -margin, BOARD.height + margin); }
  const targetX = BOARD.centerX + range(rng, -160, 160);
  const targetY = BOARD.centerY + range(rng, -160, 160);
  const dx = targetX - x;
  const dy = targetY - y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = ASTEROID.baseSpeed + wave * ASTEROID.speedPerWave + range(rng, -25, 55);
  const radius = range(rng, ASTEROID.minRadius, ASTEROID.maxRadius);
  return {
    x, y,
    vx: (dx / dist) * speed,
    vy: (dy / dist) * speed,
    radius,
    spin: range(rng, -2.2, 2.2),
    angle: randomAngle(rng),
    // Jagged outline, fixed at spawn so the rock keeps its shape.
    bumps: Array.from({ length: 9 }, () => range(rng, 0.72, 1.18)),
    bornAt: time,
  };
}

export function spawnInterval(wave) {
  return Math.max(
    ASTEROID.minSpawnInterval,
    ASTEROID.baseSpawnInterval - (wave - 1) * ASTEROID.spawnStepPerWave,
  );
}

export function updateAsteroids(asteroids, dt) {
  for (const a of asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.angle += a.spin * dt;
  }
  // Drop rocks that flew far past the board.
  return asteroids.filter(
    (a) => a.x > -140 && a.x < BOARD.width + 140 && a.y > -140 && a.y < BOARD.height + 140,
  );
}

// True when this rock touches the ship; the caller decides the cost.
export function asteroidHitsShip(a, shipPos, shipRadius) {
  const dx = a.x - shipPos.x;
  const dy = a.y - shipPos.y;
  const hitDist = a.radius * 0.82 + shipRadius * 0.8;
  return dx * dx + dy * dy < hitDist * hitDist;
}

// After a hit, clear the rocks crowding the ship so the next second is fair.
export function clearNearShip(asteroids, shipPos, clearRadius) {
  return asteroids.filter((a) => {
    const dx = a.x - shipPos.x;
    const dy = a.y - shipPos.y;
    return dx * dx + dy * dy > clearRadius * clearRadius;
  });
}
