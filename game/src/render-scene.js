import { ARENA, COLORS, VIEW } from './constants.js';
import { getMultiplier } from './game-state.js';

function drawBackground(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#071a3d');
  gradient.addColorStop(0.48, '#071026');
  gradient.addColorStop(1, '#12082e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.save();
  ctx.globalAlpha = 0.5;
  drawAurora(ctx, state.time, 120, COLORS.teal, 0.16);
  drawAurora(ctx, state.time + 2.4, 190, COLORS.cyan, 0.12);
  drawAurora(ctx, state.time + 4.1, 270, COLORS.violet, 0.1);
  ctx.restore();

  for (const star of state.stars) {
    const alpha = 0.35 + 0.35 * Math.sin(state.time * 2 + star.twinkle);
    ctx.globalAlpha = Math.max(0.12, alpha);
    ctx.fillStyle = '#dff7ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(103, 247, 255, 0.34)';
  ctx.lineWidth = 3;
  ctx.strokeRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let x = ARENA.left + 80; x < ARENA.right; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, ARENA.top);
    ctx.lineTo(x, ARENA.bottom);
    ctx.stroke();
  }
  for (let y = ARENA.top + 80; y < ARENA.bottom; y += 80) {
    ctx.beginPath();
    ctx.moveTo(ARENA.left, y);
    ctx.lineTo(ARENA.right, y);
    ctx.stroke();
  }
}

function drawAurora(ctx, time, baseY, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-40, baseY + Math.sin(time * 0.7) * 18);
  for (let x = 0; x <= VIEW.width + 80; x += 80) {
    const y = baseY + Math.sin(time * 0.8 + x * 0.008) * 34;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width + 40, baseY + 86);
  ctx.lineTo(-40, baseY + 86);
  ctx.closePath();
  ctx.fill();
}

