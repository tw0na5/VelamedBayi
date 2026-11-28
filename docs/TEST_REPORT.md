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

## Iterasyon 5: B-102 kurum/kişi QA (2026-11-28, branch `gelistirme/iterasyon-5`, QA ajanı)
**Karar: GEÇTİ** (engelleyici bulgu yok; aşağıdaki düşük/orta riskler açık).

**Yöntem** (Git Bash): `sh tests/run.sh <bos_klasor>`. Betik `index.html`'den CDN ve `config.js` satırlarını çıkarıp `tests/mock.js` (sahte supabase, `MODE=ok|old`) ve test betiğini ekler; Edge `--headless=new --virtual-time-budget=5000 --window-size=375,812 --dump-dom` ile çalıştırır, `#RES` çıktısını basar.
Canlı CDN ile yükleme: `index.html`'e `onerror` yakalayıcı eklenmiş kopya, Edge headless `--dump-dom`.
DB: `supabase db query --remote --read-only "<katalog sorgusu>"` (pg_class, pg_policies, pg_trigger, pg_proc, pg_publication_tables, pg_constraint, relacl).

| Test | Sonuç |
|---|---|
| Gerçek sayfa (CDN supabase-js, girişsiz) | PASS: JS hatası 0, 81 il, giriş ekranı, `#kCrm` var |
| `tests/t.js` MODE=ok (frontend ajanının 19 kontrolü, bağımsız tekrar) | PASS 19/19, JS hatası 0 |
| `tests/t.js` MODE=old (tablo yok/eski şema) | PASS 5/5: alanlar gizli, `kurum_id` gönderilmiyor |
| `tests/r.js` regresyon: pano, il/sorumlu/tarih filtreleri, atanan, arama, Excel CSV (BOM bayt, 10 kolon, kurum/kişi), XSS kurum adı, eski kart kaydı | PASS 17/18 |
| Aramada aksansız yazım (`isik` → `Işık`) | FAIL (bilgi): `visible()` `norm` kullanmıyor; kombo kutusu kullanıyor. Önceden de böyleydi, engelleyici değil |
| DB: RLS `kurumlar`/`kisiler` | PASS: açık, 4 politika `authenticated` + `private.izinli_mi()` |
| DB: anon yetkisi | PASS: relacl'de anon yok |
| DB: tetikleyiciler | PASS: `*_touch` (search_path='') ve `*_gecmis` etkin; FK'ler `on delete set null` |
| DB: realtime yayını | PASS: kurumlar, kisiler eklendi |
| DB kayıt sayısı | 0 kurum, 0 kişi, 0 kurumlu kart (canlı veri yok) |

**Test edilmedi:** gerçek hesapla girişli kurum/kişi ekleme ve realtime yansıması (iki ekran); izin listesinde olmayan hesapla RLS reddinin canlı denenmesi; gerçek mobil cihazda dokunmatik kombo kutusu (yalnızca 375px headless); sürükle-bırak.

**Bulgular (önem sırasıyla):**
1. Orta (KVKK): `private.degisiklikler` kişi satırının tam JSON kopyasını (tel, eposta, notlar) saklar; kişi silinince geçmişte kalır. Saklama süresi / silme talebinde temizleme prosedürü yok.
2. Orta (KVKK): `kisiler.notlar` ve `kurumlar.notlar` serbest metin; hasta bilgisi yazılmasına teknik engel yok, uzunluk sınırı yok. Arayüz şu an yalnız ad + unvan alıyor (minimizasyon iyi); notlar alanı açılırsa uyarı metni gerekir.
3. Düşük: CSV dışa aktarımda `=`,`+`,`-`,`@` ile başlayan hücreler kaçırılmıyor (formül enjeksiyonu); kurum/kişi adı artık kullanıcı girdisi.
4. Düşük: `isler.kisi_id` kişinin `isler.kurum_id` kurumuna ait olduğunu DB zorlamıyor (yalnız istemci).
5. Düşük: `authenticated` rolünde TRUNCATE yetkisi var (Supabase varsayılanı; RLS'yi atlar ama PostgREST üzerinden çağrılamaz).
6. Bilgi: tüm izinli kullanıcılar tüm kişileri görür/siler (rol bazlı ayrım yok; mevcut model ile tutarlı).

## Iterasyon 5 — gerçek Supabase (2026-11-28, commit 224a1d1, QA ajanı)
Yöntem: PowerShell `Invoke-RestMethod`; URL/publishable anahtar `config.js`'ten regex ile, şifre kullanıcı ortam değişkeninden (yazdırılmadı). Giriş `POST /auth/v1/token?grant_type=password` (qa-test). Hata gövdesi `Response.GetResponseStream()` ile okundu. Denetim kaydı `supabase db query --remote --read-only` ile.

| Test | Sonuç |
|---|---|
| Kurum "TEST QA Hastanesi" (Ankara) ekle | GEÇTİ (201) |
| Aynısı (küçük harf + sondaki boşluk) | GEÇTİ: 409, `code":"23505"`, `kurumlar_il_ad_tekil` |
| 201 karakter ad | GEÇTİ: 400, `code":"23514"`, `kurumlar_ad_uzunluk_chk` |
| Kişi "TEST QA Kişi" (kurum_id ile) | GEÇTİ |
| Kart "TEST QA kart" (kurum_id+kisi_id) | GEÇTİ |
| Sahte `olusturan` gönderildi (kurum/kişi/kart) | GEÇTİ: üçünde de qa-test uid'i yazıldı |
| `private.degisiklikler` | GEÇTİ: 3 tabloda INSERT ve silme sonrası DELETE, `kim`=qa-test |
| Anon (yalnız apikey) kurumlar/kisiler okuma | GEÇTİ: 401 / 42501 |
| Anon kurumlar/kisiler ekleme | GEÇTİ: 401 / 42501 |
| Edge headless ile gerçek arayüzde etiket görünümü | TEST EDİLMEDİ (giriş etkileşimi için şifre/token'ın dosyaya/komut satırına konması gerekirdi; kural gereği yapılmadı) |
| Temizlik (kart → kişi → kurum, id + `TEST QA*` filtresiyle) | GEÇTİ: her biri 1 satır silindi; sonra `TEST QA*` sorgusu 3 tabloda 0 |

Not: denetim kaydında TEST QA satırlarının eski/yeni jsonb kopyaları kalır (kişisel veri içermez).
