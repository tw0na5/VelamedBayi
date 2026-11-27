# Ajan Organizasyonu

**Gerçekte nasıl çalışıyor:** Bu projede ajanlar ayrı süreçler olarak **çalıştırılmıyor**. Roller, tek bir oturumun sırayla uyguladığı uzmanlık ve denetim aşamalarıdır. Proje küçük olduğu için ayrı alt ajan açmak bağlamı tekrar yükler ve maliyeti artırır.

Paralel ve büyük işlerde (ör. Trello normalizasyonu ile frontend modülü aynı anda) ayrı alt ajan ve ayrı git worktree kullanılabilir. Bu durumda her ajan yalnızca kendi dosya alanına yazar.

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

## Değişmez yetki sınırları
- **Production:** `main`'e push = canlı yayın. Kullanıcı onayı olmadan yapılmaz.
- **Veritabanı:** Canlı Supabase'de şema veya veri değişikliği yapılmaz; yalnızca migration dosyası hazırlanır ve kullanıcı uygular ya da onaylar. Silme ve üzerine yazma içeren migration'lar ayrıca onaylanır.
- **Ücretli servisler:** Harici ücretli servisler (AI API dahil) onaysız devreye alınmaz.
- **Gizli bilgiler:** Anahtar, şifre ve token hiçbir dokümana yazılmaz.
- **Trello verisi:** Trello JSON'ları repoya eklenmez.
