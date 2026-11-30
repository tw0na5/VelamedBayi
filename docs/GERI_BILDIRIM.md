# Geri bildirim (kullanıcı simülasyonları)

## 2026-11-30 — Hakan simülasyonu: Pano ile günlük saha akışı

**SİMÜLASYON — gerçek kullanıcı görüşü değildir.** Kayıtlardan çıkarılmış profile göre yazıldı. Kaynak: kod okuma (js/kayit.js, js/pano.js, js/rapor.js, js/cihaz.js, js/stok.js) ve mock ile Edge headless ekran görüntüsü (375x812; görüntüler geçici klasörde, repoda değil). Gerçek veritabanına yazılmadı.

### 1. Bilkent'ten çıktım, telefonda 20 sn'de kayıt
- **Senaryo:** Pano'daki yazıp-ekle kutusuna "bilkent kvc X hocaya nirs cihazi biraktim" yazıp Enter, Enter.
- **Ne bekledim:** Kurum Bilkent, tür teslim/hekim, ürün Casibrain, durum gerçekleşti; 2 dokunuşta biter.
- **Ne oldu:** `coz()` Türkçe karaktersiz metni `norm` ile çözüyor (js/kayit.js:41), "nirs" → Casibrain BR-100 (kayit.js:20), "hoca" → hekim görüşmesi. Enter → önizleme, ikinci Enter → kayıt (js/pano.js:103). Kurum tek adaysa otomatik seçiliyor. "biraktim" teslim sayılmıyor (tür sözlüğünde yalnız "teslim" var), hekim görüşmesi olarak düşüyor. Mock'ta kutu görünüyor (pano.png); iki Enter akışı mock'ta tıklanarak doğrulanmadı.
- **Can sıkma (1-5):** 2
- **Öneri:** Tür sözlüğüne "bıraktım/bırakıldı/götürdüm/değiştirdim (sensör)" → teslim / teknik servis ekleyin.

### 2. Sabah 5 işi tek seferde yazmak (Etlik x3 + depo + ofis imza)
- **Senaryo:** Kutuya 5 satır yapıştırdım.
- **Ne bekledim:** 5 ayrı kart; Etlik 3 kez aynı kuruma bağlansın; depo/imza kurumsuz geçsin.
- **Ne oldu:** Tek kayıt oluşuyor: özet = ilk satır, tüm metin ham_metin'e gidiyor (js/kayit.js:113). 5 iş için 5 kez yaz-Enter-Enter gerekiyor. Ayrıca kurum veya kişi zorunlu: "Kurum veya kişi seçin." (kayit.js:110) — "depo", "ofis imza", "götürülecekler listesi" gibi işlerimi (eski kayıtlarımın ~%41'i kurumsuz) hiç yazamıyorum.
- **Can sıkma (1-5):** 4
- **Öneri:** Çok satırlı metni "her satır bir kart" olarak önizletip toplu kaydet; kurumsuz "ofis/depo" işine izin ver (ör. "Kurum yok" çipi).

### 3. "LMA alımı ne oldu?" takibi
- **Senaryo:** "lma alimi takip edilecek 2 hafta sonra" yazdım.
- **Ne bekledim:** Planlı kart + 2 hafta sonrasına tarih; o gün "Bugün"de karşıma çıksın.
- **Ne oldu:** "edilecek" plan işareti → durum planlandı, "2 hafta sonra" tarihe çevriliyor (kayit.js:34, 54-55); ürün LMA. Planlı kayıtta tarih zorunlu ("Planlanan tarihi seçin.", kayit.js:111) ama çözümleme doldurduğu için sorun yok. Kart Pano'da tarihine göre Sonra → Bu hafta → Bugün → Gecikmiş'e kayıyor (pano.js:11). Kurum bilinmiyorsa (hangi hastanenin alımı?) yine kurum zorunluluğuna takılıyorum. "İhale" kelimesi geçerse Fırsat önerisi geliyor — iyi.
- **Can sıkma (1-5):** 2
- **Öneri:** Kart tamamlanırken "takip kartı" açılması güzel; "ne oldu öğrenilecek" kalıbını da plan işareti olarak tanısın.

### 4. Pazartesi haftalık raporu yöneticiye atmak
- **Senaryo:** ☰ → Rapor, geçen hafta, sorumlu Hakan.
- **Ne bekledim:** Ziyaret/demo/teslim sayıları, planlanan vs gerçekleşen, tek tuşla WhatsApp/e-postaya.
- **Ne oldu:** `rpVeri` tür sayıları, gerçekleşen/planlanan/iptal ayrımı, kurum bazlı gruplar, gecikmiş planlar ve takipleri veriyor (js/rapor.js:13-24). Çıktı yalnız "Yazdır / PDF". Telefonda PDF üretip WhatsApp'a atmak 4-5 adım. Kurumsuz işler raporda "Kurum belirtilmemiş" altında toplanıyor. Ekran görüntüsü alınamadı (doğrulanmadı).
- **Can sıkma (1-5):** 3
- **Öneri:** "Özeti kopyala" (düz metin: sayılar + madde madde işler) ve telefonda paylaş düğmesi.

