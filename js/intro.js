const INTRO_IMGS = {
  kayra: 'assets/intro/kayra.jpg',
  erlik: 'assets/intro/erlik.jpg',
  mergen: 'assets/intro/mergen.jpg',
  kizagan: 'assets/intro/kizagan.jpg',
  od: 'assets/intro/od.jpg'
};

const INTRO_SCENES = [
  {
    img: null,
    mood: 'calm',
    fx: 'stars',
    tint: '#1a2a4a',
    dur: 10,
    lines: [
      [0.02, 4.6, 'Başlangıçta yalnızca Gök vardı…'],
      [5.2, 4, 'Ve Gök’ün ışığı hiçbir zaman sönmemişti.']
    ]
  },
  {
    img: 'kayra',
    mood: 'calm',
    fx: 'stars',
    tint: '#3a6a9a',
    dur: 12.5,
    kb: [1.0, 1.12, 0, -1.5],
    card: ['Kayra Han', 'Yaratılışın ilk nefesi'],
    lines: [
      [0.8, 5, 'Ben Kayra Han. Evrenin ilk nefesiyim.'],
      [6.3, 5.5, 'Tengri’lerin ve dengenin koruyucusuyum.']
    ]
  },
  {
    img: 'erlik',
    mood: 'dark',
    fx: 'dark',
    tint: '#5a1020',
    dur: 11.5,
    kb: [1.0, 1.18, 0, 0],
    card: ['Erlik Han', 'Yeraltının karanlık efendisi'],
    lines: [
      [0.8, 5, 'Ama yeraltının hanı Erlik Han hiç uyumadı…'],
      [6.3, 4.5, 'Yıllarca gölgelerde sabırla bekledi.']
    ]
  },
  {
    img: 'erlik',
    mood: 'attack',
    fx: 'dark',
    tint: '#8a1010',
    dur: 12,
    kb: [1.2, 1.0, 0, 0],
    flash: true,
    shake: true,
    lines: [
      [0.8, 5, 'Bir gece, hiçbir tanrının görmediği gizli bir saldırı başlattı.'],
      [6.3, 5.2, 'Ve tüm tanrıları esir aldı. Gök’ün tahtları boş kaldı.']
    ]
  },
  {
    img: 'kayra',
    mood: 'tense',
    fx: 'stars',
    tint: '#274a74',
    dur: 12,
    kb: [1.12, 1.0, -1.5, 0],
    lines: [
      [0.8, 5, 'Yalnızca ben kaçabildim. Ama tek başıma yetmem.'],
      [6.3, 5.2, 'Gök’ün kaderi, üç kahramanın omuzlarında.']
    ]
  },
  {
    img: 'mergen',
    mood: 'hero',
    fx: 'embers',
    tint: '#4a5a2a',
    dur: 10,
    kb: [1.0, 1.1, 1, -1],
    card: ['Mergen Han', 'Şaşmaz okçu'],
    lines: [
      [0.8, 4.2, 'Mergen Han… Okları hedefini asla şaşmaz.'],
      [5.3, 4, 'Erlik’in zırhını okların delecek.']
    ]
  },
  {
    img: 'kizagan',
    mood: 'hero',
    fx: 'embers',
    tint: '#7a4a10',
    dur: 10,
    kb: [1.1, 1.0, -1, 1],
    card: ['Kızagan Tengri Han', 'Kanatlı kılıç ustası'],
    lines: [
      [0.8, 4.2, 'Kızagan Tengri Han… Kanatların seni yükseltsin.'],
      [5.3, 4, 'Kalkanın, son umudumuzun siperi olsun.']
    ]
  },
  {
    img: 'od',
    mood: 'hero',
    fx: 'embers',
    tint: '#9a3010',
    dur: 10,
    kb: [1.0, 1.1, 0, 1],
    card: ['Od Ana', 'Alevlerin anası'],
    lines: [
      [0.8, 4.2, 'Od Ana… Ateşin yaratılışın kendisidir.'],
      [5.3, 4, 'Alevin, karanlığın içinde yolu aydınlatacak.']
    ]
  },
  {
    img: 'kayra',
    mood: 'epic',
    fx: 'embers',
    tint: '#c07a20',
    dur: 12,
    kb: [1.0, 1.15, 0, -1],
    flash: true,
    lines: [
      [0.8, 5.2, 'Gidin! Tanrıları zincirlerinden kurtarın.'],
      [6.4, 5, 'Dengeyi geri getirin. Görev başlıyor!']
    ]
  }
];

