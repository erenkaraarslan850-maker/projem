# Tamag'ın Gölgesi

Türk mitolojisinden ilham alan, tarayıcı tabanlı 2D karanlık aksiyon-platform oyunu.

---

## 1. Proje Fikri

**Tamag'ın Gölgesi**, yeraltı diyarı Tamag'ın hâkimi Erlik Han'ın göklere ve bozkıra yaydığı karanlığa karşı üç kadim koruyucunun verdiği mücadeleyi konu alır. Oyun, **Gök'ün Esareti** adlı sinematik bir giriş sahnesiyle başlar ve oyuncuyu birbirinden farklı mekaniklere sahip **7 diyar** boyunca ilerleyen bir platform-savaş yolculuğuna çıkarır.

### Oynanış ve Mekanikler
- **3 Oynanabilir Koruyucu:** Her bölümün başında oyuncu, bölümün yapısına uygun koruyucuyu seçebilir:
  - **Kızagan** (*Savaş ve Gök Tanrısı*): Yüksek zıplama, havada süzülme (*glide*) ve kılıcıyla çapraz aşağı **Altın Şimşek Dalgası** saldırısı.
  - **Mergen** (*Bilgelik ve Avcılık Tanrısı*): Yüksek hareket hızı, havada çift sıçrama ve seri **Kurt Okları**.
  - **Od Ana** (*Ateş Tanrıçası*): Yüksek can puanı ve çarptığı noktada geniş alan hasarı veren **Kor Ateş Topu**.
- **7 Diyar ve Bölüm Sonu Bossları:** Her bölüm iki aşamadan oluşur; önce platform engelleri, tuzaklar, **Kübey Ana** şifa sunakları ve minyonlar (**Arcura, Çor, Karakoncolos, Merküt, Tulpar, Yalmavuz**) aşılır, ardından bölüm sonu bossuyla karşılaşılır:
  1. **Kadim Kurgan Mezarlığı** — *Gulyabani*
  2. **Kızıl Otağ ve Sisli Nehir** — *Albastı*
  3. **Donmuş Savaş Alanı** — *Kamos (Hıbılık)*
  4. **Dev Mağarası ve Kızıl Kanyon** — *Tepegöz*
  5. **Fırtına Zirveleri ve Taş Köprü** — *Yelbegen*
  6. **Lanetli Huş Ormanı** — *Yek (Yeg)*
  7. **Tamag ve Demir Saray (Final)** — *Erlik Han*
- **Zorluk Seviyeleri:** **Kolay** (*Bozkır Yolcusu*), **Normal** (*Kadim Savaşçı*) ve **Zor** (*Tamag Kabusu*) seçenekleri boss canı, saldırı hızı, düşman hasarı ve sunak şifasını dengeler.

---

## 2. Görsel Dil ve Üretim

### Sanat Tarzı
Oyun; karanlık, mistik ve destansı bir **Türk mitolojisi** atmosferi üzerine kuruludur. Arayüz panellerinde ve başlıklarda **Orhun / Göktürk tamgaları** (`𐱃 𐰀 𐰢 𐰀 𐰍` vb.), köşe süslemeleri ve parşömen/altın çerçeve estetiği kullanılmıştır.

### Renk Paleti
`styles.css` içinde tanımlanan ana renk paleti, yeraltı karanlığı ile göksel ışık ve ateş arasındaki karşıtlığı vurgular:
- **Derin Arka Plan (`--bg-deep`):** `#05070c` (gece/Tamag karanlığı)
- **Panel Yüzeyi (`--panel-bg`):** `rgba(11, 15, 24, 0.9)`
- **Altın Vurgu (`--gold`):** `#ffd166` (ve sinematik ekranda `#d9a441`) — göksel ışık, çerçeveler ve ana başlıklar
- **Turkuaz (`--turq`):** `#72efdd` — ruh özü, alt başlıklar ve mistik parıltılar
- **Kor / Ateş (`--ember`):** `#ff5400` (ve sinematik ekranda `#e0572b`) — ateş efektleri ve saldırı vurguları
- **Kızıl (`--crimson`):** `#ff4d6d` — tehlike, boss ve zorluk uyarıları
- **Metin Renkleri:** `#edf2f4` (`--text-main`), `#9aa5b4` (`--text-muted`), sinematik metinlerde `#f3e9d2`

### Yazı Tipleri
- **Google Fonts:** Giriş sinemasında (`index.html` ve `styles.css`) başlıklar için **Cinzel**, anlatım ve alt yazılar için **Spectral** yazı tipleri kullanılmıştır.
- **Sistem Yedek Fontları:** Oyun içi arayüz ve başlıklarda `Georgia`, `"Times New Roman"`, `"Segoe UI"`, `"Trebuchet MS"`, `system-ui` serif/sans-serif font ailesi yer alır.

### Görsellerin Üretimi
- Projede yer alan tüm görseller (`assets/` altındaki **53 dosya**: 7 bölüm arka planı, 15 oynanabilir karakter pozu, 12 düşman görseli, 12 boss görseli, 5 giriş sineması sahnesi, 1 NPC ve 1 ruh özü simgesi) **Google Flow** kullanılarak yapay zekâ ile tarafımdan üretilmiştir.
- İnternetten indirilmiş hazır stok fotoğraf, marka/logo veya gerçek kişi yüzü kullanılmamıştır.

