// world.js — the whole game state and one fixed step of it.
// States: 'title' -> 'playing' -> 'gameover' -> (Enter/click) 'playing'.
// The step is pure logic; render.js draws whatever state it is given,
// so the screenshot scenes can build a world and draw it directly.
import { BOARD, CELL, COLORS, GAME, RINGS, SHIP } from './config.js';
import { makeRng, range } from './random.js';
import { createShip, shipPosition, updateShip, shipIsInvulnerable } from './player.js';
import { createAsteroid, updateAsteroids, spawnInterval, asteroidHitsShip, clearNearShip } from './enemies.js';
import { createCell, updateCells, cellHitsShip, cellValue } from './pickups.js';
import { waveForCells, waveBonus, maxAsteroidsForWave, targetCellsForWave } from './waves.js';
import { burst, floater, updateParticles } from './particles.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  // Deterministic starfield: 130 stars placed once, never re-rolled.
  const stars = Array.from({ length: 130 }, () => ({
    x: rng() * BOARD.width,
    y: rng() * BOARD.height,
    size: range(rng, 0.6, 2.2),
    twinkle: range(rng, 0, Math.PI * 2),
  }));
  return {
    seed,
    rng,
    stars,
    state: 'title',
    time: 0,
    score: 0,
    hiScore: loadBest(),
    lives: GAME.startLives,
    wave: 1,
    cellsCollected: 0,
    combo: 0,
    comboTimer: 0,
    ship: createShip(),
    asteroids: [],
    cells: [],
    particles: [],
    spawnTimer: 1.2,
    cellTimer: 0.4,
    shake: 0,
    flash: 0,
    deathReason: '',
    finalWave: 0,
    newBest: false,
    paused: false,
  };
}

function loadBest() {
  try {
    const v = Number(window.localStorage.getItem('neon-drift-best'));
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem('neon-drift-best', String(score));
  } catch {
    // Storage may be blocked on the hosted page; the best score is a
    // nicety, never a requirement.
  }
}

export function startGame(world) {
  world.state = 'playing';
  world.time = 0;
  world.score = 0;
  world.lives = GAME.startLives;
  world.wave = 1;
  world.cellsCollected = 0;
  world.combo = 0;
  world.comboTimer = 0;
  world.ship = createShip();
  world.asteroids = [];
  world.cells = [];
  world.particles = [];
  world.spawnTimer = 1.0;
  world.cellTimer = 0.2;
  world.shake = 0;
  world.flash = 0;
  world.deathReason = '';
  world.finalWave = 0;
  world.newBest = false;
  world.paused = false;
}

export function endGame(world, reason) {
  world.state = 'gameover';
  world.deathReason = reason;
  world.finalWave = world.wave;
  if (world.score > world.hiScore) {
    world.hiScore = world.score;
    world.newBest = true;
    saveBest(world.score);
  }
}

function onShipHit(world, shipPos, sound) {
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.shake = GAME.shakeOnHit;
  world.flash = 0.55;
  world.asteroids = clearNearShip(world.asteroids, shipPos, 260);
  burst(world.particles, shipPos.x, shipPos.y, COLORS.danger, 26, 260);
  burst(world.particles, shipPos.x, shipPos.y, COLORS.gold, 14, 180);
  if (sound) sound.hit();
  if (world.lives <= 0) {
    endGame(world, 'DESTROYED BY ASTEROID');
    if (sound) sound.gameOver();
  } else {
    world.ship.invulnUntil = world.time + SHIP.invulnSeconds;
  }
}

function onCellCollected(world, cell, shipPos, sound) {
  const base = cellValue(cell);
  world.combo = Math.min(world.combo + 1, GAME.maxCombo);
  world.comboTimer = GAME.comboWindow;
  const gained = base * world.combo;
  world.score += gained;
  world.cellsCollected += 1;
  const p = { x: shipPos.x, y: shipPos.y };
  burst(world.particles, p.x, p.y, COLORS.cell, 12, 150);
  floater(world.particles, p.x, p.y - 24, `+${gained}`, world.combo > 1 ? COLORS.gold : COLORS.cell);
  if (sound) sound.pickup(world.combo);
  const newWave = waveForCells(world.cellsCollected);
  if (newWave > world.wave) {
    world.wave = newWave;
    const bonus = waveBonus(newWave);
    world.score += bonus;
    floater(world.particles, BOARD.centerX, BOARD.centerY - 330, `WAVE ${newWave}  +${bonus}`, COLORS.gold);
    if (sound) sound.waveUp();
  }
}

// One fixed step while playing. `input` may be null in screenshot mode.
export function stepWorld(world, input, dt, sound) {
  if (world.state !== 'playing' || world.paused) return;
  world.time += dt;

  const shipPos = updateShip(world.ship, input, dt, world.time, () => {
    if (sound) sound.ringSwitch();
  });

  // Combo decays if the player stops collecting.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // Asteroid spawns, faster every wave.
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0 && world.asteroids.length < maxAsteroidsForWave(world.wave)) {
    world.asteroids.push(createAsteroid(world.rng, world.wave, world.time));
    world.spawnTimer = spawnInterval(world.wave) * range(world.rng, 0.75, 1.25);
  }
  world.asteroids = updateAsteroids(world.asteroids, dt);

  // Energy cells, kept topped up toward the wave's target.
  world.cellTimer -= dt;
  if (world.cellTimer <= 0 && world.cells.length < targetCellsForWave(world.wave)) {
    world.cells.push(createCell(world.rng, world.time, world.ship.angle, world.ship.ring));
    world.cellTimer = 0.7;
  }
  world.cells = updateCells(world.cells, dt, world.time);

  // Pickups first, so a cell and a rock on the same frame pays, not kills.
  for (let i = world.cells.length - 1; i >= 0; i--) {
    if (cellHitsShip(world.cells[i], shipPos)) {
      const cell = world.cells[i];
      world.cells.splice(i, 1);
      onCellCollected(world, cell, shipPos, sound);
    }
  }

  // Then collisions — skipped while the ship is flashing invulnerable.
  if (!shipIsInvulnerable(world.ship, world.time)) {
    for (const a of world.asteroids) {
      if (asteroidHitsShip(a, shipPos, SHIP.radius)) {
        onShipHit(world, shipPos, sound);
        break;
      }
    }
  }

  world.particles = updateParticles(world.particles, dt);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 42);
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 2.2);
}
