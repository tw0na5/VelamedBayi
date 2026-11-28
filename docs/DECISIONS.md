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
