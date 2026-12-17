export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const GRAVITY = 1650;
export const MAX_FALL_SPEED = 980;

export const GAME_STATES = {
  INTRO: 'INTRO',
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  CHAR_SELECT: 'CHAR_SELECT',
  PLAYING: 'PLAYING',
  BOSS_INTRO: 'BOSS_INTRO',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  LEVEL_CLEAR: 'LEVEL_CLEAR',
  VICTORY: 'VICTORY'
};

export const STAGE_PHASES = {
  PLATFORMING: 1,
  BOSS: 2
};

export const DEFAULT_DIFFICULTY = 'normal';

export const DIFFICULTY_DEFS = {
  kolay: {
    id: 'kolay',
    label: 'Kolay',
    subtitle: 'Bozkır Yolcusu',
    desc: 'Boss canı %22 düşük, daha yavaş saldırı temposu ve güçlü sunak şifası (+50).',
    color: '#72efdd',
    bossHpMult: 0.78,
    bossSpeedMult: 0.88,
    bossCooldownMult: 1.25,
    damageMult: 0.75,
    minionHpMult: 0.8,
    altarHeal: 50
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    subtitle: 'Kadim Savaşçı',
    desc: 'Dengeli ve tempolu boss savaşları, standart düşman hasarı ve sunak şifası (+35).',
    color: '#ffd166',
    bossHpMult: 1.0,
    bossSpeedMult: 1.0,
    bossCooldownMult: 1.0,
    damageMult: 1.0,
    minionHpMult: 1.0,
    altarHeal: 35
  },
  zor: {
    id: 'zor',
    label: 'Zor',
    subtitle: 'Tamag Kabusu',
    desc: 'Yüksek boss canı (+%32), hızlı refleks gerektiren saldırılar ve ağır hasar.',
    color: '#ff4d6d',
    bossHpMult: 1.32,
    bossSpeedMult: 1.22,
    bossCooldownMult: 0.76,
    damageMult: 1.28,
    minionHpMult: 1.25,
    altarHeal: 25
  }
};

// Göktürk / Eski Türk tamgaları (dekoratif motifler için)
export const TAMGA_RUNES = ['𐱃', '𐰀', '𐰢', '𐰍', '𐰴', '𐰆', '𐰖', '𐰭', '𐰾', '𐰋', '𐰼', '𐰓'];

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function randInt(min, max) {
  return Math.floor(randRange(min, max + 1));
}

export function rectIntersect(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function circleRectIntersect(cx, cy, r, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= r * r;
}

export function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}
