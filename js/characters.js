import { GRAVITY, MAX_FALL_SPEED, clamp, rectIntersect } from './constants.js';
import { sound } from './audio.js';

export const CHARACTER_DEFS = {
  kizagan: {
    id: 'kizagan',
    name: 'KIZAGAN',
    title: 'Savaş ve Gök Tanrısı',
    tamga: '𐰴',
    primaryColor: '#ffd166',
    secondaryColor: '#e07a38',
    glowColor: 'rgba(255, 209, 102, 0.52)',
    spriteSrc: 'assets/characters/kizagan.png',
    spriteDraw: { height: 78, anchorX: 0.49, footY: 57 },
    spritePoses: {
      idle: { src: 'assets/characters/kizagan.png', height: 78, anchorX: 0.49 },
      run: { src: 'assets/characters/kizagan-run.png', height: 76, anchorX: 0.5 },
      jump: { src: 'assets/characters/kizagan-jump.png', height: 82, anchorX: 0.49 },
      attack: { src: 'assets/characters/kizagan-attack.png', height: 78, anchorX: 0.47 },
      crouch: { src: 'assets/characters/kizagan-crouch.png', height: 56, anchorX: 0.48 }
    },
    maxHp: 120,
    speed: 315,
    jumpForce: 725,
    maxJumps: 1,
    canGlide: true,
    attackCooldown: 0.36,
    damage: 30,
    stats: {
      hiz: 3,
      ziplama: 5,
      hasar: 4,
      saldiriHizi: 3
    },
    abilityName: 'Gök Süzülüşü & Altın Kılıç Dalgası',
    description:
      'Altın kanatlı gök savaşçısı. En yükseğe zıplar, havada zıplamaya basılı tutunca süzülür ve kılıcından çapraz aşağı Altın Şimşek Dalgası savurur.'
  },
  mergen: {
    id: 'mergen',
    name: 'MERGEN',
    title: 'Bilgelik ve Avcılık Tanrısı',
    tamga: '𐰢',
    primaryColor: '#f6bd60',
    secondaryColor: '#e76f51',
    glowColor: 'rgba(246, 189, 96, 0.48)',
    spriteSrc: 'assets/characters/mergen.png',
    spriteDraw: { height: 74, anchorX: 0.5, footY: 57 },
    spritePoses: {
      idle: { src: 'assets/characters/mergen.png', height: 74, anchorX: 0.5 },
      run: { src: 'assets/characters/mergen-run.png', height: 78, anchorX: 0.48 },
      jump: { src: 'assets/characters/mergen-jump.png', height: 78, anchorX: 0.46 },
      attack: { src: 'assets/characters/mergen-attack.png', height: 82, anchorX: 0.38 },
      crouch: { src: 'assets/characters/mergen-crouch.png', height: 55, anchorX: 0.5 }
    },
    maxHp: 100,
    speed: 410,
    jumpForce: 635,
    maxJumps: 2,
    canGlide: false,
    attackCooldown: 0.17,
    damage: 18,
    stats: {
      hiz: 5,
      ziplama: 4,
      hasar: 3,
      saldiriHizi: 5
    },
    abilityName: 'Çift Sıçrama & Kurt Okları',
    description:
      'Kurt başlı yaylı bozkır avcısı. En hızlı koşar, havadayken ikinci kez zıplayabilir ve seri Kurt Okları fırlatır.'
  },
  odana: {
    id: 'odana',
    name: 'OD ANA',
    title: 'Ateş Tanrıçası',
    tamga: '𐰆',
    primaryColor: '#ff6d00',
    secondaryColor: '#ffb703',
    glowColor: 'rgba(255, 109, 0, 0.55)',
    spriteSrc: 'assets/characters/odana.png',
    spriteDraw: { height: 76, anchorX: 0.49, footY: 57 },
    spritePoses: {
      idle: { src: 'assets/characters/odana.png', height: 76, anchorX: 0.49 },
      run: { src: 'assets/characters/odana-run.png', height: 76, anchorX: 0.56 },
      jump: { src: 'assets/characters/odana-jump.png', height: 84, anchorX: 0.5 },
      attack: { src: 'assets/characters/odana-attack.png', height: 76, anchorX: 0.38 },
      crouch: { src: 'assets/characters/odana-crouch.png', height: 58, anchorX: 0.48 }
    },
    maxHp: 135,
    speed: 245,
    jumpForce: 595,
    maxJumps: 1,
    canGlide: false,
    attackCooldown: 0.66,
    damage: 73,
    stats: {
      hiz: 2,
      ziplama: 2,
      hasar: 5,
      saldiriHizi: 2
    },
    abilityName: 'Kor Ateş Topu (Geniş Alan)',
    description:
      'Alevlerin kadim hanımı. Ağır ve yavaş ilerler fakat ellerinden fırlattığı ateş girdabıyla çarptığı yerde patlayarak geniş alan hasarı verir.'
  }
};

