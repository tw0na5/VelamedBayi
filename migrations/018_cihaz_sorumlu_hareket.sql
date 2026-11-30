-- 018 · Cihaz sorumlu değişimi hareket geçmişine yazılır
-- DURUM: UYGULANDI 2026-11-30 (yerel CLI), doğrulandı.
-- Yalnızca nullable sütun ekler ve tetikleyici fonksiyonunu genişletir; veri silmez/değiştirmez. Tekrar çalıştırılabilir.
-- 013'teki davranış aynen korunur (ilk kayıt, durum/kurum/konum, arşiv). Ek: sorumlu değişince ayrı hareket satırı.
-- Tetikleyici "after insert or update" (UPDATE OF listesi yok) olduğundan yeniden oluşturulmaz.
-- RLS değişmez; yapan alanı mevcut cihaz_hareket_yapan tetikleyicisiyle dolar. search_path boş, security definer değil.

alter table public.cihaz_hareketleri add column if not exists eski_sorumlu text;
alter table public.cihaz_hareketleri add column if not exists yeni_sorumlu text;
comment on column public.cihaz_hareketleri.eski_sorumlu is 'Sorumlu değişim hareketinde önceki sorumlu (null = atanmamış / sorumlu hareketi değil).';
comment on column public.cihaz_hareketleri.yeni_sorumlu is 'Sorumlu değişim hareketinde yeni sorumlu (null = atanmamış / sorumlu hareketi değil).';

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
    if new.sorumlu is distinct from old.sorumlu then
      insert into public.cihaz_hareketleri (cihaz_id, eski_durum, yeni_durum, eski_kurum_id, yeni_kurum_id, konum_notu, eski_sorumlu, yeni_sorumlu, aciklama)
      values (new.id, old.durum, new.durum, old.kurum_id, new.kurum_id, new.konum_notu, old.sorumlu, new.sorumlu,
        'Sorumlu: ' || coalesce(old.sorumlu, '—') || ' → ' || coalesce(new.sorumlu, '—'));
    end if;
  end if;
  return null;
end $$;
