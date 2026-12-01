import { ARENA, COLORS, GAME, VIEW, shardInterval, shardSpeed, waveQuota } from './constants.js';
import { createRng } from './seeded-rng.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function makeStars(rng) {
  const stars = [];
  for (let i = 0; i < 130; i += 1) {
    stars.push({
      x: rng.range(0, VIEW.width),
      y: rng.range(0, VIEW.height),
      r: rng.range(0.7, 2.3),
      twinkle: rng.range(0, Math.PI * 2),
    });
  }
  return stars;
}

function freshPlayer() {
  return {
    x: VIEW.width / 2,
    y: VIEW.height / 2 + 80,
    vx: 0,
    vy: 0,
    r: GAME.playerRadius,
    angle: -Math.PI / 2,
    invuln: 0,
  };
}

export function createGame(seed = 1) {
  const rng = createRng(seed);
  const state = {
    mode: 'title',
    time: 0,
    score: 0,
    finalScore: 0,
    lives: GAME.startLives,
    wave: 1,
    collected: 0,
    quota: waveQuota(1),
    chain: 0,
    chainTimer: 0,
    bestChain: 0,
    shake: 0,
    messageTimer: 0,
    spawnTimer: 0.6,
    fireTimer: 0,
    player: freshPlayer(),
    motes: [],
    shards: [],
    bolts: [],
    particles: [],
    floaters: [],
    stars: makeStars(rng),
    rng,
  };
  seedTitleScene(state);
  return state;
}

export function getMultiplier(state) {
  return Math.min(5, 1 + Math.floor(state.chain / 4));
}

function seedTitleScene(state) {
  state.motes = [];
  state.shards = [];
  state.bolts = [];
  state.particles = [];
  state.floaters = [];
  addMoteAt(state, 250, 210);
  addMoteAt(state, 1030, 230);
  addMoteAt(state, 880, 540);
  addMoteAt(state, 360, 560);
  addShardAt(state, 980, 420, -40, -12, 24);
  addShardAt(state, 300, 330, 34, 18, 20);
  addShardAt(state, 1120, 150, -52, 30, 18);
}

export function resetRun(state) {
  state.mode = 'playing';
  state.score = 0;
  state.finalScore = 0;
  state.lives = GAME.startLives;
  state.wave = 1;
  state.collected = 0;
  state.quota = waveQuota(1);
  state.chain = 0;
  state.chainTimer = 0;
  state.bestChain = 0;
  state.shake = 0;
  state.messageTimer = 0;
  state.spawnTimer = 0.45;
  state.fireTimer = 0;
  state.player = freshPlayer();
  state.motes = [];
  state.shards = [];
  state.bolts = [];
  state.particles = [];
  state.floaters = [];
  for (let i = 0; i < 6; i += 1) spawnMote(state);
  addFloater(state, VIEW.width / 2, 150, 'WAVE 1', COLORS.gold, 34);
}

function startWave(state, wave) {
  state.wave = wave;
  state.collected = 0;
  state.quota = waveQuota(wave);
  state.spawnTimer = 0.35;
  state.shards = [];
  state.bolts = [];
  while (state.motes.length < 6) spawnMote(state);
  addFloater(state, VIEW.width / 2, 150, `WAVE ${wave}`, COLORS.gold, 34);
}

function spawnMote(state) {
  for (let tries = 0; tries < 24; tries += 1) {
    const mote = {
      x: state.rng.range(ARENA.left + 40, ARENA.right - 40),
      y: state.rng.range(ARENA.top + 36, ARENA.bottom - 36),
      vx: state.rng.range(-18, 18),
      vy: state.rng.range(-14, 14),
      r: 13,
      pulse: state.rng.range(0, Math.PI * 2),
    };
    if (distance(mote, state.player) > 130) {
      state.motes.push(mote);
      return;
    }
  }
}

function addMoteAt(state, x, y) {
  state.motes.push({ x, y, vx: 8, vy: -5, r: 13, pulse: x * 0.01 });
}

function spawnShard(state) {
  const side = state.rng.int(0, 3);
  let x = ARENA.left - 30;
  let y = state.rng.range(ARENA.top, ARENA.bottom);
  if (side === 1) x = ARENA.right + 30;
  if (side === 2) {
    x = state.rng.range(ARENA.left, ARENA.right);
    y = ARENA.top - 30;
  }
  if (side === 3) {
    x = state.rng.range(ARENA.left, ARENA.right);
    y = ARENA.bottom + 30;
  }
  const dx = state.player.x - x;
  const dy = state.player.y - y;
  const len = Math.hypot(dx, dy) || 1;
  const speed = shardSpeed(state.wave) * state.rng.range(0.86, 1.22);
  const tangent = state.rng.range(-34, 34);
  const radius = state.rng.range(16, 30);
  state.shards.push({
    x,
    y,
    vx: (dx / len) * speed + (-dy / len) * tangent,
    vy: (dy / len) * speed + (dx / len) * tangent,
    r: radius,
    hp: radius > 25 ? 2 : 1,
    rot: state.rng.range(0, Math.PI * 2),
    vr: state.rng.range(-1.8, 1.8),
    minDist: Infinity,
    nearAwarded: false,
  });
}

