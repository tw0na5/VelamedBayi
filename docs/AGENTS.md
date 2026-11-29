# Ajan Organizasyonu

**Nasıl çalışıyor (2026-11-28 itibarıyla):** 00 Orkestratör ana oturumdur. 01-12 numaralı ajanlar `.claude/agents/*.md` içinde tanımlı gerçek Claude Code alt ajanlarıdır ve Agent aracıyla çağrılır. Her iterasyonda akış şöyledir:
1. Orkestratör backlog'dan işi seçer ve ilgili uzman ajanları görevlendirir. Birbirinden bağımsız işler paralel çalışır.
2. Uzman ajan yalnızca kendi yazma alanına yazar ve rapor döner. Commit, push ve migration uygulamaz.
3. Orkestratör sonuçları birleştirir. Migration varsa Supabase CLI ile uygular ve doğrular.
4. 13 Kod İnceleyici diff'i inceler, ardından 11 QA/Güvenlik test eder. İkisi de her yayından önce çalışır. Kritik bulgu varsa yayın yapılmaz.
5. Orkestratör commit atar ve `main`'e push eder. 12 DevOps canlıyı doğrular. Orkestratör PROGRESS ve BACKLOG'u, 15 Dokümantasyon CHANGELOG ve KNOWN_ISSUES'u günceller.

Aynı dosyaya yazan iki ajan paralel çalıştırılmaz.

| Ajan | Rol | Yazma alanı |
|---|---|---|
| 00 Orkestratör | Önceliklendirme, entegrasyon, rapor | docs/PROGRESS, BACKLOG, ROADMAP, DECISIONS |
| 01 Ürün/İş Analisti | Gereksinim, kullanıcı hikâyeleri | docs/BUSINESS_REQUIREMENTS |
| 02 Klinik CRM | Kurum, kişi, ilişki modeli | migrations/ (CRM), docs/DATABASE_SCHEMA |
| 03 Saha Operasyon | Ziyaret planı, takip, mobil hızlı kayıt | frontend modülü `js/saha.js` (planlanan) |
| 04 Satış/Bayi/İhale | Fırsat, teklif, ihale | `js/satis.js` (planlanan) |
| 05 Cihaz/Stok | Demo cihaz, seri no, LMA stok, lot/SKT | `js/stok.js` (planlanan) |
| 06 BI/Raporlama | Rapor, dashboard, dışa aktarma | `js/rapor.js` (planlanan) |
| 07 UI/UX | Tasarım sistemi, erişilebilirlik | CSS bölümü |
| 08 Frontend | Bileşenler, durum ekranları | index.html, js/ |
| 09 Backend/DB | Şema, RLS, audit, migration | supabase.sql, migrations/ |
| 10 Veri/Entegrasyon | Trello içe aktarma, eşleştirme | tools/, trello_ham |
| 11 QA/Güvenlik/KVKK | Test, yetki, KVKK | tests/, docs/TEST_REPORT, SECURITY |
| 12 DevOps | Branch, yayın, geri alma | git, Vercel |
| 13 Kod İnceleyici | Diff incelemesi (QA'dan önce), sadece rapor | yok |
| 14 AI Asistan Mimarı | Velamed asistanı tasarımı, maliyet, KVKK | docs/AI_ASISTAN.md |
| 15 Dokümantasyon | CHANGELOG, KNOWN_ISSUES, ARCHITECTURE | bu üç dosya |
| 16 PWA/Mobil | Ana ekrana ekleme, çevrimdışı, sahada telefon | manifest, sw.js, ikonlar/ |

## Değişmez yetki sınırları
- **Production:** `main`'e push = canlı yayın. Kullanıcı genel onay verdi (2026-11-28); sadece orkestratör yapar, QA'dan geçmeden yapılmaz.
- **Veritabanı:** Şema değişikliği yalnızca migration dosyasıyla ve orkestratör tarafından Supabase CLI ile uygulanır (kullanıcı onayı 2026-11-28). Gerçek veri silen veya üzerine yazan işlemler için kullanıcıya ayrıca sorulur.
- **Ücretli servisler:** Harici ücretli servisler (AI API dahil) onaysız devreye alınmaz.
- **Gizli bilgiler:** Anahtar, şifre ve token hiçbir dokümana yazılmaz.
- **Trello verisi:** Trello JSON'ları repoya eklenmez.

## Kullanıcının sistem tanımından ek kurallar (2026-11-28)
- Gerçekte çalıştırılmayan ajan çalıştırılmış gibi gösterilmez. Raporlarda hangi ajanın gerçekten çağrıldığı yazılır.
- Gereksiz ajan çalıştırma ve tekrar analizden kaçınılır; küçük işler orkestratörde kalabilir, bu raporda belirtilir.
- İterasyon döngüsü: incele → eksikleri bul → backlog → önceliklendir → ajanlara dağıt → geliştir/entegre et → bağımsız QA → test → düzelt → dokümante et → sonraki iterasyonu planla.
- Velamed asistanı (B-300): AI önerisi ile kesin kayıt ayrı gösterilir, yanıtlar kaynak kayda dayanır, kullanıcının yetkisi olmayan veri AI üzerinden de açılmaz. Ücretli API onaysız açılmaz.
- Nihai hedef: Trello ihtiyacını kademeli azaltmak, saha yükünü hafifletmek, yöneticiye bütünsel görünüm.

## Model seçimi (Claude)
- **opus:** frontend, backend-db, qa-guvenlik, ai-asistan. Hata maliyeti yüksek, akıl yürütme ağır işler.
- **sonnet:** analiz ve alan uzmanları (01-07, 10), kod-inceleyici, pwa-mobil.
- **haiku:** devops (canlı doğrulama), dokumantasyon. Mekanik işler.
- Ajan türleri `.claude/agents/` içinden oturum başında yüklenir; yeni eklenen ajan bir sonraki oturumda görünür.

## Kullanıcı simülasyonu ajanları (2026-11-30, kullanıcı isteği)
| Ajan | Rol | Yazma alanı |
|---|---|---|
| 17 kullanici-hakan | Hakan gibi çalışan saha satış uzmanı; uygulamayı günlük işiyle dener, geri bildirim verir | docs/GERI_BILDIRIM.md |
| 18 kullanici-tuna | Tuna gibi çalışan saha satış uzmanı; aynı | docs/GERI_BILDIRIM.md |
- Profiller kişilerin Trello/faaliyet kayıtlarından çıkarılır (iş türü, tempo, not tarzı, ürün/il odağı). Hekim/hasta adı profile girmez.
- Geri bildirimler **simülasyondur**, gerçek kullanıcı görüşü yerine geçmez; raporlarda böyle işaretlenir.
- Döngü: büyük bir değişiklikten sonra iki ajan çalışır → orkestratör bulguları BACKLOG'a (kaynak: simülasyon) ekler → önceliklendirir → uzman ajanlar uygular → inceleme/QA → yayın. Gerçek kullanıcının geri bildirimi her zaman simülasyondan önce gelir.
