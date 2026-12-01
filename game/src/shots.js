// shots.js — deterministic staged scenes for the screenshots.
// ?shot=start|risk|wave|end&seed=N builds a fixed world (no live play),
// places the ship, cells and rocks by hand, and draws one frame. The
// scenes use the same world/render/hud code as the real game, so each
// screenshot is a true render of the game's own code.
import { BOARD, COLORS } from './config.js';
import { createWorld, startGame, endGame } from './world.js';
import { createAsteroid } from './enemies.js';
import { createCell } from './pickups.js';
import { range } from './random.js';

export function isShotMode() {
  return new URLSearchParams(window.location.search).has('shot');
}

function placeRock(world, x, y, radius, angle) {
  const rock = createAsteroid(world.rng, world.wave, world.time);
  rock.x = x;
  rock.y = y;
  rock.vx = range(world.rng, -40, 40);
  rock.vy = range(world.rng, 20, 60);
  rock.radius = radius;
  rock.angle = angle;
  world.asteroids.push(rock);
}

function placeCell(world, ring, angle) {
  const cell = createCell(world.rng, world.time, 99, -1);
  cell.ring = ring;
  cell.angle = angle;
  cell.bornAt = world.time;
  world.cells.push(cell);
}

// The cover: a busy first wave — ship mid-ring, cells ahead, rocks closing.
function stageStart(world) {
  startGame(world);
  world.time = 14.5;
  world.score = 1250;
  world.cellsCollected = 9;
  world.combo = 2;
  world.comboTimer = 3.2;
  world.ship.angle = -1.15;
  world.ship.ring = 1;
  world.ship.radius = 212;
  world.ship.orbitSpeed = 1.9;
  placeCell(world, 1, -0.55);
  placeCell(world, 1, -0.85);
  placeCell(world, 0, -1.5);
  placeCell(world, 2, -0.3);
  placeCell(world, 0, -2.2);
  placeCell(world, 2, -1.9);
  placeRock(world, 760, 250, 26, 0.4);
  placeRock(world, 520, 640, 30, 1.2);
  placeRock(world, 900, 520, 18, 2.0);
  placeRock(world, 430, 300, 15, 0.7);
  placeRock(world, 1010, 330, 22, 1.9);
}

// The risk shot: the ship dives to the inner ring by the core, combo x4,
// a rock breathing down its neck — the score pays for the danger.
function stageRisk(world) {
  startGame(world);
  world.time = 48.2;
  world.score = 4860;
  world.cellsCollected = 27;
  world.wave = 2;
  world.combo = 4;
  world.comboTimer = 3.8;
  world.ship.angle = -0.35;
  world.ship.ring = 0;
  world.ship.radius = 132;
  world.ship.orbitSpeed = 2.6;
  placeCell(world, 0, 0.25);
  placeCell(world, 0, -0.05);
  placeCell(world, 0, 0.75);
  placeCell(world, 1, 0.9);
  placeCell(world, 2, -1.2);
  placeRock(world, 800, 470, 32, 0.9);
  placeRock(world, 640, 640, 24, 1.5);
  placeRock(world, 980, 250, 16, 2.2);
  placeRock(world, 420, 560, 20, 0.3);
  placeRock(world, 300, 240, 14, 1.1);
}

// A later wave: the board is crowded, two lives left, the storm is on.
function stageWave(world) {
  startGame(world);
  world.time = 132.7;
  world.score = 12480;
  world.cellsCollected = 96;
  world.wave = 5;
  world.lives = 2;
  world.combo = 3;
  world.comboTimer = 2.6;
  world.ship.angle = 2.35;
  world.ship.ring = 2;
  world.ship.radius = 292;
  world.ship.orbitSpeed = 2.2;
  placeCell(world, 2, 2.9);
  placeCell(world, 1, 2.6);
  placeCell(world, 0, 3.4);
  placeCell(world, 2, 1.7);
  placeCell(world, 1, 1.4);
  placeCell(world, 0, 2.0);
  placeRock(world, 420, 180, 28, 0.6);
  placeRock(world, 880, 620, 34, 1.8);
  placeRock(world, 760, 140, 20, 2.4);
  placeRock(world, 300, 520, 16, 0.9);
  placeRock(world, 1050, 430, 24, 1.2);
  placeRock(world, 560, 700, 18, 2.8);
  placeRock(world, 1120, 210, 15, 0.5);
  placeRock(world, 220, 330, 22, 1.6);
}

// The end: game over with the final score and the wave reached.
function stageEnd(world) {
  startGame(world);
  world.time = 210.4;
  world.score = 18760;
  world.cellsCollected = 131;
  world.wave = 6;
  world.lives = 0;
  world.hiScore = 18760;
  endGame(world, 'DESTROYED BY ASTEROID');
  world.newBest = true;
  world.time = 212.9; // blink phase: "PRESS ENTER" visible
  placeRock(world, 700, 300, 26, 0.4);
  placeRock(world, 520, 600, 20, 1.2);
}

const STAGES = { start: stageStart, risk: stageRisk, wave: stageWave, end: stageEnd };

export function buildShotWorld() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot') || 'start';
  const seed = Number(params.get('seed') || '1') || 1;
  const world = createWorld(seed * 7919 + 13);
  const stage = STAGES[name] || STAGES.start;
  stage(world);
  return world;
}