function addShardAt(state, x, y, vx, vy, r) {
  state.shards.push({
    x,
    y,
    vx,
    vy,
    r,
    hp: r > 25 ? 2 : 1,
    rot: x * 0.01,
    vr: 0.9,
    minDist: Infinity,
    nearAwarded: false,
  });
}

function addBoltAt(state, x, y, angle) {
  state.bolts.push({
    x,
    y,
    vx: Math.cos(angle) * GAME.boltSpeed,
    vy: Math.sin(angle) * GAME.boltSpeed,
    r: 5,
    life: 0.85,
  });
}

function fireBolt(state) {
  const noseX = state.player.x + Math.cos(state.player.angle) * 24;
  const noseY = state.player.y + Math.sin(state.player.angle) * 24;
  addBoltAt(state, noseX, noseY, state.player.angle);
  state.fireTimer = GAME.fireDelay;
}

function addParticles(state, x, y, color, count = 14, speed = 180) {
  for (let i = 0; i < count; i += 1) {
    const angle = state.rng.range(0, Math.PI * 2);
    const velocity = state.rng.range(speed * 0.25, speed);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: state.rng.range(0.28, 0.72),
      maxLife: 0.72,
      r: state.rng.range(2, 5),
      color,
    });
  }
}

function addFloater(state, x, y, text, color = COLORS.ink, size = 22) {
  state.floaters.push({ x, y, text, color, size, life: 1.05, maxLife: 1.05 });
}

function updateParticles(state, dt) {
  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= Math.exp(-2.4 * dt);
    particle.vy *= Math.exp(-2.4 * dt);
    particle.life -= dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);

  for (const floater of state.floaters) {
    floater.y -= 42 * dt;
    floater.life -= dt;
  }
  state.floaters = state.floaters.filter((floater) => floater.life > 0);
}

function updateDecorative(state, dt) {
  for (const mote of state.motes) {
    mote.x += mote.vx * dt;
    mote.y += mote.vy * dt;
    mote.pulse += dt * 3;
    if (mote.x < ARENA.left + 20 || mote.x > ARENA.right - 20) mote.vx *= -1;
    if (mote.y < ARENA.top + 20 || mote.y > ARENA.bottom - 20) mote.vy *= -1;
  }
  for (const shard of state.shards) {
    shard.x += shard.vx * dt;
    shard.y += shard.vy * dt;
    shard.rot += shard.vr * dt;
    if (shard.x < ARENA.left + 24 || shard.x > ARENA.right - 24) shard.vx *= -1;
    if (shard.y < ARENA.top + 24 || shard.y > ARENA.bottom - 24) shard.vy *= -1;
  }
  updateParticles(state, dt);
}

function updatePlayer(state, input, dt) {
  const player = state.player;
  const axis = input.axis();
  player.vx += axis.x * GAME.playerAccel * dt;
  player.vy += axis.y * GAME.playerAccel * dt;
  const damping = Math.exp(-GAME.playerDamping * dt);
  player.vx *= damping;
  player.vy *= damping;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (player.x < ARENA.left + player.r) {
    player.x = ARENA.left + player.r;
    player.vx = Math.abs(player.vx) * 0.35;
  }
  if (player.x > ARENA.right - player.r) {
    player.x = ARENA.right - player.r;
    player.vx = -Math.abs(player.vx) * 0.35;
  }
  if (player.y < ARENA.top + player.r) {
    player.y = ARENA.top + player.r;
    player.vy = Math.abs(player.vy) * 0.35;
  }
  if (player.y > ARENA.bottom - player.r) {
    player.y = ARENA.bottom - player.r;
    player.vy = -Math.abs(player.vy) * 0.35;
  }

  player.angle = Math.atan2(input.pointer.y - player.y, input.pointer.x - player.x);
  player.invuln = Math.max(0, player.invuln - dt);
  state.fireTimer = Math.max(0, state.fireTimer - dt);
  if (input.wantsFire() && state.fireTimer <= 0) fireBolt(state);
}

