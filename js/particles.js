import { randRange } from './constants.js';

const IS_MOBILE_PERF =
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

/**
 * Prosedürel Parçacık, Yıldırım Yayı, Şok Dalgası ve Yüzen Hasar Yazısı Sistemi
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.shockwaves = [];
    this.lightnings = [];
    this.floatingTexts = [];
    this.ambientMotes = [];
  }

  clear() {
    this.particles = [];
    this.shockwaves = [];
    this.lightnings = [];
    this.floatingTexts = [];
    this.ambientMotes = [];
  }

  spawnParticle(opts) {
    if (this.particles.length > (IS_MOBILE_PERF ? 320 : 900)) return;
    this.particles.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx ?? 0,
      vy: opts.vy ?? 0,
      size: opts.size ?? 4,
      endSize: opts.endSize ?? 0.5,
      color: opts.color ?? '#ffffff',
      alpha: opts.alpha ?? 1,
      life: opts.life ?? 0.5,
      maxLife: opts.life ?? 0.5,
      gravity: opts.gravity ?? 0,
      drag: opts.drag ?? 0.98,
      glow: opts.glow ?? true,
      shape: opts.shape ?? 'circle' // 'circle', 'spark', 'ash', 'smoke'
    });
  }

  spawnBurst(x, y, count, config = {}) {
    const {
      color = '#ffd166',
      colors = null,
      speedMin = 40,
      speedMax = 240,
      sizeMin = 2,
      sizeMax = 6,
      lifeMin = 0.25,
      lifeMax = 0.65,
      gravity = 150,
      angleMin = 0,
      angleMax = Math.PI * 2,
      glow = true,
      shape = 'circle'
    } = config;

    const burstCount = IS_MOBILE_PERF ? Math.max(2, Math.round(count * 0.5)) : count;
    for (let i = 0; i < burstCount; i++) {
      const angle = randRange(angleMin, angleMax);
      const speed = randRange(speedMin, speedMax);
      const chosenColor = colors ? colors[Math.floor(Math.random() * colors.length)] : color;
      this.spawnParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randRange(sizeMin, sizeMax),
        endSize: 0.2,
        color: chosenColor,
        life: randRange(lifeMin, lifeMax),
        gravity,
        glow,
        shape
      });
    }
  }

  spawnExplosion(x, y, radius, colors = ['#ff5400', '#ff9e00', '#ffd166']) {
    this.spawnShockwave(x, y, radius, colors[0], 3.5);
    this.spawnBurst(x, y, 28, {
      colors,
      speedMin: 60,
      speedMax: radius * 2.8,
      sizeMin: 4,
      sizeMax: 11,
      lifeMin: 0.3,
      lifeMax: 0.7,
      gravity: -60,
      glow: true
    });
    // Duman
    this.spawnBurst(x, y, 10, {
      color: 'rgba(40, 20, 15, 0.7)',
      speedMin: 20,
      speedMax: 90,
      sizeMin: 10,
      sizeMax: 22,
      lifeMin: 0.45,
      lifeMax: 0.85,
      gravity: -80,
      glow: false,
      shape: 'smoke'
    });
  }

  spawnShockwave(x, y, maxRadius, color = '#72efdd', lineWidth = 3, life = 0.38) {
    this.shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      lineWidth,
      life,
      maxLife: life
    });
  }

  spawnLightning(x1, y1, x2, y2, color = '#ffe066', branches = 2, life = 0.16) {
    const buildPoints = (sx, sy, ex, ey, disp, depth) => {
      if (depth === 0) return [{ x: sx, y: sy }, { x: ex, y: ey }];
      const mx = (sx + ex) / 2 + randRange(-disp, disp);
      const my = (sy + ey) / 2 + randRange(-disp, disp);
      const left = buildPoints(sx, sy, mx, my, disp * 0.55, depth - 1);
      const right = buildPoints(mx, my, ex, ey, disp * 0.55, depth - 1);
      return [...left.slice(0, -1), ...right];
    };

    const mainPts = buildPoints(x1, y1, x2, y2, 24, 4);
    const subLines = [];
    for (let b = 0; b < branches; b++) {
      const idx = Math.floor(randRange(1, mainPts.length - 1));
      const p = mainPts[idx];
      if (p) {
        subLines.push(
          buildPoints(
            p.x,
            p.y,
            p.x + randRange(-55, 55),
            p.y + randRange(-40, 55),
            12,
            2
          )
        );
      }
    }

    this.lightnings.push({
      mainPts,
      subLines,
      color,
      life,
      maxLife: life
    });
  }

  spawnFloatingText(x, y, text, color = '#ffffff', size = 18) {
    this.floatingTexts.push({
      x,
      y,
      vy: -58,
      text: String(text),
      color,
      size,
      life: 0.8,
      maxLife: 0.8
    });
  }

  initAmbientMotes(theme, width, height) {
    this.ambientMotes = [];
    const baseCount = theme.ambientCount ?? 45;
    const moteCount = IS_MOBILE_PERF ? Math.max(12, Math.round(baseCount * 0.5)) : baseCount;
    for (let i = 0; i < moteCount; i++) {
      this.ambientMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: randRange(theme.windX ?? -18, (theme.windX ?? -18) + 28),
        vy: randRange(theme.moteVyMin ?? -25, theme.moteVyMax ?? 18),
        size: randRange(1.4, 4.2),
        alpha: randRange(0.2, 0.75),
        phase: Math.random() * Math.PI * 2,
        color: theme.moteColor ?? '#90e0ef'
      });
    }
  }

  update(dt, cameraX, cameraY, viewW, viewH, theme) {
    // Parçacıklar
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Şok dalgaları
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = 1 - s.life / s.maxLife;
      s.radius = 8 + (s.maxRadius - 8) * (1 - Math.pow(1 - t, 3));
    }

    // Yıldırımlar
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) {
        this.lightnings.splice(i, 1);
      }
    }

    // Yüzen yazılar
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      ft.vy *= 0.96;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // Ortam tozları/külleri/ateşböcekleri (ekran uzayı etrafında sarma)
    for (const m of this.ambientMotes) {
      m.phase += dt * 2.2;
      m.x += (m.vx + Math.sin(m.phase) * 10) * dt;
      m.y += (m.vy + Math.cos(m.phase * 0.8) * 6) * dt;

      if (m.x < cameraX - 40) m.x = cameraX + viewW + 30;
      if (m.x > cameraX + viewW + 40) m.x = cameraX - 30;
      if (m.y < cameraY - 40) m.y = cameraY + viewH + 30;
      if (m.y > cameraY + viewH + 40) m.y = cameraY - 30;
    }
  }

  render(ctx, cameraX, cameraY) {
    // 1. Ortam parçacıkları
    ctx.save();
    for (const m of this.ambientMotes) {
      const sx = m.x - cameraX;
      const sy = m.y - cameraY;
      ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(m.phase * 1.4));
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(sx, sy, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Duman / parıltısız parçacıklar
    ctx.save();
    for (const p of this.particles) {
      if (p.glow) continue;
      const t = Math.max(0, p.life / p.maxLife);
      const r = p.endSize + (p.size - p.endSize) * t;
      ctx.globalAlpha = p.alpha * t;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - cameraX, p.y - cameraY, Math.max(0.5, r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Parlayan enerji / ateş / yıldırım parçacıkları
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.particles) {
      if (!p.glow) continue;
      const t = Math.max(0, p.life / p.maxLife);
      const r = p.endSize + (p.size - p.endSize) * t;
      const sx = p.x - cameraX;
      const sy = p.y - cameraY;
      ctx.globalAlpha = p.alpha * t;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.shape === 'spark') {
        ctx.ellipse(sx, sy, Math.max(1, r * 1.7), Math.max(0.6, r * 0.6), Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
      } else {
        ctx.arc(sx, sy, Math.max(0.5, r), 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // 4. Şok dalgaları
    for (const s of this.shockwaves) {
      const t = Math.max(0, s.life / s.maxLife);
      ctx.globalAlpha = t * 0.85;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.lineWidth * t + 1;
      ctx.beginPath();
      ctx.arc(s.x - cameraX, s.y - cameraY, s.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 5. Yıldırım yayları
    for (const l of this.lightnings) {
      const t = Math.max(0, l.life / l.maxLife);
      ctx.globalAlpha = t;
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 2.6;
      if (!IS_MOBILE_PERF) {
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 12;
      }
      this._drawPolyline(ctx, l.mainPts, cameraX, cameraY);

      ctx.lineWidth = 1.4;
      ctx.globalAlpha = t * 0.75;
      for (const sub of l.subLines) {
        this._drawPolyline(ctx, sub, cameraX, cameraY);
      }
    }
    ctx.restore();

    // 6. Yüzen hasar / durum yazıları
    ctx.save();
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      const t = Math.max(0, ft.life / ft.maxLife);
      ctx.globalAlpha = Math.min(1, t * 1.4);
      ctx.font = `700 ${ft.size}px "Cinzel", "Segoe UI", serif`;
      ctx.fillStyle = '#090a0f';
      ctx.fillText(ft.text, ft.x - cameraX + 1.5, ft.y - cameraY + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x - cameraX, ft.y - cameraY);
    }
    ctx.restore();
  }

  _drawPolyline(ctx, pts, cameraX, cameraY) {
    if (!pts || pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x - cameraX, pts[0].y - cameraY);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x - cameraX, pts[i].y - cameraY);
    }
    ctx.stroke();
  }
}
