// waves.js — the difficulty curve. One wave is a set of energy cells:
// every CELL.cellsPerWave cells collected climbs one wave, and each wave
// spawns rocks faster, flies them faster, and pays a small wave bonus.
// The curve is readable: wave 1 is gentle, wave 5 is a storm.
import { CELL } from './config.js';

export function waveForCells(cellsCollected) {
  return Math.floor(cellsCollected / CELL.cellsPerWave) + 1;
}

// Bonus paid the moment a wave is reached, so climbing feels rewarding.
export function waveBonus(wave) {
  return wave * 100;
}

// How many rocks may be alive at once grows gently with the wave.
export function maxAsteroidsForWave(wave) {
  return Math.min(26, 8 + wave * 2);
}

// How many cells the board tries to keep around at this wave.
export function targetCellsForWave(wave) {
  return Math.min(9, 5 + Math.floor(wave / 2));
}
