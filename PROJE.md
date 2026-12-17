# PROJE.md — Tamag'ın Gölgesi

## Fikir
**Tamag'ın Gölgesi**, Türk mitolojisindeki üç kadim koruyucu (**Kızagan**, **Mergen** ve **Od Ana**) ile yeraltı diyarı Tamag'ın efendisi **Erlik Han**'a uzanan 7 karanlık diyarı aşmayı konu alan, tarayıcıda doğrudan oynanabilen 2D aksiyon-platform oyunudur.

## Kimin için
Türk mitolojisine ilgi duyan genç oyuncular, sınıf jürisi/öğrenciler ve tarayıcıdan kurulum yapmadan kısa sürede tempolu 2D boss savaşları deneyimlemek isteyen aksiyon-platform severler için.

## His
Karanlık, destansı ve gergin bir bozkır/yeraltı atmosferi içinde her bölüm sonu bossuna karşı tetikte olma, doğru koruyucuyu seçip refleksle hayatta kalma ve kadim ışığı yeniden yakma hissi.

## İmza etkileşimi
Her bölüm başında **3 farklı hareket ve saldırı fiziğine sahip koruyucudan** (havada süzülen *Kızagan*, çift zıplayan ve hızlı ok atan *Mergen*, eğilip yerden kor ateşi patlatan *Od Ana*) birini seçip **fare veya klavye ile yönlendirilen saldırılarla 2 aşamalı bölüm ve çok fazlı boss savaşını** oynamak.

