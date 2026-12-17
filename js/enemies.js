import { GRAVITY, rectIntersect } from './constants.js';
import { sound } from './audio.js';

const ENEMY_SPRITE_CONFIGS = {
  arcura: {
    walkFreq: 7.5,
    walkHop: 3.0,
    poses: {
      idle: { src: 'assets/enemies/arcura.png', height: 88, anchorX: 0.46 },
      combat: { src: 'assets/enemies/arcura-combat.png', height: 88, anchorX: 0.53 }
    }
  },
  cor: {
    walkFreq: 10.0,
    walkHop: 3.8,
    poses: {
      idle: { src: 'assets/enemies/cor.png', height: 86, anchorX: 0.44 },
      combat: { src: 'assets/enemies/cor-combat.png', height: 86, anchorX: 0.43 }
    }
  },
  karakoncolos: {
    walkFreq: 11.0,
    walkHop: 4.0,
    poses: {
      idle: { src: 'assets/enemies/karakoncolos.png', height: 80, anchorX: 0.48 },
      combat: { src: 'assets/enemies/karakoncolos-combat.png', height: 80, anchorX: 0.46 }
    }
  },
  merkut: {
    walkFreq: 8.0,
    walkHop: 2.0,
    poses: {
      idle: { src: 'assets/enemies/merkut.png', height: 78, anchorX: 0.57 },
      combat: { src: 'assets/enemies/merkut-combat.png', height: 78, anchorX: 0.47 }
    }
  },
  tulpar: {
    walkFreq: 8.5,
    walkHop: 2.5,
    poses: {
      idle: { src: 'assets/enemies/tulpar.png', height: 88, anchorX: 0.45 },
      combat: { src: 'assets/enemies/tulpar-combat.png', height: 88, anchorX: 0.46 }
    }
  },
  yalmavuz: {
    walkFreq: 7.0,
    walkHop: 2.8,
    poses: {
      idle: { src: 'assets/enemies/yalmavuz.png', height: 92, anchorX: 0.34 },
      combat: { src: 'assets/enemies/yalmavuz-combat.png', height: 92, anchorX: 0.34 }
    }
  }
};

const ENEMY_SPRITES = {};

export function ensureEnemySprites(enemyType) {
  if (typeof Image === 'undefined') return;
  const enemyCfg = ENEMY_SPRITE_CONFIGS[enemyType];
  if (!enemyCfg || ENEMY_SPRITES[enemyType]) return;

  ENEMY_SPRITES[enemyType] = {};
  for (const [poseKey, poseCfg] of Object.entries(enemyCfg.poses)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = poseCfg.src;
    ENEMY_SPRITES[enemyType][poseKey] = img;
  }
}

