# Gece raporu (2026-12-03)

Hepsi özel repoda (aliugur1/tid-ogren), ayrı dallarda. Production'a hiçbir şey gitmedi, Vercel'e dokunulmadı.

| Dal | İçerik | Doğrulama |
| --- | --- | --- |
| `exp/animated-character` | Poz motoru (`src/lib/pose.ts`), `SignAnimation` (SVG el iskeleti, yavaş, tekrar, hata), `animation` içerik alanı, maskot ruh halleri, `docs/animation-notes.md` | 66 birim, 22 e2e geçti |
| `feat/pwa-polish` | Manifest, simgeler, service worker, çevrimdışı açılış | `npm run test:pwa` (production build) geçti |
| `feat/quit-confirm` (pwa üstüne) | Ders ortasında çıkış onayı, `.omc` takibi bırakıldı | 8 ders e2e geçti, ekran görüntüsü `docs/ref/quit-dialog.png` |

## Karar: yapay zekâ videosu yok
Üretilen işaret videoları el şeklini uydurur, öğrenci yanlışı ezberler. Önerilen yol: gerçek eğitmen kaydı -> MediaPipe el noktaları -> kendi maskot elimizle çizim (`docs/animation-notes.md`). Örnek dalga hareketi yapay ve "ÖRNEK" etiketli, sadece `/dev/components`'ta.

## Senin kararın gereken
1. Konya derneği/eğitmen görüşmesi ve kayıt izni (içerik olmadan prod boş kalır).
2. Dalları birleştirme sırası: `feat/mvp-lessons` -> `feat/pwa-polish` -> `feat/quit-confirm`; `exp/animated-character` deneysel, istersen sonra.
3. Vercel önizleme: proje bağlama ve onay gerekiyor (Task 8b).

## Yapılmadı / bilinen sınırlar
- Animasyon yalnız eller (yüz/gövde yok), 2B.
- Service worker videoları önbelleğe almaz; çevrimdışı derste video görünmez.
- İlk giriş turu ve XP arayüzü başlanmadı.
