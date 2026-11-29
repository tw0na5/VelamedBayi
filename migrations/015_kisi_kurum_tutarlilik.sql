-- 015 B-208: kişi-kurum tutarlılığı. kisi_id ve kurum_id ikisi de doluysa kişinin kurumu kaydın kurumuyla
-- DURUM: UYGULANDI 2026-11-29 (yerel CLI). Mevcut uyuşmazlık 0. Canlı test: uyumlu kayıt OK, uyumsuz P0001.
-- aynı hastane ağacında (ust_id zincirinin kökü aynı) olmalı. Yalnız YENİ yazmalarda çalışır; mevcut veriye dokunmaz.
-- Kişinin kurumu boşsa kural uygulanmaz. Tekrar çalıştırılabilir.

-- Kurumun kökü (ust_id zinciri; döngüye karşı 20 adım sınırı)
create or replace function private.kurum_koku(k uuid) returns uuid language sql stable security invoker set search_path = '' as $$
  with recursive z(id, ust_id, d) as (
    select id, ust_id, 0 from public.kurumlar where id = k
    union all select u.id, u.ust_id, z.d + 1 from public.kurumlar u join z on u.id = z.ust_id where z.d < 20)
  select id from z order by d desc limit 1 $$;

-- Kişi bu kuruma (aynı ağaç) ait mi? Herhangi biri boşsa true.
create or replace function private.kisi_kurum_uyumlu(p_kisi uuid, p_kurum uuid) returns boolean language sql stable security invoker set search_path = '' as $$
  select p_kisi is null or p_kurum is null or coalesce((select ki.kurum_id is null or private.kurum_koku(ki.kurum_id) = private.kurum_koku(p_kurum) from public.kisiler ki where ki.id = p_kisi), true) $$;

-- faaliyetler + cihazlar: kendi kurum_id / kisi_id sütunları
create or replace function private.kisi_kurum_kontrol() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.kisi_id is not distinct from old.kisi_id and new.kurum_id is not distinct from old.kurum_id then return new; end if;
  if not private.kisi_kurum_uyumlu(new.kisi_id, new.kurum_id) then raise exception 'Kişi bu kuruma ait değil' using errcode = 'P0001'; end if;
  return new;
end $$;

-- faaliyet_kisileri: kurum faaliyetten alınır
create or replace function private.faaliyet_kisi_kurum_kontrol() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.kisi_id is not distinct from old.kisi_id and new.faaliyet_id is not distinct from old.faaliyet_id then return new; end if;
  if not private.kisi_kurum_uyumlu(new.kisi_id, (select f.kurum_id from public.faaliyetler f where f.id = new.faaliyet_id)) then raise exception 'Kişi bu kuruma ait değil' using errcode = 'P0001'; end if;
  return new;
end $$;

drop trigger if exists faaliyetler_kisi_kurum_trg on public.faaliyetler;
create trigger faaliyetler_kisi_kurum_trg before insert or update of kisi_id, kurum_id on public.faaliyetler for each row execute function private.kisi_kurum_kontrol();
drop trigger if exists cihazlar_kisi_kurum_trg on public.cihazlar;
create trigger cihazlar_kisi_kurum_trg before insert or update of kisi_id, kurum_id on public.cihazlar for each row execute function private.kisi_kurum_kontrol();
drop trigger if exists faaliyet_kisileri_kurum_trg on public.faaliyet_kisileri;
create trigger faaliyet_kisileri_kurum_trg before insert or update of kisi_id, faaliyet_id on public.faaliyet_kisileri for each row execute function private.faaliyet_kisi_kurum_kontrol();

-- İstemci (authenticated) tetikleyici içinden private fonksiyonları çağırabilmeli (security invoker)
grant usage on schema private to authenticated, service_role;
grant execute on function private.kurum_koku(uuid), private.kisi_kurum_uyumlu(uuid, uuid) to authenticated, service_role;
revoke execute on function private.kurum_koku(uuid), private.kisi_kurum_uyumlu(uuid, uuid) from anon, public;
