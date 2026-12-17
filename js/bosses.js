import { clamp, rectIntersect } from './constants.js';
import { sound } from './audio.js';
import { Minion } from './enemies.js';

const BOSS_SPRITE_CONFIGS = {
  gulyabani: {
    shadowRadius: 46,
    walkFreq: 6.8,
    walkHop: 3.5,
    poses: {
      idle: { src: 'assets/bosses/gulyabani.png', height: 154, anchorX: 0.46 },
      combat: { src: 'assets/bosses/gulyabani-combat.png', height: 154, anchorX: 0.49 }
    }
  },
  albasti: {
    shadowRadius: 36,
    walkFreq: 10.5,
    walkHop: 4.5,
    poses: {
      idle: { src: 'assets/bosses/albasti.png', height: 126, anchorX: 0.49 },
      combat: { src: 'assets/bosses/albasti-combat.png', height: 126, anchorX: 0.48 }
    }
  },
  kamos: {
    shadowRadius: 44,
    walkFreq: 7.4,
    walkHop: 3.5,
    poses: {
      idle: { src: 'assets/bosses/kamos.png', height: 142, anchorX: 0.46 }
    }
  },
  tepegoz: {
    shadowRadius: 52,
    walkFreq: 5.8,
    walkHop: 3.0,
    poses: {
      idle: { src: 'assets/bosses/tepegoz.png', height: 158, anchorX: 0.37 },
      combat: { src: 'assets/bosses/tepegoz-combat.png', height: 158, anchorX: 0.57 }
    }
  },
  yelbegen: {
    shadowRadius: 68,
    walkFreq: 4.5,
    walkHop: 2.0,
    poses: {
      idle: { src: 'assets/bosses/yelbegen.png', height: 156, anchorX: 0.54 }
    }
  },
  yek: {
    shadowRadius: 42,
    walkFreq: 7.0,
    walkHop: 3.0,
    poses: {
      idle: { src: 'assets/bosses/yek.png', height: 148, anchorX: 0.38 },
      combat: { src: 'assets/bosses/yek-combat.png', height: 148, anchorX: 0.36 }
    }
  },
  erlik: {
    shadowRadius: 56,
    walkFreq: 6.2,
    walkHop: 3.0,
    poses: {
      idle: { src: 'assets/bosses/erlik.png', height: 168, anchorX: 0.48 },
      combat: { src: 'assets/bosses/erlik-combat.png', height: 168, anchorX: 0.39 }
    }
  }
};

const BOSS_SPRITES = {};

export function ensureBossSprites(bossId) {
  if (typeof Image === 'undefined') return;
  const bossCfg = BOSS_SPRITE_CONFIGS[bossId];
  if (!bossCfg || BOSS_SPRITES[bossId]) return;

  BOSS_SPRITES[bossId] = {};
  for (const [poseKey, poseCfg] of Object.entries(bossCfg.poses)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = poseCfg.src;
    BOSS_SPRITES[bossId][poseKey] = img;
  }
}

export class Boss {
  constructor(bossId, levelDef, difficulty = null) {
    this.id = bossId;
    ensureBossSprites(bossId);
    this.name = levelDef.bossName;
    this.title = levelDef.bossTitle;
    this.arenaMinX = levelDef.arenaStartX + 30;
    this.arenaMaxX = levelDef.width - 30;
    this.groundY = 575;

    this.diff = {
      id: difficulty?.id ?? 'normal',
      bossHpMult: difficulty?.bossHpMult ?? 1,
      bossSpeedMult: difficulty?.bossSpeedMult ?? 1,
      bossCooldownMult: difficulty?.bossCooldownMult ?? 1,
      damageMult: difficulty?.damageMult ?? 1
    };

    this.dead = false;
    this.animTime = 0;
    this.hurtTimer = 0;
    this.facing = -1;
    this.state = 'idle'; // 'idle', 'windup', 'attack', 'recover', 'stunned', 'teleport_out'
    this.stateTimer = 0.85 * this.diff.bossCooldownMult;
    this.patternIndex = 0;
    this.hazards = []; // Şok dalgaları, ağırlık alanları, lav sütunları, uyarı işaretleri
    this.vx = 0;
    this.vy = 0;
    this.isWalking = false;
    this.actionDone = false;

    this._initStats();
    this.x = this.arenaMaxX - this.w - 130;
    this.y = this.flying ? 260 : this.groundY - this.h;
  }

  _dmg(base) {
    return Math.max(1, Math.round(base * this.diff.damageMult));
  }

  _spd(base) {
    return base * this.diff.bossSpeedMult;
  }

  _cd(base) {
    return base * this.diff.bossCooldownMult;
  }

  _initStats() {
    switch (this.id) {
      case 'gulyabani':
        this.w = 98;
        this.h = 136;
        this.maxHp = 480;
        this.color = '#8d99ae';
        this.accent = '#ffd166';
        this.flying = false;
        break;
      case 'albasti':
        this.w = 64;
        this.h = 104;
        this.maxHp = 500;
        this.color = '#ff4d6d';
        this.accent = '#ff758f';
        this.flying = false;
        break;
      case 'kamos':
        this.w = 88;
        this.h = 114;
        this.maxHp = 540;
        this.color = '#9d4edd';
        this.accent = '#e0aaff';
        this.flying = false;
        break;
      case 'tepegoz':
        this.w = 104;
        this.h = 152;
        this.maxHp = 580;
        this.color = '#5bc0be';
        this.accent = '#ffbe0b';
        this.flying = false;
        break;
      case 'yelbegen':
        this.w = 136;
        this.h = 96;
        this.maxHp = 620;
        this.color = '#ff7b00';
        this.accent = '#80ed99';
        this.flying = true;
        break;
      case 'yek':
        this.w = 78;
        this.h = 122;
        this.maxHp = 660;
        this.color = '#06d6a0';
        this.accent = '#9d4edd';
        this.flying = false;
        break;
      case 'erlik':
      default:
        this.w = 102;
        this.h = 150;
        this.maxHp = 840;
        this.color = '#ff3300';
        this.accent = '#ff9e00';
        this.flying = false;
        break;
    }
    this.maxHp = Math.round(this.maxHp * this.diff.bossHpMult);
    this.hp = this.maxHp;
  }

  get centerX() {
    return this.x + this.w / 2;
  }

  get centerY() {
    return this.y + this.h / 2;
  }

  getEyeHitbox() {
    if (this.id !== 'tepegoz') return null;
    const stunnedOffset = this.state === 'stunned' ? 28 : 0;
    const eyeX = this.x + this.w / 2 + this.facing * 16 - 20;
    const eyeY = this.y + 4 + stunnedOffset;
    return { x: eyeX, y: eyeY, w: 40, h: 40 };
  }

  takeHit(rawDamage, hitX, hitY, particles, onScreenShake) {
    if (this.dead || this.state === 'teleport_out') return;

    let finalDamage = rawDamage;
    let isCrit = false;
    let isArmored = false;

    // Tepegöz Zırh & Tek Göz Kuralı
    if (this.id === 'tepegoz') {
      const eye = this.getEyeHitbox();
      const hitEye =
        hitX >= eye.x - 16 &&
        hitX <= eye.x + eye.w + 16 &&
        hitY >= eye.y - 16 &&
        hitY <= eye.y + eye.h + 16;

      if (hitEye) {
        finalDamage = Math.round(rawDamage * 2.5);
        isCrit = true;
      } else {
        finalDamage = Math.max(4, Math.round(rawDamage * 0.25));
        isArmored = true;
      }
    }

    this.hp = Math.max(0, this.hp - finalDamage);
    this.hurtTimer = 0.14;

    if (isCrit) {
      sound.playHit(true);
      if (onScreenShake) onScreenShake(6, 0.14);
      particles.spawnFloatingText(hitX, hitY - 12, `KRİTİK -${finalDamage}!`, '#ffbe0b', 20);
      particles.spawnBurst(hitX, hitY, 16, {
        colors: ['#ffbe0b', '#ffffff', '#ff5400'],
        speedMin: 80,
        speedMax: 240
      });
    } else if (isArmored) {
      sound.playHit(false);
      particles.spawnFloatingText(hitX, hitY - 10, `ZIRH -${finalDamage}`, '#adb5bd', 13);
      particles.spawnBurst(hitX, hitY, 6, {
        colors: ['#adb5bd', '#ffffff'],
        speedMin: 50,
        speedMax: 130
      });
    } else {
      sound.playHit(false);
      particles.spawnFloatingText(hitX, hitY - 10, `-${finalDamage}`, '#ffe66d', 17);
      particles.spawnBurst(hitX, hitY, 8, {
        colors: [this.color, this.accent, '#ffffff'],
        speedMin: 50,
        speedMax: 160
      });
    }

    if (this.hp <= 0) {
      this.dead = true;
      this.hazards = [];
      sound.playExplosion();
      if (onScreenShake) onScreenShake(14, 0.45);
      particles.spawnExplosion(this.centerX, this.centerY, 140, [this.color, this.accent, '#ffffff']);
    }
  }

