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

## Iterasyon 5: B-103/B-209 hızlı kayıt QA (2026-11-28, commit e387692, QA ajanı)
**Karar: GEÇTİ** (engelleyici bulgu yok).

**Test düzeni:** `tests/mockK.js` `tests/mock.js` ile birleştirildi (order/limit/delete, faaliyetler, k3-k6 kurumları, p2-p4 kişileri; `old` modunda faaliyetler de yok sayılır), `mockK.js` silindi. `tests/run.sh` artık `js/*.js`'i `<çıktı>/js/`'e kopyalıyor ve `ok k.js`, `old k.js`'i de koşuyor.

| Test | Sonuç |
|---|---|
| `t.js` ok | GEÇTİ 35/35 (tek değişiklik: `.krow` ilk satır yerine İbni Sina satırı seçiliyor; yeni fikstürde Ankara'da 4 kurum var) |
| `t.js` old | GEÇTİ 5/5 |
| `r.js` ok | 17/18; tek KALDI bilinen bilgi bulgusu (aksansız `isik` araması) |
| `k.js` ok (13 `coz` örneği + UI: #kayit, Takiplerim, boş kayıt engeli, öneri, ürün çipi, insert, geri al, aday çipleri, planlı insert, kurum zaman çizelgesi, pano) | GEÇTİ 33/33, JS hatası 0 |
| `k.js` old (faaliyetler yok) | GEÇTİ 4/4: düğme gizli, #kayit açılmaz, il paneli çalışıyor |

**r.js başarısızlıklarının ayrımı (7 KALDI → 1):** hepsi test/fikstür uyumsuzluğuydu, gerçek hata değil. `r.js` 2 kartlık eski fikstürle yazılmıştı. 224a1d1'de mock'a c3/c4 eklendi: pano 4, İzmir 1, tarihsiz 4, kişi araması 2, CSV 4 satır beklentileri güncellendi. "Eski kart kaydında kurum/kişi null" beklentisi 224a1d1'deki bağ koruma (`kDirty`, index.html:324) ile geçersiz kaldı. Artık alan hiç gönderilmiyor, test buna göre düzeltildi. Eski mock (order yok) ayrıca `sb.from(...).select(...).order is not a function` reddi üretiyordu.

**Gerçek Supabase** (qa-test, REST; şifre ortam değişkeninden, yazdırılmadı/dosyaya konmadı):
| Test | Sonuç |
|---|---|
| TEST QA Kurum + Kişi ekle | GEÇTİ 201; sahte `olusturan` → qa-test uid |
| Faaliyet `durum=gerceklesti`, tarih yok | GEÇTİ: `gerceklesen_tarih` tetikleyiciyle doldu; sahte `olusturan` ezildi |
| `planlandi` faaliyet | GEÇTİ: `gerceklesen_tarih` boş |
| PATCH planlandi→gerceklesti + sahte olusturan | GEÇTİ: tarih doldu, `olusturan` korundu |
| Geçersiz `tur` / `sorumlu` | GEÇTİ: 400 / 23514 |
| `faaliyet_kisileri` ekle / mükerrer | GEÇTİ: 201 / 409 23505 |
| Anon faaliyetler, faaliyet_kisileri okuma; faaliyet ekleme | GEÇTİ: 401 / 42501 |
| `private.degisiklikler` (read-only CLI) | GEÇTİ: 4 tabloda INSERT/DELETE, faaliyetler UPDATE 1, `kim`=qa-test |
| Temizlik (yalnız kendi id + `TEST QA*` filtresi) | GEÇTİ: fk 1, faaliyet 2, kişi 1, kurum 1 silindi; tekrar sorguda 4 tabloda 0 |

**Test edilmedi:** gerçek girişli arayüzde hızlı kayıt + realtime (iki ekran); Web Speech dikte (`kaynak=dikte`); gerçek mobil cihaz (yalnız 375px headless); izinli olmayan girişli hesapla RLS reddi.

**Bulgular (önem sırasıyla):**
1. Orta (KVKK): `ham_metin` serbest metin; hasta adı/tanı yazılmasına teknik engel ve uzunluk sınırı yok. Ekranda uyarı VAR (index.html:126 `.kvkk` "Hasta adı/kimlik bilgisi yazmayın"), sütun yorumlarında da belirtilmiş. Öneri: uzunluk `check` (ör. 2000), TC kimlik no (11 hane) / "hasta" kelimesi için istemci uyarısı.
2. Orta (KVKK): `private.degisiklikler` faaliyet satırının tam kopyasını (`ham_metin`, `notlar` dahil) saklar; silinen faaliyetin metni geçmişte kalır. Saklama/temizleme prosedürü yok (önceki bulgu 1'in genişlemesi). Testteki TEST QA kopyaları da orada (kişisel veri yok).
3. Düşük: `faaliyetler.kisi_id`'nin `kurum_id`'ye ait olduğunu DB zorlamıyor (isler ile aynı durum).
4. Bilgi: `r.js` aksansız arama (`visible()` `norm` kullanmıyor), değişmedi.

## Iterasyon 5: B-105 Cihazlar yayın öncesi QA (2026-11-28, commit a894f4c, QA ajanı)
**Sonuç: GEÇTİ (koşullu: ekran gerçek veriyle test edilmedi; doğrulama sayısı belgeyle uyuşmuyor).**
- `sh tests/run.sh <boş klasör>`: 156 PASS, 1 FAIL (yalnızca beklenen r.js "aksansız ışık" bilgi FAIL'i), tüm koşularda `errors: []`. c.js (cihaz) ok + eski şema senaryoları geçti.
- Gerçek veri (salt okuma CLI): 421 parça, hiçbiri içe aktarmadan sonra değişmemiş (updated_at = created_at). Kök 73 / bağlı 348; yetim ust_id 0, 2. seviye bağ 0. Kökler: Casibrain monitör 59, SafeLM büyük cihaz 3, tekil 11 (SafeLM kamera kolu 6 + küçük cihaz 4 + Bilinmiyor 1). Parçasız monitör/ana cihaz seti 12. `cSets()` mantığıyla beklenen ekran: Casibrain 59 set, SafeLM 3 set (+10 tekil), Bilinmiyor 0 set (+1 tekil). Durum (set): bilinmiyor 57, ofiste 5. kurum_id dolu 0, kurumlar tablosu boş. Hareket 421 (her parçaya "ilk kayıt"). Aynı ürün+seri no tekrarı 21 grup.
- **Uyuşmazlık:** `dogrulama_gerekli` = **93** (PROGRESS.md "85" diyor). Kayıtlar değişmediği için fark aktarım/belge kaynaklı; ekran 93 gösterecek. 51 sette en az bir doğrulama bekleyen parça var.
- **Veri tutarsızlığı:** Set 53'te 1 kanal kablosu `bilinmiyor`, monitör `ofiste`. Set düzenlenince `.in()` güncellemesi bu parçayı da monitör durumuna çeker (tasarım gereği, ama sessiz).
- Kontrollü yazma (qa-test, REST, yalnızca kendi "TEST QA" kayıtları + geçici "TEST QA Kurum"): 20/20 PASS. Monitör + 2 parça (ust_id bağlı, olusturan = qa-test); insert'te 3 "ilk kayıt" hareketi; `.in('id')` toplu update (durum ofiste→demoda + kurum_id) 3 satır ve 3 otomatik hareket (eski/yeni durum ve kurum doğru); yapan = qa-test; yalnız not değişince hareket yok; elle harekette sahte `yapan` ezildi; ters demo tarihi, ust_id=kendisi, geçersiz durum reddedildi (HTTP 400; PS 5.1 gövdeyi vermediği için 23514 kodu ayrıştırılmadı); anon okuma/ekleme/güncelleme 401. Temizlik: TEST QA cihazları silindi, hareketler cascade silindi, test kurumu silindi; sonrasında 421 cihaz / 421 hareket / 0 kurum (salt okuma ile doğrulandı). Not: silinen test kayıtları `private` değişiklik geçmişinde iz bırakır (beklenen).
- Gerçek index.html + qa-test oturumuyla ekran kontrolü: **test edilmedi** (oturum token'ını dosyaya yazmadan headless Edge'e aktarmanın yolu yok).

## Iterasyon 6: B-200 Haftalık rapor yayın öncesi QA (2026-11-28, branch gelistirme/iterasyon-6, commit f7186a8, QA ajanı)
**Sonuç: GEÇTİ (koşullu: canlı şema sorgusu, gerçek veriyle ekran, yazdırma çıktısı ve gerçek 375px test edilmedi).**
- Yöntem: bulut/Linux ortamında `tests/run.sh` ile aynı sed + `--dump-dom` yöntemi, `google-chrome --headless=new --no-sandbox` ile (geçici betik scratchpad'de, repoya eklenmedi).
- Mock: **215 PASS, 1 FAIL**. t ok 35/35, t old 5/5, r 17/18 (FAIL yalnız bilinen B-207 aksansız `isik`), k ok 52/52, k old 4/4, c ok 57/57, c old 3/3, **p ok 39/39, p old 3/3**. Tüm koşularda `errors: []`. Regresyon yok.
- Ek düşmanca test (scratchpad, 15/15 PASS): kurum adı/il, kişi adı, tür, ürün, sonuç alanlarında HTML enjeksiyonu kaçırıldı; `ham_metin` ve `notlar` ekranda ve CSV'de yok; `=`, `+`, `-` ile başlayan kurum/kişi/sonraki adım CSV'de `'` önekli; `gerceklesen_tarih` boş gerçekleşen kayıt `created_at` ile haftaya giriyor; tarihsiz kayıt istisna atmıyor; mobil görünümde tablo başlığı gizli, satırlar kart, yatay taşma yok.
- Statik şema kontrolü (`supabase.sql` / `migrations/007`): rapor.js'in kullandığı sütunlar (tur, durum, planlanan_tarih, gerceklesen_tarih, kurum_id, kisi_id, urunler, ozet, sonuc, sonraki_adim, takip_tarihi, sorumlu, created_at; kurumlar.ad/il; kisiler.ad/kurum_id) ve durum/sonuc değerleri uyumlu.
- Güvenlik: `config.js`'de yalnız publishable anahtar; repoda service_role/secret yok; diffte JSON yok.

**Test edilmedi:** canlı veritabanında salt okuma şema sorgusu (QA ajanında Supabase SQL aracı yoktu); gerçek girişli oturumla rapor ekranı; Yazdır/PDF çıktısının görsel kontrolü (yalnız `print()` çağrısı ve `rpPr` sınıfı test edildi); gerçek 375px (headless Chrome pencereyi en az 500px yapıyor, mobil kural ≤640px olduğu için uygulandı); gerçek mobil cihaz.

**Bulgular (önem sırasıyla):**
1. Orta (KVKK): Rapor `ozet`, `sonraki_adim`, kişi (hekim) adlarını CSV/PDF ile sistem dışına çıkarır; dışa aktarılan dosya RLS kapsamından çıkar. Ekranda uyarı var (`index.html:164` `#rpKv`), teknik engel yok. `loadF` `select('*')` ile `ham_metin`'i de tarayıcı belleğine alıyor (rapor göstermiyor; önceki iterasyondan).
2. Düşük (CSV): `rpQ` yalnız ilk karakteri kontrol eder; boşlukla başlayan ` =1+1` öneksiz kalır (Excel çoğunlukla metin sayar, LibreOffice'te seçeneğe bağlı).
3. Düşük (mantık): Geçmiş hafta görünümünde "Takip gereken", o haftadan sonra oluşturulmuş ama takip tarihi pencere içinde kalan kayıtları da listeler (geriye dönük rapor o günkü durumu birebir yansıtmaz).
4. Bilgi: r.js aksansız arama FAIL'i (B-207) değişmedi.

## B-207 aksansız pano araması (bulut, 2026-11-28)
- Değişiklik: `visible()` artık `norm()` kullanıyor. QA (qa-guvenlik): run.sh'in 9 kombinasyonu Playwright Chromium ile (Edge yerine, 5 sn gerçek bekleme) koşuldu: **216 PASS, 0 FAIL** (önceki 215+1). JS hatası yok, güvenlik/KVKK bulgusu yok.

## Faaliyet doğrulama kuyruğu (js/dogrula.js, gelistirme/iterasyon-6 fe32bae) – yayın öncesi QA, 2026-11-28
**Otomatik (Edge headless, `sh tests/run.sh`):** 253 PASS, 0 FAIL, tüm dosyalarda `ERR: []` (t, r, k, c, p, d; ok + eski şema). İki ayrı boş klasörle tekrarlandı.

**Gerçek Supabase (qa-test, REST; şifre ortam değişkeninden, yazdırılmadı):** ekranın sorguları taklit edildi.
| Test | Sonuç |
|---|---|
| 3 "TEST QA faaliyet" (dogrulama_gerekli=true, aday notu, kurum_id null) + "TEST QA Kurum" ekle; olusturan = qa-test | GEÇTİ |
| Kuyruk sorgusu (`dogrulama_gerekli=eq.true`) 3 kayıt | GEÇTİ |
| Kurum ata: `.update().in('id',ids).is('kurum_id',null)` + not sonuna `[kurum onaylandı: …]` → 3 satır, değerler doğru | GEÇTİ |
| `.is('kurum_id',null)` koruması: kurumu dolu kayıtta ikinci atama 0 satır | GEÇTİ |
| Doğrulandı (false + iz) → 3 satır, kuyrukta 0 | GEÇTİ |
| Geri al (önceki değerler) → kurum_id null, gerekli true, ilk not | GEÇTİ |
| Anon PATCH | GEÇTİ (401) |
| Audit (`private.degisiklikler`, salt okuma): INSERT 3 faaliyet + 1 kurum, UPDATE'ler; `kim` = qa-test | GEÇTİ |
| Temizlik: 3 faaliyet + 1 kurum silindi, TEST QA sayısı 0 | GEÇTİ |
| Trello faaliyetlerine dokunulmadı | **KALDI (test betiği hatası, geri yüklendi)** |

**Olay (test kaynaklı, uygulama hatası değil):** PowerShell değişkenleri büyük/küçük harf duyarsız; betikteki `$Q` (GET sonucu) id filtresi `$q`'yu ezdi. İlk çalıştırmada PATCH URL'sinde geçerli tek filtre `kurum_id=is.null` kaldı ve qa-test, kurumu boş **835 gerçek Trello faaliyetine** `kurum_id=TEST QA Kurum` + not izi yazdı (önce: trello 1.436 / kurum dolu 601 / gerekli+kurum dolu 370 → sonra 1.436 / 1.436 / 1.061). Sonraki filtresiz PATCH'i pg_safeupdate ("UPDATE requires a WHERE clause") durdurdu.
Geri yükleme: audit'teki ilk `eski` değerlerden (kurum_id, dogrulama_gerekli, dogrulama_notu) REST ile, `kaynak=trello and kurum_id=TEST kurum` koruması ile 835/835 satır. Doğrulama: sayımlar önceki değerlere döndü (1.436 / 601 / 370 / gerekli 1.061); 835 kaydın `to_jsonb(satır)-updated_at` değeri audit `eski` ile birebir aynı (fark 0). **Kalan iz:** bu 835 kaydın `updated_at` alanı test zamanına değişti (touch tetikleyicisi; REST ile geri alınamaz) ve audit'te ~1.700 ek UPDATE satırı var. Ders: test betiklerinde filtre her istekte açıkça yazılmalı, yazmadan önce URL'de `id=in.(` doğrulanmalı.

**Sonuç: dogrula.js işlevleri GEÇTİ.** Veri bütünlüğü maddesi test betiği yüzünden KALDI, veri geri yüklendi (updated_at hariç).

## Iterasyon 6: B-106 Stok + yeni Pano yayın öncesi QA (2026-11-29, gelistirme/iterasyon-6, commit 31115ee, QA ajanı)
**Yöntem:** `sh tests/run.sh <boş klasör>` (Edge headless, mock). Yeni: `tests/s.js` (ok/old), `tests/mock.js`'e `stok_kalemleri`, `stok_hareketleri`, `stok_durum` (hareket toplamı) ve dizi insert desteği. Canlı test: qa-test hesabı ile REST (PowerShell); her UPDATE/DELETE `id=eq./id=in.` + yalnız bu testte oluşturulan id + önce SELECT sayımı + `Prefer: return=representation` sayım kontrolü (betik bir kez yabancı/çoklu filtreyi kendisi reddetti, yazma yapılmadı).

**Mock (300 PASS, 2 FAIL):** pano, k, c, p tamamı GEÇTİ. s.js: menüden Stok aç / ← Pano dön, özet (negatif, SKT ≤90 gün, kritik), giriş mevcut lot (büyük/küçük harf) ve yeni lot (kalem+SKT), kullanım, transfer çift satır aynı `transfer_id` tek insert, negatif stokta onay (iptal → yazılmaz), miktar 0 / >1e6 / aynı kaynak-hedef / kayıtsız lot reddi, sayım farkı, XSS, arama (lot, numara, sonuçsuz), eski şemada menüde Stok gizli: GEÇTİ.
| Test | Sonuç |
|---|---|
| Açılışta stok otomatik yükleniyor (ok ve old) | **KALDI**: `start()` `js/stok.js` yüklenmeden çalışınca `loadSk` hiç çağrılmıyor (SA=null, skRq=0). cihaz.js:145'teki `if(me.textContent)loadCh()` benzeri satır stok.js'de yok. Sonuç: Stok menüsü gizli kalır, realtime da `SA===null` ise atlar. Test, `loadSk()` elle çağrılarak devam ettirildi. |

**Canlı Supabase (qa-test):**
| Test | Sonuç |
|---|---|
| Faaliyet ekle → sorumlu Hakan → tamamla → takip kartı → geri al (durum/gerceklesen geri, takip kartı updated_at aynı → silindi) | GEÇTİ |
| Sil → geri al: aynı id ile insert izinli; olusturan, created_at, sorumlu, sonraki_adim, takip_tarihi korundu | GEÇTİ |
| Faaliyet ve stok hareketinde `olusturan` sahteciliği engelli (auth.uid) | GEÇTİ |
| TEST QA kalemi; aynı urun/numara/lot (lot küçük harf) → 409 | GEÇTİ |
| Giriş +10, transfer 3 (2 satır aynı transfer_id), kullanım 2 → `stok_durum` depo 7, Hakan 1 (ikinci koşuda kümülatif 14/2) | GEÇTİ |
| CHECK: kullanımda + miktar (23514), giriş+transfer_id, geçersiz kişi → 400 | GEÇTİ |
| Anon okuma (3 kaynak) ve yazma → 401 | GEÇTİ |
| `stok_hareketleri` UPDATE/DELETE: 200, 0 satır (politika yok, değer değişmedi) | GEÇTİ |
| Hareketi olan kalem silinemez (23503, FK restrict) | GEÇTİ |
| Temizlik: TEST QA faaliyetleri silindi (0 kaldı) | GEÇTİ |
| Temizlik: TEST QA stok kalemi + 10 hareketi | **SİLİNEMEDİ** (tasarım gereği). Net stok sayım hareketiyle 0'a çekildi; kalem özet tablosunda "TEST QA 99" olarak görünür. Silme postgres yetkisi ister (orkestratör). |
| Önce/sonra: Trello ilk-INSERT eşleşmesi 1436 → 1436, faaliyet 1436 → 1436, faaliyet id+durum+sorumlu md5 aynı, isler/kurumlar aynı | GEÇTİ |

Not: ilk canlı koşudaki 3 FAIL test betiği hatasıydı (PowerShell dizi açma); düzeltilip tekrarlandı, uygulama kaynaklı değil. Gerçek tarayıcıda (CDN, canlı oturum) yükleme yarışı **test edilmedi**.

**Sonuç: KALDI** (stok otomatik yükleme hatası düzeltilmeden yayın önerilmez). Diğer tüm stok ve pano akışları GEÇTİ.

## Iterasyon 6: harita yakınlaştırma + hastane kartı, cihaz sadeleştirme / + Cihaz ekle / Kaldır-Geri al QA (2026-11-29, gelistirme/iterasyon-6, commit 3691ff8, QA ajanı)
**Yöntem:** `timeout 900 sh tests/run.sh <boş klasör>` (Edge headless, mock). Canlı: qa-test ile REST (PowerShell). Her UPDATE/DELETE `id=eq.`/`id=in.(` + yalnız bu testte oluşan id (betik dışı id'yi reddeden koruma) + yazmadan önce aynı filtreyle SELECT sayımı + `Prefer: return=representation` sayım kontrolü. Önce/sonra özet `supabase db query --remote --read-only`.

**Mock: 353 PASS, 0 FAIL** (12 bölüm: pano 93/4, k 61/4, c 64/4, p 39/3, s 42/5, h 28/6; ok/old). Konsol hatası yok.

**Canlı Supabase (qa-test):**
| Test | Sonuç |
|---|---|
| Cihaz ekle (TEST QA Cihaz, monitor, TESTQA-1) → 201, `olusturan` = qa-test | GEÇTİ |
| 2 parça `ust_id` ile (tek dizi insert) | GEÇTİ |
| Set durumu `.in(id 3'lü)` → 200, tam 3 satır `demoda`; hareket kaydı oluştu | GEÇTİ |
| Kaldır: önce parçalar sonra monitör, `id=eq.` → her biri 1 satır; hareketler cascade ile silindi | GEÇTİ |
| Geri al: aynı id ve tüm sütunlarla (id, created_at, updated_at, olusturan, ust_id) insert → 201, reddedilen sütun yok; id/created_at/olusturan/ust_id/durum/seri/lot 3/3 aynı | GEÇTİ |
| `olusturan` sahteciliği: başka uuid gönderildi → kabul edilmedi (auth.uid yazıldı) | GEÇTİ |
| `created_at` istemciden yazılabiliyor (2020-01-01 kabul edildi) | Bilgi (geri al için gerekli; düşük risk) |
| Anon okuma → 401 | GEÇTİ |
| Temizlik: TEST QA 4 satır silindi, kalan 0 | GEÇTİ |
| Önce/sonra: cihazlar 421 → 421, md5(id‖durum‖kurum_id‖ust_id) `1921f1d1…` aynı, son 1 saatte güncellenen gerçek cihaz 0; cihaz_hareketleri 421 → 421; faaliyetler 1.387 (trello 1.387) → aynı, md5(id‖durum‖sorumlu) aynı | GEÇTİ |

Not: ilk iki koşu test betiği hatasıyla durdu (dizi insert'te farklı anahtarlar → 400; PS5 `ConvertFrom-Json` dizi açma → sayım 1). SELECT-sayım koruması her ikisinde yazmayı durdurdu; oluşan 1 + 3 TEST QA satırı (olusturan=qa-test doğrulanarak) id ile silindi. Gerçek veriye yazma olmadı.

**Harita ekran görüntüsü (mock, Ankara zoom + Ankara Şehir pin → kart):**
- Masaüstü 1366: il yakın, pinler etiketli, seçili pin yeşil, aday/ikincil pin soluk; sağda kart: özet, "Bu kurumdaki cihazlar", bölüm → kişi → faaliyet grupları, aday "doğrulanmadı" soluk, XSS metin olarak. İyi.
- Dar: Edge headless pencereyi en az ~492 px yapıyor (375 istendi; innerWidth 492, scrollWidth 477 = clientWidth, taşma yok). Kart alttan panel olarak açılıyor. **Gerçek 375 px genişlik test edilmedi**; görüntüdeki sağ kırpılma araç kaynaklı.
- Kozmetik: cihaz satırında sonda fazladan " · " (`js/cihaz.js:52`, `s.h.urun+' · '+cBas(s)+' · '`).

**Sonuç: GEÇTİ** (kozmetik 1 bulgu, yayına engel değil).

## B-214 cihaz arşivi canlı veritabanı testi (2026-11-29, gelistirme/iterasyon-6, commit 44af979, QA ajanı) – GEÇTİ
- Yöntem: qa-test hesabıyla PostgREST (PowerShell); her PATCH/DELETE `id=in.(3 TEST id)` + önce SELECT (3 satır) + `Prefer: return=representation` sayım kontrolü. Okumalar CLI `--read-only`.
- Ekle: TEST QA monitör + 2 parça (ust_id=monitör) → 3 "ilk kayıt" hareketi.
- `arsiv_tarihi=now` → 3 satır güncellendi; 3 "Listeden kaldırıldı" hareketi; `arsiv_tarihi=is.null` sorgusunda 0 görünüyor.
- `arsiv_tarihi=not.is.null` (supabase-js `.not('arsiv_tarihi','is',null)`) PostgREST'te çalışıyor: tam 3 satır (yalnız TEST kayıtları).
- Geri al (`null`) → 3 satır; 3 "Geri alındı" hareketi; aktif sorguda yeniden 3; not.is.null 0.
- Temizlik: DELETE 3 satır, kalan 0, hareketler cascade ile 0. Metinler `private.degisiklikler` üzerinden doğrulandı (PS5 yanıtı UTF-8 çözmediği için).
- Gerçek veri: 421 cihaz, 0 arşivli; md5(id||durum||kurum_id||arsiv_tarihi) önce/sonra aynı (ddb061a5…).
- Not: ilk betik denemesinde PS5 dizi yanıtını tek nesne saydı ve durdu (yazma yok, yalnız insert); aynı 3 TEST kaydıyla devam edildi.
- `tests/run.sh` (Edge headless, 16 grup): 449 PASS, 0 FAIL, çıkış 0.

## B-205 fırsat alanları canlı veritabanı testi (2026-11-29, gelistirme/iterasyon-6, commit 528a6c6, QA ajanı) – GEÇTİ
- `tests/run.sh` (Edge headless, 20 grup ok+old): 564 PASS, 0 FAIL, 20/20 grup sonuç döktü, konsol hatası yok, çıkış 0.
- Gerçek Supabase, qa-test hesabı, yalnız kendi `TEST QA faaliyet` kaydı; tüm PATCH/DELETE `id=eq.<kendi id>`, önce aynı filtreyle SELECT (1 satır), `Prefer: return=representation`, dönen 1 satır.
- `firsat_asama='teklif'`, `tahmini_tutar=250000.50`, `teklif_tarihi=2026-12-05` → 200. `tahmini_tutar` ham JSON'da **number** (`250000.50`, tırnaksız; PostgREST numeric ölçeğini korur).
- Geçersiz aşama `xyz` → 400/23514 `faaliyetler_firsat_asama_chk`; `-1` → 23514 `faaliyetler_tahmini_tutar_chk`; rakip 201 karakter → 23514 `faaliyetler_rakip_len_chk`; 200 karakter → kabul.
- `kaybedildi` + `kayip_nedeni` → 200; beş alan `null`'a dönüş → 200, hepsi null.
- Temizlik: DELETE 1 satır, kalan 0 (iki çalıştırma, iki kayıt; ikisi de silindi).
- Gerçek veri: önce/sonra 1.387 faaliyet, fırsat alanı dolu 0, TEST önekli 0, md5(id||durum||coalesce(kurum_id)) aynı (f4a93b2e…).
- Not: ilk betik PS5 tek elemanlı dizi açması yüzünden insert sonrası durdu (yazma yok); kayıt `ozet=eq.` ile bulunup aynı id ile devam edildi. PS5'te 400 gövdesi `ErrorDetails`'ta boş; yanıt akışından okundu.

## Tur 2 (çok satır toplu ekle/geri al, çift kayıt "onun kaydına ekle") canlı veritabanı testi (2026-11-30, gelistirme/iterasyon-6, commit f84be23, QA ajanı) – GEÇTİ
- `tests/run.sh` (Edge headless, ok+old): 668 PASS, 0 FAIL, çıkış 0; `ok y.js` dahil tüm gruplar sonuç döktü (boş çıktı yok, tekrar gerekmedi). Ekran görüntüleri t2_ml/t2_cf masaüstü+375 üretildi (görsel inceleme yapılmadı).
- Gerçek Supabase, qa-test hesabı (PS5 PostgREST, yanıt UTF-8 çözüldü, diziler `@()` ile açıldı); her DELETE/PATCH yalnız kendi id'leri, önce aynı filtreyle SELECT, `Prefer: return=representation` sayım kontrolü.
- a) Dizi insert 3 × `TEST QA coklu N` (kurumsuz) → 3 satır, kurum_id null, olusturan=qa-test. `DELETE id=in.(3 id)` → tam 3 satır, kalan 0.
- b) `TEST QA hedef` (sorumlu Hakan, Etlik Şehir, gerceklesti) → qa-test `PATCH id=eq.` notlar `"Birlikte: Tuna\n[+Tuna: test]"` → izinli, 1 satır, metin birebir, olusturan/sorumlu/durum değişmedi, updated_at güncellendi. `olusturan` sahte uuid PATCH → kabul edilmedi (eski değer korundu). Silindi (1 satır).
- Anon okuma → 401.
- Gerçek veri önce/sonra: 1.387 faaliyet, TEST QA 0, md5(id‖durum‖notlar‖kurum_id order by id) `414dc20a…` aynı, son 1 saatte güncellenen gerçek kayıt 0.
- Bilgi: RLS izin listesindeki herkesin başkasının faaliyetinin notlar (ve diğer) alanını güncellemesine izin veriyor (tasarım gereği; "onun kaydına ekle" buna dayanıyor). Değişiklik izi `private.degisiklikler` ile tutuluyor (bu turda doğrulanmadı).

## Tur 3 (faaliyetler.ekip, migration 016) canlı veritabanı testi (2026-11-30, gelistirme/iterasyon-6, commit 071db2c, QA ajanı) – GEÇTİ
- `tests/run.sh` (Edge headless) iki temiz koşu: her biri 796 PASS, 0 FAIL, çıkış 0; 28 grubun hiçbirinde PASS sayısı 0 değil (awk ile `== ` başlığına göre sayıldı, iki koşu birebir aynı). Not: ilk iki koşu, yanlışlıkla eşzamanlı başlayan ikinci bir koşuyla aynı Edge profil klasörünü paylaştı; bazı gruplar boş çıktı verdi. Bu koşular geçersiz sayıldı ve yeni klasörlerde tekrarlandı. Ekran görüntüleri üretildi ama görsel olarak incelenmedi.
- Gerçek Supabase, qa-test hesabı (PS5 Invoke-WebRequest, ham yanıt UTF-8 çözüldü, updated_at regex ile ham metinden alındı). Her PATCH/DELETE yalnızca `id=eq.<kendi id>` filtresiyle yapıldı; yazmadan önce aynı filtreyle SELECT çalıştırıldı (1 satır), `Prefer: return=representation` ile satır sayısı denetlendi.
- `TEST QA ekip` (sorumlu Hakan) eklendi: 201, 1 satır. `PATCH id=eq&updated_at=eq.<eski>` ile ekip=['Tuna'] ve notlar yazıldı: 1 satır, ekip `["Tuna"]`, not metni doğru, updated_at ilerledi. Aynı eski updated_at ile tekrar: 200, 0 satır (`[]`), son durumda bayat not yok. ekip=['Ahmet']: 400 / 23514. Kayıt silindi (1 satır), sonra kalan 0.
- Bulgu (düşük): ekip=['Tuna','Tuna'] KABUL EDİLİYOR (200, `["Tuna","Tuna"]`), çünkü `<@` kontrolü tekrarı engellemiyor. ekip=['Hakan'] de kabul ediliyor; bu, kaydın sorumlusuyla aynı kişi demek. İstemci tarafında tekilleştirme ve sorumluyu ekipten çıkarma yoksa raporlarda çift sayım olabilir (istemci davranışı bu turda doğrulanmadı).
- Bilgi: ilk canlı koşuda betiğin sayaç hatası vardı (PS5'te `@("[]"|ConvertFrom-Json).Count` = 1); bayat PATCH ve kalan satır sayısı yanlış 1 göründü. Sayaç düzeltildi, test baştan tekrarlandı. İlk koşunun kaydı da silinmişti (TEST QA = 0).
- Gerçek veri önce/sonra: 1.387 faaliyet, TEST QA 0, md5(id‖durum‖notlar‖ekip order by id) `ac33d240…` aynı, son 1 saatte güncellenen gerçek kayıt 0.

## Tur 4 (migration 018 cihaz sorumlu hareketi + erteleme koşullu yazma) testi (2026-11-30, gelistirme/iterasyon-6, commit ddc1eb5, QA ajanı) – GEÇTİ
- `sh tests/run.sh`: 30 grup (15 ok + 15 old), 0 FAIL, 18 `errors: []`. ok: pano 97, c 78, y 78, t3 77, k 61, fs 61, t4 61, p 40, s 42, o 39, t2 35, h 33, t1 33, u 23, w 9; old: t3 29, t4 21, u 11, w 9, y 7, h 6, fs 5, s 5, diğerleri 3-4. 7 mobil ekran görüntüsü üretildi.
- Bilgi (kararsızlık): bir tam koşuda `ok y.js` hiç #RES vermedi (0 PASS, FAIL de yok); aynı sayfa tek başına 15000 ve 40000 ms bütçeyle iki kez 78 PASS verdi. Zamanlamadan kaynaklı geçici bir aksaklık; run.sh'nin boş #RES'i hata saymaması bu durumu gizleyebilir.
- Gerçek Supabase, qa-test (PS5, ham yanıt UTF-8, updated_at ham metinden regex ile alındı, PATCH/DELETE yalnızca `id=eq.<kendi id>`, `Prefer: return=representation`, satır sayısı kontrol edildi):
  - (a) `TEST QA cihaz 018` (Hakan) eklendi, `PATCH id=eq` sorumlu=Tuna: 1 satır. CLI read-only sorgusu: 2 hareket var, `ilk kayıt` ve `Sorumlu: Hakan → Tuna` (metin tam eşleşti), eski_sorumlu=Hakan, yeni_sorumlu=Tuna. Silindi, hareketler cascade ile gitti.
  - (b) `TEST QA erteleme 018` (planlandi, 10.12.2026) eklendi. `PATCH id=eq&updated_at=eq.<eski>` ile planlanan_tarih 17.12.2026 ve notlara `[ertelendi: 10.12.2026→17.12.2026, Tuna] …` yazıldı: 1 satır, updated_at ilerledi. Aynı eski updated_at ile ikinci PATCH: `[]`, yani 0 satır. Silindi.
  - Not: betik BOM'suz olduğu için PS5 `→` karakterini bozdu (test kaynaklı, uygulama değil; DB'deki tetikleyici metni CLI'de doğru).
  - Bir tekrar sırasında sed hatası yüzünden betiğin tamamı çalıştı. Fazladan TEST QA cihaz ve faaliyet oluşup kendi id'leriyle silindi. Gerçek veriye etki yok.
- Gerçek veri önce/sonra: 421 cihaz, md5 `363865b3…` aynı; 1.387 faaliyet, md5 `64905b9b…` aynı (tüm satır `t::text`, order by id); gerçek cihaz hareketi 773 aynı; TEST QA kalan 0.

## Tur 5 (fırsat tutarı, stok birimi/kullanım, faaliyet cihaz_id) canlı veritabanı + kod taraması (2026-11-30, gelistirme/iterasyon-6, HEAD 866fbb1, QA ajanı) – GEÇTİ
- Yöntem: qa-test, REST (PS5, hata gövdesi yanıt akışından okunup `code` ayrıştırıldı), yalnız `TEST QA` önekli kendi satırları; DELETE `id=eq.<kendi id>&<alan>=like.TEST QA*`, önce aynı filtreyle SELECT (=1), `Prefer: return=representation`, dönen satır sayısı kontrol edildi. Mock paketi (`tests/run.sh`) bu turda çalıştırılmadı: **test edilmedi** (başka ajan test ekliyor).
- (1) faaliyetler `firsat_asama='teklif'`, `tahmini_tutar=250000.50`: 201, değerler aynen döndü. `firsat_asama='bitti'`: 400/23514. `tahmini_tutar=-1`: 400/23514. GEÇTİ.
- (2) stok_kalemleri `birim='kutu'`: 201, birim=kutu. `birim='litre'`: 400/23514. GEÇTİ.
- (3) stok_hareketleri: hareket silme politikası yok ve kalem FK `on delete restrict` olduğundan kalıcı satır bırakmamak için var olmayan `kalem_id` kullanıldı (CHECK, FK'dan önce çalışır). `tur=kullanim, miktar=-2`: 409/23503 (RLS ve işaret CHECK'i geçti, yalnız FK reddetti). `miktar=+2`: 400/23514. anon insert/select (hareket, kalem): 401/42501. pg_policies: yalnız `izinli okur` (SELECT) ve `izinli ekler` (INSERT), ikisi de `authenticated` + `izinli_mi()`. İzin listesinde olmayan girişli hesapla canlı deneme: **test edilmedi** (böyle bir test hesabı yok; politika tanımından çıkarım).
- (4) `TEST QA cihaz 019` + faaliyet `cihaz_id=<o>`: 201, cihaz_id eşleşti. Olmayan cihaz_id: 409 (FK). GEÇTİ.
- Temizlik: 2 faaliyet, 1 stok kalemi, 1 cihaz (hareketleri cascade) silindi, her biri 1 satır. Kalan TEST QA: faaliyetler 0, stok_kalemleri 0, cihazlar 0. Reddedilen insert'ler satır bırakmadı.
- Gerçek veri önce/sonra (CLI salt okuma, `t::text` md5, order by id): faaliyet 1.387 (`f4aa4070…`), cihaz 421 (`430c8279…`), stok kalemi 0, stok hareketi 0; önce/sonra birebir aynı.
- (5) Kod taraması (`git diff 40fdb07~1 -- js`, eklenen innerHTML/insertAdjacentHTML/outerHTML ve şablonlar): kullanıcı/DB kaynaklı tüm değerler `esc()`'li (hoca listesi harita.js, yCi seçici, stok özeti/lot/hareket satırları, rapor Ertelenen/Yapılmadı `rpTd` içinde esc). Esc'siz kalanlar sabit (FAS, SBR, SKI anahtarları) ya da sayısal (`sk.n` regex `\d{1,4}`'ten `+` ile sayıya çevrilir, `>0` kontrolü var; `tp`, `n` hesaplanan sayılar). `textContent`/`confirm`/`tost` metinleri HTML değil. Bulgu yok.
- KVKK: yeni alanlar `firsat_asama` (enum), `tahmini_tutar` (numeric), `birim` (enum), `cihaz_id` (FK) kişisel/sağlık verisi tutmaz. Hoca listesi mevcut `kisiler` verisini gösterir (yeni toplama yok). Rapordaki "Erteleyen" notlardaki ekip adından okunur. Stok önerisi faaliyet metninden yalnız sayı+birim çıkarır, hasta bilgisi kopyalamaz. Bilinen açık: silinen TEST satırları `private.degisiklikler`'de iz bırakır (beklenen, önceki bulgu).

## Tur 6 (plan tamamla, iptal, stok "bilinmiyor" lotu, KVKK kvH) canlı veritabanı + kod taraması (2026-11-30, gelistirme/iterasyon-6, HEAD 68643db, QA ajanı) – GEÇTİ
- Yöntem: qa-test, REST (PS5, ham yanıt UTF-8, updated_at ham metinden regex ile alındı ve URL kodlandı). Yalnız `TEST QA` önekli kendi satırları kullanıldı. Her PATCH/DELETE `id=eq.<kendi id>` ile yapıldı; DELETE'e ayrıca `ozet/urun=like.TEST QA*` eklendi. Önce aynı filtreyle SELECT (=1), `Prefer: return=representation`, dönen satır sayısı kontrol edildi. Mock paketi (`tests/run.sh`) bu turda çalıştırılmadı: **test edilmedi**.
- (1) Plan tamamla (`kyErK` tm dalı, js/kayit.js:163-167 karşılığı): `TEST QA tamamla 6` (planlandi, teklif) → `PATCH id=eq&updated_at=eq.<eski>` ile durum=gerceklesti, gerceklesen_tarih, notlar `[tamamlandı: …]`, sonraki_adim, takip_tarihi yazıldı: 1 satır, değerler aynen döndü, firsat_asama=teklif korundu, updated_at ilerledi. Aynı eski updated_at ile ikinci PATCH: 200, 0 satır; son sonraki_adim değişmedi. GEÇTİ.
- (2) İptal: `TEST QA iptal 6` (teklif, 1000) → koşullu `PATCH {durum:iptal, notlar}`: 1 satır, firsat_asama=teklif ve tahmini_tutar=1000 değişmedi. Kodda da iptal dalı firsat/tutar/cihaz yazmıyor (`if(!ip)`), tamamla ek alanları yalnız `tm` dalında. GEÇTİ.
- (3) stok_kalemleri `lot='bilinmiyor'` (urun `TEST QA urun 6`): 201. Aynı ürün için `lot='Bilinmiyor'`: 409 (tekil indeks `lower(lot)`), yani lotsuz girişler tek kalemde toplanıyor. Kalemin hareketi yoktu, `izinli siler` politikasıyla silindi (1 satır). Kalıcı iz yok (yalnız `private.degisiklikler` kaydı, beklenen).
- Temizlik: 2 faaliyet + 1 stok kalemi silindi (her biri 1 satır). Kalan TEST QA: faaliyet 0, stok kalemi 0.
- Gerçek veri önce/sonra (CLI `--read-only`, `t::text` md5 order by id): faaliyet 1.387 `42523136…` aynı; stok kalemi 0, hareket 0 (toplam 0); son 1 saatte güncellenen gerçek faaliyet 0.
- (4) Kod taraması (`git diff d99bf05 HEAD -- js`): yeni innerHTML'lerde DB/kullanıcı kaynaklı değerler `esc()`'li (skLot datalist, yskK lot seçici, rapor ürün satırı `x.a`, rpPl). Esc'siz olanlar sabit metin (`kyXw()` sabit etiketler, RUE, SLB) ya da sayı (`x.n`, `x.s`, `sk.n`, rpBx sayıları). yErT/yErr/skMs `textContent`. CSV satırları HTML değil. Bulgu yok.
- KVKK `kvH`/`kvHa` (js/kayit.js:18-27), yalnız kod okuması (çalıştırılmadı):
  - Doğru yakalar (çıkarım): "hasta Ali", "Ali hasta", "hastası Ayşe'ye", "HASTA ALİ" (büyük harf: R/R2 yakalamaz ama KVN dışında kalan "hasta" uyarır), "hasta adı", küçük harfli ad ("hasta ali 3 LMA kullanıldı" KVN kalıbına uymaz → uyarır). TC/telefon/yatak/protokol kuralları değişmedi.
  - İstisna dar: yalnız "(sayı) hasta(da/ya…) (sayı) ürün … kullanıldı/takıldı/verildi" ve "sayı ürün hastada kullanıldı" kalıbı.
  - Düşük bulgu (kaçak): istisna kalıbından sonra "hasta" kelimesine bitişik olmayan ad uyarı vermez. Ör. "3 LMA hastada kullanıldı Ayşe Yılmaz" ve "hastada 3 LMA kullanıldı, Ali Bey": R (ad hasta'dan hemen sonra gelmeli) ve R2 (ad hasta'dan hemen önce gelmeli) yakalamaz, cümlede kalan "hasta" yok. Uyarı confirm olduğu için zaten engel değil; risk düşük.
  - Bilgi (yanlış pozitif): cümle başındaki büyük harfli sözcük + hasta ("Bugün hasta…", "Yoğun hasta…") R2 ile uyarır (kvKw yalnız ürün/il/kurum adını muaf tutar). Muhafazakâr, kabul edilebilir.

## Tur 7 (çoklu hoca, faaliyet_kisileri upsert, ek kişiler) canlı veritabanı + kod taraması (2026-11-30, gelistirme/iterasyon-6, HEAD fa87f9b, QA ajanı) – GEÇTİ
- Yöntem: qa-test, REST (PS5, ham yanıt UTF-8, hata gövdesi `ErrorDetails`/yanıt akışından). Yalnız `TEST QA` önekli kendi satırları; her DELETE `id=eq.<kendi id>&ad/ozet=like.TEST QA*` (faaliyet_kisileri: `id=in.(kendi 2 id)&faaliyet_id=eq.<kendi>`), önce aynı filtreyle SELECT (beklenen sayı), `Prefer: return=representation`. Mock paketi (`tests/run.sh`, t7.js dahil) bu turda çalıştırılmadı: **test edilmedi**.
- Kurulum: 2 TEST QA kurum (A, B; ayrı kök), A'da 2 kişi, B'de 1 kişi, A'ya bağlı faaliyet (ana kişi = kişi 1): hepsi 201.
- Upsert `faaliyet_kisileri?on_conflict=faaliyet_id,kisi_id` + `Prefer: resolution=ignore-duplicates`, 2 satır: 1. çağrı 201, 2 satır döndü; 2. çağrı 201, `[]` (hata yok), tablo sayısı 2 → 2 değişmedi. GEÇTİ.
- B kurumundaki kişiyi A faaliyetine ekleme: düz insert 400/P0001 "Kişi bu kuruma ait değil"; upsert yolu da 400/P0001; satır kalmadı (0). Faaliyetin kendisine yabancı `kisi_id`: 400. GEÇTİ.
- Anon `faaliyet_kisileri` GET ve POST: 401/42501. GEÇTİ.
- Temizlik: faaliyet_kisileri 2, faaliyet 1+1, kişi 3+1, kurum 2+2 silindi (her DELETE beklenen sayıda). Kalan TEST QA 0.
- Gerçek veri önce/sonra (CLI `--read-only`, `t::text` md5 order by id): faaliyet 1.387 `64905b9b…`, kurum 33 `e203c8a8…`, kişi 69 `8e8c01c5…`, faaliyet_kisileri 0; birebir aynı.
- Kod taraması (`git diff 547bac8 HEAD -- js`): yeni innerHTML'lerde (kyCip, kyEkC, pdKiEk) kişi/kurum adları `esc()`'li; `fkM` textContent. Bilgi (çok düşük): kyCip'te `data-${f}="${i}"` esc'siz; `i` DB uuid'i (istemci girdisi değil), `data-kie` ise esc'li — tutarlılık için esc önerilir.
- KVKK: yeni toplama yok; faaliyet_kisileri yalnız mevcut kisiler'e bağ (id). Silinen TEST satırları `private.degisiklikler`'de iz bırakır (beklenen).

## Tur 8 (kyFkS sayacı, plan iptal koşullu yazma, stok iade) canlı veritabanı + kod taraması (2026-11-30, gelistirme/iterasyon-6, HEAD 44568b8, QA ajanı) – GEÇTİ
- Yöntem: qa-test, REST (PS5). Yalnız `TEST QA` önekli kendi satırları; DELETE `id=eq.<kendi id>&ad/ozet=like.TEST QA*` (faaliyet_kisileri `id=in.(kendi 3 id)&faaliyet_id=eq.<kendi>`), önce aynı filtreyle SELECT, `Prefer: return=representation`. Mock paketi (`tests/run.sh`, t8.js) bu turda çalıştırılmadı: **test edilmedi**.
- Kurulum: 1 kurum, 4 kişi, planlandi faaliyet (ana kişi = kişi 1): hepsi 201.
- faaliyet_kisileri upsert (`on_conflict=faaliyet_id,kisi_id`, `resolution=ignore-duplicates`, `select=id`): 1. çağrı [k2,k3] 201, 2 satır; 2. çağrı [k3 tekrar, k4 yeni] 201, **yalnız 1 satır** (yeni olan); tabloda 3. kyFkY'nin `data.length` = gerçekten eklenen sayısı dayanağı doğrulandı. GEÇTİ.
- Plan iptal PATCH `id=eq&updated_at=eq.<eski>` {durum:iptal, notlar}: 1. 200/1 satır; aynı eski updated_at ile 2. PATCH 200/0 satır (koşullu yazma eşzamanlı değişikliği ezmiyor; kod bu durumda "Güncellenemedi" döner); sonuç durum=iptal, not yazıldı, updated_at değişti. GEÇTİ.
- stok_hareketleri `tur='iade'` (gerçek yazma YAPILMADI): olmayan kalem_id + miktar 1 → 409/23503 (FK; yani tür/işaret check geçti); miktar -1 → 400/23514 `stok_hareketleri_isaret_chk`; miktar 0 → 400/23514; anon → 401/42501. Hiç satır oluşmadı. GEÇTİ.
- Olay (betik hatası, düzeltildi): kurulum satırı kopyalanırken önceki turun "TEST QA kurum A t7" oluşturma satırı da çalıştı → 1 fazladan TEST kurum; ayrıca temizlik döngüsünde PowerShell dizi düzleşmesi `STOP` ile güvenli durdu (hiçbir şey silinmedi). Her iki durum id=eq + TEST QA filtreli, önce SELECT'li ayrı betikle temizlendi. Gerçek veriye dokunulmadı.
- Temizlik: faaliyet_kisileri 3, faaliyet 1, kişi 4, kurum 1+1 silindi (her biri beklenen sayıda). Kalan TEST QA: kurum/kişi/faaliyet/stok_hareketleri 0; faaliyet_kisileri toplam 0.
- Gerçek veri önce/sonra (CLI `--read-only`, `x::text` md5 order by id): faaliyet 1.387 `f4aa4070…`, kurum 33 `32e1a742…`, kişi 69 `cbc317f7…`, faaliyet_kisileri 0, stok_hareketleri 0, stok_kalemleri 0; birebir aynı.
- Kod taraması (`git diff fa87f9b HEAD -- js`): yeni innerHTML'ler (kyEkC çip/title, mlr satırı `+ek:` pill'leri `esc(x)`, "Bu planı tamamla" etiketi `esc(mlPo(..))`) esc'li; `data-mtp="${i}"` sayı indeksi. Hatırlatma/uyarı ve iade metinleri `textContent`. Bulgu yok.
- KVKK: yeni toplama yok. "Birlikte yapıldı" notu ve iade notu ham metni plan notlarına kopyalar (kvOk tek kart yolunda var; toplu yolda satır metinleri kayıt öncesi aynı denetimden geçiyor mu **doğrulanmadı**).

## Tur 9 (B-201 çevrimdışı kuyruk) canlı veritabanı + kod taraması (2026-11-30, gelistirme/iterasyon-6, HEAD 4242d34, QA ajanı) – GEÇTİ (1 madde test edilmedi)
Yöntem: PowerShell REST, qa-test hesabı, yalnız `TEST QA` önekli satır; silme `id=eq.` + önce SELECT (1 satır) + `return=representation`.
| Test | Sonuç |
|---|---|
| İstemci uuid'li insert → 201, 1 satır | GEÇTİ |
| Aynı id ikinci insert → 409, `code:"23505"`, message `duplicate key value violates unique constraint "faaliyetler_pkey"` (kodun `/faaliyetler_pkey/` regex'i message üzerinden eşleşiyor) | GEÇTİ |
| İmzası bozuk JWT → 401 `PGRST301` ("No suitable key or wrong key type"); exp geçmişe çekilmiş (imza geçersiz) JWT → aynı; satır oluşmadı | GEÇTİ (kyKal listesinde yok → geçici, öğe kalır) |
| Biçimsiz JWT (`abc.def.ghi`) → 401, gövde boş (error.code yok → geçici/break) | GEÇTİ |
| İmzası geçerli ama süresi dolmuş JWT | TEST EDİLMEDİ (imzalama anahtarı yok; beklenen 401 PGRST303/PGRST301) |
| js/kayit.js kuyruk listesi/uyarı (kyQD) yalnız textContent; innerHTML kullanan satırlarda kullanıcı verisi esc() ile | GEÇTİ |
| localStorage `vbKuyruk`: tam faaliyet satırı (ozet, notlar, ham_metin, kurum/kişi id), ek kişi id'leri, zaman, kullanıcı adı, hata metni; SECURITY.md:31 KVKK notu mevcut | GEÇTİ |
| Temizlik: kalan TEST QA = 0; gerçek veri (TEST QA hariç, ilk 1000 satır, id+updated_at+ozet+durum) md5 önce = sonra | GEÇTİ (not: REST 1000 satır sınırı, sayım 1000'de kesiliyor) |

## Tur 10 (soğuk çevrimdışı açılış, REST zaman aşımı, taslak, kuyruk kartları, ek kişi çıkarma) canlı veritabanı + kod taraması (2026-11-30, gelistirme/iterasyon-6, HEAD 0ca586d, QA ajanı) – GEÇTİ
Yöntem: PowerShell REST, qa-test hesabı, yalnız `TEST QA` önekli kendi satırları (istemci uuid ile oluşturuldu); silme `id=eq.<kendi>&ad/ozet=like.TEST QA*` (faaliyet_kisileri `faaliyet_id=eq&kisi_id=eq` kendi id'leri), önce aynı filtreyle SELECT, `Prefer: return=representation`.
| Test | Sonuç |
|---|---|
| Kurulum: kurum, kişi, faaliyet, faaliyet_kisileri → hepsi 201 | GEÇTİ |
| faaliyet_kisileri anon DELETE `?faaliyet_id=eq.X&kisi_id=eq.Y` → 401 `42501` permission denied; satır yerinde kaldı | GEÇTİ |
| Aynı filtreyle girişli DELETE → 200, temsil gövdesinde silinen satır; sonra tabloda 0 (CLI ile doğrulandı) | GEÇTİ |
| Toplu insert (2 satır, farklı istemci uuid) → 201; aynı gövdeyle tekrar → 409 `23505` `faaliyetler_pkey` (tüm istek reddedildi, yeni satır yok) | GEÇTİ |
| Mock paketi `tests/run.sh` (t10a/t10b dahil): 1217 PASS, 0 FAIL, tüm sayfalarda `errors: []` | GEÇTİ |
| Kod taraması (`git diff 18b9ed3 HEAD`): yeni innerHTML'ler (pano kuyruk kartı, ek kişi çipleri, rapor uyarısı) `esc()`'li ya da yalnız sayı; kayit.js kuyruk listesi textContent | GEÇTİ |
| Depolama: localStorage `vbKuyruk`, `vbOn_<kullanıcı>` (KU/KI tam satırlar, 7 gün), `vbSkL`, `vbMl`, `yoF`, `oGz`; sessionStorage `vbTaslak`. Çıkışta (#out yakalama + SIGNED_OUT) `vbOn_*` ve `vbTaslak` siliniyor; girişte süresi dolan/başka kullanıcıya ait `vbOn_*` siliniyor | GEÇTİ (kod okuması; tarayıcıda çıkış akışı canlıda test edilmedi) |
- Not (betik): PS5 `@(ConvertFrom-Json)` dizi sarma nedeniyle betikteki satır sayaçları güvenilir değildi (0 ve 2 satırı 1 gösterdi); bu yüzden sayımlar CLI `--read-only` SQL ile doğrulandı. Yazma yalnız `id=eq` filtreli kendi satırlarına yapıldı.
- Temizlik: kalan TEST QA kurum/kişi/faaliyet 0, faaliyet_kisileri toplam 0.
- Gerçek veri önce/sonra (CLI `--read-only`, `x::text` md5 order by id, TEST QA hariç): faaliyetler 1.387 `f4aa4070…`, kurumlar 33 `32e1a742…`, kişiler 69 `cbc317f7…`, faaliyet_kisileri 0; birebir aynı.
- Açık (düşük): `vbKuyruk` çıkışta kullanıcı "sil" demezse cihazda kalır (tasarım gereği, 7 gün); `vbSkL`/`vbMl`/`yoF`/`oGz` çıkışta silinmez (kişisel veri değil: ürün/lot, tercih, filtre, gizlenen kurum id'leri).

## Tur 11 (kuyrukta stok önerisi vbStok, 23503 mesajı, güvenli çıkış sorusu, kyCP) canlı veritabanı + kod taraması (2026-11-30, gelistirme/iterasyon-6, HEAD 375761c, QA ajanı) – GEÇTİ
| Test | Sonuç |
|---|---|
| Mock paketi `tests/run.sh` (t11.js dahil): 1290 PASS, 0 FAIL, 34 sayfanın hepsinde `errors: []`, çıkış kodu 0 | GEÇTİ |
| Gerçek DB: qa-test ile `faaliyetler` insert, istemci uuid + rastgele (olmayan) `kurum_id`, ozet `TEST QA t11…` → 409 `{"code":"23503","message":"…violates foreign key constraint \"faaliyetler_kurum_id_fkey\""}`. Kod (js/kayit.js:416 `kyKal` listesinde 23503 → kalıcı; :429 `er.code==='23503'` → "Kurum/kişi artık yok…") bu kodla eşleşir | GEÇTİ |
| Satır oluşmadı: aynı id ile SELECT → `[]`; silinecek bir şey olmadığı için hiç UPDATE/DELETE yapılmadı. Kalan TEST QA faaliyet 0 | GEÇTİ |
| Gerçek veri önce/sonra (CLI `--read-only`, `t::text` md5 order by id, TEST QA hariç): faaliyetler 1.387 `f4aa4070…`, kurumlar 33 `32e1a742…`; birebir aynı | GEÇTİ |
| XSS: `yStkQ` kabı (js/kayit.js:458) DOM ile kuruluyor; ham metin özeti `x.h` ve "Gerek yok" `textContent`; `skOner` (js/stok.js:77-80) innerHTML'inde ürün/lot/numara `esc()`'li, `${sk.n}` yalnız `sk.n>0` sayısal kontrolünden sonra (localStorage'dan gelen `"5\"><…"` gibi değer NaN → reddedilir) | GEÇTİ (kod okuması) |
| Depolama: yeni localStorage `vbStok` (öğe: id, kullanıcı, zaman, ham metnin/özetin ilk 60 karakteri, stok önerisi, sorumlu; 7 gün). Çıkışta `kyOnT` (#out + SIGNED_OUT) yalnız çıkan kullanıcının öğelerini siler; açılışta süresi dolanlar süzülür; okuma yalnız kendi kullanıcı öğeleri | GEÇTİ (kod okuması; tarayıcıda canlı çıkış akışı test edilmedi) |
- Bilgi (düşük): kuyrukta bekleyen kayıt varken çıkış onaylanırsa (#out confirm, js/kayit.js:436-437) `vbKuyruk` cihazda kalır (tasarım gereği, kullanıcı uyarılıyor). Başka kullanıcının `vbStok` öğeleri çıkışta silinmez, 7 günde düşer (ortak cihazda ilk 60 karakter kalabilir).

## Tur 12 (çevrimdışı plan tamamla/ertele/iptal kuyruğu, updated_at koşullu yazma) canlı veritabanı + mock (2026-11-30, gelistirme/iterasyon-6, HEAD 00a4b2f, QA ajanı) – KOŞULLU (1 kararsız FAIL)
| Test | Sonuç |
|---|---|
| Mock paketi `tests/run.sh` (t12.js dahil): 1317 PASS, **1 FAIL** (`ok pano.js`: "kapaninca odak karta doner", tests/pano.js:47), 34 sayfada `errors: []`, çıkış 0. Aynı sayfa tek başına 4 kez daha: 1 FAIL, 3 PASS → kararsız (headless odak zamanlaması); pano.js ve ilgili kod bu turda değişmedi. Kalıcı hata olduğu doğrulanmadı ama başarılı sayılmadı | FAIL (kararsız) |
| Gerçek DB (qa-test, `faaliyetler`, ozet `TEST QA t12 plan`, durum planlandi): insert dönüşü `updated_at` = `2026-11-30T18:01:33.873667+00:00` (mikrosaniye, `+00:00`) | bilgi |
| (d) SELECT ile dönen `updated_at` biçimi insert/PATCH dönüşüyle aynı (`…ffffff+00:00`). Realtime yükünün biçimi test edilmedi | GEÇTİ (realtime test edilmedi) |
| (c) Filtreye aynı an `Z` biçiminde (`…873667Z`) verildi → **1 satır** güncellendi (PostgREST timestamptz olarak karşılaştırıyor, metin değil) | GEÇTİ |
| (a) `id=eq.X&updated_at=eq.<ham, URL-encoded>` + `return=representation` → 1 satır, yeni updated_at `…34.652781+00:00` | GEÇTİ |
| (b) Aynı eski değerle tekrar → `[]` 0 satır (çakışma koruması çalışıyor) | GEÇTİ |
| Temizlik: `id=eq.` ile ön SELECT 1 satır → DELETE 1 satır; kalan TEST QA faaliyet 0 | GEÇTİ |
| Gerçek veri önce/sonra (CLI `--read-only`, md5 order by id, TEST QA hariç): faaliyetler 1.387 `f4aa4070…`, kurumlar 33 `32e1a742…`; birebir aynı | GEÇTİ |
- Bilgi (düşük): js/kayit.js:181 karşılaştırma `Date.parse` ile ms hassasiyetinde; DB mikrosaniye tutuyor. Aynı milisaniye içindeki iki değişiklik ayırt edilemez (pratikte ihmal edilebilir). Sunucu filtresi ham değerle yapıldığı için yazma güvenliği etkilenmez.
