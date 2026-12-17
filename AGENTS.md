# AGENTS.md — Tamag'ın Gölgesi Kuralları

## Proje
**Tamag'ın Gölgesi**, Türk mitolojisindeki üç koruyucu (Kızagan, Mergen ve Od Ana) ile 7 karanlık diyarı aşarak Erlik Han'a karşı savaşmayı konu alan tarayıcı tabanlı 2D aksiyon-platform oyunudur. Herhangi bir sunucu veya harici oyun motoru gerektirmeden, yalnızca HTML5 Canvas 2D ve Web Audio API ile doğrudan tarayıcıda çalışır.

## Tarz
- Tüm görseller Türk mitolojisinden ilham alan 2D el çizimi koyu fantastik kitap illüstrasyonu tarzında, temiz koyu mürekkep konturları ve sulu boya/dijital boyama dokusuyla uyumlu olmalıdır.
- Arayüz panellerinde Eski Türk (Orhun) tamgaları, ince altın varaklı kenar çizgileri ve koyu yarı saydam paneller kullanılır.
- Görseller aynı dünyanın devamı gibi durmalı; yüksek kontrastlı, okunaklı ve sade siluetler korunmalıdır.
- Dosya ve klasör adları yalnızca küçük harf, rakam ve tire (`-`) içerir; boşluk ve Türkçe karakter (`ç, ğ, ı, ö, ş, ü`) kullanılmaz.
- Tüm dosya yolları göreli yazılır (`assets/...`, `js/...`, `styles.css`); `C:\` veya `/` ile başlayan mutlak yol kullanılmaz.

## Renkler
Aşağıdaki 4 ana renk, projenin görsel klasöründeki (`assets/`) illüstrasyonlardan seçilmiştir:
- **Gece Bozkırı Laciverti:** `#192B39` *(arka plan derinliği ve gece gökyüzü — `assets/backgrounds/gulyabani-bg.jpg`)*
- **Ruh Özü Altını:** `#FF9B04` *(ana vurgu, başlıklar, tamgalar ve ödül parıltıları — `assets/items/soul-essence.png`)*
- **Tamag Kor Turuncusu:** `#EE7131` *(ateş, saldırı efektleri ve savaş vurguları — `assets/backgrounds/erlik-bg.jpg`)*
- **Şifa Suyu Turkuazı:** `#BEE3DF` *(yardımcı ipuçları, şifa sunağı ve ikincil parıltılar — `assets/npcs/kubey-ana.png`)*

## Yazı tipleri
Türkçe karakterleri (`ç, ğ, ı, İ, ö, ş, ü`) tam destekleyen Google Fonts yazı tipleri kullanılır:
- **Başlıklar:** `Cinzel` (`Georgia, serif` yedeği ile)
- **Gövde, hikâye ve alt yazılar:** `Spectral` (`Georgia, serif` yedeği ile)

## Teknolojiler
`PROJE.md` planına uygun olarak harici framework veya npm paketi eklenmez; yalnızca şu üç temel teknoloji/kaynak kullanılır:
- **HTML5 Canvas 2D API:** Oyun dünyasını, karakter/düşman animasyonlarını ve parçacık efektlerini çizmek için.
- **Web Audio API:** Harici ses dosyası kullanmadan tüm efektleri ve ambiyans müziğini prosedürel üretmek için.
- **Google Fonts (`Cinzel` & `Spectral`):** Mitolojik başlık ve anlatım tipografisini açık lisanslı olarak yüklemek için.

## Yasaklar
- Arayüzde, kodda veya metinlerde yeni **emoji kullanmak yasaktır** (simgeler CSS, yerel sprite veya Eski Türk tamgalarıyla çözülür).
- İnternetten indirilmiş **hazır stok fotoğraf**, gerçek kişi yüzü, marka veya logo kullanmak yasaktır.
- Görsel ve video kaynağı olarak yalnızca projenin kendi yerel görsel (`assets/` / `resimler/`) ve varsa video (`videolar/`) klasörlerindeki dosyalar kullanılır; harici görsel veya video URL'si eklenmez.
- İstek dışı harici kütüphane, CDN betiği, sunucu bağımlılığı veya derleme aracı eklenmez.

## Her değişiklikte
- **İstenmeyen hiçbir şeyi değiştirme:** Yalnızca istenen dosya ve satırları düzenle; sayfanın mevcut görünümünü, düzenini ve çalışan mekaniklerini bozma.
- **Telefonda da düzgün görünsün:** Yapılan tüm arayüz, tuval ve düzen değişikliklerinin dar mobil ekranlarda taşma, kesilme veya okunmazlık oluşturmadığını kontrol et.
- **Hareketi azaltmayı seçenlerde animasyon olmasın:** CSS geçişleri, ekran sarsıntıları, sinematik kaydırmalar ve yoğun görsel animasyonlarda `@media (prefers-reduced-motion: reduce)` kuralına saygı göster.