function updateEntities(state, dt) {
  for (const mote of state.motes) {
    mote.x += mote.vx * dt;
    mote.y += mote.vy * dt;
    mote.pulse += dt * 4;
    if (mote.x < ARENA.left + mote.r || mote.x > ARENA.right - mote.r) mote.vx *= -1;
    if (mote.y < ARENA.top + mote.r || mote.y > ARENA.bottom - mote.r) mote.vy *= -1;
    mote.x = clamp(mote.x, ARENA.left + mote.r, ARENA.right - mote.r);
    mote.y = clamp(mote.y, ARENA.top + mote.r, ARENA.bottom - mote.r);
  }

  for (const shard of state.shards) {
    shard.x += shard.vx * dt;
    shard.y += shard.vy * dt;
    shard.rot += shard.vr * dt;
  }
  state.shards = state.shards.filter((shard) => (
    shard.x > ARENA.left - 90 && shard.x < ARENA.right + 90 &&
    shard.y > ARENA.top - 90 && shard.y < ARENA.bottom + 90
  ));

  for (const bolt of state.bolts) {
    bolt.x += bolt.vx * dt;
    bolt.y += bolt.vy * dt;
    bolt.life -= dt;
  }
  state.bolts = state.bolts.filter((bolt) => bolt.life > 0);
}

function resolveCollisions(state, audio) {
  const player = state.player;

  for (const bolt of state.bolts) {
    for (const shard of state.shards) {
      if (bolt.life > 0 && distance(bolt, shard) < bolt.r + shard.r) {
        bolt.life = 0;
        shard.hp -= 1;
        addParticles(state, shard.x, shard.y, COLORS.magenta, 10, 170);
        if (shard.hp <= 0) {
          const points = 150 + state.wave * 10;
          state.score += points;
          addFloater(state, shard.x, shard.y - 18, `+${points}`, COLORS.magenta, 21);
          addParticles(state, shard.x, shard.y, COLORS.gold, 18, 230);
          audio.shatter();
        }
      }
    }
  }
  state.shards = state.shards.filter((shard) => shard.hp > 0);
  state.bolts = state.bolts.filter((bolt) => bolt.life > 0);

  const remainingMotes = [];
  for (const mote of state.motes) {
    if (distance(player, mote) < player.r + mote.r + 4) {
      state.chain += 1;
      state.bestChain = Math.max(state.bestChain, state.chain);
      state.chainTimer = GAME.chainWindow;
      const points = 100 * getMultiplier(state);
      state.score += points;
      state.collected += 1;
      addFloater(state, mote.x, mote.y - 20, `+${points}`, COLORS.cyan, 22);
      addParticles(state, mote.x, mote.y, COLORS.teal, 12, 150);
      audio.collect(state.chain);
    } else {
      remainingMotes.push(mote);
    }
  }
  state.motes = remainingMotes;

  const remainingShards = [];
  for (const shard of state.shards) {
    const dist = distance(player, shard);
    shard.minDist = Math.min(shard.minDist, dist);
    if (dist < player.r + shard.r - 3) {
      addParticles(state, player.x, player.y, COLORS.danger, 22, 260);
      if (player.invuln <= 0) {
        state.lives -= 1;
        player.invuln = 1.45;
        state.shake = 15;
        state.chain = 0;
        state.chainTimer = 0;
        addFloater(state, player.x, player.y - 34, 'HULL HIT', COLORS.danger, 24);
        audio.hit();
        if (state.lives <= 0) {
          state.mode = 'gameOver';
          state.finalScore = state.score;
        }
      }
      continue;
    }
    if (!shard.nearAwarded && shard.minDist < player.r + shard.r + 30 && dist > shard.minDist + 10) {
      shard.nearAwarded = true;
      state.score += 25;
      addFloater(state, player.x + 42, player.y - 28, 'NEAR +25', COLORS.gold, 19);
    }
    remainingShards.push(shard);
  }
  state.shards = remainingShards;
}

function finishWaveIfNeeded(state, audio) {
  if (state.mode !== 'playing' || state.collected < state.quota) return;
  const bonus = 400 + state.wave * 100 + state.lives * 50;
  state.score += bonus;
  addFloater(state, VIEW.width / 2, 190, `WAVE BONUS +${bonus}`, COLORS.gold, 28);
  audio.wave();
  if (state.wave >= GAME.finalWave) {
    state.mode = 'victory';
    state.finalScore = state.score;
  } else {
    state.mode = 'waveClear';
    state.messageTimer = 1.45;
  }
}