const CHARACTER_SPRITES = {};
const CHARACTER_POSE_SPRITES = {};

export function ensureCharacterSprites(charId) {
  if (typeof Image === 'undefined') return;
  const def = CHARACTER_DEFS[charId];
  if (!def) return;

  if (!CHARACTER_SPRITES[def.id]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = def.spriteSrc;
    CHARACTER_SPRITES[def.id] = img;
  }

  if (def.spritePoses && !CHARACTER_POSE_SPRITES[def.id]) {
    CHARACTER_POSE_SPRITES[def.id] = {};
    for (const [poseKey, poseCfg] of Object.entries(def.spritePoses)) {
      const poseImg = new Image();
      poseImg.decoding = 'async';
      poseImg.src = poseCfg.src;
      CHARACTER_POSE_SPRITES[def.id][poseKey] = poseImg;
    }
  }
}

export class Player {
  constructor(charId, x, y) {
    this.def = CHARACTER_DEFS[charId] || CHARACTER_DEFS.kizagan;
    this.id = this.def.id;
    ensureCharacterSprites(this.id);
    this.x = x;
    this.y = y;
    this.w = 34;
    this.standHeight = 56;
    this.crouchHeight = 34;
    this.h = this.standHeight;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 sağ, -1 sol

    this.hp = this.def.maxHp;
    this.maxHp = this.def.maxHp;

    this.onGround = false;
    this.isCrouching = false;
    this.jumpsRemaining = this.def.maxJumps;
    this.isGliding = false;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;

    this.attackTimer = 0;
    this.attackAnimTimer = 0;
    this.invulnTimer = 0;
    this.slowTimer = 0;
    this.slowFactor = 1;

    this.animTime = 0;
    this.wasOnGround = false;
    this.landSquashTimer = 0;
    this.lastSafeX = x;
    this.lastSafeY = y;
    this.standingPlatform = null;
    this.trailTimer = 0;
  }

  get centerX() {
    return this.x + this.w / 2;
  }

  get centerY() {
    return this.y + this.h / 2;
  }

  applySlow(factor, duration) {
    this.slowFactor = Math.min(this.slowFactor, factor);
    this.slowTimer = Math.max(this.slowTimer, duration);
  }

  _canStandUp(levelData) {
    if (this.h >= this.standHeight) return true;
    const bottom = this.y + this.h;
    const standBox = {
      x: this.x,
      y: bottom - this.standHeight,
      w: this.w,
      h: this.standHeight
    };
    for (const plat of levelData.platforms) {
      if (plat.oneWay || plat.crumbleState === 'broken') continue;
      if (rectIntersect(standBox, plat)) return false;
    }
    return true;
  }

