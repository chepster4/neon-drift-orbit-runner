// main.js — wires everything together: the fixed-step game loop, the
// state machine (title / playing / game over), pause and mute, and the
// deterministic screenshot mode (?shot=... draws one staged frame).
import { BOARD } from './config.js';
import { createWorld, startGame, stepWorld } from './world.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawGameOver } from './hud.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { isShotMode, buildShotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = BOARD.width;
canvas.height = BOARD.height;

const sound = new SoundBank();
const input = new Input(canvas);
input.onFirstGesture = () => sound.unlock();

const statusEl = document.getElementById('status');
function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

if (isShotMode()) {
  // Screenshot mode: one staged frame, no loop, no audio, no input.
  const world = buildShotWorld();
  drawScene(ctx, world);
  drawHud(ctx, world);
  if (world.state === 'gameover') drawGameOver(ctx, world);
  document.title = `NEON DRIFT — shot ${new URLSearchParams(window.location.search).get('shot')}`;
} else {
  const world = createWorld((Date.now() % 2147483647) || 1);
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // Global keys, in any state.
    if (input.wasPressed('KeyM')) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off' : 'Sound on');
    }
    if (input.wasPressed('KeyP') && world.state === 'playing') {
      world.paused = !world.paused;
      announce(world.paused ? 'Paused' : 'Resumed');
    }
    if (input.wasPressed('KeyR') && world.state === 'playing') {
      startGame(world);
      sound.start();
    }

    if (world.state === 'title') {
      world.time += dt;
      if (input.wasPressed('Enter', 'Space') || input.clickConsumed()) {
        startGame(world);
        sound.unlock();
        sound.start();
        announce('Game started. Ride the rings, eat the light, dodge the rock.');
      }
    } else if (world.state === 'playing') {
      stepWorld(world, input, dt, sound);
    } else if (world.state === 'gameover') {
      world.time += dt;
      if (input.wasPressed('Enter', 'Space') || input.clickConsumed()) {
        startGame(world);
        sound.start();
        announce('Game started. Ride the rings, eat the light, dodge the rock.');
      }
    }

    drawScene(ctx, world);
    drawHud(ctx, world);
    if (world.state === 'title') drawTitle(ctx, world);
    if (world.state === 'gameover') drawGameOver(ctx, world);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  announce('NEON DRIFT. Press Enter to start.');
  requestAnimationFrame(frame);
}
