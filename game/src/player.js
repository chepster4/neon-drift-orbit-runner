// player.js — the ship. It never stops orbiting the reactor core; the
// player only steers how fast it goes around, and which ring it rides.
// Left / A brakes the orbit, Right / D speeds it up; Up / W dives one
// ring toward the core, Down / S climbs one ring out. The mouse steers
// the same way: pointer left/right of the ship pushes the orbit, a click
// above the core dives in, below it climbs out.
import { BOARD, RINGS, SHIP } from './config.js';
import { angleDelta, clamp, lerp } from './random.js';

export function createShip() {
  return {
    ring: 1, // index into RINGS; starts on the middle ring
    angle: -Math.PI / 2, // start at the top of the orbit
    orbitSpeed: SHIP.baseOrbitSpeed,
    radius: RINGS[1].radius, // eases toward the target ring's radius
    radiusFrom: RINGS[1].radius,
    radiusTo: RINGS[1].radius,
    ringTimer: 0,
    invulnUntil: 0,
    trail: [], // recent positions for the engine glow trail
  };
}

export function shipPosition(ship) {
  return {
    x: BOARD.centerX + Math.cos(ship.angle) * ship.radius,
    y: BOARD.centerY + Math.sin(ship.angle) * ship.radius,
  };
}

export function switchRing(ship, dir, now) {
  const next = clamp(ship.ring + dir, 0, RINGS.length - 1);
  if (next === ship.ring) return false;
  ship.ring = next;
  ship.radiusFrom = ship.radius;
  ship.radiusTo = RINGS[next].radius;
  ship.ringTimer = 0;
  return true;
}

export function updateShip(ship, input, dt, now, onRingSwitch) {
  // Steering: keys win; the mouse pushes the orbit when it is held down
  // or simply moved far from the ship's angle.
  let steer = 0;
  if (input.held('ArrowLeft', 'KeyA')) steer -= 1;
  if (input.held('ArrowRight', 'KeyD')) steer += 1;
  if (steer === 0 && input.mouseDown) {
    const pos = shipPosition(ship);
    const dx = input.mouseX - pos.x;
    steer = clamp(dx / 160, -1, 1);
  }
  ship.orbitSpeed = clamp(
    ship.orbitSpeed + steer * SHIP.steerAccel * dt,
    -SHIP.maxOrbitSpeed,
    SHIP.maxOrbitSpeed,
  );
  // No steering: drift back toward the base orbit speed.
  if (steer === 0) {
    const base = SHIP.baseOrbitSpeed;
    ship.orbitSpeed += clamp(base - ship.orbitSpeed, -1.6 * dt, 1.6 * dt);
  }
  ship.angle += ship.orbitSpeed * dt;

  // Ring switching by key, with a short slide between rings.
  if (input.wasPressed('ArrowUp', 'KeyW')) {
    if (switchRing(ship, -1, now) && onRingSwitch) onRingSwitch();
  }
  if (input.wasPressed('ArrowDown', 'KeyS')) {
    if (switchRing(ship, 1, now) && onRingSwitch) onRingSwitch();
  }
  if (input.clickConsumed()) {
    const dir = input.mouseY < BOARD.centerY ? -1 : 1;
    if (switchRing(ship, dir, now) && onRingSwitch) onRingSwitch();
  }
  if (ship.ringTimer < SHIP.ringSwitchTime) {
    ship.ringTimer = Math.min(SHIP.ringSwitchTime, ship.ringTimer + dt);
    const t = ship.ringTimer / SHIP.ringSwitchTime;
    const eased = t * t * (3 - 2 * t);
    ship.radius = lerp(ship.radiusFrom, ship.radiusTo, eased);
  } else {
    ship.radius = RINGS[ship.ring].radius;
  }

  // Engine trail: keep the last few positions, fade them in render.
  const pos = shipPosition(ship);
  ship.trail.unshift({ x: pos.x, y: pos.y, life: 1 });
  if (ship.trail.length > 14) ship.trail.pop();
  for (const p of ship.trail) p.life -= dt * 3.2;
  ship.trail = ship.trail.filter((p) => p.life > 0);
  return pos;
}

export function shipIsInvulnerable(ship, now) {
  return now < ship.invulnUntil;
}
