import { GAME_STATES, STAGE_PHASES, DIFFICULTY_DEFS } from './constants.js';
import { CHARACTER_DEFS } from './characters.js';
import { LEVEL_DEFS } from './levels.js';
import { sound } from './audio.js';

export class UIManager {
  constructor() {
    this.game = null;
    this.selectedCharId = 'kizagan';

    // Ekranlar
    this.screens = {
      menu: document.getElementById('screen-menu'),
      levelSelect: document.getElementById('screen-levels'),
      charSelect: document.getElementById('screen-char-select'),
      hud: document.getElementById('hud'),
      bossIntro: document.getElementById('overlay-boss-intro'),
      paused: document.getElementById('overlay-paused'),
      gameOver: document.getElementById('overlay-gameover'),
      levelClear: document.getElementById('overlay-levelclear'),
      victory: document.getElementById('overlay-victory')
    };

    // HUD öğeleri
    this.hudCharName = document.getElementById('hud-char-name');
    this.hudCharImg = document.getElementById('hud-char-img');
    this.hudCharTamga = document.getElementById('hud-char-tamga');
    this.hudHpFill = document.getElementById('hud-hp-fill');
    this.hudHpText = document.getElementById('hud-hp-text');
    this.hudCdFill = document.getElementById('hud-cd-fill');
    this.hudLevelName = document.getElementById('hud-level-name');
    this.hudStageBadge = document.getElementById('hud-stage-badge');
    this.hudDiffBadge = document.getElementById('hud-diff-badge');
    this.hudBossBox = document.getElementById('hud-boss-box');
    this.hudBossName = document.getElementById('hud-boss-name');
    this.hudBossFill = document.getElementById('hud-boss-fill');
    this.hudBossHpText = document.getElementById('hud-boss-hp-text');
    this.hudBossTip = document.getElementById('hud-boss-tip');
    this.hudEssenceCount = document.getElementById('hud-essence-count');
    this.touchControls = document.getElementById('touch-controls');

    this._bindButtons();
    this._bindAudioControls();
    this._bindTouchControls();
  }

  attachGame(game, introCinema = null) {
    this.game = game;
    this.introCinema = introCinema;
    this.renderDifficultySelector();
  }

