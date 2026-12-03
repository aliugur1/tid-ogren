# TİD Öğren

Türk İşaret Dili'ni (TİD) kısa, Duolingo tarzı derslerle öğreten bir web uygulaması (PWA). Next.js 16, React 19, TypeScript. Sunucu ve veritabanı yok: ilerleme tarayıcıda (localStorage) tutulur.

> **Önemli: içerik henüz gerçek değil.** `content/signs.json` içindeki 44 işaretin hepsi `verified: false` ve videosuz, yer tutucu görselle gösteriliyor. Uygulama şu an **TİD öğrenmek için kullanılamaz**; yalnızca ders akışını, tekrar sistemini ve arayüzü gösterir. Gerçek içerik, bir TİD eğitmeninin kaydı ve onayı ile gelecek. Yapay zekâ ile işaret üretmiyoruz: yanlış işaret öğretir.

| Yol haritası | Ders | Geri bildirim |
| --- | --- | --- |
| ![Yol haritası](docs/ref/home.png) | ![Ders](docs/ref/lesson-1.png) | ![Geri bildirim](docs/ref/lesson-feedback.png) |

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