const MOODS = {
  calm: { bpm: 60, pat: '................', pl: 0.14, bell: 0.4, pad: 0.09, cut: 1500, ch: [146.8, 220, 293.7, 329.6, 440], dp: 70 },
  dark: { bpm: 52, pat: 'x.o.............', pl: 0, bell: 0.06, pad: 0.13, cut: 420, ch: [55, 77.8, 110, 116.5, 155.6], dp: 55 },
  attack: { bpm: 92, pat: 'x..x..x.x.o.x.o.', pl: 0.08, bell: 0, pad: 0.13, cut: 900, ch: [73.4, 110, 116.5, 146.8, 174.6], dp: 80 },
  tense: { bpm: 66, pat: 'x.......o.......', pl: 0.16, bell: 0.15, pad: 0.1, cut: 1000, ch: [73.4, 110, 130.8, 174.6, 261.6], dp: 65 },
  hero: { bpm: 96, pat: 'x..o..x.x..o..x.', pl: 0.32, bell: 0.1, pad: 0.1, cut: 1500, ch: [73.4, 110, 146.8, 174.6, 220], dp: 75 },
  epic: { bpm: 108, pat: 'x.o.x.x.x.o.x.xx', pl: 0.42, bell: 0.25, pad: 0.14, cut: 2600, ch: [73.4, 110, 146.8, 185, 220], dp: 80 },
  end: { bpm: 60, pat: 'x...............', pl: 0.1, bell: 0.3, pad: 0.09, cut: 1400, ch: [73.4, 110, 146.8, 220, 293.7], dp: 60 }
};

const SCALE = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46];

export class IntroCinema {
  constructor(onEnterGame) {
    this.onEnterGame = onEnterGame;

    this.root = document.getElementById('screen-intro');
    this.stage = document.getElementById('intro-stage');
    this.tint = document.getElementById('intro-tint');
    this.canvas = document.getElementById('intro-fx');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.card = document.getElementById('intro-card');
    this.sub = document.getElementById('intro-sub');
    this.flashEl = document.getElementById('intro-flash');
    this.endPanel = document.getElementById('intro-end');
    this.muteBtn = document.getElementById('intro-mute');
    this.skipBtn = document.getElementById('intro-skip');
    this.againBtn = document.getElementById('intro-again');
    this.enterBtn = document.getElementById('intro-enter');

    this.reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.token = 0;
    this.active = false;
    this.currentSceneEl = null;
    this.particles = [];
    this.fxType = 'stars';
    this.rafId = null;

    // Ses motoru durumu
    this.AC = null;
    this.master = null;
    this.bus = null;
    this.verb = null;
    this.padF = null;
    this.padG = null;
    this.padO = [];
    this.audioTimer = null;
    this.nextT = 0;
    this.stepN = 0;
    this.currentMood = null;
    this.muted = false;
    this.noiseBuf = null;
    this._preloadedImgs = new Set();

    this._bindEvents();
  }

  _preloadForScene(sceneIdx) {
    for (let i = sceneIdx; i <= Math.min(INTRO_SCENES.length - 1, sceneIdx + 1); i++) {
      const key = INTRO_SCENES[i]?.img;
      const src = key ? INTRO_IMGS[key] : null;
      if (!src || this._preloadedImgs.has(src)) continue;
      this._preloadedImgs.add(src);
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    }
  }

