import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GAME_STATES,
  STAGE_PHASES,
  DIFFICULTY_DEFS,
  DEFAULT_DIFFICULTY,
  clamp,
  rectIntersect
} from './constants.js';
import { Player } from './characters.js';
import { Minion } from './enemies.js';
import { Boss, ensureBossSprites } from './bosses.js';
import { LEVEL_DEFS, cloneLevelState } from './levels.js';
import { ParticleSystem } from './particles.js';
import { ProjectileManager } from './projectiles.js';
import { WorldRenderer } from './renderer.js';
import { sound } from './audio.js';

const SAVE_KEY = 'tamagin_golgesi_save_v1';

export class Game {
  constructor(canvas, uiCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = uiCallbacks;

    this.renderer = new WorldRenderer();
    this.particles = new ParticleSystem();
    this.projectiles = new ProjectileManager();

    this.state = GAME_STATES.MENU;
    this.currentLevelId = 1;
    this.selectedCharId = 'kizagan';
    this.levelData = null;
    this.player = null;
    this.enemies = [];
    this.boss = null;
    this.orbs = [];

    this.phase = STAGE_PHASES.PLATFORMING;
    this.arenaLocked = false;
    this.arenaLockBox = null;
    this.kubeyCooldown = 0;
    this.levelTime = 0;
    this.bossIntroTimer = 0;
    this.victoryDelayTimer = 0;

    this.cameraX = 0;
    this.cameraY = 0;
    this.shakeAmount = 0;
    this.shakeTimer = 0;

    this.saveData = this._loadSave();

    this.keys = new Set();
    this.jumpJustPressed = false;
    this.mouse = { down: false, x: 0, y: 0, aimActive: false };
    this.touchInput = {
      left: false,
      right: false,
      down: false,
      jumpHeld: false,
      attackHeld: false,
      aimDown: false,
      aimX: 0,
      aimY: 0
    };
    this._aimPointerId = null;

    this._motionQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    this.reducedMotion = Boolean(this._motionQuery && this._motionQuery.matches);
    if (this._motionQuery && this._motionQuery.addEventListener) {
      this._motionQuery.addEventListener('change', (e) => {
        this.reducedMotion = e.matches;
      });
    }

    this._bindEvents();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const diffId = DIFFICULTY_DEFS[parsed.difficulty] ? parsed.difficulty : DEFAULT_DIFFICULTY;
        return {
          unlockedLevel: clamp(parsed.unlockedLevel || 1, 1, 7),
          freeExplore: Boolean(parsed.freeExplore),
          difficulty: diffId,
          essenceCount: Number.isFinite(parsed.essenceCount) ? Math.max(0, Math.floor(parsed.essenceCount)) : 0
        };
      }
    } catch {
      // yoksay
    }
    return { unlockedLevel: 1, freeExplore: false, difficulty: DEFAULT_DIFFICULTY, essenceCount: 0 };
  }

  getDifficultyDef() {
    return DIFFICULTY_DEFS[this.saveData.difficulty] || DIFFICULTY_DEFS[DEFAULT_DIFFICULTY];
  }

  setDifficulty(diffId) {
    if (!DIFFICULTY_DEFS[diffId]) return;
    this.saveData.difficulty = diffId;
    this._persistSave();
  }

  _persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.saveData));
    } catch {
      // yoksay
    }
  }

  toggleFreeExplore() {
    this.saveData.freeExplore = !this.saveData.freeExplore;
    this._persistSave();
    return this.saveData.freeExplore;
  }

  isLevelUnlocked(levelId) {
    return this.saveData.freeExplore || levelId <= this.saveData.unlockedLevel;
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (
        ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code) &&
        (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.BOSS_INTRO)
      ) {
        e.preventDefault();
      }

      if (!this.keys.has(code)) {
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          this.jumpJustPressed = true;
        }
        if (code === 'Escape' || code === 'KeyP') {
          if (this.state === GAME_STATES.PLAYING) {
            this.setState(GAME_STATES.PAUSED);
          } else if (this.state === GAME_STATES.PAUSED) {
            this.setState(GAME_STATES.PLAYING);
          }
        }
        if (code === 'KeyJ' || code === 'KeyZ' || code === 'KeyF') {
          this.mouse.aimActive = false;
        }
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
      this.mouse.y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      sound.init();
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
      this.mouse.y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
      this.mouse.down = true;
      this.mouse.aimActive = true;
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });

    // Dokunmatik cihazlarda doğrudan canvas üzerine basarak nişan alma & ateş etme
    const toCanvasCoords = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { x: 0, y: 0 };
      return {
        x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
        y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || this.state !== GAME_STATES.PLAYING) return;
      sound.init();
      const pt = toCanvasCoords(e.clientX, e.clientY);
      this._aimPointerId = e.pointerId;
      this.touchInput.aimX = pt.x;
      this.touchInput.aimY = pt.y;
      this.touchInput.aimDown = true;
    });

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || !this.touchInput.aimDown || e.pointerId !== this._aimPointerId) return;
      const pt = toCanvasCoords(e.clientX, e.clientY);
      this.touchInput.aimX = pt.x;
      this.touchInput.aimY = pt.y;
    });

    const releaseCanvasAim = (e) => {
      if (e.pointerId === this._aimPointerId) {
        this.touchInput.aimDown = false;
        this._aimPointerId = null;
      }
    };
    window.addEventListener('pointerup', releaseCanvasAim);
    window.addEventListener('pointercancel', releaseCanvasAim);

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.jumpJustPressed = false;
      this.mouse.down = false;
      this.clearTouchInput();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.keys.clear();
        this.jumpJustPressed = false;
        this.mouse.down = false;
        this.clearTouchInput();
        sound.suspend();
      } else {
        sound.resume();
      }
    });
  }

  setTouchAction(action, active) {
    const isDown = Boolean(active);
    if (action === 'left') {
      this.touchInput.left = isDown;
    } else if (action === 'right') {
      this.touchInput.right = isDown;
    } else if (action === 'down') {
      this.touchInput.down = isDown;
    } else if (action === 'jump') {
      if (isDown && !this.touchInput.jumpHeld) {
        this.jumpJustPressed = true;
      }
      this.touchInput.jumpHeld = isDown;
    } else if (action === 'attack') {
      if (isDown) {
        this.mouse.aimActive = false;
        this.touchInput.aimDown = false;
      }
      this.touchInput.attackHeld = isDown;
    }
  }

  clearTouchInput() {
    this.touchInput.left = false;
    this.touchInput.right = false;
    this.touchInput.down = false;
    this.touchInput.jumpHeld = false;
    this.touchInput.attackHeld = false;
    this.touchInput.aimDown = false;
    this._aimPointerId = null;
  }

  setState(newState) {
    this.state = newState;
    if (newState !== GAME_STATES.PLAYING) {
      this.keys.clear();
      this.jumpJustPressed = false;
      this.mouse.down = false;
      this.clearTouchInput();
    }
    if (newState === GAME_STATES.PAUSED) {
      sound.pauseMusic();
    } else if (newState === GAME_STATES.PLAYING) {
      sound.resumeMusic();
    } else if (
      newState === GAME_STATES.MENU ||
      newState === GAME_STATES.LEVEL_SELECT ||
      newState === GAME_STATES.CHAR_SELECT
    ) {
      sound.stopAmbience();
    }
    if (this.ui && this.ui.onStateChange) {
      this.ui.onStateChange(newState, this);
    }
  }

  openCharSelect(levelId) {
    this.currentLevelId = levelId;
    this.setState(GAME_STATES.CHAR_SELECT);
  }

  startLevel(levelId, charId) {
    sound.init();
    this.currentLevelId = levelId;
    this.selectedCharId = charId;
    this.levelData = cloneLevelState(levelId);
    ensureBossSprites(this.levelData.bossId);

    const diff = this.getDifficultyDef();
    this.player = new Player(charId, 90, 500);
    this.enemies = this.levelData.minions.map(
      (m) =>
        new Minion(m.type, m.x, m.y, {
          patrolRange: m.patrolRange,
          color: m.color,
          hpMult: diff.minionHpMult,
          damageMult: diff.damageMult
        })
    );
    this.boss = null;
    this.orbs = [];
    this.projectiles.clear();
    this.particles.clear();
    this.particles.initAmbientMotes(this.levelData.theme, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.phase = STAGE_PHASES.PLATFORMING;
    this.arenaLocked = false;
    this.arenaLockBox = null;
    this.kubeyCooldown = 0;
    this.levelTime = 0;
    this.victoryDelayTimer = 0;
    this.cameraX = 0;
    this.cameraY = 0;
    this.shakeAmount = 0;
    this.shakeTimer = 0;

    sound.startLevelMusic(this.levelData.musicSrc, this.levelData.ambientFreq);
    this.setState(GAME_STATES.PLAYING);
  }

  triggerScreenShake = (amount, duration) => {
    if (this.reducedMotion) return;
    this.shakeAmount = Math.max(this.shakeAmount, amount);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  };

  skipBossIntro() {
    if (this.state === GAME_STATES.BOSS_INTRO) {
      this.setState(GAME_STATES.PLAYING);
    }
  }

  update(dt) {
    this.renderer.update(dt);

    if (this.state === GAME_STATES.BOSS_INTRO) {
      this.bossIntroTimer -= dt;
      this.particles.update(dt, this.cameraX, this.cameraY, CANVAS_WIDTH, CANVAS_HEIGHT, this.levelData.theme);
      if (this.bossIntroTimer <= 0) {
        this.setState(GAME_STATES.PLAYING);
      }
      this.jumpJustPressed = false;
      return;
    }

    if (this.state !== GAME_STATES.PLAYING || !this.levelData) {
      this.jumpJustPressed = false;
      return;
    }

    this.levelTime += dt;

    // Hareketli ve kırılgan platformları güncelle
    for (const plat of this.levelData.platforms) {
      if (plat.crumble) {
        if (plat.crumbleState === 'shaking') {
          plat.crumbleTimer -= dt;
          if (plat.crumbleTimer <= 0) {
            plat.crumbleState = 'broken';
            plat.crumbleTimer = 2.4;
            this.particles.spawnBurst(plat.x + plat.w * 0.5, plat.y + 8, 12, {
              colors: [this.levelData.theme.groundAccent, '#9ca3af', '#4b5563'],
              speedMin: 40,
              speedMax: 150,
              gravity: 420
            });
          }
        } else if (plat.crumbleState === 'broken') {
          plat.crumbleTimer -= dt;
          if (plat.crumbleTimer <= 0) {
            plat.crumbleState = 'idle';
          }
        }
      }

      if (!plat.moving) {
        plat.dx = 0;
        plat.dy = 0;
        continue;
      }
      const prevX = plat.x;
      const prevY = plat.y;
      const offset = Math.sin(this.levelTime * plat.speed) * plat.range;
      if (plat.axis === 'x') plat.x = plat.baseX + offset;
      else plat.y = plat.baseY + offset;
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    }

    // Rüzgar / Magma / Ruh Yükseliş Geyzerleri
    if (this.levelData.vents) {
      for (const vent of this.levelData.vents) {
        if (rectIntersect(this.player, vent)) {
          const boost = vent.boost || 790;
          if (this.player.vy > -boost * 0.65) {
            this.player.vy = -boost;
            this.player.onGround = false;
            this.player.jumpsRemaining = Math.max(this.player.jumpsRemaining, this.player.def.maxJumps - 1);
            sound.playJump(true);
            this.particles.spawnBurst(this.player.centerX, this.player.y + this.player.h, 8, {
              colors: [vent.color || this.levelData.theme.groundAccent, '#ffffff'],
              speedMin: 50,
              speedMax: 160,
              gravity: -120
            });
          }
        }
      }
    }

    // Giriş durumu (klavye + fare + dokunmatik)
    const touchAimActive = this.touchInput.aimDown;
    const mouseAimActive = this.mouse.aimActive && this.mouse.down;
    const aimActive = touchAimActive || mouseAimActive;
    const aimScreenX = touchAimActive ? this.touchInput.aimX : this.mouse.x;
    const aimScreenY = touchAimActive ? this.touchInput.aimY : this.mouse.y;

    const input = {
      left: this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchInput.left,
      right: this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchInput.right,
      down: this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.keys.has('KeyC') || this.touchInput.down,
      jumpHeld: this.keys.has('Space') || this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touchInput.jumpHeld,
      jumpPressed: this.jumpJustPressed,
      attackHeld:
        this.keys.has('KeyJ') ||
        this.keys.has('KeyZ') ||
        this.keys.has('KeyF') ||
        this.mouse.down ||
        this.touchInput.attackHeld ||
        this.touchInput.aimDown,
      mouseAimActive: aimActive,
      mouseWorldX: aimScreenX + this.cameraX,
      mouseWorldY: aimScreenY + this.cameraY
    };
    this.jumpJustPressed = false;

    // Oyuncu güncelle
    this.player.update(
      dt,
      input,
      this.levelData,
      this.particles,
      this.projectiles,
      this.arenaLockBox
    );

    // Dikenli tuzaklar
    for (const sp of this.levelData.spikes) {
      if (rectIntersect(this.player, sp)) {
        const hit = this.player.takeDamage(16, this.player.facing * -1, this.particles);
        if (hit) {
          this.player.vy = -420;
          this.triggerScreenShake(5, 0.14);
        }
      }
    }

    // Uçurumdan / lavdan düşme
    if (this.player.y > 760) {
      this.player.invulnTimer = 0; // Düşüş hasarı her zaman işlesin
      this.player.takeDamage(22, 0, this.particles);
      if (this.player.hp > 0) {
        this.player.x = this.player.lastSafeX;
        this.player.y = this.player.lastSafeY - 20;
        this.player.vx = 0;
        this.player.vy = 0;
        this.particles.spawnShockwave(this.player.centerX, this.player.centerY, 55, this.player.def.primaryColor);
      }
    }

    // Minyonları güncelle ve ölen her düşmandan Öz düşür
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, this.player, this.levelData, this.projectiles, this.particles);
      if (e.dead) {
        if (!e.essenceDropped) {
          e.essenceDropped = true;
          this.orbs.push({
            x: e.x + e.w / 2,
            y: e.y + e.h / 2,
            vy: -130,
            grounded: false,
            phase: Math.random() * 6
          });
        }
        this.enemies.splice(i, 1);
      }
    }

    // Düşen Özleri güncelle & topla
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      if (!orb.grounded) {
        orb.vy = Math.min(540, (orb.vy || 0) + 900 * dt);
        const prevY = orb.y;
        orb.y += orb.vy * dt;
        if (orb.vy >= 0) {
          for (const plat of this.levelData.platforms) {
            if (plat.crumbleState === 'broken') continue;
            if (orb.x >= plat.x + 4 && orb.x <= plat.x + plat.w - 4 && prevY + 14 <= plat.y + 10 && orb.y + 14 >= plat.y) {
              orb.y = plat.y - 16;
              orb.vy = 0;
              orb.grounded = true;
              break;
            }
          }
        }
        // Uçurum üstünde ölen uçan düşmanların özü erişilebilir yükseklikte havada asılı kalsın
        if (!orb.grounded && orb.y > 540) {
          orb.y = 540;
          orb.vy = 0;
          orb.grounded = true;
        }
      }

      const distToPlayer = Math.hypot(this.player.centerX - orb.x, this.player.centerY - orb.y);
      if (distToPlayer < 110) {
        const pull = (1 - distToPlayer / 110) * 320 * dt;
        const len = distToPlayer || 1;
        orb.x += ((this.player.centerX - orb.x) / len) * pull;
        orb.y += ((this.player.centerY - orb.y) / len) * pull;
      }

      if (distToPlayer < 42) {
        this.saveData.essenceCount = (this.saveData.essenceCount || 0) + 1;
        this._persistSave();
        this.particles.spawnFloatingText(orb.x, orb.y - 12, '+1 ÖZ', '#ffb703', 17);
        this.particles.spawnBurst(orb.x, orb.y, 12, { colors: ['#ffb703', '#ffd166', '#ffffff'] });
        sound.playHit(true);
        this.orbs.splice(i, 1);
      }
    }

    // Kübey Ana şifa etkileşimi (Öz başına +10 Can)
    if (this.kubeyCooldown > 0) this.kubeyCooldown -= dt;
    if (
      this.phase === STAGE_PHASES.PLATFORMING &&
      this.levelData.kubeyX != null &&
      this.kubeyCooldown <= 0
    ) {
      const kx = this.levelData.kubeyX;
      const ky = this.levelData.kubeyY ?? 575;
      if (Math.abs(this.player.centerX - kx) < 64 && Math.abs(this.player.y + this.player.h - ky) < 85) {
        const avail = this.saveData.essenceCount || 0;
        const missing = this.player.maxHp - this.player.hp;
        if (avail > 0 && missing > 0) {
          const used = Math.min(avail, Math.ceil(missing / 10));
          const prevHp = this.player.hp;
          this.player.heal(used * 10);
          const healed = Math.round(this.player.hp - prevHp);
          this.saveData.essenceCount = avail - used;
          this._persistSave();
          this.kubeyCooldown = 0.85;
          sound.playVictory();
          this.particles.spawnShockwave(kx, ky - 45, 110, '#72efdd', 3.5, 0.45);
          this.particles.spawnBurst(this.player.centerX, this.player.centerY, 18, {
            colors: ['#ffd166', '#72efdd', '#ffffff'],
            speedMin: 60,
            speedMax: 210
          });
          this.particles.spawnFloatingText(
            this.player.centerX,
            this.player.y - 18,
            `KÜBEY ANA +${healed} CAN (${used} ÖZ)`,
            '#ffd166',
            18
          );
        }
      }
    }

    // Aşama 1 -> Aşama 2 Boss Arenası tetikleyici
    if (
      this.phase === STAGE_PHASES.PLATFORMING &&
      this.player.x >= this.levelData.arenaTriggerX
    ) {
      this._enterBossStage();
    }

    // Boss güncelle
    if (this.boss && !this.boss.dead) {
      this.boss.update(
        dt,
        this.player,
        this.enemies,
        this.projectiles,
        this.particles,
        this.triggerScreenShake
      );
    }

    // Mermiler ve Parçacıklar
    this.projectiles.update(
      dt,
      this.levelData,
      this.player,
      this.enemies,
      this.boss,
      this.particles,
      this.triggerScreenShake
    );
    this.particles.update(
      dt,
      this.cameraX,
      this.cameraY,
      CANVAS_WIDTH,
      CANVAS_HEIGHT,
      this.levelData.theme
    );

    // Kamera takibi
    const targetCamX = this.arenaLocked
      ? clamp(
          this.player.centerX - CANVAS_WIDTH * 0.45,
          this.levelData.arenaStartX,
          this.levelData.width - CANVAS_WIDTH
        )
      : clamp(this.player.centerX - CANVAS_WIDTH * 0.36, 0, this.levelData.width - CANVAS_WIDTH);

    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, 7.5 * dt);

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      if (this.shakeTimer <= 0) this.shakeAmount = 0;
    }

    // Oyuncu öldü mü?
    if (this.player.hp <= 0) {
      sound.stopAmbience();
      this.setState(GAME_STATES.GAME_OVER);
      return;
    }

    // Boss yenildi mi?
    if (this.boss && this.boss.dead) {
      this.victoryDelayTimer += dt;
      if (this.victoryDelayTimer >= 1.35) {
        this._handleLevelComplete();
      }
    }

    if (this.ui && this.ui.onHudUpdate) {
      this.ui.onHudUpdate(this);
    }
  }

  _enterBossStage() {
    this.phase = STAGE_PHASES.BOSS;
    this.arenaLocked = true;
    this.arenaLockBox = {
      minX: this.levelData.arenaStartX + 8,
      maxX: this.levelData.width - 8
    };
    // Geride kalan minyonları temizle, boss sahnesine odaklan
    this.enemies = [];
    const diff = this.getDifficultyDef();
    // Sunak kutsaması: boss savaşı öncesi can takviyesi
    this.player.heal(diff.altarHeal);
    this.particles.spawnFloatingText(
      this.player.centerX,
      this.player.y - 16,
      `SUNAK ŞİFASI +${diff.altarHeal}`,
      '#ffd166',
      18
    );

    this.boss = new Boss(this.levelData.bossId, this.levelData, diff);
    sound.playBossRoar();
    this.triggerScreenShake(10, 0.35);

    this.bossIntroTimer = 2.6;
    this.setState(GAME_STATES.BOSS_INTRO);
  }

  _handleLevelComplete() {
    sound.stopAmbience();
    sound.playVictory();

    if (this.currentLevelId >= this.saveData.unlockedLevel && this.currentLevelId < 7) {
      this.saveData.unlockedLevel = this.currentLevelId + 1;
      this._persistSave();
    }

    if (this.currentLevelId >= LEVEL_DEFS.length) {
      this.setState(GAME_STATES.VICTORY);
    } else {
      this.setState(GAME_STATES.LEVEL_CLEAR);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (!this.levelData) {
      // Menü arkasında atmosferik bekleme sahnesi
      const dummy = LEVEL_DEFS[0];
      this.renderer.renderBackground(ctx, dummy, (this.renderer.time * 24) % 2000);
      this.renderer.renderVignette(ctx);
      return;
    }

    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeAmount : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeAmount : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    const camX = this.cameraX;
    const camY = this.cameraY;

    this.renderer.renderBackground(ctx, this.levelData, camX);
    this.renderer.renderLevelGeometry(ctx, this.levelData, camX, camY, this.arenaLocked);
    this.renderer.renderKubeyAna(
      ctx,
      this.levelData,
      camX,
      camY,
      this.player,
      this.saveData.essenceCount || 0
    );
    this.renderer.renderOrbs(ctx, this.orbs, camX, camY);

    for (const e of this.enemies) {
      e.render(ctx, camX, camY);
    }

    if (this.boss) {
      this.boss.render(ctx, camX, camY);
    }

    if (this.player && this.player.hp > 0) {
      this.player.render(ctx, camX, camY);
    }

    this.projectiles.render(ctx, camX, camY);
    this.particles.render(ctx, camX, camY);

    ctx.restore();
    this.renderer.renderVignette(ctx);
  }
}