  update(dt, player, enemies, projectiles, particles, onScreenShake) {
    if (this.dead) return;
    this.animTime += dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    this.stateTimer -= dt;
    this.isWalking = false;

    // Hazard'ları güncelle (Şok dalgaları, ağırlık alanları, lav sütunları)
    this._updateHazards(dt, player, particles, onScreenShake);

    const dx = player.centerX - this.centerX;
    const enraged = this.id === 'erlik' && this.hp < this.maxHp * 0.5;

    if (enraged && this.state !== 'teleport_out' && Math.random() < 0.38) {
      particles.spawnParticle({
        x: this.centerX + (Math.random() - 0.5) * this.w * 0.9,
        y: this.y + this.h * (0.25 + Math.random() * 0.65),
        vx: (Math.random() - 0.5) * 28,
        vy: -55 - Math.random() * 45,
        size: 2.8 + Math.random() * 2,
        color: Math.random() > 0.35 ? '#ff2a2a' : '#ffb703',
        life: 0.42,
        shape: 'spark'
      });
    }

    if (this.state === 'idle') {
      this.facing = dx >= 0 ? 1 : -1;
      if (this.flying) {
        // Yelbegen havada hızlı ve çevik süzülür
        const followRate = 3.4 * this.diff.bossSpeedMult;
        const targetX = clamp(
          player.centerX + Math.sin(this.animTime * 1.9 * this.diff.bossSpeedMult) * 260,
          this.arenaMinX + 40,
          this.arenaMaxX - this.w - 40
        );
        const targetY = 185 + Math.sin(this.animTime * 2.9 * this.diff.bossSpeedMult) * 38;
        this.x += (targetX - this.x) * followRate * dt;
        this.y += (targetY - this.y) * followRate * dt;
      } else {
        // Oyuncuya daha hızlı ve kararlı yaklaş
        const baseWalk =
          this.id === 'albasti'
            ? 195
            : this.id === 'erlik'
              ? 155
              : this.id === 'yek'
                ? 125
                : this.id === 'kamos'
                  ? 120
                  : 112;
        const walkSpeed = this._spd(baseWalk);
        if (Math.abs(dx) > 125) {
          this.x += Math.sign(dx) * walkSpeed * dt;
          this.isWalking = true;
        }
        this.y = this.groundY - this.h;
      }

      if (this.stateTimer <= 0) {
        const patternCount = this.id === 'erlik' ? 4 : 3;
        this.patternIndex = (this.patternIndex + 1) % patternCount;
        this.state = 'windup';
        this.actionDone = false;
        this.stateTimer = this._cd(enraged ? 0.36 : 0.5);
      }
    } else if (this.state === 'windup') {
      this.facing = dx >= 0 ? 1 : -1;
      const isErlikWhip = this.id === 'erlik' && this.patternIndex === 2;
      const isYekStaff = this.id === 'yek' && this.patternIndex === 1;
      // Hazırlık parıltısı
      if (Math.random() < 0.5) {
        particles.spawnParticle({
          x: this.centerX + (Math.random() - 0.5) * this.w,
          y: this.centerY + (Math.random() - 0.5) * this.h,
          vx: 0,
          vy: -45,
          size: 3.6,
          color: isErlikWhip ? '#52b788' : isYekStaff ? '#ff4d4d' : this.accent,
          life: 0.25
        });
      }
      if (this.stateTimer <= 0) {
        this._startAttack(player, enemies, projectiles, particles, onScreenShake, enraged);
      }
    } else if (this.state === 'attack') {
      this._updateAttack(dt, player, projectiles, particles, onScreenShake, enraged);
    } else if (this.state === 'teleport_out') {
      if (this.stateTimer <= 0) {
        // Albastı oyuncunun arkasına/yanına ışınlanır
        const side = player.centerX > (this.arenaMinX + this.arenaMaxX) / 2 ? -1 : 1;
        this.x = clamp(player.centerX + side * 195 - this.w / 2, this.arenaMinX, this.arenaMaxX - this.w);
        this.y = this.groundY - this.h;
        this.facing = player.centerX >= this.centerX ? 1 : -1;
        particles.spawnBurst(this.centerX, this.centerY, 20, {
          colors: ['#ff4d6d', '#110408'],
          speedMin: 60,
          speedMax: 240
        });
        this.state = 'attack';
        this.vx = this.facing * this._spd(640);
        this.stateTimer = 0.44;
      }
    } else if (this.state === 'stunned' || this.state === 'recover') {
      if (!this.flying) this.y = this.groundY - this.h;
      if (this.stateTimer <= 0) {
        this.state = 'idle';
        this.stateTimer = this._cd(enraged ? 0.48 : 0.72);
      }
    }

    this.x = clamp(this.x, this.arenaMinX, this.arenaMaxX - this.w);

    // Boss temas hasarı (Tepegöz zırhlı vücut + genel temas)
    if (this.state !== 'teleport_out' && rectIntersect(this, player)) {
      const contactDmg = this._dmg(this.id === 'erlik' ? 20 : 15);
      player.takeDamage(contactDmg, player.centerX >= this.centerX ? 1 : -1, particles);
    }
  }

