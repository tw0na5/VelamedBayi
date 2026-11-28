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

## İlkeler
- **Veri girişini azalt:** Serbest metinden kurum, kişi ve ürün önerisi çıkarılsın; ama kullanıcı onaylasın.
- **Planlanan ≠ gerçekleşen:** Kartın "Tamamlandı"da olması içindeki her talebin kapandığı anlamına gelmez.
- **Performans:** Ziyaret sayısıyla sınırlı kalmaz; sonuç, aşama ve takip de ölçülür.