---

## 3. Kullanılan Teknolojiler ve Kaynaklar

Proje herhangi bir harici oyun motoru, frontend framework veya derleme aracı gerektirmeden doğrudan tarayıcıda çalışacak şekilde geliştirilmiştir:

- **HTML5 (`index.html`):** Oyun tuvali (`<canvas>`), giriş sineması katmanı, HUD ve menü ekranları.
- **CSS3 (`styles.css`):** 16:9 duyarlı sahne düzeni, cam/parşömen efektli arayüz panelleri, CSS animasyonları ve sinematik geçişler.
- **JavaScript (ES Modules — `js/`):** Oyun döngüsü, fizik, çarpışma algılama, yapay zekâ, parçacık/mermi sistemleri ve sahne yönetimi.
- **HTML5 Canvas 2D API:** 1280×720 çözünürlüklü oyun dünyası, paralel katmanlı arka planlar, karakter/düşman sprite çizimleri ve giriş sineması parçacık efektleri.
- **Web Audio API (`js/audio.js` ve `js/intro.js`):** Harici `.mp3`/`.wav` dosyası kullanılmadan, tüm ses efektleri, bozkır/Tamag ambiyansı ve giriş sineması müziği tamamen kodla prosedürel olarak sentezlenir.
- **İkonlar ve Simgeler:** Harici ikon kütüphanesi yerine standart Unicode karakterleri ve Unicode Eski Türk (Orhun) tamgaları kullanılmıştır.
- **Yazı Tipi Kaynağı:** [Google Fonts — Cinzel](https://fonts.google.com/specimen/Cinzel) ve [Google Fonts — Spectral](https://fonts.google.com/specimen/Spectral).

---

## 4. Kontroller

| Eylem | Tuşlar |
| --- | --- |
| **Hareket** | `A` / `D` veya `◀` / `▶` |
| **Eğilme** | `S` / `▼` / `C` |
| **Zıplama / Süzülme / Çift Zıplama** | `W` veya `Boşluk` |
| **Saldırı ve Nişan** | `J` / `Z` / `F` veya `Sol Fare Tık` |
| **Duraklatma** | `ESC` veya `P` |

---

## 5. Proje Klasör Yapısı

```text
tamagin-golgesi/
├── index.html          # Ana sayfa ve arayüz katmanları
├── styles.css          # Tema, renk paleti, HUD ve sinematik stiller
├── README.md           # Proje raporu
├── assets/             # Google Flow ile üretilen tüm görseller
│   ├── backgrounds/    # 7 bölüm arka planı
│   ├── bosses/         # 7 boss (idle / combat pozları)
│   ├── characters/     # Kızagan, Mergen, Od Ana sprite pozları
│   ├── enemies/        # Minyon sprite pozları
│   ├── intro/          # Giriş sineması görselleri
│   ├── items/          # Ruh özü simgesi
│   └── npcs/           # Kübey Ana görseli
├── js/                 # ES Module oyun kaynak kodları
│   ├── main.js         # Giriş noktası ve ana oyun döngüsü (requestAnimationFrame)
│   ├── constants.js    # Sabitler, oyun durumları, zorluk ayarları ve matematik yardımcıları
│   ├── game.js         # Oyun durumu, fizik güncellemesi, çarpışmalar ve bölüm akışı
│   ├── characters.js   # Oynanabilir karakter tanımları ve oyuncu kontrolü
│   ├── enemies.js      # Minyon türleri ve yapay zekâları
│   ├── bosses.js       # 7 boss tanımı ve saldırı kalıpları
│   ├── levels.js       # 7 diyarın platform, engel, sunak ve düşman yerleşimleri
│   ├── projectiles.js  # Oyuncu ve boss mermileri/dalgaları
│   ├── particles.js    # Parçacık ve görsel efekt sistemi
│   ├── renderer.js     # Canvas 2D sahne ve sprite çizici
│   ├── intro.js        # "Gök'ün Esareti" giriş sineması ve müziği
│   ├── audio.js        # Web Audio API prosedürel ses motoru
│   └── ui.js           # Menü, karakter seçimi, HUD ve ekran geçiş yönetimi
├── server.js           # (Opsiyonel) Yerel geliştirme için statik HTTP sunucusu
├── package.json        # Yerel başlatma betiği
└── baslat.bat          # Windows için tek tıkla yerel başlatıcı
```

---

## 6. Çalıştırma

- **Canlı Yayın (GitHub Pages):** Proje tamamen istemci taraflı (HTML/CSS/JS) olduğu için ek bir sunucu veya derleme adımı olmadan doğrudan GitHub Pages üzerinden çalıştırılabilir.
- **Yerel Ortamda Test:** ES Modules (`type="module"`) nedeniyle `index.html` dosyasını bir yerel sunucu üzerinden açmanız gerekir (ör. `node server.js` veya VS Code Live Server).
