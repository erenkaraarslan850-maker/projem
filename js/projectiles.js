import { rectIntersect } from './constants.js';
import { sound } from './audio.js';

/**
 * Oyuncu ve Düşman Mermileri / Atışları Yöneticisi
 */
export class ProjectileManager {
  constructor() {
    this.items = [];
    this.animTime = 0;
  }

  clear() {
    this.items = [];
  }

  spawn(opts) {
    this.items.push({
      owner: opts.owner, // 'player' | 'enemy'
      type: opts.type,
      x: opts.x,
      y: opts.y,
      vx: opts.vx,
      vy: opts.vy,
      gravity: opts.gravity ?? 0,
      radius: opts.radius ?? 8,
      damage: opts.damage ?? 15,
      life: opts.life ?? 1.5,
      maxLife: opts.life ?? 1.5,
      color: opts.color ?? '#ffffff',
      secondary: opts.secondary ?? '#ffd166',
      splashRadius: opts.splashRadius ?? 0,
      splashDamage: opts.splashDamage ?? 0,
      trail: []
    });
  }

  update(dt, levelData, player, enemies, boss, particles, onScreenShake) {
    this.animTime += dt;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 8) p.trail.shift();

      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Görsel iz parçacığı
      if (p.type === 'fireball' && Math.random() < 0.75) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 40,
          vy: -30 - Math.random() * 30,
          size: 4 + Math.random() * 3,
          color: Math.random() > 0.4 ? '#ff5400' : '#ffb703',
          life: 0.28
        });
      } else if (p.type === 'lightning_spear' && Math.random() < 0.65) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          size: 2.6,
          color: Math.random() > 0.4 ? '#ffd166' : '#fff3c4',
          life: 0.2,
          shape: 'spark'
        });
      } else if (p.type === 'light_arrow' && Math.random() < 0.5) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.08 + (Math.random() - 0.5) * 35,
          vy: (Math.random() - 0.5) * 35,
          size: 2.2,
          color: Math.random() > 0.4 ? '#f6bd60' : '#e76f51',
          life: 0.16,
          shape: 'spark'
        });
      } else if (p.type === 'erlik_slash' && Math.random() < 0.7) {
        particles.spawnParticle({
          x: p.x,
          y: p.y + (Math.random() - 0.5) * 20,
          vx: -p.vx * 0.15 + (Math.random() - 0.5) * 40,
          vy: -25 - Math.random() * 35,
          size: 3.2,
          color: Math.random() > 0.35 ? '#ff2a2a' : '#ff9e00',
          life: 0.24,
          shape: 'spark'
        });
      } else if (p.type === 'venom_fang' && Math.random() < 0.65) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.1 + (Math.random() - 0.5) * 30,
          vy: (Math.random() - 0.5) * 30,
          size: 3.0,
          color: Math.random() > 0.4 ? '#2dc653' : '#80ed99',
          life: 0.22
        });
      } else if (p.type === 'claw_wave' && Math.random() < 0.65) {
        particles.spawnParticle({
          x: p.x,
          y: p.y + (Math.random() - 0.5) * 14,
          vx: -p.vx * 0.12,
          vy: (Math.random() - 0.5) * 30,
          size: 2.8,
          color: Math.random() > 0.35 ? '#ff4d6d' : '#ffccd5',
          life: 0.2,
          shape: 'spark'
        });
      } else if (p.type === 'axe_wave' && Math.random() < 0.6) {
        particles.spawnParticle({
          x: p.x + (Math.random() - 0.5) * 18,
          y: p.y + (Math.random() - 0.5) * 18,
          vx: -p.vx * 0.15,
          vy: -20 - Math.random() * 25,
          size: 3.0,
          color: Math.random() > 0.4 ? '#c77dff' : '#ff4d6d',
          life: 0.22,
          shape: 'spark'
        });
      } else if (p.type === 'skull_orb' && Math.random() < 0.6) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 28,
          vy: -28 - Math.random() * 20,
          size: 3.5,
          color: Math.random() > 0.5 ? '#9d4edd' : '#ff2a2a',
          life: 0.26,
          shape: 'smoke'
        });
      } else if (p.type === 'dragon_orb' && Math.random() < 0.7) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.1 + (Math.random() - 0.5) * 35,
          vy: -25 - Math.random() * 30,
          size: 3.6,
          color: Math.random() > 0.35 ? p.color : p.secondary,
          life: 0.26,
          shape: 'spark'
        });
      } else if (p.type === 'staff_fire' && Math.random() < 0.7) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.1 + (Math.random() - 0.5) * 40,
          vy: -30 - Math.random() * 25,
          size: 3.2,
          color: Math.random() > 0.4 ? '#ff4d4d' : '#ffb703',
          life: 0.24,
          shape: 'spark'
        });
      } else if (p.type === 'swamp_wave' && Math.random() < 0.55) {
        particles.spawnParticle({
          x: p.x,
          y: p.y + (Math.random() - 0.5) * 12,
          vx: -p.vx * 0.1,
          vy: -18 - Math.random() * 20,
          size: 3.2,
          color: Math.random() > 0.45 ? '#72efdd' : '#ffd166',
          life: 0.22
        });
      } else if (p.type === 'arcura_orb' && Math.random() < 0.65) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.12 + (Math.random() - 0.5) * 30,
          vy: -20 - Math.random() * 25,
          size: 3.0,
          color: Math.random() > 0.35 ? '#ffd166' : '#a3b18a',
          life: 0.24,
          shape: 'spark'
        });
      } else if (p.type === 'cor_ember' && Math.random() < 0.75) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.12 + (Math.random() - 0.5) * 35,
          vy: -32 - Math.random() * 25,
          size: 3.4,
          color: Math.random() > 0.4 ? '#ff6d00' : '#ffb703',
          life: 0.25,
          shape: 'spark'
        });
      } else if (p.type === 'tulpar_flame' && Math.random() < 0.7) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.12 + (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28,
          size: 3.2,
          color: Math.random() > 0.4 ? '#48cae4' : '#caf0f8',
          life: 0.24,
          shape: 'spark'
        });
      } else if ((p.type === 'merkut_feather' || p.type === 'yalmavuz_spear') && Math.random() < 0.55) {
        particles.spawnParticle({
          x: p.x,
          y: p.y,
          vx: -p.vx * 0.1,
          vy: (Math.random() - 0.5) * 24,
          size: 2.5,
          color: p.type === 'merkut_feather' ? '#f6bd60' : '#ffd166',
          life: 0.18,
          shape: 'spark'
        });
      }

      // Katı platform çarpışması
      let hitWall = false;
      const box = { x: p.x - p.radius, y: p.y - p.radius, w: p.radius * 2, h: p.radius * 2 };
      for (const plat of levelData.platforms) {
        if (plat.oneWay) continue;
        if (rectIntersect(box, plat)) {
          hitWall = true;
          break;
        }
      }

      if (hitWall) {
        this._onImpact(p, enemies, boss, particles, onScreenShake, false);
        this.items.splice(i, 1);
        continue;
      }

      // Oyuncu mermisi -> düşmanlara ve boss'a çarpma
      if (p.owner === 'player') {
        let hitTarget = null;
        for (const e of enemies) {
          if (e.dead) continue;
          if (rectIntersect(box, e)) {
            hitTarget = e;
            break;
          }
        }

        if (hitTarget) {
          hitTarget.takeDamage(p.damage, particles, p.vx >= 0 ? 1 : -1);
          this._onImpact(p, enemies, boss, particles, onScreenShake, true, hitTarget);
          this.items.splice(i, 1);
          continue;
        }

        if (boss && !boss.dead && rectIntersect(box, boss)) {
          boss.takeHit(p.damage, p.x, p.y, particles, onScreenShake);
          this._onImpact(p, enemies, boss, particles, onScreenShake, true, boss);
          this.items.splice(i, 1);
          continue;
        }
      } else if (p.owner === 'enemy') {
        // Düşman/Boss mermisi -> oyuncuya çarpma
        if (rectIntersect(box, player)) {
          player.takeDamage(p.damage, p.vx >= 0 ? 1 : -1, particles);
          particles.spawnBurst(p.x, p.y, 10, {
            colors: [p.color, p.secondary],
            speedMin: 40,
            speedMax: 160
          });
          this.items.splice(i, 1);
          continue;
        }
      }
    }
  }

  _onImpact(p, enemies, boss, particles, onScreenShake, directHit, directTarget = null) {
    if (p.type === 'fireball') {
      sound.playExplosion();
      particles.spawnExplosion(p.x, p.y, p.splashRadius, ['#ff5400', '#ff9e00', '#ffd166']);
      if (onScreenShake) onScreenShake(7, 0.2);

      // Geniş Alan Hasarı (AoE)
      for (const e of enemies) {
        if (e.dead || e === directTarget) continue;
        const d = Math.hypot(e.x + e.w / 2 - p.x, e.y + e.h / 2 - p.y);
        if (d <= p.splashRadius) {
          const dmg = Math.round(p.splashDamage * (1 - d / (p.splashRadius * 1.4)));
          e.takeDamage(Math.max(18, dmg), particles, 0);
        }
      }
      if (boss && !boss.dead && boss !== directTarget) {
        const d = Math.hypot(boss.x + boss.w / 2 - p.x, boss.y + boss.h / 2 - p.y);
        if (d <= p.splashRadius + Math.max(boss.w, boss.h) * 0.35) {
          boss.takeHit(p.splashDamage, p.x, p.y, particles, onScreenShake);
        }
      }
    } else if (p.type === 'lightning_spear') {
      particles.spawnShockwave(p.x, p.y, p.splashRadius, '#ffd166', 2.4, 0.25);
      particles.spawnLightning(p.x, p.y, p.x + (Math.random() - 0.5) * 60, p.y - 45, '#fff3c4', 2, 0.14);
      // Şok dalgası yakındaki düşmanlara ek hasar
      for (const e of enemies) {
        if (e.dead || e === directTarget) continue;
        const d = Math.hypot(e.x + e.w / 2 - p.x, e.y + e.h / 2 - p.y);
        if (d <= p.splashRadius) {
          e.takeDamage(p.splashDamage, particles, 0);
          particles.spawnLightning(p.x, p.y, e.x + e.w / 2, e.y + e.h / 2, '#ffd166', 1, 0.14);
        }
      }
      if (directHit) sound.playHit(false);
    } else if (p.type === 'light_arrow') {
      particles.spawnBurst(p.x, p.y, 8, {
        colors: ['#f6bd60', '#e76f51', '#fff3c4'],
        speedMin: 45,
        speedMax: 165,
        sizeMin: 1.8,
        sizeMax: 4,
        lifeMin: 0.14,
        lifeMax: 0.28,
        shape: 'spark'
      });
      if (directHit) {
        particles.spawnShockwave(p.x, p.y, 26, '#f6bd60', 1.8, 0.18);
        sound.playHit(false);
      }
    } else if (p.type === 'boulder') {
      sound.playExplosion();
      particles.spawnBurst(p.x, p.y, 16, {
        colors: ['#6c757d', '#adb5bd', '#495057'],
        speedMin: 60,
        speedMax: 220
      });
      if (onScreenShake) onScreenShake(6, 0.16);
    } else {
      particles.spawnBurst(p.x, p.y, 8, {
        colors: [p.color, p.secondary],
        speedMin: 40,
        speedMax: 150
      });
    }
  }

  render(ctx, cameraX, cameraY) {
    ctx.save();
    for (const p of this.items) {
      const sx = p.x - cameraX;
      const sy = p.y - cameraY;
      const angle = Math.atan2(p.vy, p.vx);

      // İz çizgisi
      if (p.trail.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = p.secondary;
        ctx.lineWidth = p.type === 'fireball' ? 6 : 3;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x - cameraX, p.trail[0].y - cameraY);
        for (let i = 1; i < p.trail.length; i++) {
          ctx.lineTo(p.trail[i].x - cameraX, p.trail[i].y - cameraY);
        }
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);

      if (p.type === 'lightning_spear') {
        // Altın & Çelik Kılıç Hilal Dalgası
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(-6, 0, 18, -0.95, 0.95);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-4, 0, 17, -0.82, 0.82);
        ctx.stroke();

        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(6, -5);
        ctx.lineTo(10, 0);
        ctx.lineTo(6, 5);
        ctx.closePath();
        ctx.fill();
      } else if (p.type === 'light_arrow') {
        ctx.shadowColor = '#f6bd60';
        ctx.shadowBlur = 10;
        // Ahşap ok gövdesi ve altın rüzgar parıltısı
        ctx.strokeStyle = '#d4a373';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(13, 0);
        ctx.stroke();

        // Kuyruk tüyleri (yelek)
        ctx.strokeStyle = '#f8edeb';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(-22, -4);
        ctx.moveTo(-15, 0);
        ctx.lineTo(-19, -3.5);
        ctx.moveTo(-18, 0);
        ctx.lineTo(-22, 4);
        ctx.moveTo(-15, 0);
        ctx.lineTo(-19, 3.5);
        ctx.stroke();

        // Çelik ok ucu
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(21, 0);
        ctx.lineTo(10, -4.5);
        ctx.lineTo(12, 0);
        ctx.lineTo(10, 4.5);
        ctx.closePath();
        ctx.fill();
      } else if (p.type === 'fireball') {
        ctx.shadowColor = '#ff6d00';
        ctx.shadowBlur = 20;
        // Dış ateş girdabı ve kuyruğu
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.ellipse(-3, 0, p.radius * 1.18, p.radius * 0.92, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff6d00';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(3, 0, p.radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'erlik_slash') {
        // Kızıl Kara Kılıç Hilal Dalgası
        ctx.shadowColor = p.color || '#ff2a2a';
        ctx.shadowBlur = 18;
        ctx.strokeStyle = p.color || '#ff2a2a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(-8, 0, p.radius * 1.35, -1.05, 1.05);
        ctx.stroke();

        ctx.strokeStyle = '#1b1d24';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(-6, 0, p.radius * 1.25, -0.95, 0.95);
        ctx.stroke();

        ctx.strokeStyle = p.secondary || '#ffb703';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-3, 0, p.radius * 1.32, -0.85, 0.85);
        ctx.stroke();
      } else if (p.type === 'venom_fang') {
        // Zehirli Yılan Kamçısı Zehir Oku
        ctx.shadowColor = '#2dc653';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#1b4332';
        ctx.strokeStyle = '#80ed99';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.3, 0);
        ctx.lineTo(-p.radius * 0.6, -p.radius * 0.65);
        ctx.lineTo(-p.radius * 0.25, 0);
        ctx.lineTo(-p.radius * 0.6, p.radius * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#80ed99';
        ctx.beginPath();
        ctx.arc(p.radius * 0.25, 0, p.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'claw_wave') {
        // Albastı: 3'lü Kızıl Pençe Kesiği
        ctx.shadowColor = '#ff4d6d';
        ctx.shadowBlur = 14;
        for (let c = -1; c <= 1; c++) {
          ctx.strokeStyle = c === 0 ? '#ffccd5' : '#ff4d6d';
          ctx.lineWidth = c === 0 ? 3.2 : 2.2;
          ctx.beginPath();
          ctx.arc(-5, c * 5.5, p.radius * 1.15, -0.82, 0.82);
          ctx.stroke();
        }
      } else if (p.type === 'axe_wave') {
        // Kamos: Dönen Paslı Anahtar-Balta Dalgası
        ctx.rotate(this.animTime * 14);
        ctx.shadowColor = '#9d4edd';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#4a4e69';
        ctx.strokeStyle = '#e0aaff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.25, -p.radius * 0.6);
        ctx.lineTo(p.radius * 0.3, -p.radius * 1.1);
        ctx.lineTo(-p.radius * 0.9, -p.radius * 0.4);
        ctx.lineTo(-p.radius * 0.9, p.radius * 0.4);
        ctx.lineTo(p.radius * 0.3, p.radius * 1.1);
        ctx.lineTo(p.radius * 1.25, p.radius * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff2a2a';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'skull_orb') {
        // Kamos: Kızıl Gözlü Kabus Kafatası Küresi
        ctx.shadowColor = '#9d4edd';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#240046';
        ctx.strokeStyle = '#e0aaff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff2a2a';
        ctx.beginPath();
        ctx.arc(-3, -1, 2.5, 0, Math.PI * 2);
        ctx.arc(4, -1, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'flail_ball') {
        // Tepegöz: Dönen Çivili Demir Gürz
        ctx.rotate(this.animTime * 12);
        ctx.shadowColor = '#5bc0be';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#495057';
        ctx.strokeStyle = '#adb5bd';
        ctx.lineWidth = 2;
        for (let s = 0; s < 8; s++) {
          const a = (s * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.16) * p.radius * 0.75, Math.sin(a - 0.16) * p.radius * 0.75);
          ctx.lineTo(Math.cos(a) * p.radius * 1.38, Math.sin(a) * p.radius * 1.38);
          ctx.lineTo(Math.cos(a + 0.16) * p.radius * 0.75, Math.sin(a + 0.16) * p.radius * 0.75);
          ctx.closePath();
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.type === 'dragon_orb') {
        // Yelbegen: Alev & Zehir Ejderha Nefesi
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 18;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(-2, 0, p.radius * 1.25, p.radius * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.secondary || '#ffd166';
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.52, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'staff_fire') {
        // Yek: Kızıl-Altın Asa Ruhu Alevi
        ctx.shadowColor = '#ff4d4d';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.2, 0);
        ctx.quadraticCurveTo(0, -p.radius, -p.radius * 1.1, 0);
        ctx.quadraticCurveTo(0, p.radius, p.radius * 1.2, 0);
        ctx.fill();
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'swamp_wave') {
        // Gulyabani: Bataklık Asa Dalgası
        ctx.shadowColor = '#72efdd';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = '#72efdd';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(-6, 0, p.radius * 1.15, -0.9, 0.9);
        ctx.stroke();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-4, 0, p.radius, -0.75, 0.75);
        ctx.stroke();
      } else if (p.type === 'arcura_orb') {
        // Arçura: Altın Orman Güneş Küresi
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#e09f3e';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.arc(1, 0, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a3b18a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.25, this.animTime * 6, this.animTime * 6 + Math.PI * 1.3);
        ctx.stroke();
      } else if (p.type === 'cor_ember') {
        // Çor: Alevli Kor Topu
        ctx.shadowColor = '#ff6d00';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.ellipse(-2, 0, p.radius * 1.25, p.radius * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff9e00';
        ctx.beginPath();
        ctx.arc(1, 0, p.radius * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'koncolos_axe') {
        // Kara Koncolos: Dönen El Baltası
        ctx.rotate(this.animTime * 16);
        ctx.fillStyle = '#6c584c';
        ctx.fillRect(-3, -p.radius * 1.05, 5, p.radius * 2.1);
        ctx.fillStyle = '#adb5bd';
        ctx.strokeStyle = '#495057';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(1, -p.radius * 0.95);
        ctx.lineTo(p.radius * 0.95, -p.radius * 0.55);
        ctx.lineTo(p.radius * 0.8, 2);
        ctx.lineTo(1, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.type === 'merkut_feather') {
        // Merküt: Keskin Altın Tüy Bıçağı
        ctx.shadowColor = '#f6bd60';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#bc6c25';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.5, 0);
        ctx.lineTo(-p.radius * 0.6, -p.radius * 0.48);
        ctx.lineTo(-p.radius * 1.1, 0);
        ctx.lineTo(-p.radius * 0.6, p.radius * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.type === 'tulpar_flame') {
        // Tulpar: Mavi-Turkuaz Ruh Alevi Oku
        ctx.shadowColor = '#48cae4';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#0096c7';
        ctx.beginPath();
        ctx.ellipse(-2, 0, p.radius * 1.35, p.radius * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#90e0ef';
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(3, 0, p.radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'yalmavuz_spear') {
        // Yalmavuz: Delici Altın-Çelik Mızrak Dalgası
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#8d5b4c';
        ctx.fillRect(-p.radius * 1.4, -2, p.radius * 2.0, 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.75, 0);
        ctx.lineTo(p.radius * 0.45, -5.5);
        ctx.lineTo(p.radius * 0.65, 0);
        ctx.lineTo(p.radius * 0.45, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.type === 'boulder') {
        ctx.fillStyle = '#2f3e46';
        ctx.strokeStyle = '#84a98c';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-p.radius, -4);
        ctx.lineTo(-4, -p.radius);
        ctx.lineTo(p.radius - 2, -6);
        ctx.lineTo(p.radius, 6);
        ctx.lineTo(-2, p.radius);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Düşman / Boss enerji küreleri
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    ctx.restore();
  }
}
