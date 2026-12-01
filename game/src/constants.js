export const VIEW = {
  width: 1280,
  height: 720,
};

export const ARENA = {
  left: 34,
  right: 1246,
  top: 92,
  bottom: 686,
};

export const GAME = {
  finalWave: 8,
  startLives: 3,
  playerRadius: 18,
  playerAccel: 2050,
  playerDamping: 5.8,
  fireDelay: 0.16,
  boltSpeed: 720,
  chainWindow: 2.2,
};

export const COLORS = {
  ink: '#eef7ff',
  muted: '#a9bde8',
  cyan: '#67f7ff',
  teal: '#2ee6a8',
  gold: '#ffd166',
  magenta: '#ff4fd8',
  violet: '#8b5cf6',
  danger: '#ff5d73',
  panel: 'rgba(5, 10, 28, 0.82)',
};

export function waveQuota(wave) {
  return 7 + wave * 2;
}

export function shardInterval(wave) {
  return Math.max(0.42, 1.28 - wave * 0.09);
}

export function shardSpeed(wave) {
  return 96 + wave * 17;
}
