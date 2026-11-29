# Backlog

**Durum değerleri:** ✔ bitti · ⏳ onay bekliyor · ☐ yapılacak

## P0: Güvenlik, veri kaybı, çalışmayan temel işlev
| No | İş | Ajan | Durum |
|---|---|---|---|
| B-001 | `kayit_ol` tanımını veritabanından alıp `supabase.sql`'e eklemek. Kayıt mantığı şu an repoda yok, yeniden kurulumda kaybolur. | 09 | ✔ iterasyon 2 |
| B-002 | Audit log ve silinen kartların geri getirilebilmesi (migration 001) | 09 | ✔ iterasyon 3 |
| B-003 | `olusturan` alanı istemciden sahte gönderilebiliyor (migration 001) | 09/11 | ✔ iterasyon 3 |
| B-004 | `iller_touch` search_path (migration 001) | 09 | ✔ iterasyon 3 |
| B-005 | Supabase yedekleme durumunun doğrulanması (plan, PITR) | 12 | ✔ 2026-11-30: Supabase yedeği YOK (ücretsiz plan; backups boş, PITR kapalı). Yerel JSON yedek betiği tools/yedek.ps1 eklendi, ilk yedek alındı. Windows Görev Zamanlayıcı: "Velamed Gunluk Yedek" her gece 02:00 (kullanıcı onayı 2026-11-30); bilgisayar kapalıysa açılınca çalışır. |
| B-006 | Referans kodu kayıt RPC'sinde deneme sınırı yok; kaba kuvvete açık | 09/11 | ✔ iterasyon 4 |
| B-007 | KVKK: değişiklik geçmişinde kişi tel/eposta/not kopyası kalıyor; saklama süresi ve silme talebinde temizleme yöntemi. Notlar alanlarına uzunluk sınırı. . Ek: faaliyetler.ham_metin uzunluk check (istemcide 5000) ve TC no/hasta uyarısı. | 09/11 | ◐ uzunluk sınırları bitti (009, bulut 2026-11-28); kalan: audit saklama/silme (veri silme, onay ister) |

## P1: Günlük saha, CRM, stok
| No | İş | Ajan | Durum |
|---|---|---|---|
| B-100 | Gecikmiş/bugün işaretleri, tarih filtresi, Excel'e aktarma, saat dilimi hatası | 03/06/08 | ✔ iterasyon 1 |
| B-101 | Kartı kişiye atama (`atanan`). Şu an "sorumlu" filtresi kartın ilinin sorumlusuna bakıyor, kişiye değil. | 03/09 | ✔ iterasyon 3 |
| B-102 | Kurum ve kişi tabloları (hastane/klinik/bayi ayrı), kart ↔ kurum ↔ kişi ilişkisi | 02/09 | ✔ iterasyon 5 |
| B-103 | Faaliyet türü ve sonuç alanları (ziyaret, demo, eğitim, kurulum, teslim, servis) | 03 | ✔ iterasyon 5 |
| B-104 | Trello ham içe aktarma ve doğrulama kuyruğu. Kaynak kart URL'si korunur. | 10 | ✔ 2026-11-28 (1.436 faaliyet, 1.061 doğrulama bekliyor) |
| B-105 | Demo cihaz ve seri no takibi | 05 | ✔ iterasyon 5 (Casibrain/SafeLM envanteri aktarıldı) |
| B-106 | LMA numara/lot/SKT stok ve personel üzerindeki stok | 05 | ◐ kod + migration 010 hazır, branch iterasyon-8; migration UYGULANMADI, QA bekliyor |
| B-107 | Oturum süresi dolunca kullanıcıyı girişe döndürmek (`onAuthStateChange`) | 08 | ✔ iterasyon 2 (yayın bekliyor) |
| B-209 | Telefondan sesli/hızlı faaliyet kaydı (Web Speech API dikte, ücretsiz) — ana hedef | 03/08/16 | ✔ iterasyon 5 (yazarak) |