  _bindEvents() {
    if (this.muteBtn) {
      this.muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._unlockAudio();
        this.muted = !this.muted;
        this._updateMuteLabel();
        if (this.AC && this.master) {
          this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.AC.currentTime, 0.1);
        }
      });
    }

    if (this.skipBtn) {
      this.skipBtn.addEventListener('click', () => this.exitToMenu());
    }

    if (this.againBtn) {
      this.againBtn.addEventListener('click', () => this.start());
    }

    if (this.enterBtn) {
      this.enterBtn.addEventListener('click', () => this.exitToMenu());
    }

    // Tarayıcı otomatik oynatma kilidini ilk tıklama/tuşta aç
    const resumeHandler = () => {
      if (this.active) {
        this._unlockAudio();
      }
    };
    window.addEventListener('pointerdown', resumeHandler);
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      resumeHandler();
      if (e.code === 'Escape') {
        this.exitToMenu();
      }
    });

    window.addEventListener('resize', () => this._resizeCanvas());
  }

  _updateMuteLabel() {
    if (!this.muteBtn) return;
    if (this.muted) {
      this.muteBtn.textContent = '🔇 Ses: Kapalı';
    } else if (this.AC && this.AC.state === 'suspended') {
      this.muteBtn.textContent = '🔊 Sesi Aç';
    } else {
      this.muteBtn.textContent = '🔊 Ses: Açık';
    }
  }

  _resizeCanvas() {
    if (!this.canvas || !this.stage) return;
    const isMobile = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth <= 900;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    const rect = this.stage.getBoundingClientRect();
    const w = Math.max(1, rect.width || 1280);
    const h = Math.max(1, rect.height || 720);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
  }

  _audioInit() {
    if (this.AC) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.AC = new AudioCtx();
    this.master = this.AC.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.AC.destination);

    this.bus = this.AC.createDynamicsCompressor();
    this.bus.connect(this.master);

    this.verb = this.AC.createConvolver();
    const L = this.AC.sampleRate * 3;
    const b = this.AC.createBuffer(2, L, this.AC.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < L; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.6);
      }
    }
    this.verb.buffer = b;
    const vg = this.AC.createGain();
    vg.gain.value = 0.55;
    this.verb.connect(vg);
    vg.connect(this.bus);

    this.noiseBuf = this.AC.createBuffer(1, this.AC.sampleRate * 0.4, this.AC.sampleRate);
    const nd = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    this.padF = this.AC.createBiquadFilter();
    this.padF.type = 'lowpass';
    this.padF.frequency.value = 800;
    this.padF.Q.value = 2;

    this.padG = this.AC.createGain();
    this.padG.gain.value = 0;
    this.padF.connect(this.padG);
    this.padG.connect(this.bus);
    this.padG.connect(this.verb);

    for (let i = 0; i < 5; i++) {
      const o = this.AC.createOscillator();
      o.type = i % 2 ? 'sawtooth' : 'triangle';
      o.detune.value = (Math.random() - 0.5) * 16;
      o.frequency.value = 110;
      o.connect(this.padF);
      o.start();
      this.padO.push(o);
    }

    const lfo = this.AC.createOscillator();
    const lg = this.AC.createGain();
    lfo.frequency.value = 0.13;
    lg.gain.value = 0.025;
    lfo.connect(lg);
    lg.connect(this.padG.gain);
    lfo.start();
  }

  _unlockAudio() {
    if (!this.AC) this._audioInit();
    if (!this.AC) return;
    if (this.AC.state === 'suspended') {
      this.AC.resume()
        .then(() => this._updateMuteLabel())
        .catch(() => {});
    }
    this._updateMuteLabel();
  }

  _setMood(name) {
    if (!this.AC) return;
    this.currentMood = MOODS[name];
    if (!this.currentMood) return;
    const t = this.AC.currentTime;
    this.currentMood.ch.forEach((f, i) => {
      if (this.padO[i]) this.padO[i].frequency.setTargetAtTime(f, t, 1.3);
    });
    this.padF.frequency.setTargetAtTime(this.currentMood.cut, t, 1.2);
    this.padG.gain.setTargetAtTime(this.currentMood.pad, t, 1.2);
  }

  _drum(t, v, f) {
    const o = this.AC.createOscillator();
    const g = this.AC.createGain();
    o.frequency.setValueAtTime(f * 2.2, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.28);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    o.connect(g);
    g.connect(this.bus);
    g.connect(this.verb);
    o.start(t);
    o.stop(t + 0.75);

    const n = this.AC.createBufferSource();
    const bp = this.AC.createBiquadFilter();
    const ng = this.AC.createGain();
    n.buffer = this.noiseBuf;
    bp.type = 'bandpass';
    bp.frequency.value = 260;
    ng.gain.setValueAtTime(v * 0.35, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    n.connect(bp);
    bp.connect(ng);
    ng.connect(this.bus);
    n.start(t);
    n.stop(t + 0.15);
  }

  _pluck(t, f) {
    const g = this.AC.createGain();
    const lp = this.AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2800, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + 0.9);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);

    [
      ['triangle', 1],
      ['sawtooth', 1.003]
    ].forEach(([ty, m]) => {
      const o = this.AC.createOscillator();
      o.type = ty;
      o.frequency.value = f * m;
      o.connect(lp);
      o.start(t);
      o.stop(t + 1.4);
    });
    lp.connect(g);
    g.connect(this.bus);
    g.connect(this.verb);
  }

  _bell(t, f) {
    const g = this.AC.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3.5);
    [2, 3.01, 4.2].forEach((m, i) => {
      const o = this.AC.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * m;
      const x = this.AC.createGain();
      x.gain.value = 1 / (i + 1);
      o.connect(x);
      x.connect(g);
      o.start(t);
      o.stop(t + 3.6);
    });
    g.connect(this.verb);
    g.connect(this.bus);
  }

  _sched() {
    if (!this.AC || !this.currentMood || this.AC.state !== 'running') return;
    const M = this.currentMood;
    const iv = 60 / M.bpm / 4;
    if (this.nextT < this.AC.currentTime - 0.5) {
      this.nextT = this.AC.currentTime + 0.05;
    }
    while (this.nextT < this.AC.currentTime + 0.25) {
      const c = M.pat[this.stepN % 16];
      if (c === 'x') this._drum(this.nextT, 0.9, M.dp);
      else if (c === 'o') this._drum(this.nextT, 0.45, M.dp * 1.25);
      if (M.pl && this.stepN % 2 === 0 && Math.random() < M.pl) {
        this._pluck(this.nextT, SCALE[Math.floor(Math.random() * SCALE.length)]);
      }
      if (M.bell && this.stepN % 4 === 0 && Math.random() < M.bell) {
        this._bell(this.nextT, SCALE[Math.floor(Math.random() * 5)] / (Math.random() < 0.5 ? 1 : 2));
      }
      this.nextT += iv;
      this.stepN++;
    }
  }

  _audioStart() {
    this._audioInit();
    if (!this.AC) return;
    this.AC.resume().catch(() => {});
    this.nextT = this.AC.currentTime + 0.1;
    this.stepN = 0;
    this.master.gain.cancelScheduledValues(this.AC.currentTime);
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.AC.currentTime, 1.2);
    clearInterval(this.audioTimer);
    this.audioTimer = setInterval(() => this._sched(), 50);
    this._updateMuteLabel();
  }

  _audioStop(sec = 1.5) {
    clearInterval(this.audioTimer);
    this.audioTimer = null;
    if (!this.AC || !this.master) return;
    this.master.gain.setTargetAtTime(0, this.AC.currentTime, sec / 3);
  }

  _spawnParticle(initial = false) {
    const d = window.devicePixelRatio || 1;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const r = Math.random();
    const y0 = initial ? Math.random() * H : H + 10;
    if (this.fxType === 'stars') {
      return {
        x: r * W,
        y: y0,
        vx: (Math.random() - 0.5) * 0.2 * d,
        vy: -(0.15 + Math.random() * 0.4) * d,
        r: (0.8 + Math.random() * 2.0) * d,
        c: '190,220,255',
        a: 0.3 + Math.random() * 0.65
      };
    }
    if (this.fxType === 'embers') {
      return {
        x: r * W,
        y: y0,
        vx: (Math.random() - 0.3) * 0.8 * d,
        vy: -(0.6 + Math.random() * 1.6) * d,
        r: (0.8 + Math.random() * 2.4) * d,
        c: Math.random() < 0.5 ? '255,150,40' : '255,90,30',
        a: 0.4 + Math.random() * 0.6
      };
    }
    return {
      x: r * W,
      y: y0,
      vx: (Math.random() - 0.5) * 0.5 * d,
      vy: -(0.3 + Math.random() * 0.8) * d,
      r: (1 + Math.random() * 3) * d,
      c: Math.random() < 0.6 ? '160,30,50' : '90,20,110',
      a: 0.25 + Math.random() * 0.45
    };
  }

  _startParticles() {
    if (this.rafId) return;
    const tick = () => {
      if (!this.active || !this.ctx || !this.canvas) {
        this.rafId = null;
        return;
      }
      const W = this.canvas.width;
      const H = this.canvas.height;
      const cx = this.ctx;
      cx.clearRect(0, 0, W, H);
      if (this.particles.length < (this.fxType === 'embers' ? 110 : 80) && Math.random() < 0.5) {
        this.particles.push(this._spawnParticle());
      }
      this.particles = this.particles.filter((p) => p.y > -20 && p.a > 0);
      for (const p of this.particles) {
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.3;
        p.y += p.vy;
        p.a -= 0.0012;
        cx.beginPath();
        cx.fillStyle = `rgba(${p.c},${Math.max(p.a, 0)})`;
        cx.shadowColor = `rgba(${p.c},1)`;
        cx.shadowBlur = 8;
        cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        cx.fill();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _clearScenes() {
    if (this.currentSceneEl) {
      this.currentSceneEl.remove();
      this.currentSceneEl = null;
    }
    if (this.stage) {
      this.stage.querySelectorAll('.intro-scene').forEach((el) => el.remove());
    }
  }

  _showScene(s, myToken) {
    if (!this.stage || !this.tint) return;
    this.tint.style.background = s.tint;
    this.fxType = s.fx;

    const old = this.currentSceneEl;
    this.currentSceneEl = null;

    if (s.img) {
      const src = INTRO_IMGS[s.img];
      const d = document.createElement('div');
      d.className = 'intro-scene';
      d.innerHTML = `<img class="bg" alt="" src="${src}"><img class="fg" alt="" src="${src}">`;
      this.stage.insertBefore(d, this.tint);
      this.currentSceneEl = d;
      d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, fill: 'forwards', easing: 'ease-in-out' });
      const [a, b, x0, x1] = s.kb || [1, 1.08, 0, 0];
      if (!this.reduce) {
        d.querySelector('.fg').animate(
          [
            { transform: `scale(${a}) translateX(${x0}%)` },
            { transform: `scale(${b}) translateX(${x1}%)` }
          ],
          { duration: (s.dur + 2) * 1000, fill: 'forwards', easing: 'linear' }
        );
      }
    }

    if (old) {
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' });
      setTimeout(() => old.remove(), 1700);
    }

    if (s.card && this.card) {
      this.card.querySelector('h2').textContent = s.card[0];
      this.card.querySelector('p').textContent = s.card[1];
      setTimeout(() => {
        if (this.active && myToken === this.token) this.card.classList.add('on');
      }, 900);
    }

    if (s.flash && this.flashEl) {
      this.flashEl.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out' });
    }
    if (s.shake && !this.reduce && this.stage) {
      this.stage.classList.add('shake');
      setTimeout(() => this.stage.classList.remove('shake'), 2100);
    }
  }

  _sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async start() {
    if (!this.root) {
      if (this.onEnterGame) this.onEnterGame();
      return;
    }

    this.active = true;
    const myToken = ++this.token;
    this.root.classList.remove('hidden');
    if (this.endPanel) this.endPanel.classList.add('hide');
    if (this.sub) {
      this.sub.textContent = '';
      this.sub.classList.remove('on');
    }
    if (this.card) this.card.classList.remove('on');

    this._clearScenes();
    this.fxType = INTRO_SCENES[0].fx;
    this._resizeCanvas();
    const isMobile = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth <= 900;
    this.particles = Array.from({ length: isMobile ? 22 : 55 }, () => this._spawnParticle(true));
    this._startParticles();
    this._audioStart();

    for (let idx = 0; idx < INTRO_SCENES.length; idx++) {
      const s = INTRO_SCENES[idx];
      if (myToken !== this.token || !this.active) return;
      this._preloadForScene(idx);
      if (this.card) this.card.classList.remove('on');
      this._setMood(s.mood);
      this._showScene(s, myToken);

      const t0 = performance.now();
      for (const [t, d, txt] of s.lines) {
        const waitMs = Math.max(0, t * 1000 - (performance.now() - t0));
        if (waitMs > 30) {
          await this._sleep(waitMs);
        }
        if (myToken !== this.token || !this.active) return;
        if (this.sub) {
          this.sub.textContent = txt;
          this.sub.classList.add('on');
        }
        await this._sleep(d * 1000);
        if (myToken !== this.token || !this.active) return;
        if (this.sub) this.sub.classList.remove('on');
      }
      await this._sleep(Math.max(0, s.dur * 1000 - (performance.now() - t0)));
    }

    if (myToken !== this.token || !this.active) return;
    this._finishSequence();
  }

  _finishSequence() {
    this.token++;
    if (this.sub) this.sub.classList.remove('on');
    if (this.card) this.card.classList.remove('on');
    this._setMood('end');
    this._audioStop(3.5);
    if (this.endPanel) this.endPanel.classList.remove('hide');
  }

  stop() {
    this.active = false;
    this.token++;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._audioStop(0.6);
    if (this.sub) this.sub.classList.remove('on');
    if (this.card) this.card.classList.remove('on');
    this._clearScenes();
    if (this.root) this.root.classList.add('hidden');
  }

  exitToMenu() {
    this.stop();
    if (this.onEnterGame) this.onEnterGame();
  }
}
