# İş Gereksinimleri

Trello analizinden ve iş tanımından çıkarıldı. Öncelikler [BACKLOG.md](BACKLOG.md) dosyasında.

## Ana kullanıcı hikâyeleri
1. **Saha (Tuna, Hakan):** "Bugün ve bu hafta yapacağım işleri, geciken takipleri tek bakışta görmek istiyorum."
   - Kabul: tarih filtresi ve gecikmiş işareti var (iterasyon 1 ✔).
   - Kabul: kartlar kişiye atanabiliyor (bekliyor, B-101).
2. **Saha:** "Ziyaretten çıkınca telefondan 2–3 dokunuşla '<kurum>, <hekim>, Narcotrend demo yapıldı, 2 hafta sonra takip' kaydını girebilmeliyim."
   - Kabul: kurum ve kişi arandıkça seçiliyor.
   - Kabul: faaliyet türü tek dokunuşla seçiliyor.
   - Kabul: sonraki takip tarihi öneriliyor.
3. **Yönetici (Yıldırım):** "Hangi hastanede hangi ürünle ne aşamadayız ve kim ne zaman gitti, görmek istiyorum."
4. **Saha:** "Bir hekimle son görüşmede ne konuşulduğunu bulabilmeliyim."
   - Kabul: kişi sayfasında zaman sıralı faaliyet geçmişi var.
5. **Cihaz:** "Demo cihazı hangi seri numarasıyla, nerede, ne zamandan beri duruyor; geri alınacak mı?"
   - Trello'da "gata timpel geri alınacak" türü kartlar var.
6. **Stok:** "Elimde kaç adet 4 numara LMA kaldı?"
   - Kabul: numara ve lot bazında, personel üzerindeki stok.
7. **Rapor:** "Haftalık faaliyet raporumu otomatik oluştur."
   - Kabul: planlanan ve gerçekleşen ayrı gösteriliyor; Excel ve PDF.
8. **Bayi/İhale:** Bayi görüşmeleri, şartname ve ihale tarihleri takip ediliyor; bayi bir kurum türü olarak tutuluyor ve hastaneyle ilişkilendiriliyor.

## B-102 Kurum ve kişi kayıtları (ilk sürüm, minimum)
Amaç: Kart serbest metinden kurum/kişi ilişkili kayda geçsin; aynı hastane/hekim tekrar yazılmasın.

**Hikâyeler**
1. **Saha (Yıldırım, Tuna, Hakan):** "Kart açarken kurumu birkaç harf yazıp seçmek, yoksa aynı yerden tek alanla eklemek istiyorum."
2. **Saha:** "Kurumu seçince yalnızca o kurumun kişileri listelensin; hekim yoksa ad + unvanla hemen ekleyeyim."
3. **Saha:** "Haritada ili seçince o ildeki kurumları ve her birinin açık iş sayısını göreyim."
4. **Yönetici (Yıldırım):** "Bir kuruma tıklayınca açık (tamamlanmamış) işlerini ve atananları göreyim."

**Kabul kriterleri**
- Kurum alanları: ad (zorunlu), il (zorunlu, kartın/seçili ilin değeri önceden dolu), tür (hastane/klinik/bayi/diğer, varsayılan hastane). Başka zorunlu alan yok.
- Kişi alanları: ad (zorunlu), unvan/bölüm, tel (opsiyonel); bir kuruma bağlı.
- Kartta kurum ve kişi seçimi aramalı (en az 2 harf, Türkçe büyük/küçük harf ve İ/ı duyarsız); listede yoksa "+ Yeni ekle" aynı yazıyla kaydı oluşturup seçer, sayfa değişmez.
- Aynı ilde aynı adlı kurum eklenmek istenirse uyarı verilir ve mevcut kayıt önerilir (mükerrer önleme).
- Kartta kurum ve kişi opsiyoneldir; mevcut kartlar bozulmaz, eski serbest metin korunur.
- Kurum seçilince kartın ili kurumun iline göre otomatik dolar (ek giriş yok).
- İl panelinde "Kurumlar" listesi: ad, tür, açık iş sayısı; tıklayınca açık işler (yapilacak + devam) listelenir, karta gidilebilir.
- Telefonda (≤400px) kurum seç + kişi seç + kaydet en fazla ~6 dokunuşla biter.
- Kurum/kişi ekleme Realtime ile diğer ekranlara düşer; RLS `private.izinli_mi()` ile aynı kurallar.
- Ölçüt: tekrar eden kurumda kart başına yazılan karakter, serbest metne göre belirgin azalır (hedef: kurum+kişi için ≤5 karakter + 2 seçim).

