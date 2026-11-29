# Kararlar

- **K-001 (2026-11-28) Yeniden yazım yok.**
  - Karar: Mevcut tek sayfa korunuyor, kademeli genişletiliyor.
  - Neden: Çalışıyor, canlıda kullanılıyor, build gerektirmiyor.
- **K-002 Build aracı yok.**
  - Karar: Modüller düz `<script src>` dosyalarıyla bölünecek.
  - Neden: Vercel "Other" kurulumu ve ortamda Node olmaması.
- **K-003 Canlı veritabanına doğrudan yazılmaz.**
  - Karar: Şema değişiklikleri `migrations/NNN_*.sql` dosyası olarak hazırlanır, kullanıcı onayıyla uygulanır ve sonra `supabase.sql`'e işlenir.
- **K-004 Trello içe aktarma ham + doğrulama kuyruğu olarak yapılır.**
  - Otomatik kurum ve kişi eşleşmeleri "aday" olarak tutulur.
  - Aynı isimli kişiler birleştirilmez.
  - Kaynak kart URL'si saklanır.
- **K-005 Ajanlar rol aşamalarıdır, ayrı süreç değildir.**
  - Ayrıntı: [AGENTS.md](AGENTS.md).
  - Paralel büyük işlerde worktree ile gerçek alt ajan kullanılabilir.
- **K-006 Excel dışa aktarma CSV olarak yapılır.**
  - Karar: `;` ayraç ve UTF-8 BOM kullanılır.
  - Neden: Kütüphane gerekmiyor, Türkçe Excel doğru açıyor. Gerçek .xlsx gerekirse B-200 kapsamında SheetJS değerlendirilecek.

## 2026-11-28 · Trello aktarımı (B-104) kullanıcı kararları
- "TAMAMLANDI - Erkan" listesi (526 kart): **Erkan sorumlu listesine eklenir**; bu kartlar Erkan'a yazılır. Diğer kartlarda sorumlu = pano sahibi (Tuna/Hakan).
- Tamamlandı listesindeki gelecek zamanlı kartlar (642): **gerçekleşti sayılır**, tarih = Trello tamamlanma tarihi (`dateCompleted`; toplu işaretleme nedeniyle yaklaşık).
- Ürün listesine **Ağrı monitörü** eklenir (Timpel ve Virtus/IPV eklenmez).
- "Onkoloji" **ayrı hastanedir** (Etlik/Bilkent birimi değil).
- Ham Trello verisi `trello_ham` tablosunda (RLS'li) tutulur; JSON dosyaları ve üretilen SQL repoya girmez.

## 2026-11-28 · Sadeleştirme: Pano merkezli uygulama (kullanıcı kararı)
Kullanıcı: "İşimi kolaylaştıracak bir uygulama istiyordum, bu hâlâ karışık. Trello benzeri ama daha gelişmiş." Karışık bulunanlar: çok fazla sekme, açılışta harita, Doğrula listesi, kart açmanın zahmetli olması.
- **Ana ekran = Pano.** Sütunlar **kişiye göre**: Yıldırım · Tuna · Hakan · Erkan (Trello'daki kişi panoları gibi).
- **Kart = faaliyet** (`faaliyetler` tablosu). Eski `isler` tablosu boş; kullanılmaz (silinmez).
- Hızlı kayıt ayrı sekme olmaktan çıkar → panonun üstünde "yazıp ekle" kutusu (mevcut coz() çözümleyicisi).
- Doğrula ayrı sekme olmaktan çıkar → kartta küçük "kontrol" işareti, kart detayında tek dokunuşla öneri onayı.
- Harita, Cihazlar, Rapor → ☰ menü (ikincil).

## 2026-11-29 · Trello kayıt temizliği (kullanıcı kararı)
- Silinen (49): ofis içi rutin, kişisel alışveriş, izin/tatil, banka/vergi, PTT kargo bırakma, trafik şubesi (26) + kullanıcı seçimiyle kişi karşılama/bırakma (7), kişisel/idari ve ikram (9), resmi evrak/tercüme (4), müşteri ödeme/tahsilat (3).
- Tutulan sınırdakiler: seyahat başlıkları (18), tek kelimelik başlıklar (10), ofis içerikli işler (cihaz sayımı, envanter, ekip toplantısı; 14), müşterisiz tek kargo kaydı (1).
- Silinenlerin ham kopyası `trello_ham`'da duruyor (faaliyet_id null kalır); gerekirse geri alınabilir.

## 2026-11-29 · Harita: şehir yakınlaştırma (kullanıcı isteği)
- İl tıklanınca harita o ile yaklaşır; hastaneler il içinde pin (sekme değil). Pin → yan panelde hastane kartı: bölüm → hoca → yapılan işler, cihazlar.
- Hastanelerin gerçek konumu KULLANILMAZ (kullanıcı: önemli değil); pinler il şeklinin içinde ızgarada. Migration 011'deki lat/lon sütunları boş kalır.

## 2026-11-29 · Kayıt analizi (B-213) kullanıcı kararları
- 6 aydan eski, hâlâ "planlandı" duran 214 Trello kaydı → **iptal** (veri silinmedi).
- Aynı gün aynı başlıklı 19 olası tekrar **kalsın** (gerçekten iki ziyaret olabilir).
- Hocalar birleştirildi: Zahur→Zaur, Mürrüvet/Mürvet→Mürüvvet (Etlik), Hira→Hija (Bilkent KVC Anestezi). İşler, cihazlar ve ek kişi bağları hedef kişiye taşındı. Kişi sayısı 73→69.
- "EŞH" doğrulama listesinde kalır. Gazi/Sincan/Cebeci/Bayındır/GATA/Ankara Üniversitesi için yeni kurum açılmadı (kullanıcı yanıtı bekleniyor).
- Kurum eşleştirme (kullanıcı yanıtı 2026-11-29): Gazi → Gazi Üniversitesi Hastanesi (yeni, Ankara), Ankara Üniversitesi → İbn-i Sina, Bayındır → Bayındır Söğütözü, Sincan → Sincan EAH (yeni), Cebeci → Cebeci Hastanesi (yeni; Cebeci Kalp Merkezi onun birimi), GATA → Gülhane EAH (yeni). Yalnız tek adaylı kayıtlar bağlandı (219 iş); çok adaylı 4 iş ve EŞH kuyrukta.

## 2026-11-29 · Uygulama adı
- Kullanıcı kararı: uygulamanın adı **Velamed** (sekme başlığı, giriş ekranı, PWA adı).
