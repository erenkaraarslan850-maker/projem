import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';

/**
 * Limbo / Ori esintili çok katmanlı paralaks arka planlar, silüet platformlar ve mistik ışıklandırma.
 */
export class WorldRenderer {
  constructor() {
    this.time = 0;
    this.bgImages = {};
  }

  _getBgImage(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (!this.bgImages[src]) {
      const img = new Image();
      img.src = src;
      this.bgImages[src] = img;
    }
    const img = this.bgImages[src];
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  _drawScrollingBgImage(ctx, img, offset) {
    const scale = CANVAS_HEIGHT / img.naturalHeight;
    const tileW = Math.max(CANVAS_WIDTH, Math.round(img.naturalWidth * scale));
    const startIdx = Math.floor(offset / tileW) - 1;
    const endIdx = Math.ceil((offset + CANVAS_WIDTH) / tileW) + 1;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    for (let idx = startIdx; idx <= endIdx; idx++) {
      const drawX = Math.floor(idx * tileW - offset);
      // Tek karolarda yatay ayna çevirme ile kenar geçişlerini pürüzsüzleştir
      if (Math.abs(idx) % 2 === 1) {
        ctx.save();
        ctx.translate(drawX + tileW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, tileW + 1, CANVAS_HEIGHT);
        ctx.restore();
      } else {
        ctx.drawImage(img, drawX, 0, tileW + 1, CANVAS_HEIGHT);
      }
    }
    ctx.restore();
  }

  update(dt) {
    this.time += dt;
  }

  renderBackground(ctx, levelData, cameraX) {
    const theme = levelData.theme;
    const bgImg = this._getBgImage(theme.bgImage);

    if (bgImg) {
      const parallax = theme.bgParallax ?? 0.24;
      this._drawScrollingBgImage(ctx, bgImg, cameraX * parallax);

      // Sürüklenen zemin sisi ve ön plan kontrastı
      const fogDrift = Math.sin(this.time * 0.45) * 18;
      const fogGrad = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.56, 0, CANVAS_HEIGHT);
      fogGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      fogGrad.addColorStop(0.55, theme.fogColor);
      fogGrad.addColorStop(1, 'rgba(4, 9, 13, 0.58)');
      ctx.save();
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, CANVAS_HEIGHT * 0.56, CANVAS_WIDTH, CANVAS_HEIGHT * 0.44);

      ctx.globalAlpha = 0.26 + 0.08 * Math.sin(this.time * 1.1);
      const mistGrad = ctx.createLinearGradient(fogDrift, CANVAS_HEIGHT * 0.68, fogDrift + 220, CANVAS_HEIGHT * 0.84);
      mistGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      mistGrad.addColorStop(0.5, theme.fogColor);
      mistGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, CANVAS_HEIGHT * 0.68, CANVAS_WIDTH, CANVAS_HEIGHT * 0.16);
      if (theme.lightningStorm && Math.sin(this.time * 2.1) > 0.96) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(235, 240, 195, 0.12)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }
      ctx.restore();
      return;
    }

    // 1. Gökyüzü Gradyanı
    const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 5. Bölüm fırtına şimşek parlaması
    if (theme.lightningStorm && Math.sin(this.time * 2.1) > 0.96) {
      ctx.fillStyle = 'rgba(255, 240, 200, 0.14)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // 2. Göksel Ay / Tutulma / Tamag Güneşi (Paralaks 0.05)
    const moonX = 940 - cameraX * 0.04;
    const moonY = 140;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 15, moonX, moonY, 190);
    moonGlow.addColorStop(0, `${theme.moonColor}55`);
    moonGlow.addColorStop(0.45, `${theme.moonColor}1a`);
    moonGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = theme.moonColor;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
    ctx.fill();
    // Tutulma halkası (7. bölümde kanlı tutulma)
    if (levelData.id === 7) {
      ctx.fillStyle = theme.skyTop;
      ctx.beginPath();
      ctx.arc(moonX - 8, moonY - 4, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Uzak Katman Dağ / Saray / Mağara Silüetleri (Paralaks 0.18)
    this._drawFarLayer(ctx, theme, cameraX * 0.18);

    // 4. Orta Katman Tematik Öğeler (Paralaks 0.42)
    this._drawMidLayer(ctx, levelData, theme, cameraX * 0.42);

    // 5. Yatay Sis Bandı
    const fogGrad = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.48, 0, CANVAS_HEIGHT);
    fogGrad.addColorStop(0, 'rgba(0,0,0,0)');
    fogGrad.addColorStop(0.7, theme.fogColor);
    fogGrad.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, CANVAS_HEIGHT * 0.48, CANVAS_WIDTH, CANVAS_HEIGHT * 0.52);
  }

  _drawFarLayer(ctx, theme, offset) {
    ctx.fillStyle = theme.farColor;
    const step = 180;
    const startIdx = Math.floor(offset / step) - 1;
    const count = Math.ceil(CANVAS_WIDTH / step) + 3;

    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    for (let i = 0; i <= count; i++) {
      const worldIdx = startIdx + i;
      const sx = worldIdx * step - offset;
      const h = 230 + Math.sin(worldIdx * 1.7) * 75 + Math.cos(worldIdx * 0.7) * 45;
      ctx.lineTo(sx, CANVAS_HEIGHT - h);
    }
    ctx.lineTo(CANVAS_WIDTH + step, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  _drawMidLayer(ctx, levelData, theme, offset) {
    ctx.fillStyle = theme.midColor;
    ctx.strokeStyle = theme.midColor;
    const spacing = 220;
    const startIdx = Math.floor(offset / spacing) - 1;
    const count = Math.ceil(CANVAS_WIDTH / spacing) + 3;

    for (let i = 0; i <= count; i++) {
      const idx = startIdx + i;
      const sx = idx * spacing - offset;
      const seed = Math.abs(Math.sin(idx * 12.9898) * 43758.5453) % 1;

      if (theme.propType === 'kurgan_graveyard') {
        // Kurgan tümseği, aşınmış balbal taşları, ölü eğri ağaç ve soluk hayalet sisi
        ctx.beginPath();
        ctx.moveTo(sx - 20, CANVAS_HEIGHT);
        ctx.quadraticCurveTo(sx + 55, CANVAS_HEIGHT - 135 - seed * 35, sx + 145, CANVAS_HEIGHT);
        ctx.closePath();
        ctx.fill();
        // Aşınmış balbal taşı
        ctx.fillRect(sx + 160, CANVAS_HEIGHT - 92, 18, 92);
        ctx.beginPath();
        ctx.arc(sx + 169, CANVAS_HEIGHT - 95, 9, 0, Math.PI * 2);
        ctx.fill();
        // Ölü bükük ağaç silüeti
        const th = 210 + seed * 90;
        ctx.fillRect(sx + 18, CANVAS_HEIGHT - th, 12, th);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx + 24, CANVAS_HEIGHT - th * 0.72);
        ctx.lineTo(sx + 68, CANVAS_HEIGHT - th * 0.94);
        ctx.moveTo(sx + 24, CANVAS_HEIGHT - th * 0.56);
        ctx.lineTo(sx - 18, CANVAS_HEIGHT - th * 0.8);
        ctx.stroke();
      } else if (theme.propType === 'swamp') {
        // Bataklık ağaçları ve sazlıklar
        const treeH = 210 + seed * 140;
        ctx.fillRect(sx, CANVAS_HEIGHT - treeH, 18, treeH);
        ctx.beginPath();
        ctx.arc(sx + 9, CANVAS_HEIGHT - treeH, 48 + seed * 24, 0, Math.PI * 2);
        ctx.fill();
        // Sazlıklar
        for (let r = 0; r < 5; r++) {
          const rx = sx + 55 + r * 14;
          const sway = Math.sin(this.time * 1.8 + r + idx) * 6;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(rx, CANVAS_HEIGHT);
          ctx.quadraticCurveTo(rx + sway * 0.5, CANVAS_HEIGHT - 80, rx + sway, CANVAS_HEIGHT - 120 - (r % 2) * 25);
          ctx.stroke();
        }
      } else if (theme.propType === 'yurt') {
        // Terk edilmiş otağ / çadır silüetleri ve mızraklı sancaklar
        const yBase = CANVAS_HEIGHT - 95;
        ctx.beginPath();
        ctx.moveTo(sx, yBase);
        ctx.lineTo(sx + 18, yBase - 65);
        ctx.lineTo(sx + 65, yBase - 95);
        ctx.lineTo(sx + 112, yBase - 65);
        ctx.lineTo(sx + 130, yBase);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(0, yBase, CANVAS_WIDTH, 120);
        // Sancak direği
        ctx.fillRect(sx + 150, yBase - 160, 4, 160);
      } else if (theme.propType === 'frozen_battlefield') {
        // Yıkık gözetleme kulesi, kara saplı sancak ve paslı zincir silüeti
        if (Math.abs(idx) % 3 === 1) {
          ctx.fillRect(sx + 40, CANVAS_HEIGHT - 270, 56, 270);
          ctx.fillRect(sx + 34, CANVAS_HEIGHT - 285, 16, 18);
          ctx.fillRect(sx + 84, CANVAS_HEIGHT - 285, 16, 18);
        }
        ctx.fillRect(sx + 135, CANVAS_HEIGHT - 135, 5, 135);
        ctx.beginPath();
        ctx.moveTo(sx + 140, CANVAS_HEIGHT - 130);
        ctx.lineTo(sx + 178, CANVAS_HEIGHT - 115);
        ctx.lineTo(sx + 140, CANVAS_HEIGHT - 96);
        ctx.closePath();
        ctx.fill();
      } else if (theme.propType === 'cave') {
        // Mağara sarkıtları ve dikitleri
        const stalH = 120 + seed * 140;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + 28, stalH);
        ctx.lineTo(sx + 56, 0);
        ctx.closePath();
        ctx.fill();
        // Mor kristal parıltısı
        ctx.save();
        ctx.fillStyle = `${theme.groundAccent}44`;
        ctx.beginPath();
        ctx.moveTo(sx + 95, CANVAS_HEIGHT - 90);
        ctx.lineTo(sx + 108, CANVAS_HEIGHT - 160);
        ctx.lineTo(sx + 122, CANVAS_HEIGHT - 90);
        ctx.fill();
        ctx.restore();
      } else if (theme.propType === 'cliffs') {
        // Dev kırık taş sütunlar
        const colH = 220 + seed * 180;
        ctx.fillRect(sx + 20, CANVAS_HEIGHT - colH, 52, colH);
        ctx.beginPath();
        ctx.moveTo(sx + 20, CANVAS_HEIGHT - colH);
        ctx.lineTo(sx + 44, CANVAS_HEIGHT - colH - 28);
        ctx.lineTo(sx + 72, CANVAS_HEIGHT - colH);
        ctx.fill();
      } else if (theme.propType === 'storm_peaks') {
        // Yıkık taş sütunlar ve kemerli uçurum köprüsü silüeti
        ctx.fillRect(sx + 25, CANVAS_HEIGHT - 210, 28, 210);
        ctx.fillRect(sx + 135, CANVAS_HEIGHT - 170, 24, 170);
        ctx.fillRect(sx + 15, CANVAS_HEIGHT - 115, 190, 24);
      } else if (theme.propType === 'burned_forest') {
        // Yanmış, yapraksız sivri dallı ağaçlar
        const h = 240 + seed * 170;
        ctx.fillRect(sx + 30, CANVAS_HEIGHT - h, 14, h);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx + 37, CANVAS_HEIGHT - h * 0.7);
        ctx.lineTo(sx + 80, CANVAS_HEIGHT - h * 0.9);
        ctx.moveTo(sx + 37, CANVAS_HEIGHT - h * 0.55);
        ctx.lineTo(sx - 6, CANVAS_HEIGHT - h * 0.78);
        ctx.stroke();
      } else if (theme.propType === 'cursed_forest') {
        // Huş/ardıç gövdeleri, boynuzlu totem direği ve kızıl rün parıltısı
        ctx.fillRect(sx + 18, 0, 22, CANVAS_HEIGHT);
        ctx.fillRect(sx + 140, 0, 16, CANVAS_HEIGHT);
        ctx.fillRect(sx + 82, CANVAS_HEIGHT - 165, 12, 165);
        ctx.save();
        ctx.fillStyle = `${theme.groundAccent}77`;
        ctx.fillRect(sx + 25, CANVAS_HEIGHT - 220, 6, 22);
        ctx.restore();
      } else if (theme.propType === 'spirit_gate') {
        // Kemik sütunlar ve yeşil ruh alevleri
        ctx.fillRect(sx + 20, CANVAS_HEIGHT - 280, 22, 280);
        ctx.save();
        ctx.fillStyle = `${theme.groundAccent}66`;
        const bob = Math.sin(this.time * 3 + idx) * 8;
        ctx.beginPath();
        ctx.arc(sx + 31, CANVAS_HEIGHT - 295 + bob, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (theme.propType === 'iron_palace') {
        // Dev demir zincirler ve karanlık taht kemerleri
        ctx.lineWidth = 5;
        for (let c = 0; c < 12; c++) {
          ctx.strokeRect(sx + 40, c * 32, 14, 24);
        }
        ctx.fillRect(sx + 110, 0, 32, CANVAS_HEIGHT);
      }
    }
  }

  renderLevelGeometry(ctx, levelData, cameraX, cameraY, arenaLocked) {
    const theme = levelData.theme;

    // 7. Bölüm lav nehri veya diğer bölümlerde uçurum dipsiz karanlık/sis parlaması
    if (theme.hasLava) {
      const lavaY = 665 - cameraY;
      const lavaGrad = ctx.createLinearGradient(0, lavaY - 25, 0, CANVAS_HEIGHT);
      lavaGrad.addColorStop(0, 'rgba(255, 72, 0, 0)');
      lavaGrad.addColorStop(0.35, 'rgba(255, 72, 0, 0.75)');
      lavaGrad.addColorStop(1, '#ffba08');
      ctx.fillStyle = lavaGrad;
      ctx.fillRect(0, lavaY - 25, CANVAS_WIDTH, CANVAS_HEIGHT - lavaY + 25);
    }

    // Dikenli tuzaklar
    for (const sp of levelData.spikes) {
      const sx = sp.x - cameraX;
      const sy = sp.y - cameraY;
      if (sx + sp.w < -40 || sx > CANVAS_WIDTH + 40) continue;

      ctx.fillStyle = '#07080c';
      ctx.strokeStyle = theme.groundAccent;
      ctx.lineWidth = 1.4;
      const toothW = 16;
      const count = Math.max(2, Math.floor(sp.w / toothW));
      const actualW = sp.w / count;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        ctx.moveTo(sx + i * actualW, sy + sp.h);
        ctx.lineTo(sx + (i + 0.5) * actualW, sy);
        ctx.lineTo(sx + (i + 1) * actualW, sy + sp.h);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Rüzgar / Magma / Ruh Akımı Geyzerleri
    if (levelData.vents) {
      for (const v of levelData.vents) {
        const vx = v.x - cameraX;
        const vy = v.y - cameraY;
        if (vx + v.w < -40 || vx > CANVAS_WIDTH + 40) continue;

        ctx.save();
        const col = v.color || theme.groundAccent;
        const grad = ctx.createLinearGradient(0, vy + v.h, 0, vy);
        grad.addColorStop(0, `${col}55`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(vx, vy, v.w, v.h);

        // Yukarı süzülen akım çizgileri
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        for (let s = 0; s < 3; s++) {
          const phase = ((this.time * 1.9 + s * 0.33) % 1);
          const sx = vx + v.w * (0.22 + s * 0.28);
          const sy = vy + v.h * (1 - phase);
          ctx.globalAlpha = (1 - phase) * 0.8;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, Math.max(vy, sy - 28));
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Platformlar
    for (const plat of levelData.platforms) {
      const px = plat.x - cameraX;
      const py = plat.y - cameraY;
      if (px + plat.w < -60 || px > CANVAS_WIDTH + 60) continue;

      if (plat.crumble && plat.crumbleState === 'broken') {
        ctx.save();
        ctx.strokeStyle = theme.groundAccent;
        ctx.globalAlpha = 0.22;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(px, py, plat.w, plat.h);
        ctx.restore();
        continue;
      }

      const shakeX = plat.crumble && plat.crumbleState === 'shaking' ? (Math.random() - 0.5) * 5 : 0;
      ctx.save();
      ctx.fillStyle = plat.ice ? '#132634' : plat.crumble ? '#251f1c' : theme.groundColor;
      ctx.fillRect(px + shakeX, py, plat.w, plat.h);

      // Platform üst kenarında atmosferik ince ışık çizgisi
      ctx.fillStyle = plat.ice
        ? '#bde0fe'
        : plat.crumble
          ? '#d4a373'
          : plat.moving
            ? '#ffd166'
            : theme.groundAccent;
      ctx.globalAlpha = plat.oneWay ? 0.88 : 0.7;
      ctx.fillRect(px + shakeX, py, plat.w, 3);

      // Hareketli, kırılgan veya buzlu platform detayları
      if (plat.moving) {
        ctx.fillStyle = 'rgba(255, 209, 102, 0.2)';
        ctx.fillRect(px + shakeX, py + 3, plat.w, plat.h - 3);
      } else if (plat.ice) {
        ctx.fillStyle = 'rgba(189, 224, 254, 0.22)';
        ctx.fillRect(px + shakeX, py + 3, plat.w, Math.min(8, plat.h - 3));
      } else if (plat.crumble) {
        ctx.strokeStyle = 'rgba(212, 163, 115, 0.45)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(px + shakeX + plat.w * 0.3, py + 3);
        ctx.lineTo(px + shakeX + plat.w * 0.42, py + plat.h - 3);
        ctx.moveTo(px + shakeX + plat.w * 0.68, py + 3);
        ctx.lineTo(px + shakeX + plat.w * 0.58, py + plat.h - 3);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Aşama 1 -> Aşama 2 Tamga Geçidi (Boss arenasına giriş sunağı)
    if (!arenaLocked) {
      const gateX = levelData.arenaTriggerX - cameraX;
      const gateY = 575 - cameraY;
      if (gateX > -120 && gateX < CANVAS_WIDTH + 120) {
        ctx.save();
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 4);
        const gateGlow = ctx.createRadialGradient(gateX, gateY - 65, 8, gateX, gateY - 65, 95);
        gateGlow.addColorStop(0, `${theme.groundAccent}`);
        gateGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.45 * pulse;
        ctx.fillStyle = gateGlow;
        ctx.beginPath();
        ctx.arc(gateX, gateY - 65, 95, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = theme.groundAccent;
        ctx.lineWidth = 3;
        ctx.strokeRect(gateX - 28, gateY - 120, 56, 120);
        ctx.font = '700 28px serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(levelData.tamga, gateX, gateY - 56);
        ctx.font = '600 12px "Cinzel", sans-serif';
        ctx.fillText('BOSS SUNAĞI', gateX, gateY - 130);
        ctx.restore();
      }
    } else {
      // Kilitli Arena Bariyeri
      const barrierX = levelData.arenaStartX - cameraX;
      ctx.save();
      ctx.strokeStyle = theme.groundAccent;
      ctx.lineWidth = 4;
      ctx.shadowColor = theme.groundAccent;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(barrierX, 0);
      ctx.lineTo(barrierX, CANVAS_HEIGHT);
      ctx.stroke();
      ctx.restore();
    }
  }

  renderKubeyAna(ctx, levelData, cameraX, cameraY, player, essenceCount = 0) {
    if (levelData.kubeyX == null) return;
    const kx = levelData.kubeyX - cameraX;
    const ky = (levelData.kubeyY ?? 575) - cameraY;
    if (kx < -160 || kx > CANVAS_WIDTH + 160) return;

    const bob = Math.sin(this.time * 2.2) * 3;
    const pulse = 0.72 + 0.28 * Math.sin(this.time * 3.4);

    ctx.save();
    // Kutsal su & altın rün havuzu parıltısı
    const aura = ctx.createRadialGradient(kx, ky - 46, 10, kx, ky - 46, 86);
    aura.addColorStop(0, `rgba(114, 239, 221, ${0.26 * pulse})`);
    aura.addColorStop(0.55, `rgba(255, 195, 65, ${0.18 * pulse})`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(kx, ky - 46, 86, 0, Math.PI * 2);
    ctx.fill();

    const sprite = this._getBgImage('assets/npcs/kubey-ana.png');
    const drawH = 114;
    if (sprite) {
      const aspect = sprite.naturalWidth / sprite.naturalHeight;
      const drawW = drawH * aspect;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.shadowColor = 'rgba(114, 239, 221, 0.45)';
      ctx.shadowBlur = 12;
      ctx.drawImage(sprite, kx - drawW * 0.5, ky - drawH + bob + 4, drawW, drawH);
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = '#e0fbfc';
      ctx.beginPath();
      ctx.arc(kx, ky - 46 + bob, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Kübey Ana isim & öz şifa bilgisi
    const labelY = ky - drawH - 12 + bob;
    ctx.textAlign = 'center';
    ctx.font = '700 13px "Cinzel", Georgia, serif';
    ctx.fillStyle = 'rgba(5, 8, 14, 0.85)';
    ctx.fillText('KÜBEY ANA', kx + 1, labelY + 1);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('KÜBEY ANA', kx, labelY);

    let subText = 'Öz topla · 1 Öz = +10 Can';
    let subColor = '#9cc7e8';
    if (essenceCount > 0) {
      const healTotal = essenceCount * 10;
      const near = player && Math.abs(player.centerX - levelData.kubeyX) < 150;
      if (player && player.hp >= player.maxHp) {
        subText = `${essenceCount} Öz (+${healTotal} Can) · Can Dolu`;
        subColor = '#80ffdb';
      } else {
        subText = near
          ? `${essenceCount} Öz → +${healTotal} Can Şifası!`
          : `Yaklaş: ${essenceCount} Öz = +${healTotal} Can`;
        subColor = '#ffb703';
      }
    }

    ctx.font = '600 11.5px "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(5, 8, 14, 0.88)';
    ctx.fillText(subText, kx + 1, labelY + 16);
    ctx.fillStyle = subColor;
    ctx.fillText(subText, kx, labelY + 15);
    ctx.restore();
  }

  renderOrbs(ctx, orbs, cameraX, cameraY) {
    const sprite = this._getBgImage('assets/items/soul-essence.png');
    for (const orb of orbs) {
      const sx = orb.x - cameraX;
      const sy = orb.y + Math.sin(this.time * 5 + orb.phase) * 5 - cameraY;
      if (sx < -50 || sx > CANVAS_WIDTH + 50) continue;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 20);
      glow.addColorStop(0, 'rgba(255, 209, 102, 0.65)');
      glow.addColorStop(1, 'rgba(255, 140, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (sprite) {
        const size = 28;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(Math.sin(this.time * 3 + orb.phase) * 0.08);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  renderVignette(ctx) {
    const vig = ctx.createRadialGradient(
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      CANVAS_WIDTH * 0.28,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      CANVAS_WIDTH * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}