**Kapsam dışı**
- Trello'dan kurum/kişi içe aktarma ve doğrulama kuyruğu (B-104).
- Fırsat, teklif, ihale, şartname takibi (B-205); bayi ↔ hastane ilişkisi sonraya.
- Faaliyet türü/sonuç (B-103), kişi faaliyet geçmişi, kurum birleştirme/silme ekranı, toplu düzenleme.

## B-103 Faaliyet kaydı
Amaç: Sahadaki her görüşme/ziyaret/demo kurum, kişi, ürün ve cihazla ilişkili tek kayıt olsun; geçmiş ve haftalık rapor buradan çıksın (tablo: `faaliyetler`, migration 007).

**Hikâyeler**
1. **Saha:** "Yaptığım ziyareti tür, kurum, hekim ve ürünle kaydedeyim; sonucu ve sonraki adımı da yazayım."
2. **Saha:** "Önceden planladığım ziyareti 'planlandı' olarak girip gidince 'gerçekleşti'ye çevireyim; planlanan ile yapılan ayrı görünsün."
3. **Saha:** "Aynı görüşmede birden çok hekim varsa hepsini bağlayayım."
4. **Yönetici (Yıldırım):** "Bir kurumun/hekimin faaliyet geçmişini zaman sırasıyla, kim ne zaman gitmiş göreyim."
5. **Saha:** "Takip tarihi gelen/geçen işlerimi liste olarak göreyim."

**Kabul kriterleri**
- Tür: ziyaret, hekim görüşmesi, demo, eğitim, kurulum, teknik servis, teslim, satın alma görüşmesi, bayi görüşmesi, ihale, kongre, diğer. Varsayılan ziyaret.
- Durum: planlandı / gerçekleşti / iptal. Gerçekleşti ise gerçekleşen tarih boş kalmaz (varsayılan: şimdi). Planlanan tarih ayrı alandır; kayıt silinmeden durum değişir.
- Zorunlu alan yok denecek kadar az: tür + (kurum veya kişi). Ürün, cihaz, pano kartı (`is_id`), sonuç (olumlu/nötr/olumsuz/belirsiz), sonraki adım, takip tarihi opsiyoneldir.
- Ürünler listeden çoklu seçilir (Casibrain BR-100, Narcotrend, SafeLM, LMA, Nutrivent, diğer).
- Sorumlu varsayılan oturumdaki kullanıcıdır (Yıldırım/Tuna/Hakan).
- Özet tek satır; notlar serbest; ham dikte metni ayrı alanda saklanır. Hasta adı/sağlık verisi yazılmaz uyarısı formda görünür (KVKK).
- Kaynak: manuel, dikte, trello (+ kaynak_url; B-104 için).
- Kurum ekranında faaliyetler zaman çizelgesi olarak görünür; kişi sayfasında ana veya ek kişi olduğu faaliyetler görünür.
- Takip tarihi bugünden önce olup henüz yeni faaliyetle kapanmamış kayıtlar "geciken takip" sayılır.
- RLS `private.izinli_mi()`; değişiklik geçmişi ve Realtime açık.

**Kapsam dışı:** fırsat/teklif (B-205), stok düşümü (B-106), otomatik rapor çıktısı (B-200).

## B-209 Telefondan hızlı / sesli kayıt
Amaç: Hastaneden çıkınca konuşarak, ek veri girişi olmadan faaliyet kaydı (Ana hedef).

**Hikâyeler**
1. **Saha:** "Tek ekranı açıp büyük mikrofon düğmesine basıp 'Ankara Şehir, Ahmet hoca, Narcotrend demo yaptık, iki hafta sonra takip' diyeyim; kayıt hazır olsun."
2. **Saha:** "Sistem kurum/kişi/ürünü önersin, ben tek dokunuşla onaylayayım; yanlışsa değiştireyim."
3. **Saha:** "Mikrofon çalışmazsa aynı ekrandan yazarak da kaydedeyim."

