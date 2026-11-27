# Bilinen Sorunlar

| No | Sorun | Etki | Backlog |
|---|---|---|---|
| ~~KI-001~~ | ~~`public.kayit_ol` tanımı repoda yok~~ | Çözüldü, iterasyon 2 | B-001 |
| ~~KI-002~~ | ~~Pano "Sorumlu" filtresi kartın ilinin sorumlusuna göre çalışıyor~~ | Çözüldü, iterasyon 3: `atanan` öncelikli | B-101 |
| ~~KI-003~~ | ~~Silinen kart geri getirilemez, değişiklik geçmişi yok~~ | Çözüldü, iterasyon 3: eski hali `private.degisiklikler`te (geri getirme arayüzü yok) | B-002 |
| ~~KI-004~~ | Oturum süresi dolunca kayıtlar sessizce başarısız olabilir (hata metni görünür ama girişe dönülmez) | Kullanıcı karışıklığı | Çözüldü, iterasyon 2 (yayın bekliyor) | B-107 |
| KI-005 | `iller.isler` jsonb alanı eski yapıdan kalma, arayüzde kullanılmıyor | Ölü veri; silinmeden önce içeriği incelenmeli | – |
| KI-006 | Ortamda Node/Python yok; otomatik test altyapısı sınırlı | Test kapsamı düşük | – |
| ~~KI-007~~ | Yeni kartın varsayılan tarihi UTC'ydi: 00:00–03:00 arası dünün tarihi geliyordu | **Düzeltildi** (iterasyon 1) | B-100 |