### 5. Demo cihazı kimde, sensör/LMA stoğu ne kadar
- **Senaryo:** Cihazlar'da BR-100 setini aradım; Stok'ta LMA'ya baktım.
- **Ne bekledim:** "Tuna'da / Etlik'te, demo bitişi X" tek satırda; benim elimdeki LMA sayısı.
- **Ne oldu:** Cihazda durum (Ofiste/Demoda/Sahada/Serviste), kurum, konum notu ve sorumlu var; demo bitişi geçen cihaz Pano'nun "Bu hafta" şeridinde öneri olarak çıkıyor (pano.png: "Demo bitişi geçti … BR-1002") — bu çok işime yarar. Stok kişi sütunlu (Yıldırım/Tuna/Hakan/Erkan/Depo) tablo; mock'ta Tuna'da "-2" kırmızı görünüyor, yani eksiye düşmeye izin var (stok.png). Sensör (NIRS sensörü) stokta yok, yalnız LMA.
- **Can sıkma (1-5):** 2
- **Öneri:** Stoğa NIRS sensörü ekleyin; eksi bakiyede kaydı uyararak durdurun.

### 6. Nota yanlışlıkla hasta adı / hekim telefonu yazmak
- **Senaryo:** "etlik X hoca 05xx… aradı, hasta Y için sensör" yazdım.
- **Ne bekledim:** Kaydetmeden önce "kişisel veri olabilir" uyarısı.
- **Ne oldu:** Yeni kayıtta KVKK kontrolü yok; uyarı yalnız Trello'dan aktarılan kayıtların doğrulama kuyruğunda (js/dogrula.js). Telefon numarası ve "hasta" kelimesi sessizce kaydediliyor (kayit.js:109-119).
- **Can sıkma (1-5):** 3 (benim için değil, şirket için risk)
- **Öneri:** Önizlemede telefon numarası / "hasta" + ad kalıbı görülürse sarı uyarı.

### 7. Telefonda ekran (genel)
- **Ne oldu:** 375 px headless görüntüde sayfa sağa taşıyor: üst bilgi ("Ben: …") ve arama kutusu kesik, yatay kaydırma çubuğu var (pano.png, stok.png). Headless pencere boyutu kaynaklı olabilir; gerçek telefonda doğrulanmadı. Şehir dışında zayıf bağlantıda kaydın kuyruğa alınması: sw.js yalnız okuma önbelleği, yazma kuyruğu yok (doğrulanmadı, kod okumasından).
- **Can sıkma (1-5):** 3
- **Öneri:** Gerçek telefonda taşmayı kontrol edin; zayıf bağlantıda "kaydedilemedi" yerine yerelde tutup sonra gönderme.

### En çok işime yarayacak 3 değişiklik
1. **Kurumsuz kayıt (ofis/depo/imza):** İşlerimin büyük kısmı kurumsuz; şu an hiç yazamıyorum, Trello'ya geri döndürür. Emek: küçük.
2. **Çok satır = çok kart:** Sabah 5 işi tek yapıştırmayla girmek, günde ~5 kartlık temposuma birebir uyar. Emek: orta.
3. **Raporu kopyala/paylaş:** Pazartesi yöneticiye rapor tek dokunuşla WhatsApp'a gitmeli, PDF telefonda zahmetli. Emek: küçük.

## 2026-11-30 — Tuna simülasyonu (özet; ajanın tam bölümü paralel yazımda silindi, orkestratör raporundan yeniden eklendi)
**SİMÜLASYON — gerçek kullanıcı görüşü değildir.**
| # | Senaryo | Can sıkma (1-5) | Bulgu |
|---|---|---|---|
| 1 | Pano telefonda | 3 | 375 px'te yatay taşma; üst bar ve öneri şeridi kesiliyor |
| 2 | Tek ziyarette 3 hoca, 2 sensör | 3 | Kayda tek kişi; sensör stok hareketine dönüşmüyor; not uzunluğu sayacı yok |
| 3 | Haftalık plan | 2 | Planlandı→Tamamlandı iyi; 8 işi tek tek girmek gerekiyor |
| 4 | Demo erteleme, cihaz Hakan'da | 3 | Demo kartı ile cihaz bağı yok; cihazın el değiştirme geçmişi görünmüyor |
| 5 | Hakan'la birlikte ziyaret | 4 | Aynı kurum aynı gün çift kayıt uyarısı yok; "birlikte gidilen" yok → rapor şişiyor |
| 6 | 30 kutu solüsyon | 2 | Stokta birim (kutu/adet) yok |
| 7 | Haftalık rapor | 1 | İhtiyacı karşılıyor; ertelenenler ayrı satır olabilir |
| 8 | Nota hasta bilgisi | 3 | KVKK uyarısı yalnız Trello kayıtlarında; elle kayıtta kontrol yok |