  _setCrouchState(crouching, levelData) {
    if (crouching === this.isCrouching) return true;
    if (crouching) {
      const bottom = this.y + this.h;
      this.isCrouching = true;
      this.h = this.crouchHeight;
      this.y = bottom - this.h;
      return true;
    }
    if (!this._canStandUp(levelData)) return false;
    const bottom = this.y + this.h;
    this.isCrouching = false;
    this.h = this.standHeight;
    this.y = bottom - this.h;
    return true;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  takeDamage(amount, knockDir = 0, particles) {
    if (this.invulnTimer > 0 || this.hp <= 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.85;
    this.vy = -260;
    if (knockDir !== 0) {
      this.vx = knockDir * 240;
    }
    sound.playPlayerHurt();
    if (particles) {
      particles.spawnBurst(this.centerX, this.centerY, 14, {
        colors: [this.def.primaryColor, '#ff2a55', '#ffffff'],
        speedMin: 80,
        speedMax: 240
      });
      particles.spawnFloatingText(this.centerX, this.y - 10, `-${amount}`, '#ff4d6d', 18);
    }
    return true;
  }

  update(dt, input, levelData, particles, projectiles, arenaLock) {
    this.animTime += dt;
    if (this.attackTimer > 0) this.attackTimer -= dt;
    if (this.attackAnimTimer > 0) this.attackAnimTimer -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.landSquashTimer > 0) this.landSquashTimer = Math.max(0, this.landSquashTimer - dt);
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      if (this.slowTimer <= 0) this.slowFactor = 1;
    }

    // Hareketli platform üzerindeyse platform delta'sı kadar taşı
    if (this.onGround && this.standingPlatform && this.standingPlatform.dx) {
      this.x += this.standingPlatform.dx;
    }

    // Eğilme durumu (yerdeyken S / Aşağı Ok / C)
    const wantsCrouch = this.onGround && input.down;
    this._setCrouchState(wantsCrouch, levelData);

    // Yatay giriş
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    const crouchMult = this.isCrouching ? 0.45 : 1;
    const effectiveSpeed = this.def.speed * this.slowFactor * crouchMult;
    const targetVx = moveDir * effectiveSpeed;
    const onIce = this.onGround && this.standingPlatform && this.standingPlatform.ice;
    const accel = this.onGround ? (onIce ? 3.2 : 18) : 11;
    this.vx += (targetVx - this.vx) * Math.min(1, accel * dt);
    if (moveDir === 0 && Math.abs(this.vx) < 2) {
      this.vx = 0;
    }

    // Coyote time & Jump buffer
    if (this.onGround) {
      this.coyoteTimer = 0.1;
      this.jumpsRemaining = this.def.maxJumps;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      this.jumpBuffer = 0.11;
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }

    // Zıplama
    if (this.jumpBuffer > 0) {
      if (this.coyoteTimer > 0) {
        if (!this.isCrouching || this._setCrouchState(false, levelData)) {
          this.vy = -this.def.jumpForce * (this.slowFactor < 0.8 ? 0.85 : 1);
          this.onGround = false;
          this.coyoteTimer = 0;
          this.jumpBuffer = 0;
          this.jumpsRemaining = this.def.maxJumps - 1;
          sound.playJump(false);
          particles.spawnBurst(this.centerX, this.y + this.h, 8, {
            color: this.def.primaryColor,
            speedMin: 30,
            speedMax: 110,
            angleMin: Math.PI,
            angleMax: Math.PI * 2,
            gravity: 100
          });
        }
      } else if (this.jumpsRemaining > 0) {
        // Mergen Çift Zıplama
        this.vy = -this.def.jumpForce * 0.92;
        this.jumpsRemaining--;
        this.jumpBuffer = 0;
        sound.playJump(true);
        particles.spawnShockwave(this.centerX, this.y + this.h, 46, this.def.primaryColor, 2.5, 0.28);
        particles.spawnBurst(this.centerX, this.y + this.h, 12, {
          colors: [this.def.primaryColor, this.def.secondaryColor],
          speedMin: 50,
          speedMax: 160,
          gravity: 40
        });
      }
    }

    // Kızagan Havada Süzülme (Glide)
    this.isGliding = false;
    if (this.def.canGlide && !this.onGround && input.jumpHeld && this.vy > 30) {
      this.isGliding = true;
      this.vy = Math.min(this.vy + GRAVITY * 0.25 * dt, 115);
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = 0.05;
        particles.spawnParticle({
          x: this.centerX + (Math.random() - 0.5) * 32,
          y: this.y + 14 + Math.random() * 10,
          vx: -this.vx * 0.15 + (Math.random() - 0.5) * 24,
          vy: -16 - Math.random() * 16,
          size: 3.2,
          color: Math.random() > 0.35 ? '#ffd166' : '#fff3c4',
          life: 0.38
        });
      }
    } else {
      this.vy = Math.min(MAX_FALL_SPEED, this.vy + GRAVITY * dt);
    }

