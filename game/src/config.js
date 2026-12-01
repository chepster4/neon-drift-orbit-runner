// config.js — every tuning number and colour of NEON DRIFT in one place.
// The game board is a fixed 1280x800 logical canvas; CSS letterboxes it.
export const BOARD = { width: 1280, height: 800, centerX: 640, centerY: 400 };

// Three orbit rings around the reactor core. The inner ring pays the most
// because flying close to the core is where the asteroids cross thickest.
export const RINGS = [
  { radius: 132, cellValue: 30, name: 'INNER' },
  { radius: 212, cellValue: 20, name: 'MID' },
  { radius: 292, cellValue: 10, name: 'OUTER' },
];

export const SHIP = {
  radius: 15, // collision radius of the ship
  baseOrbitSpeed: 1.05, // rad/s, the ship never stops drifting around the core
  steerAccel: 3.4, // rad/s^2 added while steering left/right
  maxOrbitSpeed: 3.6, // rad/s clamp
  ringSwitchTime: 0.22, // seconds to slide between rings
  invulnSeconds: 2.5, // flashing grace period after a hit
};

export const ASTEROID = {
  minRadius: 13,
  maxRadius: 34,
  baseSpeed: 85, // px/s at wave 1
  speedPerWave: 14,
  baseSpawnInterval: 1.8, // seconds between spawns at wave 1
  spawnStepPerWave: 0.11, // interval shrinks this much per wave
  minSpawnInterval: 0.42,
  maxAlive: 26,
};

export const CELL = {
  radius: 11,
  lifetime: 14, // seconds before a cell fades away
  blinkAfter: 10, // seconds after which it starts blinking
  maxAlive: 9,
  cellsPerWave: 20, // cells collected to climb one wave
};

export const GAME = {
  startLives: 3,
  comboWindow: 4.0, // seconds to keep the combo alive between pickups
  maxCombo: 8, // combo multiplier caps at x8
  shakeOnHit: 14, // px of screen shake when the ship is hit
  shakeOnPickup: 0,
};

// Neon palette: deep space, cyan energy, magenta danger, amber core.
export const COLORS = {
  spaceTop: '#04041a',
  spaceBottom: '#0a0626',
  star: '#cdd7ff',
  ringInner: '#ff2e88',
  ringMid: '#22e6ff',
  ringOuter: '#3a5bff',
  core: '#ffb300',
  coreGlow: '#ff6a00',
  cell: '#37ffd2',
  asteroid: '#b8a6c9',
  asteroidDark: '#6f5a86',
  ship: '#ffffff',
  shipGlow: '#22e6ff',
  hudText: '#eaf6ff',
  hudDim: '#8fa8c8',
  danger: '#ff3355',
  gold: '#ffd94a',
};

export const TEXT = {
  title: 'NEON DRIFT',
  subtitle: 'ORBIT RUNNER',
  tagline: 'One rule: ride the rings, eat the light, dodge the rock.',
};