**En çok işime yarayacak 3 değişiklik:** (1) çift kayıt uyarısı + "birlikte gidilen", (2) panonun telefona sığması, (3) kayda birden çok kişi + demo kartına cihaz bağlama.

## Orkestratör önceliklendirmesi (2026-11-30)
- **Tur 1 (küçük, ikisinin ortak ağrısı):** kurumsuz kayıt (ofis/depo/imza), telefonda yatay taşma, elle kayıtta KVKK uyarısı (TC no, telefon, "hasta"), raporu kopyala/paylaş (WhatsApp metni), "bıraktım/bırakıldı" → teslim, not uzunluğu sayacı.
- **Tur 2 (orta):** çok satırlı yapıştırma → her satır ayrı kart (önizlemeli); aynı kurum aynı gün çift kayıt uyarısı + "birlikte gidilen" (faaliyet ekip alanı).
- **Tur 3 (orta-büyük):** kayda birden çok hoca (faaliyet_kisileri arayüzü), demo kartına cihaz bağlama ve cihaz el değiştirme geçmişi, stokta birim, sensör stoku.
- **Tur 1 tamam (2026-11-30):** kurumsuz kayıt, elle kayıtta KVKK uyarısı, rapor kopyala/paylaş, teslim tanıma (yalnız nesne bağlamıyla: "cihaz/sensör/numune… bıraktım"; "broşür bıraktım", "bilgi verildi" teslim sayılmaz), not karakter sayacı. Telefonda yatay taşma gerçek 375 px'te ölçüldü: yok (simülasyondaki taşma headless pencere kaynaklı); kalıcı test eklendi.
- **Tur 2 tamam (2026-11-30):** çok satırlı yapıştırma → ayrı kartlar (toplu ekle, geri al), aynı kurum aynı gün çift kayıt uyarısı ("onun kaydına ekle / ayrı kaydet / vazgeç"). "Onun kaydına ekle" koşullu yazar (updated_at eşleşmesi; yarışta taze okuyup bir kez tekrar dener). Canlıda doğrulandı.
- **Tur 3 tamam (2026-11-30):** ekip ("birlikte gidilen", migration 016/017) iki kişinin raporunda/panelinde/filtresinde sayılır; çok satır varsayılan sezgisi (tarihli günlük not tek kart; madde/gün adı/saat ile başlayan satırlar ayrı); gün adı ve gelecek kip planlı (tarihsizse yarın); "dün"; kök kurum seçimi ("Etlik" → Etlik Şehir); satır kurumu düzeltme; telefonda Enter yeni satır; KVKK yanlış alarm azaltıldı; ofis işleri "Diğer"; "değiştirdim" servis; rapor metninde tür sayıları, filtre varsayılanı Ben; sürükle-bırak ekip güvenliği.

## Orkestratör: tur 4 planı (2026-11-30; kaynak docs/geri_bildirim/*-3.md)
Çözüldü sayılanlar (simülasyonlara göre): ana hastane seçimi, tarihsiz plan yarın, ofis işleri Diğer, KVKK yanlış alarm, ekip sayımı, tarihli not tek kart, gün adı planlı, "dün".
Tur 4: belirsiz kurumda tek dokunuşla seçim (son kullanılan önde); yönetici paneli Ben + Bu hafta ve mobil tek satır; alım → satın alma, "ne oldu/öğrenilecek" 7 gün; bugünün gün adı bugün, gün kısaltmaları, önizlemede tarih değiştirme; ziyaret+bırakma → ziyaret; "ertelendi" mevcut planı günceller; cihazlarda sorumlu arama/gösterim/filtre ve sorumlu değişim geçmişi (migration 018); "Bu hafta" Ekle özeti temiz, gün seçimi.
- **Tur 4 tamam (2026-11-30):** belirsiz kurumda aday çipleri (eşleşme gücü, sonra son 30 gün kullanım; otomatik seçim "kontrol edin" uyarılı), yönetici Ben + Bu hafta ve mobil tek satır, alım → satın alma, takip/öğrenilecek 7 gün, bugünün gün adı bugün, gün kısaltmaları, ziyaret+bırakma → ziyaret, erteleme mevcut planı günceller (kendi + bugüne en yakın plan; çok aday/başkasının planı → işaretsiz seçim; kurum değişince yeniden hesap), İPTAL hiçbir zaman varsayılan işaretli değil, cihazlarda sorumlu arama/gösterim/filtre ve sorumlu değişim geçmişi (migration 018), "Bu hafta" Ekle temiz özet ve gün seçimi.
