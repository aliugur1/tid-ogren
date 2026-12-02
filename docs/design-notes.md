# Tasarım notları

Bakılan kaynaklar: styles.refero.design (Duolingo kaydı, ekran görüntüsü `docs/ref/refero-duolingo.png`), 3dicons.co (`docs/ref/3dicons.png`, CC0 3D ikon kütüphanesi), Duolingo DESIGN.md özetleri.

1. Alınan kalıp: beyaz zemin, tek doygun renk. Renk anlam taşır, bu yüzden yeşil yalnızca "doğru", kırmızı yalnızca "yanlış" için, marka rengi (mercan) bunlardan ayrı.
2. Alınan kalıp: çıkartma hissi veren düğme (kalın alt gölge, basınca 4px iner), alttan çıkan geri bildirim paneli, mascot dışında süs yok.
3. Bizim farkımız: baykuş yerine geometrik bir el mascot'u, mercan marka rengi (üzerinde koyu mürekkep yazı, beyaz değil, çünkü beyaz yazı AA kontrastını geçmiyor), Nunito yazı tipi, açık ve koyu tema.

## Jetonlar
- Tek köşe yarıçapı: 16px. Tek istisna ilerleme çubuğu (tam yuvarlak).
- Hareket: 100ms düğme basışı, 250ms alt panel girişi, `ease-out` (0.23, 1, 0.32, 1). `prefers-reduced-motion` altında yalnızca opaklık.
- Mascot: telif sorunu yok, özgün geometrik çizim. 3dicons el ikonları yalnızca ilham, kullanılmadı.