export class Minion {
  constructor(type, x, y, opts = {}) {
    this.type = type;
    ensureEnemySprites(type);
    this.x = x;
    this.y = y;
    this.homeX = x;
    this.homeY = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.dead = false;
    this.animTime = Math.random() * 10;
    this.hurtTimer = 0;
    this.attackCooldown = 1.0 + Math.random() * 0.7;
    this.attackAnimTimer = 0;
    this.lungeTimer = 0;
    this.onGround = false;
    this.groundPlat = null;
    this.patrolRange = opts.patrolRange ?? 160;
    this.isSummoned = opts.isSummoned ?? false;

    if (type === 'shadow_wolf') {
      this.name = 'Gölge Kurdu';
      this.w = 46;
      this.h = 30;
      this.hp = opts.hp ?? 48;
      this.maxHp = this.hp;
      this.damage = 14;
      this.speed = 135;
      this.color = '#7209b7';
      this.eyeColor = '#ff4d6d';
      this.flying = false;
    } else if (type === 'dark_spirit') {
      this.name = 'Karanlık Ruh';
      this.w = 34;
      this.h = 40;
      this.hp = opts.hp ?? 38;
      this.maxHp = this.hp;
      this.damage = 12;
      this.speed = 115;
      this.color = '#4cc9f0';
      this.eyeColor = '#90e0ef';
      this.flying = true;
    } else if (type === 'firefly_wisp') {
      this.name = 'Ruh Ateşi Böceği';
      this.w = 30;
      this.h = 30;
      this.hp = opts.hp ?? 34;
      this.maxHp = this.hp;
      this.damage = 11;
      this.speed = 90;
      this.color = opts.color || '#ff7b00';
      this.eyeColor = '#ffd166';
      this.flying = true;
    } else if (type === 'arcura') {
      this.name = 'Arçura';
      this.w = 48;
      this.h = 72;
      this.hp = opts.hp ?? 72;
      this.maxHp = this.hp;
      this.damage = 15;
      this.speed = 95;
      this.color = '#a3b18a';
      this.eyeColor = '#ffd166';
      this.flying = false;
    } else if (type === 'cor') {
      this.name = 'Çor';
      this.w = 44;
      this.h = 74;
      this.hp = opts.hp ?? 68;
      this.maxHp = this.hp;
      this.damage = 16;
      this.speed = 148;
      this.color = '#ff6d00';
      this.eyeColor = '#ffb703';
      this.flying = false;
    } else if (type === 'karakoncolos') {
      this.name = 'Kara Koncolos';
      this.w = 46;
      this.h = 68;
      this.hp = opts.hp ?? 64;
      this.maxHp = this.hp;
      this.damage = 15;
      this.speed = 155;
      this.color = '#8d6e63';
      this.eyeColor = '#ff4d6d';
      this.flying = false;
    } else if (type === 'merkut') {
      this.name = 'Merküt';
      this.w = 54;
      this.h = 52;
      this.hp = opts.hp ?? 58;
      this.maxHp = this.hp;
      this.damage = 14;
      this.speed = 165;
      this.color = '#d4a373';
      this.eyeColor = '#ffb703';
      this.flying = true;
    } else if (type === 'tulpar') {
      this.name = 'Tulpar';
      this.w = 62;
      this.h = 58;
      this.hp = opts.hp ?? 92;
      this.maxHp = this.hp;
      this.damage = 17;
      this.speed = 180;
      this.color = '#48cae4';
      this.eyeColor = '#ffd166';
      this.flying = true;
    } else if (type === 'yalmavuz') {
      this.name = 'Yalmavuz';
      this.w = 56;
      this.h = 78;
      this.hp = opts.hp ?? 112;
      this.maxHp = this.hp;
      this.damage = 20;
      this.speed = 105;
      this.color = '#f4a261';
      this.eyeColor = '#90e0ef';
      this.flying = false;
    } else {
      // tamag_guard
      this.name = 'Tamag Muhafızı';
      this.w = 40;
      this.h = 54;
      this.hp = opts.hp ?? 78;
      this.maxHp = this.hp;
      this.damage = 18;
      this.speed = 82;
      this.color = '#e63946';
      this.eyeColor = '#ffbe0b';
      this.flying = false;
    }

    if (opts.hpMult && opts.hp == null) {
      this.hp = Math.max(1, Math.round(this.hp * opts.hpMult));
      this.maxHp = this.hp;
    }
    if (opts.damageMult) {
      this.damage = Math.max(1, Math.round(this.damage * opts.damageMult));
    }
  }

  _hasGroundAt(probeX, footY, levelData) {
    for (const plat of levelData.platforms) {
      if (plat.crumbleState === 'broken') continue;
      if (
        probeX >= plat.x + 2 &&
        probeX <= plat.x + plat.w - 2 &&
        Math.abs(plat.y - footY) <= 14
      ) {
        return true;
      }
    }
    return false;
  }

  _canAdvanceOnGround(dir, distance, levelData) {
    if (!this.onGround) return true;
    const probeX = dir > 0 ? this.x + this.w + distance : this.x - distance;
    return this._hasGroundAt(probeX, this.y + this.h, levelData);
  }