  _startAttack(player, enemies, projectiles, particles, onScreenShake, enraged) {
    this.state = 'attack';
    this.actionDone = false;

    if (this.id === 'gulyabani') {
      if (this.patternIndex === 0) {
        // Desen 1: Dev Sıçrayış ve Bataklık Şok Dalgası
        sound.playBossRoar();
        this.vy = -605;
        this.vx = Math.sign(player.centerX - this.centerX) * this._spd(235);
        this.stateTimer = 1.6;
      } else if (this.patternIndex === 1) {
        // Desen 2: Asalı Kaya Yağmuru + Bataklık Dalgası
        sound.playBossRoar();
        const boulderCount = this.diff.id === 'zor' ? 3 : 2;
        for (let i = 0; i < boulderCount; i++) {
          this._throwBoulder(player, projectiles, (i - (boulderCount - 1) / 2) * 85);
        }
        projectiles.spawn({
          owner: 'enemy',
          type: 'swamp_wave',
          x: this.centerX + this.facing * 42,
          y: this.groundY - 46,
          vx: this.facing * this._spd(380),
          vy: 0,
          radius: 15,
          damage: this._dmg(15),
          life: 1.9,
          color: '#72efdd',
          secondary: '#ffd166'
        });
        this.state = 'recover';
        this.stateTimer = this._cd(0.68);
      } else {
        // Desen 3: Asalı Savuruş Hücumu
        sound.playBossRoar();
        this.vx = this.facing * this._spd(390);
        this.stateTimer = 0.62;
      }
    } else if (this.id === 'albasti') {
      if (this.patternIndex === 0) {
        // Desen 1: Gölge Işınlanması + Kızıl Pençe Atılımı
        particles.spawnBurst(this.centerX, this.centerY, 18, {
          colors: ['#ff4d6d', '#110408'],
          speedMin: 50,
          speedMax: 200
        });
        this.state = 'teleport_out';
        this.stateTimer = this._cd(0.26);
      } else if (this.patternIndex === 1) {
        // Desen 2: 5'li Kızıl Lanet Pençesi Yelpazesi
        const baseAngle = Math.atan2(player.centerY - this.centerY, player.centerX - this.centerX);
        const offsets = this.diff.id === 'kolay' ? [-0.22, 0, 0.22] : [-0.34, -0.17, 0, 0.17, 0.34];
        const spd = this._spd(480);
        offsets.forEach((offset) => {
          const a = baseAngle + offset;
          projectiles.spawn({
            owner: 'enemy',
            type: 'claw_wave',
            x: this.centerX + this.facing * 24,
            y: this.centerY - 12,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            radius: 13,
            damage: this._dmg(15),
            life: 2.0,
            color: '#ff4d6d',
            secondary: '#ffccd5'
          });
        });
        sound.playBossRoar();
        this.state = 'recover';
        this.stateTimer = this._cd(0.62);
      } else {
        // Desen 3: Al Karısı Çığlığı & Kanlı Girdap
        sound.playBossRoar();
        this.vy = -340;
        this.vx = -this.facing * this._spd(180);
        this.stateTimer = 0.72;
      }
    } else if (this.id === 'kamos') {
      if (this.patternIndex === 0) {
        // Desen 1: Kabus Çöküşü (Dev Balta İndirmesi)
        sound.playBossRoar();
        this.vy = -640;
        this.vx = clamp((player.centerX - this.centerX) * 1.55, -this._spd(420), this._spd(420));
        this.stateTimer = 1.6;
      } else if (this.patternIndex === 1) {
        // Desen 2: Dönen Anahtar-Balta Dalgası
        sound.playBossRoar();
        if (onScreenShake) onScreenShake(6, 0.18);
        const axeCount = this.diff.id === 'zor' ? 3 : 2;
        const spd = this._spd(420);
        for (let i = 0; i < axeCount; i++) {
          const vyOff = (i - (axeCount - 1) / 2) * 55;
          projectiles.spawn({
            owner: 'enemy',
            type: 'axe_wave',
            x: this.centerX + this.facing * 36,
            y: this.groundY - 54 - i * 16,
            vx: this.facing * spd,
            vy: vyOff,
            radius: 17,
            damage: this._dmg(17),
            life: 2.1,
            color: '#9d4edd',
            secondary: '#e0aaff'
          });
        }
        this.state = 'recover';
        this.stateTimer = this._cd(0.68);
      } else {
        // Desen 3: Çekim Alanları + Kafatası Laneti Küreleri
        sound.playBossRoar();
        const spots = [player.centerX - 115, player.centerX + 115];
        for (const sx of spots) {
          this.hazards.push({
            type: 'gravity_zone',
            x: clamp(sx - 75, this.arenaMinX, this.arenaMaxX - 150),
            y: this.groundY - 16,
            w: 150,
            h: 20,
            life: 4.2,
            maxLife: 4.2,
            tickTimer: 0,
            damage: this._dmg(7)
          });
        }
        const skullCount = this.diff.id === 'zor' ? 4 : 3;
        this._shootCustomSpread(player, projectiles, skullCount, 'skull_orb', '#9d4edd', '#ff2a2a', this._spd(360), 12, this._dmg(14));
        particles.spawnShockwave(this.centerX, this.groundY, 140, '#9d4edd', 3, 0.35);
        this.state = 'recover';
        this.stateTimer = this._cd(0.72);
      }
    } else if (this.id === 'tepegoz') {
      if (this.patternIndex === 0) {
        // Desen 1: Öfkeli Zırh Hücumu
        sound.playBossRoar();
        this.vx = this.facing * this._spd(515);
        this.stateTimer = 1.65;
      } else if (this.patternIndex === 1) {
        // Desen 2: Çivili Gürz Savuruşu + Kaya Düşmesi
        sound.playBossRoar();
        const dx = player.centerX - this.centerX;
        const balls = this.diff.id === 'zor' ? 3 : 2;
        for (let i = 0; i < balls; i++) {
          projectiles.spawn({
            owner: 'enemy',
            type: 'flail_ball',
            x: this.centerX + this.facing * 38,
            y: this.y + 34,
            vx: clamp(dx * 0.95 + (i - (balls - 1) / 2) * 110, -this._spd(470), this._spd(470)),
            vy: -390 - i * 50,
            gravity: 690,
            radius: 15,
            damage: this._dmg(17),
            life: 2.5,
            color: '#5bc0be',
            secondary: '#adb5bd'
          });
        }
        this._spawnFallingRocks(3);
        this.state = 'recover';
        this.stateTimer = this._cd(0.75);
      } else {
        // Desen 3: Demir Gürz Yer Sarsıntısı + Şok Dalgaları
        sound.playExplosion();
        if (onScreenShake) onScreenShake(10, 0.28);
        particles.spawnShockwave(this.centerX, this.groundY, 175, '#5bc0be', 3.5, 0.4);
        for (const dir of [-1, 1]) {
          this.hazards.push({
            type: 'shockwave_runner',
            x: this.centerX + dir * 28,
            y: this.groundY - 26,
            w: 36,
            h: 26,
            vx: dir * this._spd(360),
            life: 1.55,
            color: '#5bc0be',
            damage: this._dmg(16)
          });
        }
        this._spawnFallingRocks(this.diff.id === 'zor' ? 5 : 4);
        this.state = 'recover';
        this.stateTimer = this._cd(0.8);
      }
    } else if (this.id === 'yelbegen') {
      if (this.patternIndex === 0) {
        // Desen 1: Çok başlı ateş ve zehir küreleri yağmuru
        sound.playBossRoar();
        this.stateTimer = 1.65;
        this.vx = this.facing * this._spd(230);
        this.fireBurstCount = 0;
        this.fireBurstTimer = 0.08;
      } else if (this.patternIndex === 1) {
        // Desen 2: Alçak Ejderha Hücumu
        sound.playBossRoar();
        const goRight = this.centerX < (this.arenaMinX + this.arenaMaxX) / 2;
        this.facing = goRight ? 1 : -1;
        this.vx = this.facing * this._spd(560);
        this.targetSweepY = 425;
        this.stateTimer = 1.5;
      } else {
        // Desen 3: Yedi Başlı Gök Nefesi Yelpazesi
        sound.playBossRoar();
        const count = this.diff.id === 'zor' ? 7 : 5;
        const base = Math.atan2(player.centerY - this.centerY, player.centerX - this.centerX);
        const step = 0.19;
        const start = base - ((count - 1) * step) / 2;
        const spd = this._spd(400);
        for (let i = 0; i < count; i++) {
          const a = start + i * step;
          const isPoison = i % 2 === 1;
          projectiles.spawn({
            owner: 'enemy',
            type: 'dragon_orb',
            x: this.centerX + this.facing * 35,
            y: this.centerY + 8,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            radius: 12,
            damage: this._dmg(16),
            life: 2.3,
            color: isPoison ? '#80ed99' : '#ff5400',
            secondary: '#ffd166'
          });
        }
        this.state = 'recover';
        this.stateTimer = this._cd(0.72);
      }
    } else if (this.id === 'yek') {
      if (this.patternIndex === 0) {
        // Desen 1: Kötücül Ruh Çağırma + Kızıl Asa Ateşi
        sound.playBossRoar();
        const activeSummons = enemies.filter((e) => !e.dead && e.isSummoned).length;
        const toSpawn = Math.min(2, 3 - activeSummons);
        for (let i = 0; i < toSpawn; i++) {
          const sx = clamp(this.centerX + (i === 0 ? -130 : 130), this.arenaMinX + 40, this.arenaMaxX - 40);
          const type = i % 2 === 0 ? 'dark_spirit' : 'firefly_wisp';
          enemies.push(new Minion(type, sx, 340, { hp: Math.round(28 * this.diff.bossHpMult), isSummoned: true }));
          particles.spawnShockwave(sx, 360, 58, '#06d6a0', 2.5, 0.35);
        }
        this._shootCustomSpread(player, projectiles, 3, 'staff_fire', '#ff4d4d', '#ffb703', this._spd(370), 11, this._dmg(14));
        this.state = 'recover';
        this.stateTimer = this._cd(0.76);
      } else if (this.patternIndex === 1) {
        // Desen 2: Kızıl Asa Alev Fırtınası
        sound.playBossRoar();
        const count = this.diff.id === 'zor' ? 7 : 5;
        this._shootCustomSpread(player, projectiles, count, 'staff_fire', '#ff4d4d', '#ffb703', this._spd(415), 11, this._dmg(15));
        this.state = 'recover';
        this.stateTimer = this._cd(0.72);
      } else {
        // Desen 3: Yeraltı Rün Patlaması (Ruh Yıldırımı)
        sound.playBossRoar();
        const runeCount = this.diff.id === 'zor' ? 4 : 3;
        for (let i = 0; i < runeCount; i++) {
          const rx = clamp(
            player.centerX + (i - (runeCount - 1) / 2) * 155,
            this.arenaMinX + 45,
            this.arenaMaxX - 105
          );
          this.hazards.push({
            type: 'spirit_rune',
            x: rx,
            y: this.groundY - 195,
            w: 60,
            h: 195,
            telegraph: this._cd(0.58),
            life: this._cd(0.58) + 0.55,
            damage: this._dmg(18),
            erupted: false
          });
        }
        this.state = 'recover';
        this.stateTimer = this._cd(0.78);
      }
    } else if (this.id === 'erlik') {
      if (this.patternIndex === 0) {
        // Desen 1: Hızlı Kara Kılıç Atılımı + Kızıl Hilal Dalgası
        sound.playBossRoar();
        this.vx = this.facing * this._spd(enraged ? 540 : 460);
        this.stateTimer = 0.58;
      } else if (this.patternIndex === 1) {
        // Desen 2: Yerden Fışkıran Tamag Lav Sütunları
        sound.playBossRoar();
        if (onScreenShake) onScreenShake(10, 0.3);
        const count = enraged ? 4 : 3;
        for (let i = 0; i < count; i++) {
          const lx = clamp(
            player.centerX + (i - (count - 1) / 2) * 175,
            this.arenaMinX + 40,
            this.arenaMaxX - 90
          );
          this.hazards.push({
            type: 'lava_pillar',
            x: lx,
            y: this.groundY - 210,
            w: 58,
            h: 210,
            telegraph: this._cd(0.6),
            life: this._cd(0.6) + 0.8,
            damage: this._dmg(22)
          });
        }
        this.state = 'recover';
        this.stateTimer = this._cd(enraged ? 0.62 : 0.85);
      } else if (this.patternIndex === 2) {
        // Desen 3: Zümrüt Yılan Kamçısı Şoku + Zehir Dişleri
        sound.playBossRoar();
        const reach = enraged ? 540 : 460;
        const startX = this.centerX + this.facing * 35;
        const whipX = this.facing > 0 ? startX : startX - reach;
        const tele = this._cd(enraged ? 0.34 : 0.44);
        this.hazards.push({
          type: 'serpent_whip',
          x: clamp(whipX, this.arenaMinX, this.arenaMaxX - reach),
          y: this.groundY - 58,
          w: reach,
          h: 34,
          originX: startX,
          dir: this.facing,
          telegraph: tele,
          life: tele + 0.38,
          damage: this._dmg(18),
          snapped: false
        });
        const fangCount = enraged ? 3 : 2;
        for (let i = 0; i < fangCount; i++) {
          const spread = (i - (fangCount - 1) / 2) * 0.22;
          const baseAngle = Math.atan2(player.centerY - (this.centerY - 12), player.centerX - this.centerX) + spread;
          const spd = this._spd(enraged ? 450 : 395);
          projectiles.spawn({
            owner: 'enemy',
            type: 'venom_fang',
            x: startX,
            y: this.centerY - 12,
            vx: Math.cos(baseAngle) * spd,
            vy: Math.sin(baseAngle) * spd,
            radius: 11,
            damage: this._dmg(15),
            life: 2.2,
            color: '#2dc653',
            secondary: '#80ed99'
          });
        }
        this.state = 'recover';
        this.stateTimer = this._cd(enraged ? 0.6 : 0.8);
      } else {
        // Desen 4: Tamag Yargısı — Sıçrayıp Kılıçla Yeri Yararak Çifte Şok + Kızıl Gök Kıvılcımları
        sound.playBossRoar();
        this.vy = -480;
        this.vx = Math.sign(player.centerX - this.centerX) * this._spd(210);
        this.stateTimer = 1.4;
      }
    }
  }

