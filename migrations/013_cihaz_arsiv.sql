-- 013 · Cihaz yumuşak silme / arşiv (B-214)
-- DURUM: UYGULANDI 2026-11-29 (yerel CLI), doğrulandı.
-- Yalnızca nullable sütun, kısmi indeks ve tetikleyici fonksiyonu genişletmesi; veri silmez. Tekrar çalıştırılabilir.
-- arsiv_tarihi null = aktif; dolu = "listeden kaldırıldı". Gerçek DELETE artık arayüzden yapılmaz; hareketler (cascade) ve faaliyetler.cihaz_id (set null) korunur.
-- RLS değişmez (mevcut 4 politika sütunu kapsar). stok_durum view'ı yalnızca stok_hareketleri okur; etkilenmez. cihazlar'a bağlı başka view yok.
-- Değişiklik geçmişi (cihazlar_gecmis) ve realtime sütunu kendiliğinden kapsar.

alter table public.cihazlar add column if not exists arsiv_tarihi timestamptz;
comment on column public.cihazlar.arsiv_tarihi is 'Null = aktif. Dolu = listeden kaldırıldı (yumuşak silme); Geri al null yapar.';
create index if not exists cihazlar_aktif_idx on public.cihazlar (kurum_id) where arsiv_tarihi is null;

-- Tetikleyici: arsiv_tarihi değişince de hareket satırı ("Listeden kaldırıldı" / "Geri alındı"); search_path boş, security definer değil (006 ile aynı)
create or replace function public.cihaz_hareket_yaz() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.cihaz_hareketleri (cihaz_id, yeni_durum, yeni_kurum_id, konum_notu, aciklama)
    values (new.id, new.durum, new.kurum_id, new.konum_notu, 'ilk kayıt');
  else
    if new.durum is distinct from old.durum or new.kurum_id is distinct from old.kurum_id or new.konum_notu is distinct from old.konum_notu then
      insert into public.cihaz_hareketleri (cihaz_id, eski_durum, yeni_durum, eski_kurum_id, yeni_kurum_id, konum_notu)
      values (new.id, old.durum, new.durum, old.kurum_id, new.kurum_id, new.konum_notu);
    end if;
    if (new.arsiv_tarihi is null) is distinct from (old.arsiv_tarihi is null) then
      insert into public.cihaz_hareketleri (cihaz_id, eski_durum, yeni_durum, eski_kurum_id, yeni_kurum_id, konum_notu, aciklama)
      values (new.id, old.durum, new.durum, old.kurum_id, new.kurum_id, new.konum_notu,
        case when new.arsiv_tarihi is not null then 'Listeden kaldırıldı' else 'Geri alındı' end);
    end if;
  end if;
  return null;
end $$;
drop trigger if exists cihazlar_hareket on public.cihazlar;
create trigger cihazlar_hareket after insert or update on public.cihazlar
for each row execute function public.cihaz_hareket_yaz();