function drawMote(ctx, mote, time) {
  const pulse = 1 + Math.sin(time * 5 + mote.pulse) * 0.12;
  ctx.save();
  ctx.translate(mote.x, mote.y);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = 18;
  ctx.fillStyle = COLORS.cyan;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(12, 0);
  ctx.lineTo(0, 16);
  ctx.lineTo(-12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShard(ctx, shard) {
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.rot);
  ctx.shadowColor = COLORS.magenta;
  ctx.shadowBlur = 16;
  ctx.fillStyle = shard.hp > 1 ? '#d633ff' : COLORS.magenta;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const radius = i % 2 === 0 ? shard.r : shard.r * 0.58;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff0fb';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(4, shard.r * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBolt(ctx, bolt) {
  const tailX = bolt.x - bolt.vx * 0.035;
  const tailY = bolt.y - bolt.vy * 0.035;
  ctx.save();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(bolt.x, bolt.y);
  ctx.stroke();
  ctx.restore();
}

function drawShipShape(ctx, scale = 1) {
  ctx.scale(scale, scale);
  ctx.fillStyle = COLORS.cyan;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(-16, -15);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-16, 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.teal;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-22, -18);
  ctx.lineTo(-13, 0);
  ctx.lineTo(-22, 18);
  ctx.lineTo(-8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(4, 0, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(ctx, state) {
  const player = state.player;
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  if (player.invuln > 0 && Math.floor(state.time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-34 - Math.sin(state.time * 22) * 4, -6);
  ctx.lineTo(-34 - Math.cos(state.time * 19) * 4, 6);
  ctx.closePath();
  ctx.fill();
  drawShipShape(ctx, 1);
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const particle of state.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, state) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const floater of state.floaters) {
    ctx.globalAlpha = Math.max(0, floater.life / floater.maxLife);
    ctx.font = `800 ${floater.size}px system-ui, sans-serif`;
    ctx.fillStyle = floater.color;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 6;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(3, 7, 20, 0.86)';
  ctx.fillRect(0, 0, VIEW.width, 78);
  ctx.strokeStyle = 'rgba(103, 247, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.lineTo(VIEW.width, 78);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('LIVES', 34, 24);
  for (let i = 0; i < Math.max(0, state.lives); i += 1) {
    ctx.save();
    ctx.translate(58 + i * 38, 52);
    ctx.rotate(-Math.PI / 2);
    drawShipShape(ctx, 0.62);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('SCORE', VIEW.width / 2, 20);
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW.width / 2, 50);

  ctx.textAlign = 'right';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('WAVE', VIEW.width - 34, 24);
  ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(String(state.wave), VIEW.width - 34, 52);

  const barWidth = 360;
  const barX = VIEW.width / 2 - barWidth / 2;
  const progress = Math.min(1, state.collected / Math.max(1, state.quota));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(barX, 68, barWidth, 6);
  ctx.fillStyle = COLORS.teal;
  ctx.fillRect(barX, 68, barWidth * progress, 6);

  ctx.textAlign = 'center';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = COLORS.cyan;
  ctx.fillText(`MOTES ${state.collected}/${state.quota}`, VIEW.width / 2, 96);
  if (state.chain > 1) {
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(`CHAIN x${getMultiplier(state)}`, VIEW.width / 2 + 190, 96);
  }
}

function drawPanel(ctx, x, y, width, height) {
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = 'rgba(103, 247, 255, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 24);
  ctx.fill();
  ctx.stroke();
}

function drawTitle(ctx, state) {
  drawPanel(ctx, 300, 132, 680, 456);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillStyle = COLORS.cyan;
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = 18;
  ctx.fillText('AURORA SKIFF', VIEW.width / 2, 222);
  ctx.shadowBlur = 0;
  ctx.font = '700 25px system-ui, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText('Collect aurora motes. Shatter void shards. Clear 8 waves.', VIEW.width / 2, 282);
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('Move: WASD or arrows    Aim: mouse', VIEW.width / 2, 350);
  ctx.fillText('Fire: click or hold Space    Restart: R', VIEW.width / 2, 386);
  ctx.fillText('Near misses pay +25. Chains raise mote value.', VIEW.width / 2, 422);
  const pulse = 0.72 + Math.sin(state.time * 4) * 0.18;
  ctx.globalAlpha = pulse;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('CLICK OR PRESS ENTER TO START', VIEW.width / 2, 502);
  ctx.globalAlpha = 1;
}

function drawEnd(ctx, state, victory) {
  drawPanel(ctx, 330, 150, 620, 420);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillStyle = victory ? COLORS.teal : COLORS.danger;
  ctx.fillText(victory ? 'AURORA RESTORED' : 'GAME OVER', VIEW.width / 2, 232);
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 312);
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(String(state.finalScore).padStart(6, '0'), VIEW.width / 2, 366);
  ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`Wave reached ${state.wave}    Best chain ${state.bestChain}`, VIEW.width / 2, 434);
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('PRESS R OR CLICK TO RESTART', VIEW.width / 2, 502);
}

export function drawGame(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    const dx = Math.sin(state.time * 90) * state.shake;
    const dy = Math.cos(state.time * 76) * state.shake * 0.6;
    ctx.translate(dx, dy);
  }

  drawBackground(ctx, state);
  for (const mote of state.motes) drawMote(ctx, mote, state.time);
  for (const shard of state.shards) drawShard(ctx, shard);
  for (const bolt of state.bolts) drawBolt(ctx, bolt);
  if (state.mode !== 'gameOver') drawPlayer(ctx, state);
  drawParticles(ctx, state);
  drawFloaters(ctx, state);
  ctx.restore();

  drawHud(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'gameOver') drawEnd(ctx, state, false);
  if (state.mode === 'victory') drawEnd(ctx, state, true);
  if (state.mode === 'waveClear') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillStyle = COLORS.gold;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 12;
    ctx.fillText('WAVE CLEAR', VIEW.width / 2, 330);
    ctx.shadowBlur = 0;
  }
}