  _updateAttack(dt, player, projectiles, particles, onScreenShake, enraged) {
    if (this.id === 'gulyabani') {
      if (this.patternIndex === 0) {
        this.vy += 1650 * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (this.y >= this.groundY - this.h) {
          this.y = this.groundY - this.h;
          this.vy = 0;
          this.vx = 0;
          sound.playExplosion();
          if (onScreenShake) onScreenShake(11, 0.3);
          particles.spawnShockwave(this.centerX, this.groundY, 175, '#72efdd', 4, 0.4);
          particles.spawnBurst(this.centerX, this.groundY - 6, 16, {
            colors: ['#72efdd', '#ffd166', '#52796f'],
            speedMin: 70,
            speedMax: 240
          });
          for (const dir of [-1, 1]) {
            this.hazards.push({
              type: 'shockwave_runner',
              x: this.centerX + dir * 25,
              y: this.groundY - 26,
              w: 36,
              h: 26,
              vx: dir * this._spd(375),
              life: 1.6,
              color: '#72efdd',
              damage: this._dmg(16)
            });
          }
          this.state = 'recover';
          this.stateTimer = this._cd(0.72);
        }
      } else {
        // Desen 3: Asalı Savuruş Hücumu
        this.x += this.vx * dt;
        if (Math.random() < 0.55) {
          particles.spawnParticle({
            x: this.centerX - this.facing * 20,
            y: this.groundY - 8,
            vx: -this.vx * 0.2,
            vy: -30 - Math.random() * 25,
            size: 4.2,
            color: Math.random() > 0.4 ? '#72efdd' : '#ffd166',
            life: 0.25
          });
        }
        if (!this.actionDone && this.stateTimer < 0.34) {
          this.actionDone = true;
          for (const dir of [-1, 1]) {
            projectiles.spawn({
              owner: 'enemy',
              type: 'swamp_wave',
              x: this.centerX + dir * 32,
              y: this.groundY - 40,
              vx: dir * this._spd(360),
              vy: 0,
              radius: 14,
              damage: this._dmg(15),
              life: 1.7,
              color: '#72efdd',
              secondary: '#ffd166'
            });
          }
        }
        if (this.stateTimer <= 0) {
          this.vx = 0;
          this.state = 'recover';
          this.stateTimer = this._cd(0.66);
        }
      }
    } else if (this.id === 'albasti') {
      if (this.patternIndex === 0) {
        this.x += this.vx * dt;
        particles.spawnParticle({
          x: this.centerX,
          y: this.centerY,
          vx: -this.vx * 0.2,
          vy: (Math.random() - 0.5) * 45,
          size: 5,
          color: Math.random() > 0.3 ? '#ff4d6d' : '#ffccd5',
          life: 0.25
        });
        if (this.stateTimer <= 0) {
          this.vx = 0;
          this.state = 'recover';
          this.stateTimer = this._cd(0.54);
        }
      } else {
        // Desen 3: Al Karısı Çığlığı sıçrayışı + çift pençe dalgası
        this.vy += 1450 * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (!this.actionDone && this.stateTimer < 0.45) {
          this.actionDone = true;
          this._shootCustomSpread(player, projectiles, 4, 'claw_wave', '#ff4d6d', '#ffccd5', this._spd(470), 13, this._dmg(15));
        }
        if (this.y >= this.groundY - this.h) {
          this.y = this.groundY - this.h;
          this.vy = 0;
          this.vx = 0;
          particles.spawnShockwave(this.centerX, this.groundY, 120, '#ff4d6d', 3, 0.32);
          this.state = 'recover';
          this.stateTimer = this._cd(0.58);
        }
      }
    } else if (this.id === 'kamos') {
      this.vy += 1750 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.y >= this.groundY - this.h) {
        this.y = this.groundY - this.h;
        this.vy = 0;
        this.vx = 0;
        sound.playExplosion();
        if (onScreenShake) onScreenShake(10, 0.28);
        particles.spawnShockwave(this.centerX, this.groundY, 175, '#9d4edd', 4, 0.38);
        this.hazards.push({
          type: 'gravity_zone',
          x: clamp(this.centerX - 85, this.arenaMinX, this.arenaMaxX - 170),
          y: this.groundY - 16,
          w: 170,
          h: 20,
          life: 3.8,
          maxLife: 3.8,
          tickTimer: 0,
          damage: this._dmg(7)
        });
        this.state = 'recover';
        this.stateTimer = this._cd(0.7);
      }
    } else if (this.id === 'tepegoz') {
      this.x += this.vx * dt;
      if (Math.random() < 0.5) {
        particles.spawnParticle({
          x: this.centerX - this.facing * 24,
          y: this.groundY - 10,
          vx: -this.vx * 0.15,
          vy: -35,
          size: 3.5,
          color: '#5bc0be',
          life: 0.22
        });
      }
      // Duvara çarpınca sersemle (göz hedefi kolaylaşır)
      if (this.x <= this.arenaMinX + 6 || this.x >= this.arenaMaxX - this.w - 6 || this.stateTimer <= 0) {
        this.vx = 0;
        sound.playExplosion();
        if (onScreenShake) onScreenShake(8, 0.25);
        this.state = 'stunned';
        this.stateTimer = this.diff.id === 'kolay' ? 1.65 : this.diff.id === 'zor' ? 1.2 : 1.45;
        particles.spawnFloatingText(this.centerX, this.y - 12, 'SERSEMLEDİ!', '#ffbe0b', 18);
      }
    } else if (this.id === 'yelbegen') {
      if (this.patternIndex === 0) {
        this.x += this.vx * dt;
        if (this.x < this.arenaMinX + 30 || this.x > this.arenaMaxX - this.w - 30) {
          this.vx *= -1;
          this.facing = this.vx >= 0 ? 1 : -1;
        }
        this.fireBurstTimer -= dt;
        const maxBurst = this.diff.id === 'zor' ? 8 : 6;
        if (this.fireBurstTimer <= 0 && this.fireBurstCount < maxBurst) {
          this.fireBurstTimer = this._cd(0.24);
          this.fireBurstCount++;
          const isPoison = this.fireBurstCount % 2 === 0;
          projectiles.spawn({
            owner: 'enemy',
            type: 'dragon_orb',
            x: this.centerX + this.facing * 35,
            y: this.centerY + 15,
            vx: (player.centerX - this.centerX) * 0.72 + (Math.random() - 0.5) * 90,
            vy: this._spd(250),
            gravity: 165,
            radius: 12,
            damage: this._dmg(16),
            life: 2.3,
            color: isPoison ? '#80ed99' : '#ff5400',
            secondary: '#ffd166'
          });
        }
        if (this.stateTimer <= 0) {
          this.state = 'recover';
          this.stateTimer = this._cd(0.55);
        }
      } else {
        this.y += (this.targetSweepY - this.y) * 5.8 * dt;
        this.x += this.vx * dt;
        if (Math.random() < 0.65) {
          particles.spawnParticle({
            x: this.centerX,
            y: this.centerY + 20,
            vx: 0,
            vy: 60,
            size: 6,
            color: Math.random() > 0.5 ? '#ff5400' : '#80ed99',
            life: 0.45
          });
        }
        if (this.x <= this.arenaMinX + 10 || this.x >= this.arenaMaxX - this.w - 10 || this.stateTimer <= 0) {
          this.vx = 0;
          this.state = 'recover';
          this.stateTimer = this._cd(0.65);
        }
      }
    } else if (this.id === 'erlik') {
      if (this.patternIndex === 0) {
        this.x += this.vx * dt;
        if (Math.random() < 0.7) {
          particles.spawnParticle({
            x: this.centerX - this.facing * 20,
            y: this.centerY + (Math.random() - 0.5) * 45,
            vx: -this.vx * 0.18,
            vy: -25 - Math.random() * 25,
            size: 4.5,
            color: Math.random() > 0.35 ? '#ff2a2a' : '#1b1d24',
            life: 0.26
          });
        }
        if (!this.actionDone && this.stateTimer < 0.36) {
          this.actionDone = true;
          const slashSpeed = this._spd(enraged ? 545 : 465);
          const angles = enraged ? [-0.18, 0, 0.16] : [0];
          for (const ang of angles) {
            projectiles.spawn({
              owner: 'enemy',
              type: 'erlik_slash',
              x: this.centerX + this.facing * 48,
              y: this.groundY - 52,
              vx: this.facing * Math.cos(ang) * slashSpeed,
              vy: Math.sin(ang) * slashSpeed,
              radius: 20,
              damage: this._dmg(20),
              life: 1.85,
              color: '#ff2a2a',
              secondary: '#ffb703'
            });
          }
        }
        if (this.stateTimer <= 0) {
          this.vx = 0;
          this.state = 'recover';
          this.stateTimer = this._cd(enraged ? 0.46 : 0.68);
        }
      } else {
        // Desen 4: Tamag Yargısı iniş darbesi
        this.vy += 1650 * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (this.y >= this.groundY - this.h) {
          this.y = this.groundY - this.h;
          this.vy = 0;
          this.vx = 0;
          sound.playExplosion();
          if (onScreenShake) onScreenShake(12, 0.34);
          particles.spawnShockwave(this.centerX, this.groundY, 195, '#ff2a2a', 4.2, 0.42);
          particles.spawnBurst(this.centerX, this.groundY - 8, 22, {
            colors: ['#ff2a2a', '#ffb703', '#2dc653'],
            speedMin: 90,
            speedMax: 320
          });
          for (const dir of [-1, 1]) {
            this.hazards.push({
              type: 'shockwave_runner',
              x: this.centerX + dir * 28,
              y: this.groundY - 30,
              w: 40,
              h: 30,
              vx: dir * this._spd(enraged ? 425 : 365),
              life: 1.7,
              color: '#ff2a2a',
              damage: this._dmg(18)
            });
          }
          const shardCount = enraged ? 4 : 3;
          for (let i = 0; i < shardCount; i++) {
            const rx = clamp(
              this.arenaMinX + 90 + (i + Math.random() * 0.6) * ((this.arenaMaxX - this.arenaMinX - 180) / shardCount),
              this.arenaMinX + 60,
              this.arenaMaxX - 100
            );
            this.hazards.push({
              type: 'hellfire_shard',
              x: rx,
              y: 45 - i * 40,
              w: 32,
              h: 38,
              vy: this._spd(375 + i * 25),
              life: 2.5,
              damage: this._dmg(18)
            });
          }
          this.state = 'recover';
          this.stateTimer = this._cd(enraged ? 0.56 : 0.78);
        }
      }
    }
  }

  _spawnFallingRocks(count) {
    for (let i = 0; i < count; i++) {
      const rx = this.arenaMinX + 90 + Math.random() * (this.arenaMaxX - this.arenaMinX - 180);
      this.hazards.push({
        type: 'falling_rock',
        x: rx,
        y: 55 - i * 45,
        w: 36,
        h: 36,
        vy: this._spd(355 + i * 25),
        life: 2.5,
        damage: this._dmg(16)
      });
    }
  }

  _throwBoulder(player, projectiles, vxOffset = 0) {
    const dx = player.centerX - this.centerX;
    projectiles.spawn({
      owner: 'enemy',
      type: 'boulder',
      x: this.centerX + this.facing * 30,
      y: this.y + 30,
      vx: clamp(dx * 0.92 + vxOffset, -this._spd(440), this._spd(440)),
      vy: -375,
      gravity: 660,
      radius: 16,
      damage: this._dmg(18),
      life: 2.5,
      color: '#52796f',
      secondary: '#84a98c'
    });
  }

  _shootCustomSpread(player, projectiles, count, type, color, secondary, speed, radius = 10, damage = 14) {
    const base = Math.atan2(player.centerY - this.centerY, player.centerX - this.centerX);
    const step = 0.22;
    const start = base - ((count - 1) * step) / 2;
    for (let i = 0; i < count; i++) {
      const a = start + i * step;
      projectiles.spawn({
        owner: 'enemy',
        type,
        x: this.centerX + this.facing * 18,
        y: this.centerY - 10,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        radius,
        damage,
        life: 2.4,
        color,
        secondary
      });
    }
  }

  _updateHazards(dt, player, particles, onScreenShake) {
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.life -= dt;
      if (h.life <= 0) {
        this.hazards.splice(i, 1);
        continue;
      }

      if (h.type === 'shockwave_runner') {
        h.x += h.vx * dt;
        if (Math.random() < 0.6) {
          particles.spawnParticle({
            x: h.x + h.w / 2,
            y: h.y + h.h,
            vx: 0,
            vy: -50,
            size: 4,
            color: h.color,
            life: 0.25
          });
        }
        if (rectIntersect(h, player)) {
          player.takeDamage(h.damage, h.vx >= 0 ? 1 : -1, particles);
        }
      } else if (h.type === 'gravity_zone') {
        if (rectIntersect(h, player)) {
          player.applySlow(0.45, 0.35);
          h.tickTimer -= dt;
          if (h.tickTimer <= 0) {
            h.tickTimer = 0.9;
            player.takeDamage(h.damage ?? 7, 0, particles);
          }
        }
      } else if (h.type === 'falling_rock') {
        h.y += h.vy * dt;
        if (rectIntersect(h, player)) {
          player.takeDamage(h.damage, 0, particles);
          particles.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, 12, { colors: ['#adb5bd', '#5bc0be'] });
          this.hazards.splice(i, 1);
          continue;
        }
        if (h.y + h.h >= this.groundY) {
          particles.spawnBurst(h.x + h.w / 2, this.groundY, 10, { colors: ['#adb5bd', '#495057'] });
          if (onScreenShake) onScreenShake(4, 0.1);
          this.hazards.splice(i, 1);
        }
      } else if (h.type === 'lava_pillar') {
        if (h.telegraph > 0) {
          h.telegraph -= dt;
          if (h.telegraph <= 0) {
            sound.playExplosion();
            particles.spawnBurst(h.x + h.w / 2, this.groundY, 18, {
              colors: ['#ff3300', '#ffb703'],
              speedMin: 80,
              speedMax: 320,
              angleMin: -Math.PI * 0.75,
              angleMax: -Math.PI * 0.25
            });
          }
        } else if (rectIntersect(h, player)) {
          player.takeDamage(h.damage, player.centerX >= h.x + h.w / 2 ? 1 : -1, particles);
        }
      } else if (h.type === 'serpent_whip') {
        if (h.telegraph > 0) {
          h.telegraph -= dt;
          if (h.telegraph <= 0 && !h.snapped) {
            h.snapped = true;
            sound.playBossRoar();
            const tipX = h.dir > 0 ? h.x + h.w : h.x;
            const whipY = h.y + h.h / 2;
            particles.spawnLightning(h.originX, whipY, tipX, whipY, '#52b788', 3, 0.24);
            particles.spawnShockwave(tipX, whipY, 65, '#80ed99', 2.8, 0.28);
            particles.spawnBurst(tipX, whipY, 14, {
              colors: ['#2dc653', '#80ed99', '#d8f3dc'],
              speedMin: 60,
              speedMax: 220
            });
          }
        } else if (rectIntersect(h, player)) {
          player.takeDamage(h.damage, h.dir, particles);
          player.applySlow(0.6, 1.2);
        }
      } else if (h.type === 'hellfire_shard') {
        h.y += h.vy * dt;
        if (Math.random() < 0.5) {
          particles.spawnParticle({
            x: h.x + h.w / 2,
            y: h.y,
            vx: 0,
            vy: -40,
            size: 3.2,
            color: Math.random() > 0.4 ? '#ff2a2a' : '#ffb703',
            life: 0.22,
            shape: 'spark'
          });
        }
        if (rectIntersect(h, player)) {
          player.takeDamage(h.damage, 0, particles);
          particles.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, 14, { colors: ['#ff2a2a', '#ffb703'] });
          this.hazards.splice(i, 1);
          continue;
        }
        if (h.y + h.h >= this.groundY) {
          particles.spawnBurst(h.x + h.w / 2, this.groundY, 12, { colors: ['#ff2a2a', '#ffb703'] });
          if (onScreenShake) onScreenShake(5, 0.12);
          this.hazards.splice(i, 1);
        }
      } else if (h.type === 'spirit_rune') {
        if (h.telegraph > 0) {
          h.telegraph -= dt;
          if (h.telegraph <= 0 && !h.erupted) {
            h.erupted = true;
            sound.playExplosion();
            const cx = h.x + h.w / 2;
            particles.spawnLightning(cx, this.groundY - 220, cx, this.groundY, '#06d6a0', 2, 0.28);
            particles.spawnBurst(cx, this.groundY - 12, 16, {
              colors: ['#06d6a0', '#ff4d4d', '#ffb703'],
              speedMin: 70,
              speedMax: 280
            });
          }
        } else if (rectIntersect(h, player)) {
          player.takeDamage(h.damage, player.centerX >= h.x + h.w / 2 ? 1 : -1, particles);
        }
      }
    }
  }

  render(ctx, cameraX, cameraY) {
    // Önce hazard'ları çiz
    for (const h of this.hazards) {
      const hx = h.x - cameraX;
      const hy = h.y - cameraY;
      ctx.save();
      if (h.type === 'shockwave_runner') {
        ctx.fillStyle = h.color;
        ctx.shadowColor = h.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(hx, hy + h.h);
        ctx.lineTo(hx + h.w / 2, hy);
        ctx.lineTo(hx + h.w, hy + h.h);
        ctx.closePath();
        ctx.fill();
      } else if (h.type === 'gravity_zone') {
        ctx.fillStyle = 'rgba(157, 78, 221, 0.35)';
        ctx.strokeStyle = '#e0aaff';
        ctx.lineWidth = 2;
        ctx.fillRect(hx, hy, h.w, h.h);
        ctx.strokeRect(hx, hy, h.w, h.h);
      } else if (h.type === 'falling_rock') {
        ctx.fillStyle = '#2b2d42';
        ctx.strokeStyle = '#8d99ae';
        ctx.lineWidth = 2;
        ctx.fillRect(hx, hy, h.w, h.h);
        ctx.strokeRect(hx, hy, h.w, h.h);
      } else if (h.type === 'lava_pillar') {
        if (h.telegraph > 0) {
          // Uyarı işareti
          ctx.fillStyle = 'rgba(255, 60, 0, 0.35)';
          ctx.fillRect(hx, this.groundY - 12 - cameraY, h.w, 12);
          ctx.strokeStyle = '#ffb703';
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(hx, hy, h.w, h.h);
        } else {
          const grad = ctx.createLinearGradient(hx, hy, hx + h.w, hy);
          grad.addColorStop(0, '#ff3300');
          grad.addColorStop(0.5, '#ffd166');
          grad.addColorStop(1, '#ff3300');
          ctx.fillStyle = grad;
          ctx.shadowColor = '#ff5400';
          ctx.shadowBlur = 18;
          ctx.fillRect(hx, hy, h.w, h.h);
        }
      } else if (h.type === 'serpent_whip') {
        const midY = hy + h.h / 2;
        if (h.telegraph > 0) {
          ctx.fillStyle = 'rgba(45, 198, 83, 0.14)';
          ctx.fillRect(hx, hy, h.w, h.h);
          ctx.strokeStyle = '#80ed99';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(hx, midY);
          ctx.lineTo(hx + h.w, midY);
          ctx.stroke();
        } else {
          // Dalgalanan zümrüt yılan kamçısı + yılan başı
          const startX = h.dir > 0 ? hx : hx + h.w;
          const endX = h.dir > 0 ? hx + h.w : hx;
          ctx.shadowColor = '#2dc653';
          ctx.shadowBlur = 16;
          ctx.strokeStyle = '#2dc653';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(startX, midY);
          const steps = 14;
          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const px = startX + (endX - startX) * t;
            const py = midY + Math.sin(t * Math.PI * 4 + this.animTime * 28) * 11 * (1 - t * 0.2);
            ctx.lineTo(px, py);
          }
          ctx.stroke();

          ctx.strokeStyle = '#d8f3dc';
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Kamçı ucunda yılan başı
          ctx.fillStyle = '#52b788';
          ctx.beginPath();
          ctx.moveTo(endX + h.dir * 14, midY);
          ctx.lineTo(endX - h.dir * 6, midY - 9);
          ctx.lineTo(endX - h.dir * 6, midY + 9);
          ctx.closePath();
          ctx.fill();
        }
      } else if (h.type === 'hellfire_shard') {
        ctx.shadowColor = '#ff2a2a';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ff2a2a';
        ctx.beginPath();
        ctx.moveTo(hx + h.w / 2, hy + h.h);
        ctx.lineTo(hx, hy + 8);
        ctx.lineTo(hx + h.w / 2, hy);
        ctx.lineTo(hx + h.w, hy + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.arc(hx + h.w / 2, hy + h.h * 0.55, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'spirit_rune') {
        if (h.telegraph > 0) {
          ctx.fillStyle = 'rgba(6, 214, 160, 0.28)';
          ctx.fillRect(hx, this.groundY - 12 - cameraY, h.w, 12);
          ctx.strokeStyle = '#ff4d4d';
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(hx, hy, h.w, h.h);
        } else {
          const grad = ctx.createLinearGradient(hx, hy, hx + h.w, hy);
          grad.addColorStop(0, 'rgba(6, 214, 160, 0.2)');
          grad.addColorStop(0.5, 'rgba(255, 77, 77, 0.92)');
          grad.addColorStop(1, 'rgba(6, 214, 160, 0.2)');
          ctx.fillStyle = grad;
          ctx.shadowColor = '#06d6a0';
          ctx.shadowBlur = 18;
          ctx.fillRect(hx, hy, h.w, h.h);
        }
      }
      ctx.restore();
    }

    if (this.dead || this.state === 'teleport_out') return;

    const cx = this.centerX - cameraX;
    const cy = this.centerY - cameraY;
    const flash = this.hurtTimer > 0;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(this.facing, 1);

    // Boss etrafında tehditkar aura
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, this.w * 0.95);
    aura.addColorStop(0, `${this.color}44`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, this.w * 0.95, 0, Math.PI * 2);
    ctx.fill();

    const bodyCol = flash ? '#ffffff' : '#08090d';
    const breathe = Math.sin(this.animTime * 3.2) * 3;

    if (this.id === 'gulyabani') {
      this._drawGulyabani(ctx, bodyCol, breathe, flash);
    } else if (this.id === 'albasti') {
      this._drawAlbasti(ctx, bodyCol, breathe, flash);
    } else if (this.id === 'kamos') {
      this._drawKamos(ctx, bodyCol, breathe, flash);
    } else if (this.id === 'tepegoz') {
      this._drawTepegoz(ctx, bodyCol, breathe, flash);
    } else if (this.id === 'yelbegen') {
      this._drawYelbegen(ctx, bodyCol, breathe, flash);
    } else if (this.id === 'yek') {
      this._drawYek(ctx, bodyCol, breathe, flash);
    } else {
      this._drawErlik(ctx, bodyCol, breathe, flash);
    }

    ctx.restore();
  }

  _drawSpriteBoss(ctx, bossId, flash = false) {
    const bossCfg = BOSS_SPRITE_CONFIGS[bossId];
    const spriteMap = BOSS_SPRITES[bossId];
    if (!bossCfg || !spriteMap) return false;

    const isCombatPose =
      this.state === 'windup' || this.state === 'attack' || this.state === 'recover';
    const preferredKey = isCombatPose ? 'combat' : 'idle';
    const fallbackKey = isCombatPose ? 'idle' : 'combat';

    let poseKey = preferredKey;
    let sprite = spriteMap[poseKey];
    if (!sprite || !sprite.complete || sprite.naturalWidth <= 0) {
      poseKey = fallbackKey;
      sprite = spriteMap[poseKey];
    }
    if (!sprite || !sprite.complete || sprite.naturalWidth <= 0) return false;

    const cfg = bossCfg.poses[poseKey];
    const aspect = sprite.naturalWidth / sprite.naturalHeight;
    const drawH = cfg.height;
    const drawW = drawH * aspect;
    const footY = this.h / 2 + 2;
    const groundDist = Math.max(0, this.groundY - (this.y + this.h));

    // Zemin gölgesi
    ctx.save();
    const shadowScale = clamp(1 - groundDist / 260, 0.35, 1);
    const shadowR = bossCfg.shadowRadius;
    ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(0, this.h / 2 + groundDist, shadowR * shadowScale, 8.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const walkHop = this.isWalking && groundDist < 2
      ? Math.abs(Math.sin(this.animTime * bossCfg.walkFreq)) * bossCfg.walkHop
      : 0;
    const flyBob = this.flying ? Math.sin(this.animTime * 4.2) * 5.5 : 0;
    const breathScaleY = 1 + Math.sin(this.animTime * 3.2) * 0.02;
    const airStretch = groundDist > 2 ? clamp(-this.vy / 1500, -0.06, 0.08) : 0;
    const windupCoil = this.state === 'windup' ? 0.04 : 0;
    const isStunned = this.state === 'stunned';
    const isDashing = this.state === 'attack' && Math.abs(this.vx) > 200;

    const scaleY = (breathScaleY + airStretch - windupCoil) * (isStunned ? 0.84 : 1);
    const scaleX = ((2 - breathScaleY) - airStretch * 0.65 + windupCoil * 0.8 + (isDashing ? 0.05 : 0)) * (isStunned ? 1.07 : 1);
    let tilt = this.isWalking ? Math.sin(this.animTime * bossCfg.walkFreq) * 0.03 : 0;
    if (this.flying) {
      tilt += Math.sin(this.animTime * 3.1) * 0.035;
      if (isDashing) tilt += 0.07;
    } else if (groundDist > 2) {
      tilt += clamp(this.vy / 3400, -0.08, 0.06);
    } else if (isStunned) {
      tilt += 0.1;
    } else if (isDashing) {
      tilt += 0.08;
    } else if (this.state === 'windup') {
      tilt -= 0.04;
    } else if (this.state === 'recover') {
      tilt += 0.03;
    }

    ctx.save();
    ctx.translate(0, footY - walkHop + flyBob);
    ctx.rotate(tilt);
    ctx.scale(scaleX, scaleY);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (flash) {
      ctx.filter = 'brightness(2.2) contrast(1.15)';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 14;
    } else if (this.state === 'windup' || isDashing) {
      ctx.shadowColor = this.accent;
      ctx.shadowBlur = 14 + Math.sin(this.animTime * 18) * 5;
    }

    ctx.drawImage(sprite, -drawW * cfg.anchorX, -drawH, drawW, drawH);
    ctx.restore();
    return true;
  }

  _drawGulyabani(ctx, bodyCol, breathe, flash = false) {
    if (this._drawSpriteBoss(ctx, 'gulyabani', flash)) return;

    // Görsel yüklenene kadar yedek silüet çizimi
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = this.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-42, 65);
    ctx.lineTo(-46, -15 + breathe);
    ctx.quadraticCurveTo(-30, -64 + breathe, 0, -62 + breathe);
    ctx.quadraticCurveTo(36, -60 + breathe, 44, -10 + breathe);
    ctx.lineTo(40, 65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sarı parlayan vahşi gözler
    ctx.fillStyle = '#ffd166';
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 12;
    ctx.fillRect(8, -42 + breathe, 14, 6);
    ctx.shadowBlur = 0;
  }

  _drawAlbasti(ctx, bodyCol, breathe, flash = false) {
    if (this._drawSpriteBoss(ctx, 'albasti', flash)) return;

    // Görsel yüklenene kadar yedek silüet çizimi
    const hair = Math.sin(this.animTime * 9) * 8;
    ctx.fillStyle = '#590d22';
    ctx.beginPath();
    ctx.moveTo(-10, -45 + breathe);
    ctx.quadraticCurveTo(-45, -20 + hair, -38, 35);
    ctx.lineTo(-8, 25);
    ctx.closePath();
    ctx.fill();

    // İnce çevik gövde + uzun pençeler
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-18, 50);
    ctx.lineTo(-14, -30 + breathe);
    ctx.lineTo(16, -30 + breathe);
    ctx.lineTo(22, 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(2, -40 + breathe, 13, 0, Math.PI * 2);
    ctx.fill();

    // Uzun pençeli el
    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 2.5;
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(14, -5 + breathe);
      ctx.lineTo(36, -2 + c * 7 + breathe);
      ctx.stroke();
    }

    ctx.fillStyle = '#ff4d6d';
    ctx.shadowColor = '#ff4d6d';
    ctx.shadowBlur = 10;
    ctx.fillRect(5, -43 + breathe, 7, 3.5);
    ctx.shadowBlur = 0;
  }

  _drawKamos(ctx, bodyCol, breathe, flash = false) {
    if (this._drawSpriteBoss(ctx, 'kamos', flash)) return;

    // Görsel yüklenene kadar yedek silüet çizimi
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#9d4edd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 8 + breathe, 42, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ağırlık kolları
    ctx.beginPath();
    ctx.arc(20, 22 + breathe, 18, 0, Math.PI * 2);
    ctx.fill();

    // Mor parlayan gözler
    ctx.fillStyle = '#e0aaff';
    ctx.shadowColor = '#9d4edd';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(14, -18 + breathe, 5, 0, Math.PI * 2);
    ctx.arc(28, -16 + breathe, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  _drawTepegoz(ctx, bodyCol, breathe, flash = false) {
    if (this._drawSpriteBoss(ctx, 'tepegoz', flash)) {
      // Tek göz zayıf nokta parıltısı (sersemlediğinde daha belirgin)
      const isStunned = this.state === 'stunned';
      const isCombat = this.state === 'windup' || this.state === 'attack' || this.state === 'recover';
      const eyeX = isStunned ? 24 : 17;
      const eyeY = isStunned ? -39 : isCombat ? -53 : -61;
      const pulse = 0.6 + 0.35 * Math.sin(this.animTime * (isStunned ? 14 : 6));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255, 190, 11, ${isStunned ? 0.42 * pulse : 0.28 * pulse})`;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, isStunned ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (isStunned) {
        ctx.strokeStyle = `rgba(255, 224, 102, ${0.72 * pulse})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 9.5 + Math.sin(this.animTime * 10) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const stunnedDrop = this.state === 'stunned' ? 28 : 0;
    // Zırhlı dev gövde
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#5bc0be';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-42, 74);
    ctx.lineTo(-48, -18 + breathe);
    ctx.lineTo(48, -18 + breathe);
    ctx.lineTo(42, 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Zırh plakaları
    ctx.strokeStyle = '#8d99ae';
    ctx.lineWidth = 2;
    ctx.strokeRect(-32, -8 + breathe, 64, 48);

    // Kafa
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(4, -44 + breathe + stunnedDrop, 26, 0, Math.PI * 2);
    ctx.fill();

    // PARLAYAN TEK GÖZ (Kritik nokta!)
    ctx.fillStyle = '#ffbe0b';
    ctx.shadowColor = '#ffbe0b';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(12, -46 + breathe + stunnedDrop, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff006e';
    ctx.beginPath();
    ctx.arc(14, -46 + breathe + stunnedDrop, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  _drawYelbegen(ctx, bodyCol, breathe, flash = false) {
    if (this._drawSpriteBoss(ctx, 'yelbegen', flash)) return;

    // Görsel yüklenene kadar yedek silüet çizimi
    const wingY = Math.sin(this.animTime * 9) * 28;
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#ff7b00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.quadraticCurveTo(-55, -55 + wingY, -78, -10 + wingY * 0.5);
    ctx.lineTo(-24, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ejderha gövdesi
    ctx.beginPath();
    ctx.ellipse(0, 6 + breathe * 0.5, 44, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3 Ejderha Başı (Çok başlı Yelbegen)
    const heads = [
      { x: 38, y: -24, col: '#ff5400' },
      { x: 52, y: -4, col: '#80ed99' },
      { x: 34, y: 16, col: '#ffd166' }
    ];
    for (const hd of heads) {
      ctx.strokeStyle = bodyCol;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(hd.x, hd.y);
      ctx.stroke();

      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.arc(hd.x, hd.y, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hd.col;
      ctx.shadowColor = hd.col;
      ctx.shadowBlur = 10;
      ctx.fillRect(hd.x + 2, hd.y - 4, 6, 4);
      ctx.shadowBlur = 0;
    }
  }

  _drawYek(ctx, bodyCol, breathe, flash = false) {
    if (this._drawSpriteBoss(ctx, 'yek', flash)) return;

    // Görsel yüklenene kadar yedek silüet çizimi
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#06d6a0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, 58);
    ctx.lineTo(-32, -26 + breathe);
    ctx.lineTo(32, -26 + breathe);
    ctx.lineTo(28, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dev kavisli boynuzlar
    ctx.beginPath();
    ctx.arc(0, -40 + breathe, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9d4edd';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-10, -50 + breathe);
    ctx.quadraticCurveTo(-30, -76, -12, -84);
    ctx.moveTo(10, -50 + breathe);
    ctx.quadraticCurveTo(30, -76, 12, -84);
    ctx.stroke();

    // Gözler
    ctx.fillStyle = '#06d6a0';
    ctx.shadowColor = '#06d6a0';
    ctx.shadowBlur = 12;
    ctx.fillRect(4, -44 + breathe, 8, 4);
    ctx.shadowBlur = 0;
  }

  _drawErlik(ctx, bodyCol, breathe, flash = false) {
    const enraged = this.hp < this.maxHp * 0.5;
    const auraCol = enraged ? '#ff002b' : '#ff4800';

    if (this._drawSpriteBoss(ctx, 'erlik', flash)) {
      // Görsele uygun kızıl Tamag aurası + zümrüt yılan kamçısı ışıltısı
      const isWhip = this.patternIndex === 2 && (this.state === 'windup' || this.state === 'recover');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const coreGlow = ctx.createRadialGradient(0, -10, 8, 0, -10, enraged ? 78 : 58);
      coreGlow.addColorStop(0, enraged ? 'rgba(255, 42, 42, 0.22)' : 'rgba(255, 72, 0, 0.14)');
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, -10, enraged ? 78 : 58, 0, Math.PI * 2);
      ctx.fill();

      // Yılan kamçısı elinin etrafında zümrüt zehir parıltısı
      const whipX = this.state === 'idle' ? 42 : -44;
      const whipY = this.state === 'idle' ? 14 : 20;
      const whipPulse = 0.55 + 0.35 * Math.sin(this.animTime * (isWhip ? 18 : 6));
      const whipGlow = ctx.createRadialGradient(whipX, whipY, 2, whipX, whipY, isWhip ? 34 : 22);
      whipGlow.addColorStop(0, `rgba(82, 183, 136, ${(isWhip ? 0.55 : 0.3) * whipPulse})`);
      whipGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = whipGlow;
      ctx.beginPath();
      ctx.arc(whipX, whipY, isWhip ? 34 : 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Görsel yüklenene kadar yedek silüet çizimi
    ctx.fillStyle = '#120305';
    ctx.strokeStyle = auraCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-46, 72);
    ctx.lineTo(-36, -32 + breathe);
    ctx.lineTo(36, -32 + breathe);
    ctx.lineTo(44, 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Taht / Demir Omuzluk dikenleri
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-36, -28 + breathe);
    ctx.lineTo(-56, -48 + breathe);
    ctx.lineTo(-20, -34 + breathe);
    ctx.moveTo(36, -28 + breathe);
    ctx.lineTo(56, -48 + breathe);
    ctx.lineTo(20, -34 + breathe);
    ctx.fill();

    // Baş ve Yeraltı Tacı
    ctx.beginPath();
    ctx.arc(0, -48 + breathe, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = auraCol;
    ctx.beginPath();
    ctx.moveTo(-14, -62 + breathe);
    ctx.lineTo(-22, -88 + breathe);
    ctx.lineTo(-4, -66 + breathe);
    ctx.lineTo(0, -92 + breathe);
    ctx.lineTo(4, -66 + breathe);
    ctx.lineTo(22, -88 + breathe);
    ctx.lineTo(14, -62 + breathe);
    ctx.closePath();
    ctx.fill();

    // Parlayan Kızıl Gözler
    ctx.fillStyle = '#ffb703';
    ctx.shadowColor = '#ff3300';
    ctx.shadowBlur = 16;
    ctx.fillRect(4, -52 + breathe, 10, 4);
    ctx.shadowBlur = 0;

    // Devasa Karanlık Demir Kılıç
    const swing = this.state === 'attack' ? 0.9 : -0.35;
    ctx.save();
    ctx.translate(22, -6 + breathe);
    ctx.rotate(swing);
    ctx.fillStyle = '#1b1d24';
    ctx.strokeStyle = auraCol;
    ctx.lineWidth = 2;
    ctx.fillRect(-5, -82, 10, 82);
    ctx.strokeRect(-5, -82, 10, 82);
    ctx.fillStyle = '#ffb703';
    ctx.fillRect(-14, -6, 28, 6);
    ctx.restore();
  }
}
