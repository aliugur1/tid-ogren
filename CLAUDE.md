# TİD Öğren

Türk İşaret Dili için Duolingo tarzı ders uygulaması (Next.js 16 PWA). Plan: `docs/plans/2026-12-02-tid-ogren-mvp.md`. Tasarım notları: `docs/design-notes.md`. Next.js sürümü eskisinden farklı, `AGENTS.md` ve `node_modules/next/dist/docs/` oku.

- Test: `npm test` (Vitest), `npx playwright test` (e2e, port 3217; 3100 başka projede).
- Videolar yer tutucu: `content/signs.json` içindeki işaretlerin hepsi `verified:false`. Gerçek, uzman onaylı video gelince `NEXT_PUBLIC_CONTENT_MODE=prod` ile yalnızca onaylılar derse girer.
- Her görev ayrı commit, `feat/mvp-lessons` dalında.

## İlerleme
- [x] Task 1: iskelet ve doğrulanmış içerik
- [x] Task 2: alıştırma üretimi
- [x] Task 3: ders oturumu
- [x] Task 4: aralıklı tekrar (ts-fsrs)
- [x] Task 5: ilerleme ve seri
- [x] Task 6: tasarım sistemi ve bileşenler
- [x] Task 7: ekranlar ve uçtan uca akış
- [x] Task 8a: PWA (manifest, simgeler, service worker, çevrimdışı testi: `npm run test:pwa`)
- [ ] Task 8b: Vercel önizleme yayını (bağlama ve onay bekliyor)