**Kabul kriterleri**
- Tek ekran; ekranın ana öğesi büyük mikrofon düğmesi (parmakla kolay vurulur, ≥ 64px).
- Dikte tarayıcının ücretsiz Web Speech API'siyle (`tr-TR`); ücretli servis yok. Ham metin `ham_metin` alanına yazılır, `kaynak = 'dikte'`. Destek yoksa (ör. bazı tarayıcılar) düğme gizlenir, metin alanı klavye diktesiyle çalışır.
- Mikrofon izni yalnızca kullanıcı düğmeye basınca istenir; ses kaydedilmez/saklanmaz, yalnızca metin.
- Kurum, kişi ve ürün, ham metinden mevcut `kurumlar`/`kisiler` kayıtları ve ürün listesiyle basit kelime eşleştirmesiyle (Türkçe büyük/küçük ve İ/ı duyarsız) ÖNERİLİR; öneriler "çip" olarak gösterilir, kullanıcı tek dokunuşla onaylar veya kaldırır.
- Kişi/kurum yanlış eşleşmesi otomatik kaydedilmez: onaylanmamış öneri kayda yazılmaz. Birden çok aday varsa seçtirilir; eşleşme yoksa kurum/kişi boş kalır (B-102'deki "+ Yeni ekle" ile eklenebilir).
- Tür varsayılanı metindeki anahtar kelimeden önerilir (demo, eğitim, kurulum, teslim, servis...), kullanıcı değiştirebilir; takip tarihi ("iki hafta sonra") önerilir, onaylanır.
- Hedef: ≤ 5 dokunuş ve < 30 sn (mikrofon, durdur, öneri onayı ×1-2, kaydet).
- Kayıt sonrası aynı ekranda "yeni kayıt" için hazır; son kaydı geri alma/düzenleme bağlantısı.
- Planlanan/gerçekleşen: ekranda "Yaptım / Planla" seçimi; varsayılan "Yaptım".
- LLM ile çıkarma (B-301) ücretli olduğundan bu aşamada yok; yalnızca öneri olarak sonraya.

## B-205 Fırsat / teklif / ihale takibi (sade)
Amaç: Satış fırsatını ayrı ekran/sekme açmadan, mevcut kart (`faaliyetler`) üzerinde izlemek; yönetici aşamaya göre huniyi ve tahmini cirosunu görsün (docs/DECISIONS.md: Trello benzeri, karışık olmasın, sekme yok). Migration 014 (taslak): kartta opsiyonel `firsat_asama`, `tahmini_tutar`, `teklif_tarihi`, `ihale_tarihi`, `rakip`, `kayip_nedeni`. Yeni tablo yok.

**Hikâyeler**
1. **Saha:** "Kartı açınca küçük bir 'Fırsat' bölümünden aşamayı seçeyim, tutarı yazayım; başka zorunlu alan olmasın."
2. **Saha:** "Dikte/yazıda 'teklif verdik', 'ihaleye girdik' dediysem aşama önerilsin, ben onaylayayım."
3. **Yönetici:** "Panelde aşamaya göre fırsat hunisini (adet + toplam tahmini tutar) ve açık fırsatların toplam tahmini cirosunu göreyim."
4. **Saha/Yönetici:** "'Bu hafta' önerilerinde teklif/ihale tarihi yaklaşan fırsatları göreyim."
5. **Yönetici:** "Kaybedilenlerde neden ve rakip kayıtlı olsun; sonra bakıp öğreneyim."

**Kabul kriterleri**
- Aşamalar: ilgi, demo, teklif, ihale (açık); kazanıldı, kaybedildi (kapalı). Boş = fırsat değil. Hiçbir alan zorunlu değil.
- Tutar TL, ≥ 0; rakip ≤ 200, kayıp nedeni ≤ 500 karakter (DB check ile).
- Ürün kombinasyonu kartın mevcut ürün alanından gelir; ayrı giriş yok.
- Kartta "Fırsat" bölümü katlanabilir, varsayılan kapalı (aşama boşsa); sekme/yeni ekran yok. Pano/liste kartında yalnızca küçük aşama rozeti (+ varsa tutar).
- Kaybedildi seçilince kayıp nedeni ve rakip alanı görünür; diğer aşamalarda rakip opsiyonel.
- Çözümleyici yalnızca ÖNERİR ("teklif" -> teklif, "ihale/şartname" -> ihale, "demo" -> demo); onaylanmamış öneri yazılmaz.
- Yönetici paneli: dönem/kişi filtresine uyan açık fırsatlar için aşamaya göre adet ve toplam tahmini tutar (huni); kazanılan/kaybedilen ayrı satır. Tutarı boş fırsat adette sayılır, toplamda 0 kabul edilir.
- "Bu hafta" önerisi: açık fırsatta teklif/ihale tarihi önümüzdeki 7 gün içinde veya geçmişte ise listelenir (geçmiş = "tarihi geçti").
- RLS değişmez (`private.izinli_mi()`); geçmiş ve Realtime mevcut yapıdan gelir.

**Kapsam dışı:** teklif PDF/belge üretimi, teknik şartname dosyaları ve yükleme, bayi performans puanı, olasılık/ağırlıklı ciro tahmini, bayi ↔ hastane ilişki modeli, para birimi çevrimi, ayrı fırsat tablosu/ekranı.

## İlkeler
- **Veri girişini azalt:** Serbest metinden kurum, kişi ve ürün önerisi çıkarılsın; ama kullanıcı onaylasın.
- **Planlanan ≠ gerçekleşen:** Kartın "Tamamlandı"da olması içindeki her talebin kapandığı anlamına gelmez.
- **Performans:** Ziyaret sayısıyla sınırlı kalmaz; sonuç, aşama ve takip de ölçülür.
