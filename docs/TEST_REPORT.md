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

## Iterasyon 2 (2026-11-28)
| Test | Sonuç |
|---|---|
| Sayfa yükleme (Edge headless, giriş yapmadan, `onAuthStateChange` eklendikten sonra) | PASS: JS hatası 0, 81 il çizildi, giriş ekranı görünüyor |
| `supabase.sql` içindeki `kayit_ol` ≡ canlı tanım | PASS: gövde `pg_get_functiondef` çıktısından birebir alındı |
| Giriş yapılmış test (Edge headless, gerçek hesap) | PASS: giriş başarılı, 36 il kaydı yüklendi (DB ile aynı), pano 0 kart (DB ile aynı) |
| Oturum kapanınca girişe dönüş (`signOut` local scope) | PASS: sayfa kendiliğinden yeniden yüklendi, giriş ekranı göründü |
| İki sekmede çıkış senaryosu | Otomatik test edilmedi; aynı `SIGNED_OUT` olayına dayanıyor |

## Iterasyon 3: migration 001 doğrulama (2026-11-28)
- pg_trigger: isler_sahip, isler_gecmis, iller_gecmis ✔ · private.degisiklikler ✔ · indeksler ✔ · search_path="" (3 fn) ✔
- Migration 002: `isler.atanan` + `isler_atanan_chk` ✔
- B-101 sayfa yükleme (Edge headless, girişsiz): JS hatası 0, 81 il, `atOf`/`kSo` tanımlı, `#kS` select ✔. Girişli kart kaydı testi yapılmadı.
