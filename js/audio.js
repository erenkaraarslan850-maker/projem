const AUDIO_SETTINGS_KEY = 'tamagin_golgesi_audio_v1';

function clamp01(v) {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0.75));
}

/**
 * Web Audio API ile prosedürel ses efektleri ve bölüm müziği / ambiyans yöneticisi.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.muted = false;
    this.ambientOscs = [];
    this.ambientTimer = null;

    const saved = this._loadSettings();
    this.sfxVolume = saved.sfxVolume;
    this.musicVolume = saved.musicVolume;

    this.bgmAudio = null;
    this.currentMusicSrc = null;
    this._musicPausedByGame = false;
    this._musicPausedByBg = false;
  }

  _loadSettings() {
    try {
      const raw = localStorage.getItem(AUDIO_SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          sfxVolume: clamp01(parsed.sfxVolume ?? 0.75),
          musicVolume: clamp01(parsed.musicVolume ?? 0.65)
        };
      }
    } catch {
      // yoksay
    }
    return { sfxVolume: 0.75, musicVolume: 0.65 };
  }

  _persistSettings() {
    try {
      localStorage.setItem(
        AUDIO_SETTINGS_KEY,
        JSON.stringify({ sfxVolume: this.sfxVolume, musicVolume: this.musicVolume })
      );
    } catch {
      // yoksay
    }
  }

  getSettings() {
    return {
      sfxVolume: this.sfxVolume,
      musicVolume: this.musicVolume,
      muted: this.muted
    };
  }

  _applyGains() {
    const sfxTarget = this.muted ? 0 : this.sfxVolume * 0.6;
    const musicTarget = this.muted ? 0 : this.musicVolume;
    if (this.ctx) {
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(sfxTarget, this.ctx.currentTime, 0.03);
      }
      if (this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(musicTarget * 0.22, this.ctx.currentTime, 0.03);
      }
    }
    if (this.bgmAudio) {
      this.bgmAudio.volume = musicTarget;
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = clamp01(val);
    this._persistSettings();
    this._applyGains();
  }

  setMusicVolume(val) {
    this.musicVolume = clamp01(val);
    this._persistSettings();
    this._applyGains();
  }

  playTestSfx() {
    this.init();
    if (!this.ctx || this.muted || this.sfxVolume <= 0) return;
    this._playTone(523.25, 0.14, 0.14, 'triangle');
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.sfxVolume * 0.6;
    this.masterGain.connect(this.ctx.destination);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.muted ? 0 : this.musicVolume * 0.22;
    this.ambientGain.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    this._applyGains();
    return this.muted;
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
    if (this.bgmAudio && !this.bgmAudio.paused) {
      this._musicPausedByBg = true;
      this.bgmAudio.pause();
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
    if (this.bgmAudio && this._musicPausedByBg && !this._musicPausedByGame) {
      this._musicPausedByBg = false;
      this.bgmAudio.play().catch(() => {});
    }
  }

  startLevelMusic(musicSrc, fallbackFreq = 73.42) {
    this.init();
    this.stopAmbience();
    this._musicPausedByGame = false;
    this._musicPausedByBg = false;

    if (musicSrc && typeof Audio !== 'undefined') {
      if (!this.bgmAudio) {
        this.bgmAudio = new Audio();
        this.bgmAudio.loop = true;
        this.bgmAudio.preload = 'auto';
      }
      if (this.currentMusicSrc !== musicSrc) {
        this.currentMusicSrc = musicSrc;
        this.bgmAudio.src = musicSrc;
      }
      this.bgmAudio.currentTime = 0;
      this.bgmAudio.volume = this.muted ? 0 : this.musicVolume;
      this.bgmAudio.play().catch(() => {});
      return;
    }

    this.startAmbience(fallbackFreq);
  }

  pauseMusic() {
    if (this.bgmAudio && !this.bgmAudio.paused) {
      this._musicPausedByGame = true;
      this.bgmAudio.pause();
    }
  }

  resumeMusic() {
    if (this.bgmAudio && this._musicPausedByGame) {
      this._musicPausedByGame = false;
      if (!this._musicPausedByBg) {
        this.bgmAudio.volume = this.muted ? 0 : this.musicVolume;
        this.bgmAudio.play().catch(() => {});
      }
    }
  }

  stopMusic() {
    this._musicPausedByGame = false;
    this._musicPausedByBg = false;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      try {
        this.bgmAudio.currentTime = 0;
      } catch {
        // yoksay
      }
    }
  }

  startAmbience(baseFreq = 73.42) {
    this.init();
    if (!this.ctx) return;
    this.stopAmbience();

    const now = this.ctx.currentTime;
    // Düşük mistik bozkır/yeraltı dronu (Beşli aralık: Kök + Beşli)
    const freqs = [baseFreq, baseFreq * 1.5];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(idx === 0 ? 190 : 320, now);

      gain.gain.setValueAtTime(idx === 0 ? 0.18 : 0.08, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);
      osc.start(now);
      this.ambientOscs.push({ osc, gain });
    });

    // Pentatonik kopuz/ney esintili rastgele mistik notalar
    const scale = [1, 1.125, 1.333, 1.5, 1.778, 2];
    this.ambientTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const noteFreq = baseFreq * 2 * scale[Math.floor(Math.random() * scale.length)];
      this._playPluck(noteFreq, 0.06, 1.4);
    }, 2600);
  }

  stopAmbience() {
    this.stopMusic();
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    for (const item of this.ambientOscs) {
      try {
        item.osc.stop();
        item.osc.disconnect();
      } catch {
        // yoksay
      }
    }
    this.ambientOscs = [];
  }

  _playPluck(freq, volume = 0.08, duration = 0.9) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playJump(isDouble = false) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const startF = isDouble ? 340 : 210;
    const endF = isDouble ? 620 : 420;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playLightning() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Keskin gök gürültüsü / mızrak çakması
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
    this._playNoiseBurst(0.12, 1800, 0.15);
  }

  playArrow() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playFireballCast() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.24);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
    this._playNoiseBurst(0.2, 600, 0.16);
  }

  playExplosion() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.36);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
    this._playNoiseBurst(0.32, 420, 0.28);
  }

  playHit(critical = false) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = critical ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(critical ? 520 : 260, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.11);
    gain.gain.setValueAtTime(critical ? 0.22 : 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playPlayerHurt() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.22);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playBossRoar() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.65);
    gain.gain.setValueAtTime(0.34, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.72);
    this._playNoiseBurst(0.5, 320, 0.2);
  }

  playVictory() {
    this.init();
    if (!this.ctx || this.muted) return;
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.22, 0.65, 'triangle'), i * 110);
    });
  }

  _playTone(freq, vol, dur, type = 'sine') {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _playNoiseBurst(duration, cutoff, volume) {
    if (!this.ctx || this.muted) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;

    const gain = this.ctx.createGain();
    gain.gain.value = volume;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();
  }
}

export const sound = new SoundEngine();