## Bölümler
- **Giriş Sineması (*Gök'ün Esareti*):** 5 sahneli hikâye anlatımı, altyazı ve geç/tekrar izle kontrolleri.
- **Ana Menü ve Zorluk Seçimi:** Oyun tanıtımı, kontrol özeti ve Kolay / Normal / Zor seçimi.
- **7 Diyar Seçim Ekranı:** İlerleme kilidi veya *Serbest Keşif* moduyla bölümlere geçiş.
- **Karakter Seçim Ekranı:** Kızagan, Mergen ve Od Ana kartları (yetenek, stat ve görsel önizleme).
- **Oyun Alanı ve HUD:** 1280×720 Canvas sahnesi, can/bekleme çubuğu, Ruh Özü sayacı, boss can barı, duraklatma ve zafer/yenilgi ekranları.

## Diğer etkileşimler
- **Kübey Ana Şifa Sunağı:** Bölüm içinde toplanan *Ruh Özlerini* (`+10 Can`) ve taban şifayı kullanarak can yenileme.
- **Çevresel Engeller:** Dikenler, eriyen/kırılan platformlar, kaygan buz zeminler, hareketli zincir asansörler ve alçak tünellerde `S` ile eğilerek geçme.
- **Boss Giriş Sahnesi ve İpucu:** Her boss öncesi kısa tanıtım repliği ve savaş stratejisi ipucu.
- **Ses Aç/Kapat ve Duraklatma:** Oyun içi müzik/efekt kontrolü ve zorluğu anlık değiştirebilme.

## Görsel dil
Eski Türk (Orhun) tamgaları ve altın varaklı karanlık parşömen çerçeveleriyle birleşen mistik 2D illüstrasyon tarzı.
- **Renkler:** Derin gece siyahı (`#05070c`), altın vurgu (`#ffd166`), ruh özü turkuazı (`#72efdd`), kor turuncusu (`#ff5400`) ve tehlike kızılı (`#ff4d6d`).
- **Yazı tipleri:** Sinematik başlıklarda **Cinzel**, anlatım metinlerinde **Spectral**, arayüz/sistem yedeğinde **Georgia** ve **Segoe UI**.

## Üretilecek görseller
Tüm görseller **Google Flow** ile yapay zekâ destekli üretilir:
- **5 Giriş Sineması Görseli (`assets/intro/`):** Açılıştaki *Gök'ün Esareti* tam ekran sahnelerinde arka ve ön plan olarak durur.
- **15 Karakter Pozu (`assets/characters/`):** Kızagan, Mergen ve Od Ana'nın durma, koşma, zıplama, saldırı ve eğilme hallerini karakter seçim kartlarında ve oyun içi Canvas'ta gösterir.
- **7 Diyar Arka Planı (`assets/backgrounds/`):** Her bölüm boyunca Canvas arkasında atmosferik mekân derinliği sağlar.
- **12 Minyon ve 12 Boss Görseli (`assets/enemies/`, `assets/bosses/`):** Aşama 1 düşmanlarını ve Aşama 2 bosslarını (bekleme ve saldırı pozlarıyla) sahnede temsil eder.
- **Kübey Ana ve Ruh Özü (`assets/npcs/kubey-ana.png`, `assets/items/soul-essence.png`):** Şifa sunağı noktasında NPC olarak ve toplanabilir eşya / HUD sayacı simgesi olarak durur.

## Teknolojiler
Harici oyun motoru veya npm bağımlılığı olmadan en fazla 3 temel web teknolojisi/kaynağı kullanılır:
1. **HTML5 Canvas 2D API:** 60 FPS oyun döngüsü, karakter/düşman animasyonları, çarpışma ve parçacık efektlerini tek tuvalde çizmek için.
2. **Web Audio API:** Harici ses dosyası indirmeden tüm saldırı efektlerini ve bozkır/Tamag ambiyans müziğini tarayıcıda prosedürel üretmek için.
3. **Google Fonts (Cinzel & Spectral):** Mitolojik başlık ve sinematik alt yazı tipografisini açık lisanslı olarak yüklemek için.

## Yapım planı
*(İlk 3 adım tamamlandığında imza etkileşimi ve vazgeçilmez özellik olan **karakter seçimi + oynanabilir platform/boss savaşı** çalışan sürüm olarak hazır olur.)*

1. **Adım 1 — Tuval, fizik ve 3 koruyucu kontrolü:** *"1280×720 HTML5 Canvas üzerinde yerçekimi, platform çarpışması, `W/A/S/D` hareketi, eğilme ve Kızagan, Mergen, Od Ana'nın farklı zıplama/saldırı mekaniklerini kuran `index.html`, `styles.css` ve `js/characters.js` yapısını oluştur."*
2. **Adım 2 — Bölüm akışı, düşmanlar ve ilk boss savaşı:** *"1. Bölüm platformlarını, Ruh Özü toplamayı, Kübey Ana sunağını, minyon devriyesini ve çok fazlı Gulyabani boss savaşını `js/levels.js`, `js/enemies.js`, `js/bosses.js` ve `js/game.js` içinde kur."*
3. **Adım 3 — Sprite çizimi, HUD ve temel menü döngüsü (MVP):** *"Karakter/boss poz görsellerini Canvas'ta çizen `js/renderer.js` ile ana menü, karakter seçimi, canlı can barı, zafer ve yenilgi ekranlarını yöneten `js/ui.js` dosyasını bağla."*
4. **Adım 4 — Kalan 6 diyar, zorluk modları ve boss çeşitliliği:** *"2.–7. diyarların özel engellerini (buz, kırılan iskele, alçak tünel, lav), 6 yeni boss kalıbını ve Kolay/Normal/Zor çarpanlarını ekle."*
5. **Adım 5 — Giriş sineması, prosedürel ses ve GitHub Pages son kontrolü:** *"Web Audio API ses motorunu (`js/audio.js`), 5 sahneli `Gök'ün Esareti` giriş sinemasını (`js/intro.js`) ekle; tüm yolları göreli yapıp GitHub Pages için `README.md` raporunu tamamla."*

## Sonra
- Klavye tuş atamalarını ayarlardan özelleştirme.
- Tarayıcıda kalıcı kayıt (`localStorage`) ile yüksek skor ve süre tablosu.
- Çevrimiçi iki kişilik eşli (co-op) mod ve mobil dokunmatik sanal kumanda.
- Yapay zekâ destekli dinamik boss diyaloğu ve ek yan görevler.
