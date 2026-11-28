# Proje Bağlamı

**Velamed Tıbbi Ürünler**: Türkiye'de medikal cihaz ve sarf malzemesi satışı yapan bir firma. Başlıca ürünleri:
- Casibrain BR-100 (NIRS)
- Narcotrend (EEG anestezi derinliği)
- SafeLM video laringeal maske
- LMA ürünleri
- Nutrivent

**VelamedBayi bugün**: il bazlı bir bayi sorumluluk haritası ve basit bir iş panosundan (Trello tarzı) oluşan tek sayfalık bir web uygulaması.

**Hedef**: Trello ihtiyacını kademeli olarak azaltan bir saha satış ve operasyon platformu (CRM, ziyaret, demo/cihaz, stok, bayi/ihale, raporlama ve AI asistan).

## Kullanıcılar
- **Yıldırım**: yönetici; Trello panolarında da üye.
- **Tuna Han Erol**: saha.
- **Hakan Burak Kır**: saha.
- Trello panolarında ayrıca Faruk, Özge ve Özgür Yalçın üye. Uygulamadaki rolleri henüz netleşmedi.

## Trello verisi
Dışa aktarılan JSON'lar `~/Downloads` altında duruyor ve repoya **alınmadı**: kişisel veri ve hekim adları içeriyor.

| Pano | Dosya | Kart | Açık | Dönem |
|---|---|---|---|---|
| Hakan Program | `JSON hakan-program.json` | 603 | 588 | 2026-03 → 2026-10 |
| Tuna Program | `o8cK3Gtu - tuna-program (1).json` | 754 | 647 | 2025-04 → 2026-10 |

Kartların büyük kısmı "TAMAMLANDI" listesinde ama arşivlenmemiş. Tuna panosunun dört kopyası var; (1) ve (3) en yeni olanlar (754 kart).

### Analiz bulguları (iterasyon 1)
Anahtar kelimelerin geçtiği kart sayıları (iki pano toplamı, 1.357 kart):

| Anahtar kelime | Kart |
|---|---|
| hoca | 406 |
| ziyaret | 258 |
| demo | 146 |
| LMA | 117 |
| eğitim | 98 |
| Casibrain/NIRS | 59 |
| Narcotrend | 55 |
| bayi | 43 |
| ameliyathane | 21 |
| şartname | 25 |
| ihale | 13 |
| SafeLM | 16 |
| Nutrivent | 10 |
| servis/arıza | 8 |
| numune | 6 |
| stok | 5 |

- Kartlar çoğunlukla tek satırlık serbest metin: "kurum + kişi + eylem". Örnek: "<kurum> <hekim> hoca ile görüşme", "<kurum> KVC narco demosu".
- Hiç etiket kullanılmamış. Yalnızca 15 kartta due date var.
- Listeler hafta günlerine göre (Pazartesi…Cuma) ya da tarihli haftalara göre (ör. "30.06.2025") düzenlenmiş. Bu, planlanan iş anlamına geliyor; gerçekleşen iş değil.
- Kurum adlarında kısaltmalar ve farklı yazımlar var: Etlik, Bilkent, GATA, Gazi, Hacettepe, Ankara Üni, Bayındır vb. Eşleştirme sözlüğü gerekiyor.
- Bayi adları da kartlarda geçiyor .
- İşle ilgisi olmayan kartlar da var (ör. "araç yıkama").
- Dışa aktarımlarda `actions` alanı 1.000 kayıtla sınırlı (Trello sınırı), yani tam hareket geçmişi bu dosyalarda yok.

Bu nedenlerle Trello'dan içe aktarma "ham kayıt + doğrulama kuyruğu" olarak tasarlanacak. Otomatik eşleşmeler doğrulanmış veri sayılmayacak (bkz. [DECISIONS.md](DECISIONS.md) K-004).

## Ana hedef (kullanıcı, 2026-11-28)
Ekstra veri girişi yok: sahada konuşarak kayıt → hekim/hastane/ürün/stok/fırsat ile otomatik ilişki → hafta sonunda otomatik rapor. Yol haritası: docs/ROADMAP.md.
