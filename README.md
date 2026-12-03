# TİD Öğren

Türk İşaret Dili'ni (TİD) kısa, Duolingo tarzı derslerle öğreten bir web uygulaması (PWA). Next.js 16, React 19, TypeScript. Sunucu ve veritabanı yok: ilerleme tarayıcıda (localStorage) tutulur.

> **Önemli: içerik henüz gerçek değil.** `content/signs.json` içindeki 44 işaretin hepsi `verified: false` ve videosuz; yerlerinde, her işaret için uydurulmuş örnek bir el animasyonu oynuyor (ekranda "ÖRNEK" yazar, prod modda hiçbiri yayına girmez). Uygulama şu an **TİD öğrenmek için kullanılamaz**; yalnızca ders akışını, tekrar sistemini ve arayüzü gösterir. Gerçek içerik, bir TİD eğitmeninin kaydı ve onayı ile gelecek. Yapay zekâ ile işaret üretmiyoruz: yanlış işaret öğretir.

<p align="center"><img src="docs/ref/animation-gallery.png" width="760" alt="Örnek el animasyonları"></p>
<p align="center"><sub>Videolar yerine kendi çizgi film el karakterimiz oynuyor. Gösterilen hareketler <b>örnektir</b>, gerçek TİD işareti değildir.</sub></p>

<table>
<tr><td align="center"><img src="docs/ref/home.png" width="230" alt="Yol haritası"><br><sub>Yol haritası</sub></td><td align="center"><img src="docs/ref/lesson-1.png" width="230" alt="Soru: işaret ne anlama geliyor?"><br><sub>Soru: işaret ne anlama geliyor?</sub></td><td align="center"><img src="docs/ref/lesson-correct.png" width="230" alt="Doğru cevap"><br><sub>Doğru cevap</sub></td></tr>
<tr><td align="center"><img src="docs/ref/lesson-wrong.png" width="230" alt="Yanlış cevap"><br><sub>Yanlış cevap</sub></td><td align="center"><img src="docs/ref/lesson-reverse.png" width="230" alt="Soru: kelimeye uyan işaret"><br><sub>Soru: kelimeye uyan işaret</sub></td><td align="center"><img src="docs/ref/lesson-match.png" width="230" alt="Eşleştirme"><br><sub>Eşleştirme</sub></td></tr>
<tr><td align="center"><img src="docs/ref/lesson-done.png" width="230" alt="Ders sonu"><br><sub>Ders sonu</sub></td><td align="center"><img src="docs/ref/lesson-dark.png" width="230" alt="Koyu tema"><br><sub>Koyu tema</sub></td><td align="center"><img src="docs/ref/quit-dialog.png" width="230" alt="Çıkış onayı"><br><sub>Çıkış onayı</sub></td></tr>
</table>

## Özellikler

- 5 ünite, 10 ders; üç alıştırma türü: işaretten kelimeye, kelimeden işarete, eşleştirme.
- Yanlış yapılan işaretler dersin sonunda tekrar sorulur (en fazla 3 tur).
- Aralıklı tekrar: [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) ile hangi işaretin ne zaman tekrar edileceği hesaplanır.
- Günlük seri (İstanbul saatine göre), Zod ile doğrulanan yerel kayıt, bozuk veriye karşı güvenli yükleme.
- Açık/koyu tema, erişilebilir bileşenler, ders ortasında çıkış onayı.
- PWA: kurulabilir, ziyaret edilen sayfalar çevrimdışı açılır (videolar önbelleğe alınmaz).
- İçerik modları: `dev` her şeyi gösterir, `prod` yalnızca `verified` ve videosu (veya animasyonu) olan işaretleri.

## Çalıştırma

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # birim testleri (Vitest)
npx playwright test  # uçtan uca testler (port 3217)
npm run test:pwa     # production build üzerinde çevrimdışı testi (port 3218)
npm run build
```

Gerçek içerik gelince `NEXT_PUBLIC_CONTENT_MODE=prod` ile yalnızca onaylı işaretler yayınlanır. Bileşen vitrini (`/dev/components`) production'da 404 verir.

## Yapı

```
content/          signs.json, units.json (şema doğrulaması build öncesi çalışır)
src/lib/          içerik şeması, alıştırma üretimi, ders oturumu, tekrar, ilerleme
src/components/   arayüz bileşenleri (Button, SignVideo, FeedbackSheet, ...)
src/app/          sayfalar: yol haritası, ders, tekrar, manifest
tests/e2e/        Playwright testleri
docs/             plan, tasarım notları, ekran görüntüleri
```

## Video yerine animasyon (deneysel)

`exp/animated-character` dalında el iskeleti animasyonu altyapısı var: gerçek bir eğitmen kaydından MediaPipe ile çıkarılan 21 el noktası, kendi karakter stilimizle çizilir (yavaş oynatma bedava, dosya ~8 KB). Altyapı hazır, ama **gerçek işaret verisi yok**; içindeki dalga hareketi yapay bir örnektir. Ayrıntı: `docs/animation-notes.md` (o dalda).

## Katkı ve lisans

İçerik katkısı için bir TİD eğitmeni veya derneğinin onayı şarttır; doğrulanmamış işaret eklemeyin. Kod [MIT lisansı](LICENSE) altındadır. Lisans yalnızca kodu kapsar; ileride eklenecek işaret videoları ve animasyon verileri, kaydı yapan eğitmenin izniyle ayrı koşullarla yayınlanabilir.
