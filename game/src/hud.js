// hud.js — the arcade cabinet furniture, drawn on the canvas so the
// screenshots carry it: SCORE big at the top, LIVES as ship icons in a
// corner, the WAVE number, and a game-over screen with the final score.
// The title screen teaches the one rule in a single line.
import { BOARD, COLORS, TEXT } from './config.js';

function pad(n, width) {
  return String(Math.max(0, Math.floor(n))).padStart(width, '0');
}

function drawShipIcon(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = COLORS.ship;
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(-size * 0.65, -size * 0.6);
  ctx.lineTo(-size * 0.32, 0);
  ctx.lineTo(-size * 0.65, size * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, world) {
  const w = BOARD.width;
  ctx.textBaseline = 'alphabetic';

  // Top bar: a thin neon rule under the score line.
  ctx.strokeStyle = 'rgba(34, 230, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 74);
  ctx.lineTo(w - 24, 74);
  ctx.stroke();

  // LIVES, top-left, as ship icons plus a count.
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px "Courier New", monospace';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('LIVES', 28, 34);
  for (let i = 0; i < world.lives; i++) {
    drawShipIcon(ctx, 108 + i * 30, 28, 11);
  }
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('CREDITS 03', 28, 60);

  // SCORE, big and centred at the top — the first thing the eye finds.
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px "Courier New", monospace';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('SCORE', w / 2, 30);
  ctx.font = 'bold 46px "Courier New", monospace';
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(pad(world.score, 6), w / 2, 66);
  if (world.combo > 1) {
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(`COMBO x${world.combo}`, w / 2, 96);
  }

  // WAVE and best score, top-right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 17px "Courier New", monospace';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('HI-SCORE', w - 28, 34);
  ctx.font = 'bold 24px "Courier New", monospace';
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(pad(Math.max(world.hiScore, world.score), 6), w - 28, 60);
  ctx.font = 'bold 30px "Courier New", monospace';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`WAVE ${pad(world.wave, 2)}`, w - 28, 100);

  // Bottom hint while playing: the one rule, in one line.
  if (world.state === 'playing') {
    ctx.textAlign = 'center';
    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText('◀ ▶ steer   ▲ ▼ change ring   inner ring pays x3   P pause   M mute', w / 2, BOARD.height - 18);
  }
  if (world.paused) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px "Courier New", monospace';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText('PAUSED', w / 2, BOARD.height / 2);
  }
}

export function drawTitle(ctx, world) {
  const w = BOARD.width;
  const h = BOARD.height;
  ctx.fillStyle = 'rgba(4, 4, 26, 0.55)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.shipGlow;
  ctx.font = 'bold 84px "Arial Black", Arial, sans-serif';
  ctx.shadowColor = COLORS.shipGlow;
  ctx.shadowBlur = 26;
  ctx.fillText(TEXT.title, w / 2, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 34px "Courier New", monospace';
  ctx.fillText(TEXT.subtitle, w / 2, 300);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText(TEXT.tagline, w / 2, 360);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '18px "Courier New", monospace';
  ctx.fillText('Ride the rings around the reactor. Eat the light, dodge the rock.', w / 2, 396);
  ctx.fillText('Inner ring pays x3 — the closer to the core, the richer and the riskier.', w / 2, 424);
  ctx.fillText('Every 20 cells: next wave, faster rocks. 3 lives. No mercy.', w / 2, 452);
  const blink = Math.floor(world.time * 1.6) % 2 === 0;
  if (blink) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillText('PRESS ENTER OR CLICK TO START', w / 2, 540);
  }
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '16px "Courier New", monospace';
  ctx.fillText('◀ ▶ / A D steer    ▲ ▼ / W S change ring    mouse steers too    P pause    M mute', w / 2, 596);
  if (world.hiScore > 0) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(`BEST SCORE ${pad(world.hiScore, 6)}`, w / 2, 640);
  }
}

export function drawGameOver(ctx, world) {
  const w = BOARD.width;
  const h = BOARD.height;
  ctx.fillStyle = 'rgba(10, 2, 12, 0.72)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 76px "Arial Black", Arial, sans-serif';
  ctx.shadowColor = COLORS.danger;
  ctx.shadowBlur = 24;
  ctx.fillText('GAME OVER', w / 2, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText(world.deathReason || 'DESTROYED BY ASTEROID', w / 2, 296);
  // The final score, big — the number the run is remembered by.
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText('FINAL SCORE', w / 2, 372);
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 72px "Courier New", monospace';
  ctx.fillText(pad(world.score, 6), w / 2, 448);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 26px "Courier New", monospace';
  ctx.fillText(`WAVE REACHED ${pad(world.finalWave || world.wave, 2)}    •    CELLS ${pad(world.cellsCollected, 3)}`, w / 2, 512);
  if (world.newBest) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillText('★ NEW BEST SCORE ★', w / 2, 556);
  } else if (world.hiScore > 0) {
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '20px "Courier New", monospace';
    ctx.fillText(`BEST ${pad(world.hiScore, 6)}`, w / 2, 556);
  }
  const blink = Math.floor(world.time * 1.6) % 2 === 0;
  if (blink) {
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillText('PRESS ENTER TO FLY AGAIN', w / 2, 640);
  }
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '16px "Courier New", monospace';
  ctx.fillText('NEON DRIFT — ORBIT RUNNER', w / 2, 700);
}