export function updateGame(state, input, dt, audio) {
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 28);

  if (state.mode === 'title') {
    updateDecorative(state, dt);
    if (input.consumeClick() || input.consumePressed('Enter') || input.consumePressed('Space')) {
      audio.unlock();
      resetRun(state);
    }
    return;
  }

  if (state.mode === 'gameOver' || state.mode === 'victory') {
    updateDecorative(state, dt);
    if (input.consumeClick() || input.consumePressed('KeyR') || input.consumePressed('Enter')) {
      audio.unlock();
      resetRun(state);
    }
    return;
  }

  if (state.mode === 'waveClear') {
    updateParticles(state, dt);
    state.messageTimer -= dt;
    if (state.messageTimer <= 0) {
      startWave(state, state.wave + 1);
      state.mode = 'playing';
    }
    return;
  }

  if (input.consumePressed('KeyR')) {
    resetRun(state);
    return;
  }

  if (state.chainTimer > 0) {
    state.chainTimer -= dt;
    if (state.chainTimer <= 0) state.chain = 0;
  }

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnShard(state);
    state.spawnTimer = shardInterval(state.wave) * state.rng.range(0.75, 1.18);
  }
  while (state.motes.length < 6) spawnMote(state);

  updatePlayer(state, input, dt);
  updateEntities(state, dt);
  resolveCollisions(state, audio);
  updateParticles(state, dt);
  finishWaveIfNeeded(state, audio);
}

export function setupShot(state, shot) {
  if (shot === 'title') {
    state.mode = 'title';
    state.score = 0;
    state.lives = GAME.startLives;
    state.wave = 1;
    seedTitleScene(state);
    return;
  }

  resetRun(state);
  state.floaters = [];

  if (shot === 'play') {
    state.wave = 3;
    state.quota = waveQuota(3);
    state.collected = 5;
    state.score = 7420;
    state.lives = 3;
    state.chain = 4;
    state.chainTimer = 1.7;
    state.bestChain = 6;
    state.player.x = 430;
    state.player.y = 392;
    state.player.angle = -0.22;
    state.motes = [];
    state.shards = [];
    state.bolts = [];
    addMoteAt(state, 612, 300);
    addMoteAt(state, 762, 432);
    addMoteAt(state, 934, 250);
    addMoteAt(state, 1044, 522);
    addMoteAt(state, 302, 562);
    addShardAt(state, 724, 210, -54, 42, 24);
    addShardAt(state, 902, 392, -92, -18, 28);
    addShardAt(state, 562, 522, 44, -58, 20);
    addShardAt(state, 1122, 178, -70, 36, 18);
    addShardAt(state, 252, 232, 58, 30, 21);
    addBoltAt(state, 505, 374, -0.22);
    addBoltAt(state, 610, 350, -0.22);
    addParticles(state, 902, 392, COLORS.magenta, 16, 210);
    addFloater(state, 612, 268, '+200', COLORS.cyan, 24);
    addFloater(state, 492, 330, 'NEAR +25', COLORS.gold, 20);
    return;
  }

  if (shot === 'wave') {
    state.wave = 6;
    state.quota = waveQuota(6);
    state.collected = 11;
    state.score = 18640;
    state.lives = 2;
    state.chain = 7;
    state.chainTimer = 1.4;
    state.bestChain = 11;
    state.player.x = 520;
    state.player.y = 438;
    state.player.angle = -0.55;
    state.player.invuln = 0.7;
    state.motes = [];
    state.shards = [];
    state.bolts = [];
    addMoteAt(state, 690, 300);
    addMoteAt(state, 830, 470);
    addMoteAt(state, 1010, 260);
    addMoteAt(state, 1120, 540);
    addMoteAt(state, 360, 250);
    addMoteAt(state, 250, 540);
    addShardAt(state, 760, 190, -80, 64, 26);
    addShardAt(state, 930, 360, -118, -20, 30);
    addShardAt(state, 650, 540, 52, -86, 22);
    addShardAt(state, 1130, 170, -88, 44, 19);
    addShardAt(state, 330, 390, 86, 18, 24);
    addShardAt(state, 1050, 610, -74, -58, 21);
    addBoltAt(state, 590, 398, -0.55);
    addBoltAt(state, 700, 340, -0.55);
    addParticles(state, 930, 360, COLORS.gold, 20, 240);
    addFloater(state, 690, 266, '+300', COLORS.cyan, 24);
    addFloater(state, 560, 382, 'CHAIN x2', COLORS.gold, 21);
    return;
  }

  if (shot === 'gameover') {
    state.mode = 'gameOver';
    state.wave = 6;
    state.quota = waveQuota(6);
    state.collected = 9;
    state.score = 21480;
    state.finalScore = 21480;
    state.lives = 0;
    state.bestChain = 11;
    state.player.x = 640;
    state.player.y = 430;
    state.motes = [];
    state.shards = [];
    addMoteAt(state, 300, 250);
    addMoteAt(state, 980, 300);
    addMoteAt(state, 860, 560);
    addShardAt(state, 430, 330, 30, 12, 24);
    addShardAt(state, 820, 430, -42, -10, 28);
    addShardAt(state, 1080, 190, -30, 24, 19);
    addParticles(state, 640, 430, COLORS.danger, 24, 240);
  }
}