  takeDamage(amount, particles, knockDir = 0) {
    if (this.dead) return;
    this.hp -= amount;
    this.hurtTimer = 0.16;
    if (knockDir !== 0 && !this.flying) {
      this.vx = knockDir * 110;
    }
    particles.spawnBurst(this.x + this.w / 2, this.y + this.h / 2, 7, {
      colors: [this.color, '#ffffff'],
      speedMin: 40,
      speedMax: 150,
      lifeMin: 0.18,
      lifeMax: 0.35
    });
    particles.spawnFloatingText(this.x + this.w / 2, this.y - 6, amount, '#ffe66d', 15);

    if (this.hp <= 0) {
      this.dead = true;
      sound.playHit(true);
      particles.spawnBurst(this.x + this.w / 2, this.y + this.h / 2, 18, {
        colors: [this.color, this.eyeColor, '#111111'],
        speedMin: 60,
        speedMax: 220,
        lifeMin: 0.3,
        lifeMax: 0.6
      });
    }
  }

  update(dt, player, levelData, projectiles, particles) {
    if (this.dead) return;
    this.animTime += dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.attackAnimTimer > 0) this.attackAnimTimer -= dt;
    if (this.lungeTimer > 0) this.lungeTimer -= dt;

    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const dx = player.centerX - cx;
    const dy = player.centerY - cy;
    const distToPlayer = Math.hypot(dx, dy);

