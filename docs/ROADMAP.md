# Yol Haritası

## Ana hedef (kullanıcı, 2026-11-28)
Uygulama personele **ekstra veri girişi çıkarmamalı**. Hastaneden çıkınca telefona yazarak (kısa serbest metinle) görüşme kaydı oluşturulabilmeli; sistem bunu ilgili hekim, hastane, ürün, stok ve satış fırsatıyla ilişkilendirmeli; hafta sonunda rapor otomatik hazırlanmalı. Her iş bu hedefe katkısına göre önceliklendirilir.

## Kullanıcının belirlediği aşamalar
| # | Aşama | Durum (2026-11-28) |
|---|---|---|
| 1 | Mevcut uygulamanın kapsamlı denetimi | ✔ iterasyon 1 |
| 2 | Veritabanı ve veri güvenliği | ✔ büyük ölçüde (audit, olusturan koruması, kayıt deneme sınırı). Açık: B-005 yedekleme, B-007 KVKK saklama |
| 3 | Trello verilerinin eksiksiz entegrasyonu | ☐ B-104 (B-102 bitti, artık başlayabilir) |
| 4 | Hastane ve hekim CRM | ◐ B-102 kurum/kişi yayında. Sırada: görüşme geçmişi, ürün tercihleri, rakip cihaz |
| 5 | Saha ziyaretleri ve görev yönetimi | ☐ B-103 faaliyet modeli + B-209 sesli/hızlı kayıt |
| 6 | Demo, cihaz ve stok yönetimi | ◐ B-105 şema canlıda (006), Casibrain/SafeLM envanteri aktarılıyor; LMA stok B-106 |
| 7 | Bayi, satış ve ihale yönetimi | ☐ B-205 |
| 8 | Yönetici paneli ve raporlama | ☐ B-200/B-202 (otomatik haftalık rapor) |
| 9 | Velamed AI asistanı | ☐ B-300 (ücretli API, onay gerekir) |
| 10 | İleri seviye otomasyon ve optimizasyon | ☐ B-302/B-303 |

## Ana hedefe giden en kısa yol
1. **B-103 faaliyet kaydı:** tür (ziyaret, demo, eğitim, kurulum, servis, teslim, satın alma, bayi), planlanan/gerçekleşen, kurum, kişi, ürün, cihaz, sonuç, sonraki adım + takip tarihi.
2. **B-209 yazarak hızlı kayıt (kullanıcı kararı 2026-11-28: konuşma değil yazı):** serbest metin yazılır, uygulama kurum/kişi/ürün/tür/durum/takip tarihi/sonraki adımı kural tabanlı çözümleyiciyle alanlara yerleştirir; kullanıcı tek dokunuşla düzeltir. Ücretsiz.
3. **B-200 otomatik haftalık rapor:** faaliyetlerden üretilir, Excel/PDF.
4. **B-301 doğal dilden yapılandırılmış kayıt (LLM):** dikte metninden hekim/hastane/ürün/sonraki adımı otomatik çıkarma. Ücretli API → kullanıcı onayı gerekir. Öneri olarak gösterilir, kullanıcı onaylar.