## P2: Verimlilik, rapor, UX
| No | İş | Durum |
|---|---|---|
| B-200 | Haftalık faaliyet raporu (planlanan/gerçekleşen), PDF | ✔ iterasyon 6 (Rapor sekmesi, CSV + yazdır/PDF; main'e alma onay bekliyor) |
| B-210 | ◐ Bitti: bayat '2000 faaliyet' uyarısı kaldırıldı, CSV `rpQ` boşlukla başlayan formülü de kaçırıyor (bulut 2026-11-29). Kalan: sunucudan haftaya göre sorgu, geçmiş hafta takip durumu bugüne göre, `loadF` select('*') ham_metin'i belleğe alıyor, `ozet` ayrı alan | ✔ 2026-11-29 (bulut) |
| B-201 | Mobilde hızlı faaliyet kaydı ekranı | ☐ |
| B-202 | Yönetici dashboard'u (ürün × kurum × aşama) | ✔ 2026-11-29 |
| B-203 | JS'yi modüllere bölmek (`js/*.js`) | ☐ |
| B-204 | Uygulama adı: "Bayi Sorumluluk Haritası" → kapsamı yansıtan ad | ✔ 2026-11-29: "Velamed" |
| B-205 | Fırsat pipeline'ı, teklif, ihale ve şartname takibi | ✔ 2026-11-29 (kart içi fırsat alanları) |
| B-206 | PWA: ana ekrana ekleme, çevrimdışı okuma, zayıf bağlantıda kayıt (16 PWA/Mobil) | ✔ 2026-11-29 |
| B-207 | Pano aramasında aksansız arama (`isik` → `Işık`): visible() norm kullanmıyor | ✔ bulut oturumu 3 |
| B-208 | Kart kişisinin kartın kurumuna ait olduğunu veritabanında zorlamak | ✔ 2026-11-29 (DB tetikleyici, aynı hastane ağacı) |

## P3: AI ve analitik
| No | İş | Durum |
|---|---|---|
| B-300 | Velamed asistanı. Supabase Edge Function + LLM; kullanıcının RLS yetkisiyle sorgular, kaynak kayıt gösterir. Ücretli API, onay gerekiyor. | ☐ |
| B-301 | Sesli not ve doğal dilden faaliyet kaydı | ☐ |
| B-302 | Ziyaret sıklığı uyarıları ve rota önerisi | ☐ |
| B-303 | Demo → satış dönüşüm analizi | ✔ 2026-11-30 (yönetici panelinde) |

## Kullanıcı istekleri 2026-11-29 gece (öncelikli)
| No | İş | Durum |
|---|---|---|
| B-211 | **"Bu hafta" önerileri** panonun üstünde (sekme değil): kurala dayalı, ücretsiz. Uzun süredir gidilmeyen hastane/hoca (cihazı olan kurumlar öncelikli), geciken takipler, demo bitişi yaklaşan cihazlar, açık işi olup son ziyareti eski kurumlar, sık gidilen ama bu ay gidilmeyen yerler. Her öneri tek dokunuşla karta dönüşür ("Ekle") ya da gizlenir. AI değil; öneri ile kayıt ayrı gösterilir. | ✔ 2026-11-29 |
| B-212 | **Profesyonel görünüm ve akıcılık**: tasarım tutarlılığı (07 UI/UX denetimi), boş/yükleniyor durumları, mobil, klavye kısayolları, hız. | ✔ 2026-11-29 |
| B-213 | **Kayıt analizi ve düzenleme**: tekrar eden kartları birleştirme önerisi (kullanıcı onaylı), kurum/hoca adı tutarlılığı, belirsiz kayıtların düzeltilmesi. | ✔ 2026-11-29 (kısmi: kurum adları kullanıcı yanıtı bekliyor) |
| B-214 | Cihaz kaldırmada yumuşak silme (silindi_at) — şu an gerçek silme; hareket geçmişi ve faaliyet bağlantısı Geri al ile dönmez (onay metninde uyarı var) | ✔ 2026-11-29 |