    if (this.flying) {
      if (this.type === 'dark_spirit') {
        if (distToPlayer < 480) {
          const dirX = dx / (distToPlayer || 1);
          const dirY = dy / (distToPlayer || 1);
          this.vx = dirX * this.speed;
          this.vy = dirY * this.speed + Math.sin(this.animTime * 4) * 35;
          this.facing = dx >= 0 ? 1 : -1;
        } else {
          this.vx = Math.cos(this.animTime * 1.4) * 45;
          this.vy = Math.sin(this.animTime * 2.5) * 28;
        }
      } else if (this.type === 'merkut') {
        // Merküt: Kartal süzülüşü + dalış + keskin tüy bıçakları
        this.facing = dx >= 0 ? 1 : -1;
        if (distToPlayer < 480) {
          const targetX = player.centerX - this.facing * 170 + Math.sin(this.animTime * 2.2) * 70;
          const targetY = player.centerY - 95 + Math.sin(this.animTime * 3.4) * 28;
          this.vx = Math.max(-this.speed, Math.min(this.speed, (targetX - cx) * 2.4));
          this.vy = Math.max(-this.speed, Math.min(this.speed, (targetY - cy) * 2.6));
          if (this.attackCooldown <= 0) {
            this.attackCooldown = 2.1;
            this.attackAnimTimer = 0.4;
            const base = Math.atan2(dy, dx);
            for (const off of [-0.14, 0.14]) {
              const a = base + off;
              projectiles.spawn({
                owner: 'enemy',
                type: 'merkut_feather',
                x: cx + this.facing * 18,
                y: cy + 4,
                vx: Math.cos(a) * 350,
                vy: Math.sin(a) * 350,
                radius: 8,
                damage: this.damage,
                life: 2.0,
                color: '#bc6c25',
                secondary: '#ffd166'
              });
            }
          }
        } else {
          const tx = this.homeX + Math.sin(this.animTime * 1.4) * this.patrolRange;
          const ty = this.homeY + Math.cos(this.animTime * 2.2) * 26;
          this.vx = (tx - this.x) * 1.8;
          this.vy = (ty - this.y) * 1.8;
          this.facing = this.vx >= 0 ? 1 : -1;
        }
      } else if (this.type === 'tulpar') {
        // Tulpar: Mavi-turkuaz alevli gök atı — süzülüş ve ikiz ruh alevi atışı
        this.facing = dx >= 0 ? 1 : -1;
        if (Math.random() < 0.55) {
          particles.spawnParticle({
            x: cx - this.facing * 16 + (Math.random() - 0.5) * 24,
            y: cy + 12 + (Math.random() - 0.5) * 12,
            vx: -this.vx * 0.2,
            vy: -22 - Math.random() * 20,
            size: 3.4,
            color: Math.random() > 0.35 ? '#48cae4' : '#caf0f8',
            life: 0.3,
            shape: 'spark'
          });
        }
        if (distToPlayer < 500) {
          const targetX = player.centerX - this.facing * 200 + Math.cos(this.animTime * 1.8) * 80;
          const targetY = player.centerY - 85 + Math.sin(this.animTime * 3.0) * 32;
          this.vx = Math.max(-this.speed, Math.min(this.speed, (targetX - cx) * 2.5));
          this.vy = Math.max(-this.speed, Math.min(this.speed, (targetY - cy) * 2.5));
          if (this.attackCooldown <= 0) {
            this.attackCooldown = 1.95;
            this.attackAnimTimer = 0.45;
            const base = Math.atan2(dy, dx);
            for (const off of [-0.12, 0.12]) {
              const a = base + off;
              projectiles.spawn({
                owner: 'enemy',
                type: 'tulpar_flame',
                x: cx + this.facing * 22,
                y: cy - 4,
                vx: Math.cos(a) * 375,
                vy: Math.sin(a) * 375,
                radius: 10,
                damage: this.damage,
                life: 2.2,
                color: '#48cae4',
                secondary: '#caf0f8'
              });
            }
          }
        } else {
          const tx = this.homeX + Math.sin(this.animTime * 1.5) * this.patrolRange;
          const ty = this.homeY + Math.cos(this.animTime * 2.0) * 28;
          this.vx = (tx - this.x) * 1.9;
          this.vy = (ty - this.y) * 1.9;
          this.facing = this.vx >= 0 ? 1 : -1;
        }
      } else {
        // firefly_wisp: süzülür ve menzilli kıvılcım atar
        const targetX = this.homeX + Math.sin(this.animTime * 1.3) * 90;
        const targetY = this.homeY + Math.cos(this.animTime * 2.1) * 32;
        this.vx = (targetX - this.x) * 1.8;
        this.vy = (targetY - this.y) * 1.8;
        this.facing = dx >= 0 ? 1 : -1;

        if (distToPlayer < 470 && this.attackCooldown <= 0) {
          this.attackCooldown = 2.1;
          const len = distToPlayer || 1;
          projectiles.spawn({
            owner: 'enemy',
            type: 'wisp_orb',
            x: cx,
            y: cy,
            vx: (dx / len) * 280,
            vy: (dy / len) * 280,
            radius: 7,
            damage: this.damage,
            life: 2.2,
            color: this.color,
            secondary: this.eyeColor
          });
        }
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
    } else {
      // Yerde yürüyen düşmanlar & özel yetenekler
      if (this.type === 'cor' && Math.random() < 0.5) {
        particles.spawnParticle({
          x: cx + (Math.random() - 0.5) * this.w * 0.7,
          y: cy + (Math.random() - 0.5) * this.h * 0.6,
          vx: (Math.random() - 0.5) * 25,
          vy: -45 - Math.random() * 35,
          size: 3.2,
          color: Math.random() > 0.35 ? '#ff6d00' : '#ffb703',
          life: 0.32,
          shape: 'spark'
        });
      }

      if (this.lungeTimer > 0) {
        // Atılım / Mızrak hamlesi sırasındaki hız korunur
      } else if (distToPlayer < 440 && Math.abs(dy) < 160) {
        this.facing = dx >= 0 ? 1 : -1;

        if (this.type === 'arcura') {
          // Arçura: Mesafeyi korur ve altın güneş küresi fırlatır
          if (distToPlayer < 140) {
            this.vx += (-this.facing * this.speed * 0.85 - this.vx) * Math.min(1, 7 * dt);
          } else if (distToPlayer > 270) {
            this.vx += (this.facing * this.speed * 0.85 - this.vx) * Math.min(1, 7 * dt);
          } else {
            this.vx *= 0.85;
          }
          if (this.attackCooldown <= 0) {
            this.attackCooldown = 1.85;
            this.attackAnimTimer = 0.45;
            const len = distToPlayer || 1;
            projectiles.spawn({
              owner: 'enemy',
              type: 'arcura_orb',
              x: cx + this.facing * 24,
              y: cy - 12,
              vx: (dx / len) * 320,
              vy: (dy / len) * 320,
              radius: 10,
              damage: this.damage,
              life: 2.3,
              color: '#ffd166',
              secondary: '#a3b18a'
            });
          }
        } else if (this.type === 'cor') {
          // Çor: Alevli koşu + kor topu fırlatma
          this.vx += (this.facing * this.speed * 1.15 - this.vx) * Math.min(1, 8 * dt);
          if (distToPlayer > 110 && this.attackCooldown <= 0) {
            this.attackCooldown = 1.95;
            this.attackAnimTimer = 0.42;
            projectiles.spawn({
              owner: 'enemy',
              type: 'cor_ember',
              x: cx + this.facing * 20,
              y: cy - 10,
              vx: Math.max(-340, Math.min(340, dx * 1.1)),
              vy: -220,
              gravity: 460,
              radius: 10,
              damage: this.damage,
              life: 2.1,
              color: '#ff6d00',
              secondary: '#ffb703'
            });
          }
        } else if (this.type === 'karakoncolos') {
          // Kara Koncolos: Hızlı takip + yakın sıçrama (kenarda değilse) + dönen balta fırlatma
          this.vx += (this.facing * this.speed * 1.1 - this.vx) * Math.min(1, 8 * dt);
          if (
            distToPlayer < 165 &&
            this.onGround &&
            this.attackCooldown <= 0 &&
            this._canAdvanceOnGround(this.facing, 65, levelData)
          ) {
            this.attackCooldown = 1.8;
            this.attackAnimTimer = 0.45;
            this.lungeTimer = 0.32;
            this.vy = -340;
            this.vx = this.facing * 250;
          } else if (this.attackCooldown <= 0) {
            this.attackCooldown = 2.15;
            this.attackAnimTimer = 0.45;
            projectiles.spawn({
              owner: 'enemy',
              type: 'koncolos_axe',
              x: cx + this.facing * 18,
              y: cy - 14,
              vx: Math.max(-350, Math.min(350, dx * 1.05)),
              vy: -240,
              gravity: 480,
              radius: 10,
              damage: this.damage,
              life: 2.1,
              color: '#adb5bd',
              secondary: '#8d6e63'
            });
          }
        } else if (this.type === 'yalmavuz') {
          // Yalmavuz: Ağır altın zırhlı mızrak hamlesi (kenarda değilse) & delici mızrak dalgası
          this.vx += (this.facing * this.speed - this.vx) * Math.min(1, 7 * dt);
          if (
            distToPlayer < 210 &&
            this.attackCooldown <= 0 &&
            this._canAdvanceOnGround(this.facing, 55, levelData)
          ) {
            this.attackCooldown = 1.9;
            this.attackAnimTimer = 0.48;
            this.lungeTimer = 0.32;
            this.vx = this.facing * 290;
            particles.spawnBurst(cx + this.facing * 24, cy, 8, {
              colors: ['#ffd166', '#ffffff'],
              speedMin: 50,
              speedMax: 150
            });
          } else if (this.attackCooldown <= 0) {
            this.attackCooldown = 2.1;
            this.attackAnimTimer = 0.45;
            projectiles.spawn({
              owner: 'enemy',
              type: 'yalmavuz_spear',
              x: cx + this.facing * 30,
              y: cy - 6,
              vx: this.facing * 410,
              vy: 0,
              radius: 11,
              damage: this.damage,
              life: 1.9,
              color: '#ffd166',
              secondary: '#e2e8f0'
            });
          }
        } else {
          const lungeMult = this.type === 'shadow_wolf' && distToPlayer < 210 ? 1.55 : 1.1;
          this.vx += (this.facing * this.speed * lungeMult - this.vx) * Math.min(1, 8 * dt);
        }
      } else {
        if (this.x < this.homeX - this.patrolRange) this.facing = 1;
        if (this.x > this.homeX + this.patrolRange) this.facing = -1;
        this.vx += (this.facing * this.speed * 0.65 - this.vx) * Math.min(1, 6 * dt);
      }

      this.vy += GRAVITY * dt;
      const prevX = this.x;
      this.x += this.vx * dt;

      // Yerde yürüyen düşmanlar uçurum/boşluk kenarından aşağı atlamasın
      if (this.onGround && Math.abs(this.vx) > 1) {
        const moveDir = this.vx > 0 ? 1 : -1;
        const leadX = moveDir > 0 ? this.x + this.w - 2 : this.x + 2;
        if (!this._hasGroundAt(leadX, this.y + this.h, levelData)) {
          this.x = prevX;
          this.vx = 0;
          this.lungeTimer = 0;
          if (!(distToPlayer < 440 && Math.abs(dy) < 160)) {
            this.facing *= -1;
          }
        }
      }

      for (const plat of levelData.platforms) {
        if (plat.oneWay || plat.crumbleState === 'broken') continue;
        if (rectIntersect(this, plat)) {
          if (this.vx > 0) this.x = plat.x - this.w;
          else if (this.vx < 0) this.x = plat.x + plat.w;
          this.facing *= -1;
          this.vx = 0;
        }
      }

      this.y += this.vy * dt;
      this.onGround = false;
      this.groundPlat = null;
      const prevBottom = this.y + this.h - this.vy * dt;
      for (const plat of levelData.platforms) {
        if (plat.crumbleState === 'broken') continue;
        if (plat.oneWay) {
          if (this.vy >= 0 && prevBottom <= plat.y + 10 && rectIntersect(this, plat)) {
            this.y = plat.y - this.h;
            this.vy = 0;
            this.onGround = true;
            this.groundPlat = plat;
          }
        } else if (rectIntersect(this, plat)) {
          if (this.vy > 0) {
            this.y = plat.y - this.h;
            this.vy = 0;
            this.onGround = true;
            this.groundPlat = plat;
          } else if (this.vy < 0) {
            this.y = plat.y + plat.h;
            this.vy = 0;
          }
        }
      }

      if (this.y > 900) this.dead = true;
    }

    // Oyuncuya temas hasarı
    if (rectIntersect(this, player)) {
      player.takeDamage(this.damage, dx >= 0 ? 1 : -1, particles);
    }
  }

