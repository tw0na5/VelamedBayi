-- 017 · faaliyetler.ekip normalizasyonu: tekrar eden adları ve sorumlunun kendisini ekipten çıkarır (çift sayım önlemi)
-- DURUM: UYGULANDI 2026-11-30 (yerel CLI).
-- Yalnızca tetikleyici ekler; mevcut veriyi değiştirmez (yeni yazmalarda çalışır). Tekrar çalıştırılabilir.
create or replace function public.faaliyet_ekip_temizle() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.ekip is not null then
    new.ekip := (select array_agg(distinct x order by x) from unnest(new.ekip) x where x is distinct from new.sorumlu);
  end if;
  return new;
end $$;
drop trigger if exists faaliyetler_ekip_temizle on public.faaliyetler;
create trigger faaliyetler_ekip_temizle before insert or update of ekip, sorumlu on public.faaliyetler
for each row execute function public.faaliyet_ekip_temizle();