  _bindButtons() {
    document.getElementById('btn-start-story').addEventListener('click', () => {
      sound.init();
      const targetLevel = this.game.saveData.unlockedLevel || 1;
      this.game.openCharSelect(targetLevel);
    });

    document.getElementById('btn-open-levels').addEventListener('click', () => {
      sound.init();
      this.game.setState(GAME_STATES.LEVEL_SELECT);
    });

    const replayIntroBtn = document.getElementById('btn-replay-intro');
    if (replayIntroBtn) {
      replayIntroBtn.addEventListener('click', () => {
        if (this.introCinema) {
          this.game.setState(GAME_STATES.INTRO);
          this.introCinema.start();
        }
      });
    }

    document.getElementById('btn-back-menu-from-levels').addEventListener('click', () => {
      this.game.setState(GAME_STATES.MENU);
    });

    document.getElementById('btn-toggle-free').addEventListener('click', () => {
      const enabled = this.game.toggleFreeExplore();
      this._updateFreeExploreBtn(enabled);
      this.renderLevelGrid();
    });

    document.getElementById('btn-back-from-char').addEventListener('click', () => {
      this.game.setState(GAME_STATES.LEVEL_SELECT);
    });

    document.getElementById('btn-launch-level').addEventListener('click', () => {
      this.game.startLevel(this.game.currentLevelId, this.selectedCharId);
    });

    document.getElementById('btn-skip-boss-intro').addEventListener('click', () => {
      this.game.skipBossIntro();
    });

    // HUD & Duraklatma
    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const muted = sound.toggleMute();
      e.currentTarget.textContent = muted ? '🔇 Ses Kapalı' : '🔊 Ses Açık';
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      if (this.game.state === GAME_STATES.PLAYING) {
        this.game.setState(GAME_STATES.PAUSED);
      }
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
      this.game.setState(GAME_STATES.PLAYING);
    });

    document.getElementById('btn-restart-paused').addEventListener('click', () => {
      this.game.openCharSelect(this.game.currentLevelId);
    });

    document.getElementById('btn-quit-menu').addEventListener('click', () => {
      sound.stopAmbience();
      this.game.levelData = null;
      this.game.setState(GAME_STATES.MENU);
    });

    // Yenilgi
    document.getElementById('btn-retry-same').addEventListener('click', () => {
      this.game.startLevel(this.game.currentLevelId, this.game.selectedCharId);
    });

    document.getElementById('btn-retry-char').addEventListener('click', () => {
      this.game.openCharSelect(this.game.currentLevelId);
    });

    // Bölüm Geçildi
    document.getElementById('btn-next-level').addEventListener('click', () => {
      const nextId = Math.min(7, this.game.currentLevelId + 1);
      this.game.openCharSelect(nextId);
    });

    document.getElementById('btn-clear-menu').addEventListener('click', () => {
      this.game.levelData = null;
      this.game.setState(GAME_STATES.MENU);
    });

    // Final Zaferi
    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      this.game.levelData = null;
      this.game.setState(GAME_STATES.MENU);
    });
  }

  _bindAudioControls() {
    const syncAudioUI = () => {
      const { musicVolume, sfxVolume } = sound.getSettings();
      const musicPct = Math.round(musicVolume * 100);
      const sfxPct = Math.round(sfxVolume * 100);

      document.querySelectorAll('[data-audio-control="music"]').forEach((el) => {
        el.value = String(musicPct);
      });
      document.querySelectorAll('[data-audio-value="music"]').forEach((el) => {
        el.textContent = `%${musicPct}`;
      });
      document.querySelectorAll('[data-audio-control="sfx"]').forEach((el) => {
        el.value = String(sfxPct);
      });
      document.querySelectorAll('[data-audio-value="sfx"]').forEach((el) => {
        el.textContent = `%${sfxPct}`;
      });
    };

    document.querySelectorAll('[data-audio-control="music"]').forEach((input) => {
      input.addEventListener('input', (e) => {
        sound.init();
        sound.setMusicVolume(Number(e.currentTarget.value) / 100);
        syncAudioUI();
      });
    });

    document.querySelectorAll('[data-audio-control="sfx"]').forEach((input) => {
      input.addEventListener('input', (e) => {
        sound.init();
        sound.setSfxVolume(Number(e.currentTarget.value) / 100);
        syncAudioUI();
      });
      input.addEventListener('change', () => {
        sound.playTestSfx();
      });
    });

    this._syncAudioUI = syncAudioUI;
    syncAudioUI();
  }

  _bindTouchControls() {
    if (!this.touchControls) return;

    const markTouchDevice = () => {
      document.body.classList.add('touch-active');
    };
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType !== 'mouse') markTouchDevice();
      },
      { passive: true }
    );
    window.addEventListener('touchstart', markTouchDevice, { passive: true, once: true });

    this.touchControls.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    // Sol / Sağ kaydırılabilir yön pedi
    const movePad = this.touchControls.querySelector('.touch-move-pad');
    const leftBtn = this.touchControls.querySelector('[data-action="left"]');
    const rightBtn = this.touchControls.querySelector('[data-action="right"]');
    let movePointerId = null;

    const applyMoveFromX = (clientX) => {
      if (!movePad || !this.game) return;
      const rect = movePad.getBoundingClientRect();
      const dir = clientX < rect.left + rect.width * 0.5 ? 'left' : 'right';
      this.game.setTouchAction('left', dir === 'left');
      this.game.setTouchAction('right', dir === 'right');
      leftBtn?.classList.toggle('active', dir === 'left');
      rightBtn?.classList.toggle('active', dir === 'right');
    };

    const clearMove = () => {
      movePointerId = null;
      leftBtn?.classList.remove('active');
      rightBtn?.classList.remove('active');
      if (this.game) {
        this.game.setTouchAction('left', false);
        this.game.setTouchAction('right', false);
      }
    };

    if (movePad) {
      movePad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        markTouchDevice();
        sound.init();
        movePointerId = e.pointerId;
        if (movePad.setPointerCapture) {
          try {
            movePad.setPointerCapture(e.pointerId);
          } catch {
            // yoksay
          }
        }
        applyMoveFromX(e.clientX);
      });

      movePad.addEventListener('pointermove', (e) => {
        if (e.pointerId !== movePointerId) return;
        e.preventDefault();
        applyMoveFromX(e.clientX);
      });

      const endMove = (e) => {
        if (e.pointerId !== movePointerId) return;
        clearMove();
      };
      movePad.addEventListener('pointerup', endMove);
      movePad.addEventListener('pointercancel', endMove);
      movePad.addEventListener('lostpointercapture', endMove);
    }

    // Eğil, Saldır ve Zıpla/Süzül çoklu dokunmatik tuşları (bağımsız çoklu parmak desteği)
    const clearActionFns = [];
    const actionButtons = this.touchControls.querySelectorAll('.touch-btn[data-action="down"], .touch-btn[data-action="attack"], .touch-btn[data-action="jump"]');
    actionButtons.forEach((btn) => {
      const action = btn.dataset.action;
      const activePointers = new Set();

      const clearBtn = () => {
        activePointers.clear();
        btn.classList.remove('active');
        this.game?.setTouchAction(action, false);
      };
      clearActionFns.push(clearBtn);

      const releaseBtn = (e) => {
        if (!activePointers.has(e.pointerId)) return;
        activePointers.delete(e.pointerId);
        if (activePointers.size === 0) {
          btn.classList.remove('active');
          this.game?.setTouchAction(action, false);
        }
      };

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        markTouchDevice();
        sound.init();
        activePointers.add(e.pointerId);
        if (btn.setPointerCapture) {
          try {
            btn.setPointerCapture(e.pointerId);
          } catch {
            // yoksay
          }
        }
        btn.classList.add('active');
        this.game?.setTouchAction(action, true);
      });

      btn.addEventListener('pointerup', releaseBtn);
      btn.addEventListener('pointercancel', releaseBtn);
      btn.addEventListener('lostpointercapture', releaseBtn);
    });

    this._resetTouchVisuals = () => {
      clearMove();
      clearActionFns.forEach((fn) => fn());
      this.touchControls.querySelectorAll('.touch-btn.active').forEach((b) => b.classList.remove('active'));
    };

    window.addEventListener('blur', () => this._resetTouchVisuals());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this._resetTouchVisuals();
    });
  }

  _updateFreeExploreBtn(enabled) {
    const btn = document.getElementById('btn-toggle-free');
    if (btn) {
      btn.textContent = enabled
        ? '🔓 Serbest Keşif: AÇIK (Tüm Bölümler)'
        : '🔒 Serbest Keşif: KAPALI (Sıralı İlerleme)';
    }
  }

  onStateChange(state, game) {
    Object.values(this.screens).forEach((el) => el && el.classList.add('hidden'));
    if (this.touchControls) {
      if (state === GAME_STATES.PLAYING) {
        this.touchControls.classList.remove('hidden');
      } else {
        this.touchControls.classList.add('hidden');
        this._resetTouchVisuals?.();
      }
    }

    if (state === GAME_STATES.INTRO) {
      return;
    } else if (state === GAME_STATES.MENU) {
      this.renderDifficultySelector();
      this._syncAudioUI?.();
      this.screens.menu.classList.remove('hidden');
    } else if (state === GAME_STATES.LEVEL_SELECT) {
      this._updateFreeExploreBtn(game.saveData.freeExplore);
      this.renderLevelGrid();
      this.screens.levelSelect.classList.remove('hidden');
    } else if (state === GAME_STATES.CHAR_SELECT) {
      this._populateCharSelectHeader(game.currentLevelId);
      this.renderCharCards();
      this.screens.charSelect.classList.remove('hidden');
    } else if (state === GAME_STATES.PLAYING) {
      this.screens.hud.classList.remove('hidden');
      this.onHudUpdate(game);
    } else if (state === GAME_STATES.BOSS_INTRO) {
      this.screens.hud.classList.remove('hidden');
      const lv = game.levelData;
      document.getElementById('boss-intro-title').textContent = lv.bossName;
      document.getElementById('boss-intro-sub').textContent = lv.bossTitle;
      document.getElementById('boss-intro-quote').textContent = lv.bossQuote;
      this.screens.bossIntro.classList.remove('hidden');
    } else if (state === GAME_STATES.PAUSED) {
      this.screens.hud.classList.remove('hidden');
      this._syncAudioUI?.();
      this.screens.paused.classList.remove('hidden');
    } else if (state === GAME_STATES.GAME_OVER) {
      this.screens.gameOver.classList.remove('hidden');
    } else if (state === GAME_STATES.LEVEL_CLEAR) {
      const lv = game.levelData;
      document.getElementById('levelclear-desc').textContent =
        `${lv.bossName} alt edildi! ${lv.shortName} karanlıktan arındırıldı.`;
      this.screens.levelClear.classList.remove('hidden');
    } else if (state === GAME_STATES.VICTORY) {
      this.screens.victory.classList.remove('hidden');
    }
  }

  renderDifficultySelector() {
    const container = document.getElementById('difficulty-selector');
    const descEl = document.getElementById('difficulty-desc');
    if (!container || !this.game) return;
    container.innerHTML = '';

    const activeDiff = this.game.getDifficultyDef();
    if (descEl) {
      descEl.textContent = activeDiff.desc;
    }

    for (const diff of Object.values(DIFFICULTY_DEFS)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `diff-btn ${diff.id === activeDiff.id ? 'active' : ''}`;
      btn.style.setProperty('--diff-color', diff.color);
      btn.innerHTML = `
        <span class="diff-title">${diff.label}</span>
        <span class="diff-sub">${diff.subtitle}</span>
      `;
      btn.addEventListener('click', () => {
        sound.init();
        this.game.setDifficulty(diff.id);
        this.renderDifficultySelector();
      });
      container.appendChild(btn);
    }
  }

  renderLevelGrid() {
    const grid = document.getElementById('levels-grid');
    if (!grid || !this.game) return;
    grid.innerHTML = '';

    for (const lv of LEVEL_DEFS) {
      const unlocked = this.game.isLevelUnlocked(lv.id);
      const card = document.createElement('button');
      card.className = `level-card ${unlocked ? '' : 'locked'}`;
      card.style.setProperty('--accent', lv.theme.groundAccent);
      card.disabled = !unlocked;

      card.innerHTML = `
        <div class="level-card-top">
          <span class="tamga-badge">${lv.tamga}</span>
          <span class="level-num">BÖLÜM ${lv.id}</span>
        </div>
        <h3>${lv.shortName}</h3>
        <p class="level-sub">${lv.subtitle}</p>
        <div class="level-boss-tag">Boss: <strong>${lv.bossName}</strong></div>
        ${unlocked ? '' : '<div class="lock-overlay">🔒 Önceki Bölümü Tamamla</div>'}
      `;

      if (unlocked) {
        card.addEventListener('click', () => {
          sound.init();
          this.game.openCharSelect(lv.id);
        });
      }
      grid.appendChild(card);
    }
  }

  _populateCharSelectHeader(levelId) {
    const lv = LEVEL_DEFS.find((l) => l.id === levelId) || LEVEL_DEFS[0];
    document.getElementById('cs-level-name').textContent = lv.name;
    document.getElementById('cs-level-desc').textContent = lv.description;
    document.getElementById('cs-boss-name').textContent = `${lv.bossName} — ${lv.bossTitle}`;
    document.getElementById('cs-level-tamga').textContent = lv.tamga;
  }

  renderCharCards() {
    const container = document.getElementById('char-cards');
    if (!container) return;
    container.innerHTML = '';

    const makeBars = (count, color) => {
      let html = '<div class="stat-bars">';
      for (let i = 1; i <= 5; i++) {
        html += `<span class="bar ${i <= count ? 'filled' : ''}" style="${i <= count ? `background:${color}` : ''}"></span>`;
      }
      html += '</div>';
      return html;
    };

    Object.values(CHARACTER_DEFS).forEach((ch) => {
      const isSelected = this.selectedCharId === ch.id;
      const card = document.createElement('div');
      card.className = `char-card ${isSelected ? 'selected' : ''}`;
      card.style.setProperty('--char-color', ch.primaryColor);

      card.innerHTML = `
        <div class="char-art-box">
          <img class="char-art-img" src="${ch.spriteSrc}" alt="${ch.name}" loading="lazy" decoding="async" />
        </div>
        <div class="char-header">
          <span class="char-tamga">${ch.tamga}</span>
          <div>
            <h3>${ch.name}</h3>
            <span class="char-title">${ch.title}</span>
          </div>
        </div>
        <div class="char-ability">${ch.abilityName}</div>
        <p class="char-desc">${ch.description}</p>
        <div class="char-stats">
          <div class="stat-row"><span>Hız</span>${makeBars(ch.stats.hiz, ch.primaryColor)}</div>
          <div class="stat-row"><span>Zıplama</span>${makeBars(ch.stats.ziplama, ch.primaryColor)}</div>
          <div class="stat-row"><span>Hasar</span>${makeBars(ch.stats.hasar, ch.primaryColor)}</div>
          <div class="stat-row"><span>Saldırı Hızı</span>${makeBars(ch.stats.saldiriHizi, ch.primaryColor)}</div>
        </div>
        <div class="char-hp-tag">Can: ${ch.maxHp}</div>
      `;

      card.addEventListener('click', () => {
        this.selectedCharId = ch.id;
        this.renderCharCards();
      });

      container.appendChild(card);
    });
  }

  onHudUpdate(game) {
    if (!game.player || !game.levelData) return;
    const p = game.player;
    const lv = game.levelData;

    this.hudCharName.textContent = p.def.name;
    if (this.hudCharImg && this.hudCharImg.dataset.charId !== p.def.id) {
      this.hudCharImg.src = p.def.spriteSrc;
      this.hudCharImg.alt = p.def.name;
      this.hudCharImg.dataset.charId = p.def.id;
    }
    this.hudCharTamga.textContent = p.def.tamga;
    this.hudCharTamga.style.color = p.def.primaryColor;

    const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
    this.hudHpFill.style.width = `${hpPct}%`;
    this.hudHpFill.style.background = `linear-gradient(90deg, ${p.def.secondaryColor}, ${p.def.primaryColor})`;
    this.hudHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

    const cdRatio = 1 - Math.max(0, p.attackTimer / p.def.attackCooldown);
    this.hudCdFill.style.width = `${Math.min(100, cdRatio * 100)}%`;

    this.hudLevelName.textContent = lv.name;
    this.hudStageBadge.textContent =
      game.phase === STAGE_PHASES.PLATFORMING
        ? 'Aşama 1: Geçit ve Minyonlar'
        : 'Aşama 2: Boss Savaşı';

    if (this.hudDiffBadge) {
      const diff = game.getDifficultyDef();
      this.hudDiffBadge.textContent = diff.label;
      this.hudDiffBadge.style.color = diff.color;
    }

    if (this.hudEssenceCount) {
      this.hudEssenceCount.textContent = String(game.saveData?.essenceCount ?? 0);
    }

    if (game.boss && game.phase === STAGE_PHASES.BOSS) {
      this.hudBossBox.classList.remove('hidden');
      this.hudBossName.textContent = `${game.boss.name} — ${game.boss.title}`;
      const bossPct = Math.max(0, (game.boss.hp / game.boss.maxHp) * 100);
      this.hudBossFill.style.width = `${bossPct}%`;
      this.hudBossHpText.textContent = `${Math.ceil(game.boss.hp)} / ${game.boss.maxHp}`;
      this.hudBossTip.textContent =
        game.boss.id === 'tepegoz'
          ? 'İPUCU: Zırha değil, alnındaki TEK GÖZE vur!'
          : '';
    } else {
      this.hudBossBox.classList.add('hidden');
    }
  }
}
