// render.js — draws the whole scene on the canvas: starfield, reactor
// core, orbit rings, energy cells, asteroids, the ship, particles.
// Everything is vector-drawn (no image files), so the game is one small
// folder of code and the screenshots are renders of this file.
import { BOARD, COLORS, RINGS, SHIP } from './config.js';
import { cellPosition, cellIsBlinking } from './pickups.js';
import { shipPosition, shipIsInvulnerable } from './player.js';

export function drawScene(ctx, world) {
  const w = BOARD.width;
  const h = BOARD.height;

  // Deep-space backdrop with a slow vertical gradient.
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, COLORS.spaceTop);
  bg.addColorStop(1, COLORS.spaceBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Screen shake after a hit: translate everything a few pixels.
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }

  drawStars(ctx, world);
  drawRings(ctx, world);
  drawCore(ctx, world);
  drawCells(ctx, world);
  drawAsteroids(ctx, world);
  if (world.state !== 'gameover') drawShip(ctx, world);
  drawParticles(ctx, world);
  ctx.restore();

  // Red flash on a hit, drawn unshaken over the scene.
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 51, 85, ${world.flash * 0.28})`;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawStars(ctx, world) {
  for (const s of world.stars) {
    const tw = 0.55 + 0.45 * Math.sin(world.time * 1.7 + s.twinkle);
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = COLORS.star;
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawRings(ctx, world) {
  const ringColors = [COLORS.ringInner, COLORS.ringMid, COLORS.ringOuter];
  RINGS.forEach((ring, i) => {
    ctx.beginPath();
    ctx.arc(BOARD.centerX, BOARD.centerY, ring.radius, 0, Math.PI * 2);
    ctx.strokeStyle = ringColors[i];
    ctx.globalAlpha = world.ship && world.ship.ring === i ? 0.85 : 0.28;
    ctx.lineWidth = world.ship && world.ship.ring === i ? 2.5 : 1.5;
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
  // Ring value labels, small, so the risk/reward is visible on the board.
  ctx.font = 'bold 15px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const labels = ['x3 INNER', 'x2 MID', 'x1 OUTER'];
  RINGS.forEach((ring, i) => {
    ctx.fillStyle = ringColors[i];
    ctx.globalAlpha = 0.75;
    ctx.fillText(labels[i], BOARD.centerX + ring.radius + 8, BOARD.centerY - 6);
  });
  ctx.globalAlpha = 1;
}

function drawCore(ctx, world) {
  const cx = BOARD.centerX;
  const cy = BOARD.centerY;
  const pulse = 1 + 0.08 * Math.sin(world.time * 3.2);
  const r = 46 * pulse;
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 2.6);
  glow.addColorStop(0, 'rgba(255, 179, 0, 0.55)');
  glow.addColorStop(0.45, 'rgba(255, 106, 0, 0.22)');
  glow.addColorStop(1, 'rgba(255, 106, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  // The core itself: amber disc, hot ring, bright centre.
  ctx.fillStyle = COLORS.core;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.coreGlow;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7a2d00';
  ctx.fillText('CORE', cx, cy + 1);
}

function drawCells(ctx, world) {
  for (const cell of world.cells) {
    if (cellIsBlinking(cell, world.time)) continue;
    const p = cellPosition(cell);
    const shimmer = 1 + 0.18 * Math.sin(world.time * 5 + cell.pulse);
    const r = 11 * shimmer;
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 2.4);
    glow.addColorStop(0, 'rgba(55, 255, 210, 0.6)');
    glow.addColorStop(1, 'rgba(55, 255, 210, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Diamond cell with a bright centre dot.
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.PI / 4 + Math.sin(world.time * 2 + cell.pulse) * 0.25);
    ctx.fillStyle = COLORS.cell;
    ctx.fillRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
    ctx.fillStyle = '#eafffa';
    ctx.fillRect(-r * 0.3, -r * 0.3, r * 0.6, r * 0.6);
    ctx.restore();
  }
}

function drawAsteroids(ctx, world) {
  for (const a of world.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.beginPath();
    for (let i = 0; i < a.bumps.length; i++) {
      const ang = (i / a.bumps.length) * Math.PI * 2;
      const rr = a.radius * a.bumps[i];
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = COLORS.asteroidDark;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = COLORS.asteroid;
    ctx.stroke();
    // Crater dots so the rock reads as a rock, not a blob.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(-a.radius * 0.3, -a.radius * 0.15, a.radius * 0.2, 0, Math.PI * 2);
    ctx.arc(a.radius * 0.35, a.radius * 0.3, a.radius * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawShip(ctx, world) {
  const ship = world.ship;
  const pos = shipPosition(ship);
  const blink = shipIsInvulnerable(ship, world.time) && Math.floor(world.time * 10) % 2 === 0;
  if (blink) return; // invulnerability flashing

  // Engine trail: fading cyan dots behind the ship.
  for (const p of ship.trail) {
    ctx.globalAlpha = Math.max(0, p.life) * 0.7;
    ctx.fillStyle = COLORS.shipGlow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5 * p.life + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The ship points along its orbit: tangent to the ring.
  const tangent = ship.angle + (ship.orbitSpeed >= 0 ? Math.PI / 2 : -Math.PI / 2);
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(tangent);
  ctx.shadowColor = COLORS.shipGlow;
  ctx.shadowBlur = 14;
  ctx.fillStyle = COLORS.ship;
  ctx.beginPath();
  ctx.moveTo(19, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.danger;
  ctx.beginPath();
  ctx.arc(2, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Combo badge floating above the ship while a streak is hot.
  if (world.combo > 1) {
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(`x${world.combo}`, pos.x, pos.y - 26);
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    if (p.text) {
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 22px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    } else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
