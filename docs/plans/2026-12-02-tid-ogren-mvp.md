# TİD Öğren MVP Implementation Plan
**Goal:** Duolingo tarzı kısa derslerle Türk İşaret Dili (TİD) öğreten, tarayıcıda çalışan bir PWA'nın ilk sürümü: 5 ünite, 3 alıştırma tipi, seri sayacı, aralıklı tekrar.
**Architecture:** Next.js (App Router) PWA. Ders içeriği repoda statik JSON (`content/units.json`), videolar `public/videos/`. Alıştırma üretimi, ders oturumu, tekrar zamanlaması ve seri mantığı saf TypeScript modülleridir (UI'dan bağımsız, birim testli). İlerleme `localStorage`'da tutulur; Supabase (hesap, bulut senkron) MVP dışıdır.
**Tech stack:** Next.js, TypeScript, Tailwind, Zod (içerik doğrulama), `ts-fsrs` (MIT), Vitest, Playwright, MP4/WebM video, Nunito (Google Fonts, OFL).
**Spec:** Bu konuşma (brainstorm yapılmadı). Kararlar aşağıda, kullanıcı onayı bekliyor.

## Kararlar (onay gerekir)
1. **Hesap/DB yok.** İlerleme localStorage. Neden: MVP'nin sorusu "insanlar ders akışını kullanıyor mu"; hesap sistemi bunu cevaplamaz. Cihaz değişince ilerleme kaybolur, bilinen sınır.
2. **Can (heart) yok.** Yanlışlar dersin sonunda tekrar sorulur. Neden: işaret dilinde cezalandırıcı mekanik gereksiz ve kodu büyütür.
3. **Geliştirmede örnek video, yayında yalnızca doğrulanmış video.** Geliştirme sürümünde örnek videolar (`verified:false`) kullanılır ve "ÖRNEK" etiketi taşır. Gerçek öğrenme sürümünde `verified === true` ve `video !== null` olmayan işaret ders havuzuna alınmaz (`loadContent` bunu `mode` ile süzer). Böylece "yer tutucu video" ile "videosuz işaret derse girmez" kuralları çelişmez.
4. **Test noktaları:** (a) `src/lib/*` saf modüller, Vitest; (b) tek uçtan uca akış, Playwright (`tests/e2e/lesson.spec.ts`).

## Global constraints
- Yalnızca TİD içeriği; üretim modunda doğrulanmış videosu olmayan işaret derse alınmaz.
- Video çekim standardı: işareti yapan kişinin elleri ve yüzü net görünür, sade arka plan, içerik uzman tarafından doğrulanmadan `verified:true` yapılmaz.
- Video her alıştırmada tekrar oynatılabilir ve yavaş oynatma (0.5x) seçeneği vardır; yüklenemezse hata mesajı gösterilir.
- İçerik JSON hataları çalışma zamanında değil, test ve build aşamasında Zod ile yakalanır.
- `localStorage` yalnızca istemcide okunur/yazılır (sunucu tarafında çağrılmaz), okuma/yazma hataları ilerlemeyi bozmaz.
- Türkçe arayüz, kod ve commit mesajları İngilizce.
- Mobil öncelikli (430px), PWA kurulabilir.
- Duolingo'dan birebir kopya yok: mascot, renk paleti ve metinler özgün.
- Seri günü Europe/Istanbul saatine göre hesaplanır.

## Tasarım yönü (referanslardan)
Bakılan kaynaklar: styles.refero.design (Duolingo, Busuu, Quizlet kayıtları) ve Duolingo DESIGN.md özetleri. Ekran görüntüsü kaydı dosya izni yüzünden alınamadı, bu yüzden görsel inceleme yapılmadı, yalnızca metin tarifi okundu.

Alınan kalıplar (kendi diline uyarlanacak):
- Beyaz zemin, tek doygun marka rengi, renk anlamı taşır: "doğru" yeşil, "yanlış" kırmızı, geri kalanı nötr.
- Düğmeler çıkartma hissi verir: 12px radius, 2px kenarlık, alt kenarda kalın "dudak" gölgesi, basınca 2-4px aşağı iner.
- Yuvarlak, kalın başlık fontu yalnızca büyük boyutta; gövde metni sakin gri.
- Süs katmanı = mascot. Fotoğraf ve gradyan yok.
- Geri bildirim şeridi: cevap sonrası alttan çıkan yeşil/kırmızı panel + "Devam".

Bizim kimliğimiz:
- Mascot: sevimli bir **el** karakteri (baykuş değil). 3dicons.co (CC0) el ikonlarına bakılıp ilham alınacak, çizim özgün olacak.
- Marka rengi: sıcak mercan (`#FF6B4A` başlangıç değeri), başarı yeşili ve hata kırmızısı yalnızca geri bildirimde. Palet Task 6'da `taste-skill` ve `impeccable` ile kesinleştirilecek.
- Font: Nunito 800 (başlık), Nunito 500 (gövde).
- Hareket: `emil-design-eng` ilkeleri; doğru cevapta kısa sıçrama, ders sonunda konfeti yerine mascot el sallar. `prefers-reduced-motion` desteklenir.
- Task 6 başında Playwright ile navbar.gallery, 3dicons.co ve awwwards öğrenme uygulamaları açılıp ekran görüntüsü alınır.

## Review focus
1. Havuzda 4'ten az işaret varken çoktan seçmeli üretim: seçenek sayısı havuz kadar olur, tekrar eden şık olmaz.
2. Ders boyunca hepsi yanlışsa ders biter: yanlışlar doğru bilinene kadar tekrar sorulur, sonsuz döngü yok (en fazla 3 tur sonra ders "tamamlandı, tekrar önerilir" ile kapanır).
3. Seri gece yarısı (Europe/Istanbul) sınırında doğru günü sayar.
4. Aynı gün ikinci ders seriyi artırmaz.
5. Video yüklenemezse alıştırma kilitlenmez, "Video yüklenemedi" gösterilir ve cevap yine verilebilir.
6. FSRS notu işaret bazlıdır: aynı derste bir işaret ilk denemede doğru, diğeri yanlışsa ikisi farklı not alır (genel ders sonucu not belirlemez).
7. Üretim modunda `verified:false` işaret hiçbir derste ve tekrarda çıkmaz.
8. Sunucu tarafı render'da `localStorage` çağrılmaz (hata atmaz).

## File map
- `content/units.json`: 5 ünite, her biri dersler ve işaret kimlikleri.
- `content/signs.json`: işaretler (`id`, `tr`, `video`, `poster`).
- `src/lib/types.ts`: ortak tipler.
- `src/lib/content.ts`: içerik yükleme ve doğrulama.
- `src/lib/exercises.ts`: alıştırma üretimi.
- `src/lib/session.ts`: ders oturumu durum makinesi.
- `src/lib/review.ts`: `ts-fsrs` sarmalayıcı.
- `src/lib/progress.ts`: localStorage ilerleme ve seri.
- `src/components/*`: Button, ProgressBar, SignVideo, FeedbackSheet, Mascot.
- `src/app/page.tsx` (yol haritası), `src/app/lesson/[id]/page.tsx`, `src/app/review/page.tsx`.
- `tests/e2e/lesson.spec.ts`.

### Task 1: İskelet ve içerik doğrulama
**Files:** Create `package.json` (create-next-app), `src/lib/types.ts`, `src/lib/content.ts`, `content/signs.json`, `content/units.json`; Test `src/lib/content.test.ts`
**Interfaces:** Produces Zod şemaları `SignSchema`, `LessonSchema`, `UnitSchema` ve bunlardan türeyen tipler:
`type Sign = {id:string; tr:string; video:string|null; poster:string; description?:string; category:string; verified:boolean; variant?:string}`, `type Lesson = {id:string; unitId:string; signIds:string[]}`, `loadContent(mode:'dev'|'prod'): {signs:Sign[]; units:Unit[]}`. `prod` modunda `verified && video` olmayan işaretleri ve boşalan dersleri süzer. Geçersiz JSON'da hata fırlatır.
- [ ] Step 1: test yaz: `loadContent('dev')` 5 ünite döner; her `signId` `signs.json`'da vardır; her ders 4-6 işaret içerir; `id`ler benzersizdir; `tr` boş string ise Zod hatası verir; `loadContent('prod')` `verified:false` işareti havuzdan çıkarır.
- [ ] Step 2: çalıştır, `loadContent` yok hatasıyla kırmızı.
- [ ] Step 3: Zod şemalarını ve `loadContent` yaz, ilk içeriği ekle (alfabe, sayılar, selamlaşma, aile, günlük ifadeler; her ünitede 2 ders; hepsi `verified:false` örnek). `npm run build` öncesi içeriği doğrulayan `prebuild` betiği ekle.
- [ ] Step 4: testler geçer.
- [ ] Step 5: commit `feat: scaffold app and validated lesson content`.

### Task 2: Alıştırma üretimi
**Files:** Create `src/lib/exercises.ts`; Test `src/lib/exercises.test.ts`
**Interfaces:** Consumes `Sign`. Produces ayrık birleşim:
```ts
type Exercise =
  | { type: 'video-to-text'; signId: string; options: string[]; answer: string } // options/answer = Türkçe kelime (Sign.tr)
  | { type: 'text-to-video'; signId: string; options: string[]; answer: string } // options/answer = signId (şıklar video olarak gösterilir)
  | { type: 'match'; pairs: { signId: string; word: string }[] }                 // 3-4 çift
```
`makeExercise(sign:Sign, pool:Sign[], type:Exercise['type'], rnd:()=>number): Exercise` (`match` için `sign` ile havuzdan 2-3 işaret seçer).
- [ ] Step 1: testler: `video-to-text` seçenekleri `tr` değerleridir, `text-to-video` seçenekleri `signId`dir; 4 seçenek ve `answer` bunların içinde; seçenekler benzersiz; havuz 2 işaretse 2 seçenek; `match` 3 çift üretir, `signId`ler ve `word`ler benzersizdir; aynı `rnd` aynı çıktı.
- [ ] Step 2: kırmızı.
- [ ] Step 3: `makeExercise` yaz.
- [ ] Step 4: yeşil.
- [ ] Step 5: commit `feat: exercise generation`.

### Task 3: Ders oturumu
**Files:** Create `src/lib/session.ts`; Test `src/lib/session.test.ts`
**Interfaces:** Consumes `Exercise`. Produces `type SignResult = {signId:string; firstTryCorrect:boolean; attempts:number}`, `createSession(exercises:Exercise[])`, `answer(s, choice) -> Session` (`match` için `choice` çift listesidir; her çift ayrı `SignResult` etkiler), `next(s) -> Session`, `results(s): SignResult[]`, alanlar `current`, `done`, `correctCount`, `round`.
- [ ] Step 1: testler: doğru cevap kuyruktan çıkarır; yanlış cevap kuyruğun sonuna ekler; hepsi doğruysa `done`; 3. turdan sonra hâlâ yanlış varsa `done` ve `completedWithMisses=true` (review focus 2); `results()` bir işaret için ilk denemede doğruyu `firstTryCorrect:true`, bir kez yanlış yapıp sonra bilineni `false` ve `attempts:2` verir; `match`'te tek yanlış çift yalnızca o işareti `false` yapar.
- [ ] Step 2: kırmızı.
- [ ] Step 3: saf fonksiyonlarla yaz (değiştirmeden yeni nesne döndürür).
- [ ] Step 4: yeşil.
- [ ] Step 5: commit `feat: lesson session state machine`.

### Task 4: Aralıklı tekrar
**Files:** Create `src/lib/review.ts`; Test `src/lib/review.test.ts`
**Interfaces:** Consumes `SignResult` (Task 3). Produces `type Card = ReturnType<typeof createEmptyCard>`, `grade(card:Card, r:SignResult, now:Date): Card` (`firstTryCorrect` → Good, aksi → Again), `applyLessonResults(cards:Record<string,Card>, results:SignResult[], now:Date): Record<string,Card>` (yeni işarete boş kart açar), `dueSignIds(cards:Record<string,Card>, now:Date): string[]`.
Akış: ders biter → `results(session)` → `applyLessonResults` → ilerleme kaydı (Task 5) → vadesi gelenler tekrar dersine girer (Task 7).
- [ ] Step 1: testler: ilk denemede doğru işaretin `due`'su, yanlış yapılandan daha ileridir (aynı derste iki işaret, farklı not); ilk kez görülen işaret için kart oluşur; `dueSignIds` yalnızca vadesi gelmişleri verir (sabit tarihlerle).
- [ ] Step 2: kırmızı.
- [ ] Step 3: `ts-fsrs` ile (API Context7'den doğrulanır) `grade`, `applyLessonResults`, `dueSignIds`.
- [ ] Step 4: yeşil.
- [ ] Step 5: commit `feat: spaced repetition with ts-fsrs`.

### Task 5: İlerleme ve seri
**Files:** Create `src/lib/progress.ts`; Test `src/lib/progress.test.ts`
**Interfaces:** Consumes `Card` (Task 4). Produces `type Progress = {completedLessons:string[]; streak:number; lastDay:string|null; cards:Record<string,Card>}`, `istanbulDay(d:Date): string` (`YYYY-MM-DD`), `recordLesson(p:Progress, lessonId:string, results:SignResult[], now:Date): Progress` (seriyi ve kartları günceller), `load(storage:Storage|undefined):Progress`, `save(storage:Storage|undefined,p)`.
- [ ] Step 1: testler: `istanbulDay(new Date('2026-12-02T21:30:00Z'))==='2026-12-03'`; aynı gün iki ders seriyi 1'de tutar; ertesi gün 2; bir gün atlanırsa 1; bozuk localStorage JSON'u boş ilerlemeye düşer; `storage` `undefined` (sunucu) ise `load` boş ilerleme döner, `save` hata atmaz; `setItem` kota hatası fırlatırsa `save` yutar.
- [ ] Step 2: kırmızı.
- [ ] Step 3: yaz.
- [ ] Step 4: yeşil.
- [ ] Step 5: commit `feat: progress and streak`.

### Task 6: Tasarım sistemi ve bileşenler
**Files:** Create `src/components/{Button,ProgressBar,SignVideo,FeedbackSheet,Mascot}.tsx`, `src/app/globals.css` (tasarım jetonları); Test `tests/e2e/components.spec.ts`
**Interfaces:** Produces `<Button variant="primary|secondary|danger">`, `<SignVideo sign={Sign} onError>` (`verified:false` ise "ÖRNEK" etiketi; "Tekrar oynat" ve "Yavaş (0.5x)" düğmeleri; `onError`'da "Video yüklenemedi" mesajı), `<FeedbackSheet state="correct|wrong" answer?:string onContinue>`.
- [ ] Step 1: Playwright ile navbar.gallery, 3dicons.co, awwwards'ta öğrenme uygulamaları açılıp ekran görüntüsü alınır, 3 satırlık not `docs/design-notes.md`'ye yazılır; `taste-skill` ile palet kesinleşir.
- [ ] Step 2: e2e testi: bileşen deneme sayfasında düğme 430px'te görünür, basınca `transform` değişir; `SignVideo`'da "Yavaş" seçilince `video.playbackRate===0.5`, "Tekrar oynat" `currentTime`'ı 0'a alır; yüklenemeyen video kaynağında "Video yüklenemedi" görünür (review focus 5); `verified:false` işarette "ÖRNEK" etiketi var.
- [ ] Step 3: bileşenleri ve jetonları yaz.
- [ ] Step 4: test geçer, ekran görüntüsü kullanıcıya gösterilir.
- [ ] Step 5: commit `feat: design system components`.

### Task 7: Ekranlar ve uçtan uca akış
**Files:** Create `src/app/page.tsx`, `src/app/lesson/[id]/page.tsx`, `src/app/review/page.tsx`; Test `tests/e2e/lesson.spec.ts`
**Interfaces:** Consumes Task 1-6.
- [ ] Step 1: e2e: ana sayfa yol haritasını gösterir; ilk derse tıkla; tüm alıştırmaları doğru çöz; sonuç ekranında seri "1" görünür; sayfa yenilenince ders tamamlanmış işaretlidir.
- [ ] Step 2: kırmızı.
- [ ] Step 3: üç ekranı kur (yol haritası, ders oynatıcı, sonuç, tekrar sayfası).
- [ ] Step 4: yeşil; ayrıca bilerek hepsini yanlış yapan ikinci e2e senaryosu ders sonunda kapanır.
- [ ] Step 5: commit `feat: lesson flow screens`.

### Task 8: PWA ve önizleme yayını
**Files:** Create `public/manifest.webmanifest`, ikonlar, service worker (yalnızca statik dosya önbelleği); Test `tests/e2e/pwa.spec.ts`
- [ ] Step 1: e2e: manifest 200 döner, `display: standalone`; sayfa yüklenince service worker kaydolur (`navigator.serviceWorker.ready` çözülür); ilk ziyaretten sonra tarayıcı çevrimdışına alınınca ana sayfa ve bir ders sayfası açılır; çevrimdışıyken video yüklenmezse "Video yüklenemedi" görünür, uygulama çökmez.
- [ ] Step 2: kırmızı.
- [ ] Step 3: manifest, kayıt kodu (yalnızca istemcide) ve service worker ekle (sayfa/JS/CSS/poster önbelleği; videolar ilk MVP'de önbelleğe alınmaz).
- [ ] Step 4: yeşil; `TODO|FIXME` araması boş olmalı.
- [ ] Step 5: commit, Vercel **preview** deploy, bağlantıyı kullanıcıya ver (production yalnızca onayla).

## Kapsam dışı (MVP'de bilerek yok)
Hesap ve bulut senkron, can/kalp sistemi, lig ve sıralama, push bildirimi, sesli içerik, Expo mobil sürüm, gerçek video çekimi (eğitmenle ayrı iş).