  render(ctx, cameraX, cameraY) {
    if (this.dead) return;
    const cx = this.x + this.w / 2 - cameraX;
    const cy = this.y + this.h / 2 - cameraY;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(this.facing, 1);

    const flash = this.hurtTimer > 0;
    const bodyColor = flash ? '#ffffff' : '#0b0c12';

    // Glow
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
    aura.addColorStop(0, `${this.color}55`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    if (ENEMY_SPRITE_CONFIGS[this.type] && this._drawSpriteEnemy(ctx, flash)) {
      // Sprite düşman çizildi
    } else if (this.type === 'shadow_wolf') {
      const stride = Math.sin(this.animTime * 12) * 6;
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 2, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // Kafa ve kulaklar
      ctx.beginPath();
      ctx.arc(15, -4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(11, -10);
      ctx.lineTo(14, -18);
      ctx.lineTo(18, -10);
      ctx.fill();
      // Bacaklar
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(-12 - stride, 15);
      ctx.moveTo(10, 6);
      ctx.lineTo(12 + stride, 15);
      ctx.stroke();
      // Göz
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(16, -6, 4, 2.5);
    } else if (this.type === 'dark_spirit') {
      const wave = Math.sin(this.animTime * 6) * 4;
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(15, -10, 12, 8);
      ctx.lineTo(6, 18 + wave);
      ctx.lineTo(0, 12 - wave);
      ctx.lineTo(-8, 18 + wave);
      ctx.lineTo(-12, 6);
      ctx.quadraticCurveTo(-14, -12, 0, -18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(2, -7, 4, 3);
      ctx.fillRect(-5, -7, 4, 3);
    } else if (this.type === 'firefly_wisp') {
      const wing = Math.sin(this.animTime * 22) * 8;
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-6, -8 + wing * 0.3, 8, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = this.eyeColor;
      ctx.beginPath();
      ctx.arc(2, -1, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // tamag_guard (ve sprite henüz yüklenmemişse geçici yedek silüet)
      const march = Math.sin(this.animTime * 7) * 5;
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-13, -15, 26, 34);
      ctx.strokeRect(-13, -15, 26, 34);
      // Boynuzlu baş
      ctx.beginPath();
      ctx.arc(0, -21, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7, -25);
      ctx.lineTo(-14, -34);
      ctx.lineTo(-3, -27);
      ctx.moveTo(7, -25);
      ctx.lineTo(14, -34);
      ctx.lineTo(3, -27);
      ctx.fill();
      // Bacaklar
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-6, 18);
      ctx.lineTo(-6 - march, 27);
      ctx.moveTo(6, 18);
      ctx.lineTo(6 + march, 27);
      ctx.stroke();
      // Göz
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(2, -23, 5, 2.8);
    }

    ctx.restore();

    // Küçük can barı (hasar aldıysa)
    if (this.hp < this.maxHp) {
      const bw = 38;
      const spriteCfg = ENEMY_SPRITE_CONFIGS[this.type];
      const visualH = spriteCfg ? spriteCfg.poses.idle.height : this.h;
      const bx = this.x + this.w / 2 - bw / 2 - cameraX;
      const by = this.y + this.h - visualH - 12 - cameraY;
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(bx, by, bw, 4);
      ctx.fillStyle = this.color;
      ctx.fillRect(bx, by, bw * Math.max(0, this.hp / this.maxHp), 4);
    }
  }

  _drawSpriteEnemy(ctx, flash) {
    const enemyCfg = ENEMY_SPRITE_CONFIGS[this.type];
    const spriteMap = ENEMY_SPRITES[this.type];
    if (!enemyCfg || !spriteMap) return false;

    const isCombat = this.attackAnimTimer > 0 || this.lungeTimer > 0;
    const preferredKey = isCombat ? 'combat' : 'idle';
    const fallbackKey = isCombat ? 'idle' : 'combat';

    let poseKey = preferredKey;
    let sprite = spriteMap[poseKey];
    if (!sprite || !sprite.complete || sprite.naturalWidth <= 0) {
      poseKey = fallbackKey;
      sprite = spriteMap[poseKey];
    }
    if (!sprite || !sprite.complete || sprite.naturalWidth <= 0) return false;

    const cfg = enemyCfg.poses[poseKey];
    const aspect = sprite.naturalWidth / sprite.naturalHeight;
    const drawH = cfg.height;
    const drawW = drawH * aspect;
    const footY = this.h / 2 + 2;

    const speedRatio = Math.min(1, Math.abs(this.vx) / (this.speed || 100));
    const walkHop = !this.flying && this.onGround
      ? Math.abs(Math.sin(this.animTime * enemyCfg.walkFreq)) * enemyCfg.walkHop * speedRatio
      : 0;
    const flyBob = this.flying ? Math.sin(this.animTime * 4.5) * 4.5 : 0;
    const breathScaleY = 1 + Math.sin(this.animTime * 3.8) * 0.02;
    const lungeScaleX = this.lungeTimer > 0 ? 1.07 : 1;
    let tilt = !this.flying
      ? Math.sin(this.animTime * enemyCfg.walkFreq) * 0.03 * speedRatio
      : Math.sin(this.animTime * 3.4) * 0.04;
    if (this.lungeTimer > 0) tilt += 0.09;

    ctx.save();
    ctx.translate(0, footY - walkHop + flyBob);
    ctx.rotate(tilt);
    ctx.scale((2 - breathScaleY) * lungeScaleX, breathScaleY);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (flash) {
      ctx.filter = 'brightness(2.2) contrast(1.15)';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
    } else if (this.attackAnimTimer > 0 || this.lungeTimer > 0) {
      ctx.shadowColor = this.eyeColor;
      ctx.shadowBlur = 10;
    }

    ctx.drawImage(sprite, -drawW * cfg.anchorX, -drawH, drawW, drawH);
    ctx.restore();
    return true;
  }
}