    // Od Ana yürürken ve zıplarken alev/kor izi, Mergen koşarken bozkır tozu ve altın kıvılcım bırakır
    if (this.id === 'odana') {
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        const isSprinting = this.onGround && Math.abs(this.vx) > 120;
        this.trailTimer = isSprinting ? 0.045 : 0.075;
        particles.spawnParticle({
          x: isSprinting
            ? this.centerX - this.facing * (10 + Math.random() * 12)
            : this.centerX + (Math.random() - 0.5) * 24,
          y: isSprinting
            ? this.y + this.h - 4 - Math.random() * 14
            : this.y + this.h * (0.25 + Math.random() * 0.62),
          vx: isSprinting ? -this.facing * (45 + Math.random() * 55) : (Math.random() - 0.5) * 22,
          vy: -38 - Math.random() * 42,
          size: (isSprinting ? 3.8 : 2.8) + Math.random() * 2.4,
          color: Math.random() > 0.45 ? '#ff6d00' : Math.random() > 0.4 ? '#ffb703' : '#fff3c4',
          life: isSprinting ? 0.36 : 0.44,
          shape: Math.random() > 0.65 ? 'spark' : 'circle'
        });
      }
    } else if (this.id === 'mergen') {
      this.trailTimer -= dt;
      if (this.onGround && !this.isCrouching && Math.abs(this.vx) > 200) {
        if (this.trailTimer <= 0) {
          this.trailTimer = 0.055;
          particles.spawnParticle({
            x: this.centerX - this.facing * (8 + Math.random() * 10),
            y: this.y + this.h - 3 - Math.random() * 4,
            vx: -this.facing * (35 + Math.random() * 45),
            vy: -14 - Math.random() * 26,
            size: 4 + Math.random() * 3.5,
            endSize: 1.5,
            color: Math.random() > 0.25 ? 'rgba(205, 186, 152, 0.55)' : '#f6bd60',
            glow: false,
            life: 0.28,
            shape: 'smoke'
          });
        }
      } else if (this.trailTimer <= 0) {
        this.trailTimer = 0.16;
        particles.spawnParticle({
          x: this.centerX + (Math.random() - 0.5) * 28,
          y: this.y + this.h * (0.25 + Math.random() * 0.6),
          vx: (Math.random() - 0.5) * 18 + (levelData.theme.windPush || 0) * 0.2,
          vy: -20 - Math.random() * 22,
          size: 2.2 + Math.random() * 1.4,
          color: Math.random() > 0.35 ? '#f6bd60' : '#e76f51',
          life: 0.48
        });
      }
    }

    // Yatay çarpışma
    const prevX = this.x;
    this.x += this.vx * dt;
    const minX = arenaLock ? arenaLock.minX : 0;
    const maxX = arenaLock ? arenaLock.maxX - this.w : levelData.width - this.w;
    this.x = clamp(this.x, minX, maxX);

    for (const plat of levelData.platforms) {
      if (plat.oneWay || plat.crumbleState === 'broken') continue;
      if (rectIntersect(this, plat)) {
        if (prevX + this.w <= plat.x + 1) {
          this.x = plat.x - this.w;
        } else if (prevX >= plat.x + plat.w - 1) {
          this.x = plat.x + plat.w;
        } else {
          const overlapLeft = this.x + this.w - plat.x;
          const overlapRight = plat.x + plat.w - this.x;
          this.x = overlapLeft < overlapRight ? plat.x - this.w : plat.x + plat.w;
        }
        this.vx = 0;
      }
    }

    // Dikey çarpışma
    const prevBottom = this.y + this.h;
    this.y += this.vy * dt;
    this.onGround = false;
    this.standingPlatform = null;

    for (const plat of levelData.platforms) {
      if (plat.crumbleState === 'broken') continue;
      if (plat.oneWay) {
        if (
          this.vy >= 0 &&
          prevBottom <= plat.y + 10 &&
          rectIntersect(this, plat)
        ) {
          this.y = plat.y - this.h;
          this.vy = 0;
          this.onGround = true;
          this.standingPlatform = plat;
        }
      } else if (rectIntersect(this, plat)) {
        if (this.vy > 0) {
          this.y = plat.y - this.h;
          this.vy = 0;
          this.onGround = true;
          this.standingPlatform = plat;
        } else if (this.vy < 0) {
          this.y = plat.y + plat.h;
          this.vy = 0;
        }
      }
    }

    if (this.onGround && this.standingPlatform && this.standingPlatform.crumble && this.standingPlatform.crumbleState === 'idle') {
      this.standingPlatform.crumbleState = 'shaking';
      this.standingPlatform.crumbleTimer = 0.68;
    }

    if (!this.onGround && this.isCrouching) {
      this._setCrouchState(false, levelData);
    }

    if (this.onGround && !this.wasOnGround) {
      this.landSquashTimer = 0.14;
    }
    this.wasOnGround = this.onGround;

    // Son güvenli konum (sadece sabit, dikensiz ve kırılmayan zeminde)
    if (
      this.onGround &&
      this.standingPlatform &&
      !this.standingPlatform.moving &&
      !this.standingPlatform.crumble &&
      !this.standingPlatform.unsafe
    ) {
      this.lastSafeX = clamp(this.x, minX + 16, maxX - 16);
      this.lastSafeY = this.y + this.h - this.standHeight - 4;
    }

    // Saldırı
    if (input.attackHeld && this.attackTimer <= 0) {
      this.performAttack(input, projectiles, particles);
    }
  }

  performAttack(input, projectiles, particles) {
    this.attackTimer = this.def.attackCooldown;
    this.attackAnimTimer = 0.22;

    let dirX = this.facing;
    let dirY = 0;
    const aimY = this.y + (this.isCrouching ? 14 : 22);

    // Fare nişanı varsa fare yönünü kullan
    if (input.mouseAimActive) {
      const dx = input.mouseWorldX - this.centerX;
      const dy = input.mouseWorldY - aimY;
      const len = Math.hypot(dx, dy) || 1;
      dirX = dx / len;
      dirY = dy / len;
      if (Math.abs(dx) > 5) this.facing = dx >= 0 ? 1 : -1;
    } else if (this.id === 'kizagan' && !this.onGround) {
      // Kızagan havadayken çapraz aşağıya Altın Kılıç Şimşeği savurur
      const angle = input.down ? 1.05 : 0.62; // radyan aşağı çapraz
      dirX = Math.cos(angle) * this.facing;
      dirY = Math.sin(angle);
    }

    const spawnX = this.centerX + this.facing * 20;
    const spawnY = aimY;

    if (this.id === 'kizagan') {
      const speed = 780;
      projectiles.spawn({
        owner: 'player',
        type: 'lightning_spear',
        x: spawnX,
        y: spawnY,
        vx: dirX * speed,
        vy: dirY * speed,
        radius: 11,
        damage: this.def.damage,
        life: 0.72,
        color: '#ffd166',
        secondary: '#fff3c4',
        splashRadius: 78,
        splashDamage: 12
      });
      sound.playLightning();
      particles.spawnBurst(spawnX, spawnY, 9, {
        colors: ['#ffd166', '#fff3c4', '#e07a38'],
        speedMin: 60,
        speedMax: 195,
        sizeMin: 2,
        sizeMax: 4.5,
        lifeMin: 0.14,
        lifeMax: 0.28,
        gravity: 0,
        shape: 'spark'
      });
    } else if (this.id === 'mergen') {
      const speed = 1020;
      projectiles.spawn({
        owner: 'player',
        type: 'light_arrow',
        x: spawnX,
        y: spawnY,
        vx: dirX * speed,
        vy: dirY * speed,
        radius: 8,
        damage: this.def.damage,
        life: 1.05,
        color: '#f6bd60',
        secondary: '#e76f51'
      });
      sound.playArrow();
      particles.spawnBurst(spawnX, spawnY, 7, {
        colors: ['#f6bd60', '#e76f51', '#fff3c4'],
        speedMin: 45,
        speedMax: 155,
        sizeMin: 1.8,
        sizeMax: 4,
        lifeMin: 0.12,
        lifeMax: 0.25,
        gravity: 0,
        shape: 'spark'
      });
    } else if (this.id === 'odana') {
      const speed = 520;
      const vyBoost = input.mouseAimActive ? 0 : -110;
      const castX = this.centerX + this.facing * 24;
      projectiles.spawn({
        owner: 'player',
        type: 'fireball',
        x: castX,
        y: spawnY - 4,
        vx: dirX * speed,
        vy: dirY * speed + vyBoost,
        gravity: 240,
        radius: 16,
        damage: this.def.damage,
        life: 1.45,
        color: '#ff6d00',
        secondary: '#ffb703',
        splashRadius: 130,
        splashDamage: 63
      });
      sound.playFireballCast();
      particles.spawnBurst(castX, spawnY - 2, 14, {
        colors: ['#ff5400', '#ff8500', '#ffb703', '#fff3c4'],
        speedMin: 45,
        speedMax: 195,
        sizeMin: 2.5,
        sizeMax: 6,
        gravity: -55
      });
    }
  }

  render(ctx, cameraX, cameraY) {
    const sx = this.centerX - cameraX;
    const sy = this.y - cameraY;

    // Hasar sonrası yanıp sönme
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      this._drawCharacter(ctx, sx, sy);
      ctx.restore();
    } else {
      this._drawCharacter(ctx, sx, sy);
    }
  }

  _drawCharacter(ctx, cx, topY) {
    const speedRatio = Math.min(1, Math.abs(this.vx) / this.def.speed);
    const runCycle = this.onGround ? Math.sin(this.animTime * 14) * speedRatio : 0;
    const breath = Math.sin(this.animTime * 3.5) * 1.5;

    ctx.save();
    ctx.translate(cx, topY);
    ctx.scale(this.facing, 1);

    // Karakter aura parıltısı
    const auraCy = this.h * 0.5;
    const auraRadius = this.isCrouching ? 38 : 46;
    const aura = ctx.createRadialGradient(0, auraCy, 4, 0, auraCy, auraRadius);
    aura.addColorStop(0, this.def.glowColor);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, auraCy, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    // Yavaşlama debuff halkası (Kamos alanı)
    if (this.slowTimer > 0) {
      ctx.strokeStyle = 'rgba(181, 23, 158, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, this.h - 2, 22, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const resolved = this._resolvePoseSprite();
    if (resolved) {
      this._drawSpriteCharacter(ctx, resolved.sprite, resolved.cfg, resolved.poseKey, speedRatio);
    } else {
      ctx.save();
      if (this.isCrouching) {
        ctx.translate(0, this.h);
        ctx.scale(1.1, 0.64);
        ctx.translate(0, -this.standHeight);
      }
      if (this.id === 'kizagan') {
        this._drawKizagan(ctx, runCycle, breath);
      } else if (this.id === 'mergen') {
        this._drawMergen(ctx, runCycle, breath);
      } else {
        this._drawOdAna(ctx, runCycle, breath);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  _resolvePoseSprite() {
    const poseMap = CHARACTER_POSE_SPRITES[this.id];
    if (poseMap && this.def.spritePoses) {
      let poseKey = 'idle';
      if (this.isCrouching) {
        poseKey = 'crouch';
      } else if (this.attackAnimTimer > 0) {
        poseKey = 'attack';
      } else if (!this.onGround) {
        poseKey = 'jump';
      } else if (Math.abs(this.vx) > 45) {
        poseKey = 'run';
      }

      const poseSprite = poseMap[poseKey];
      if (poseSprite && poseSprite.complete && poseSprite.naturalWidth > 0) {
        return {
          sprite: poseSprite,
          cfg: this.def.spritePoses[poseKey],
          poseKey
        };
      }
    }

    const baseSprite = CHARACTER_SPRITES[this.id];
    if (baseSprite && baseSprite.complete && baseSprite.naturalWidth > 0) {
      return {
        sprite: baseSprite,
        cfg: this.def.spriteDraw,
        poseKey: this.isCrouching ? 'crouch_fallback' : 'base'
      };
    }
    return null;
  }

  _drawSpriteCharacter(ctx, sprite, cfg, poseKey, speedRatio) {
    const aspect = sprite.naturalWidth / sprite.naturalHeight;
    const drawH = cfg.height;
    const drawW = drawH * aspect;
    const footY = this.h + 1;

    // Ayaklardan bağlı canlı 2D hareket ve nefes animasyonu
    const isDedicatedPose = poseKey !== 'base' && poseKey !== 'crouch_fallback';
    const runHop = this.onGround
      ? Math.abs(Math.sin(this.animTime * (poseKey === 'run' ? 15 : 13))) *
        (this.isCrouching ? 1.2 : 3.5) *
        speedRatio
      : 0;
    const airStretch = !this.onGround ? clamp(-this.vy / 1100, -0.06, 0.08) : 0;
    const landRatio = this.landSquashTimer > 0 ? this.landSquashTimer / 0.14 : 0;
    const attackRatio = this.attackAnimTimer > 0 ? this.attackAnimTimer / 0.22 : 0;

    const breathScaleY = 1 + Math.sin(this.animTime * 3.6) * 0.018;
    const crouchSquashY = this.isCrouching && poseKey !== 'crouch' ? 0.66 : 1;
    const crouchSquashX = this.isCrouching && poseKey !== 'crouch' ? 1.12 : 1;
    const scaleY = (breathScaleY + airStretch - landRatio * 0.11) * crouchSquashY;
    const scaleX = ((2 - breathScaleY) - airStretch * 0.65 + landRatio * 0.1 + attackRatio * 0.04) * crouchSquashX;

    let tilt = this.isCrouching ? speedRatio * 0.03 : speedRatio * 0.065;
    if (poseKey === 'run') tilt = speedRatio * 0.04;
    else if (poseKey === 'attack') tilt = attackRatio * 0.025;
    if (!this.onGround) {
      if (this.isGliding) tilt += -0.06;
      else if (poseKey === 'jump') tilt += clamp(this.vy / 3400, -0.06, 0.06);
      else tilt += clamp(this.vy / 2600, -0.1, 0.1);
    } else if (attackRatio > 0 && !isDedicatedPose) {
      tilt += attackRatio * 0.08;
    }

    const lungeX = attackRatio * (poseKey === 'attack' ? 4 : 6);

    // Zemin gölgesi
    if (this.onGround) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, this.h, (this.isCrouching ? 22 : 18) * (1 + speedRatio * 0.12), 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(lungeX, footY - runHop);
    ctx.rotate(tilt);
    ctx.scale(scaleX, scaleY);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Süzülme veya saldırı anında hafif parlama
    if (this.isGliding || attackRatio > 0.25) {
      ctx.shadowColor = this.def.primaryColor;
      ctx.shadowBlur = this.isGliding ? 16 : 12;
    }

    ctx.drawImage(sprite, -drawW * cfg.anchorX, -drawH, drawW, drawH);
    ctx.shadowBlur = 0;

    // Karaktere özgü silah / güç efektleri
    if (this.id === 'kizagan' && (this.isGliding || attackRatio > 0)) {
      ctx.globalCompositeOperation = 'lighter';
      if (this.isGliding) {
        ctx.fillStyle = 'rgba(255, 209, 102, 0.26)';
        ctx.beginPath();
        ctx.ellipse(0, -drawH * 0.62, drawW * 0.42, drawH * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (attackRatio > 0) {
        const arcX = poseKey === 'crouch' ? drawW * 0.1 : drawW * 0.32;
        const arcY = poseKey === 'crouch' ? -drawH * 0.56 : -drawH * 0.48;
        ctx.strokeStyle = `rgba(255, 243, 196, ${0.85 * attackRatio})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(arcX, arcY, 22, -0.85, 0.9);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 209, 102, ${0.7 * attackRatio})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(arcX - 2, arcY, 22, -0.7, 0.75);
        ctx.stroke();
      }
    } else if (this.id === 'mergen' && attackRatio > 0) {
      const tipX = poseKey === 'crouch' ? drawW * 0.44 : drawW * 0.54;
      const tipY = poseKey === 'crouch' ? -drawH * 0.44 : -drawH * 0.65;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(246, 189, 96, ${0.55 * attackRatio})`;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 8 * attackRatio + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(231, 111, 81, ${0.75 * attackRatio})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tipX - 6, tipY, 13, -0.75, 0.75);
      ctx.stroke();
    } else if (this.id === 'odana') {
      const pulse = 0.65 + 0.35 * Math.sin(this.animTime * 9);
      ctx.globalCompositeOperation = 'lighter';
      if (poseKey === 'attack') {
        ctx.fillStyle = `rgba(255, 160, 40, ${0.28 * pulse + attackRatio * 0.38})`;
        ctx.beginPath();
        ctx.arc(drawW * 0.42, -drawH * 0.6, 13 + attackRatio * 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 130, 20, ${0.18 * pulse + attackRatio * 0.25})`;
        ctx.beginPath();
        ctx.arc(0, -drawH * 0.48, 12 + attackRatio * 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  _drawKizagan(ctx, runCycle, breath) {
    // Kanatlar (süzülürken büyük açılır)
    const wingSpan = this.isGliding ? 36 : 18;
    const wingLift = this.isGliding ? -12 + Math.sin(this.animTime * 10) * 3 : 4;
    ctx.save();
    ctx.fillStyle = '#0c1322';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, 18);
    ctx.quadraticCurveTo(-wingSpan, wingLift - 14, -wingSpan - 6, wingLift + 4);
    ctx.lineTo(-wingSpan + 6, wingLift + 16);
    ctx.lineTo(-6, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Kanat içi gök mavisi parıltı
    ctx.strokeStyle = '#4cc9f0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6, 22);
    ctx.lineTo(-wingSpan + 2, wingLift + 6);
    ctx.stroke();
    ctx.restore();

    // Bacaklar
    ctx.strokeStyle = '#090e18';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 38);
    ctx.lineTo(-5 - runCycle * 10, 55);
    ctx.moveTo(4, 38);
    ctx.lineTo(5 + runCycle * 10, 55);
    ctx.stroke();

    // Gövde zırh silüeti
    ctx.fillStyle = '#090e18';
    ctx.beginPath();
    ctx.moveTo(-11, 16 + breath);
    ctx.lineTo(12, 16 + breath);
    ctx.lineTo(8, 40);
    ctx.lineTo(-8, 40);
    ctx.closePath();
    ctx.fill();

    // Altın omuzluk ve göğüs tamgası
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 17 + breath);
    ctx.lineTo(11, 17 + breath);
    ctx.stroke();

    // Baş & Gök Miğferi
    ctx.fillStyle = '#090e18';
    ctx.beginPath();
    ctx.arc(1, 9 + breath, 9, 0, Math.PI * 2);
    ctx.fill();
    // Miğfer sorgucu / boynuzsu taç
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-2, 1 + breath);
    ctx.lineTo(4, -7 + breath);
    ctx.lineTo(7, 3 + breath);
    ctx.closePath();
    ctx.fill();

    // Parlayan Gözler
    ctx.fillStyle = '#4cc9f0';
    ctx.shadowColor = '#4cc9f0';
    ctx.shadowBlur = 8;
    ctx.fillRect(3, 6 + breath, 5, 2.5);
    ctx.shadowBlur = 0;

    // Elinde Yıldırım Mızrağı
    const thrust = this.attackAnimTimer > 0 ? 10 : 0;
    ctx.strokeStyle = '#4cc9f0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8 + thrust, 27 + breath);
    ctx.lineTo(22 + thrust, 22 + breath);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(28 + thrust, 21 + breath);
    ctx.lineTo(19 + thrust, 18 + breath);
    ctx.lineTo(19 + thrust, 25 + breath);
    ctx.closePath();
    ctx.fill();
  }

  _drawMergen(ctx, runCycle, breath) {
    // Dalgalanan avcı pelerini
    const capeWave = Math.sin(this.animTime * 11) * 5 + Math.abs(this.vx) * 0.04;
    ctx.fillStyle = '#071417';
    ctx.strokeStyle = '#2ec4b6';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-3, 15 + breath);
    ctx.quadraticCurveTo(-18 - capeWave * 0.5, 28, -22 - capeWave, 46);
    ctx.lineTo(-5, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bacaklar (çevik adım)
    ctx.strokeStyle = '#061013';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, 38);
    ctx.lineTo(-5 - runCycle * 12, 55);
    ctx.moveTo(3, 38);
    ctx.lineTo(6 + runCycle * 12, 55);
    ctx.stroke();

    // Çevik gövde
    ctx.fillStyle = '#061013';
    ctx.beginPath();
    ctx.moveTo(-8, 15 + breath);
    ctx.lineTo(9, 15 + breath);
    ctx.lineTo(6, 39);
    ctx.lineTo(-6, 39);
    ctx.closePath();
    ctx.fill();

    // Baş ve Bozkır Börkü
    ctx.beginPath();
    ctx.arc(1, 9 + breath, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, 5 + breath);
    ctx.lineTo(-1, -4 + breath);
    ctx.lineTo(9, 5 + breath);
    ctx.closePath();
    ctx.fill();

    // Parlayan turkuaz göz
    ctx.fillStyle = '#72efdd';
    ctx.shadowColor = '#72efdd';
    ctx.shadowBlur = 8;
    ctx.fillRect(3, 7 + breath, 5, 2.2);
    ctx.shadowBlur = 0;

    // Işık Yayı
    const pull = this.attackAnimTimer > 0 ? 4 : 0;
    ctx.strokeStyle = '#72efdd';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(10, 23 + breath, 12, -1.1, 1.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(114, 239, 221, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(15, 13 + breath);
    ctx.lineTo(15 - pull, 23 + breath);
    ctx.lineTo(15, 33 + breath);
    ctx.stroke();
  }

  _drawOdAna(ctx, runCycle, breath) {
    // Alevlerden oluşan dalgalı saçlar
    const flameFlicker = Math.sin(this.animTime * 14) * 3;
    ctx.fillStyle = '#ff5400';
    ctx.beginPath();
    ctx.moveTo(-4, 6 + breath);
    ctx.quadraticCurveTo(-18, -2 + flameFlicker, -24, 14 - flameFlicker);
    ctx.quadraticCurveTo(-14, 18, -5, 15 + breath);
    ctx.closePath();
    ctx.fill();

    // Uzun kor elbise silüeti
    ctx.fillStyle = '#120707';
    ctx.strokeStyle = '#ff5400';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, 16 + breath);
    ctx.lineTo(9, 16 + breath);
    ctx.lineTo(13 + runCycle * 4, 54);
    ctx.lineTo(-14 - runCycle * 4, 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Elbise içi ateş damarları
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 22 + breath);
    ctx.lineTo(-4, 48);
    ctx.moveTo(2, 24 + breath);
    ctx.lineTo(6, 50);
    ctx.stroke();

    // Baş ve Kor Tacı
    ctx.fillStyle = '#120707';
    ctx.beginPath();
    ctx.arc(1, 9 + breath, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(-5, 2 + breath);
    ctx.lineTo(-2, -6 + breath);
    ctx.lineTo(1, 0 + breath);
    ctx.lineTo(4, -8 + breath);
    ctx.lineTo(7, 2 + breath);
    ctx.closePath();
    ctx.fill();

    // Parlayan ateş gözler
    ctx.fillStyle = '#ffb703';
    ctx.shadowColor = '#ff5400';
    ctx.shadowBlur = 10;
    ctx.fillRect(3, 6 + breath, 5, 2.5);
    ctx.shadowBlur = 0;

    // Avucunda Kor Ateş Küresi
    const orbScale = this.attackTimer <= 0.05 ? 1 : 0.45;
    ctx.fillStyle = '#ff5400';
    ctx.beginPath();
    ctx.arc(14, 24 + breath, 5.5 * orbScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(14, 24 + breath, 2.8 * orbScale, 0, Math.PI * 2);
    ctx.fill();
  }
}
