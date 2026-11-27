# Test Raporu

**Ortam:** Edge headless (Node ve Python kurulu değil).

## Iterasyon 1 (2026-11-28)
| Test | Sonuç |
|---|---|
| Tarih yardımcıları birim testi (7 durum) | 7/7 PASS |
| Birim testinin kapsadığı durumlar | yerel tarih; dün → gecikmiş; tamamlandı → gecikmez; bugün, tarihsiz ve yarın → gecikmez; hafta sonu pazar |
| Sayfa yükleme (headless, giriş yapmadan) | PASS: JS hatası yok, 81 il çizildi, 81 etiket, giriş ekranı görünüyor, yeni `fZ` filtresi ve `xls` butonu var |
| Canlı RLS (anon) | PASS: üç tabloda da veri sızmıyor |
| `kayit_ol` yanlış kodla | PASS: "Referans kodu hatalı.", kullanıcı oluşmadı |

## Test EDİLEMEYENLER (manuel kontrol gerekli)
Giriş yapılmış panoda şunlar kontrol edilmeli:
- Gecikti ve Bugün rozetleri
- Tarih filtresinin her seçeneği
- Excel dosyasının Türkçe karakterlerle açılması (BOM, `;` ayraç)
- Gecikmiş sayısının durum satırında görünmesi

Bunlar kullanıcı bilgisi olmadan otomatik test edilemedi. **Bu özellikler production-ready ilan edilmedi.**

Testin tekrarlanması: `tests/` klasörü iterasyon 2'de eklenecek (KI-006).
