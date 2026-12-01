// pickups.js — energy cells. They appear on a ring, drift slowly along
// it, and fade after a while. Flying through one banks its value times
// the combo; the inner ring pays triple the outer, so the score rewards
// flying where the rocks are thickest.
import { BOARD, CELL, RINGS } from './config.js';
import { range, randomAngle } from './random.js';

export function createCell(rng, time, avoidAngle, avoidRing) {
  // Never spawn on top of the ship: keep a clear arc around it.
  let ring = Math.floor(rng() * RINGS.length);
  let angle = randomAngle(rng);
  for (let tries = 0; tries < 6; tries++) {
    const sameRing = ring === avoidRing;
    const near = Math.abs(((angle - avoidAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.7;
    if (!(sameRing && near)) break;
    ring = Math.floor(rng() * RINGS.length);
    angle = randomAngle(rng);
  }
  return {
    ring,
    angle,
    drift: range(rng, -0.12, 0.12), // slow drift along the ring, rad/s
    bornAt: time,
    pulse: range(rng, 0, Math.PI * 2), // per-cell shimmer phase
  };
}

export function cellPosition(cell) {
  const r = RINGS[cell.ring].radius;
  return {
    x: BOARD.centerX + Math.cos(cell.angle) * r,
    y: BOARD.centerY + Math.sin(cell.angle) * r,
  };
}

export function cellValue(cell) {
  return RINGS[cell.ring].cellValue;
}

export function updateCells(cells, dt, time) {
  for (const c of cells) c.angle += c.drift * dt;
  return cells.filter((c) => time - c.bornAt < CELL.lifetime);
}

// A cell blinks in its last seconds so the player reads that it is leaving.
export function cellIsBlinking(cell, time) {
  if (time - cell.bornAt < CELL.blinkAfter) return false;
  return Math.floor((time - cell.bornAt) * 6) % 2 === 0;
}

export function cellHitsShip(cell, shipPos) {
  const p = cellPosition(cell);
  const dx = p.x - shipPos.x;
  const dy = p.y - shipPos.y;
  const hitDist = CELL.radius + 16;
  return dx * dx + dy * dy < hitDist * hitDist;
}
