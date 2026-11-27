-- 001 · Güvenlik sıkılaştırma ve değişiklik geçmişi
-- DURUM: UYGULANMADI. Supabase SQL Editor'de onaydan sonra çalıştırın, sonra supabase.sql'e işleyin.
-- Yalnızca ekleme yapar; mevcut veriyi silmez veya değiştirmez. Tekrar çalıştırılabilir.

-- 1) iller_touch: search_path sabitlenir (Supabase lint "function_search_path_mutable")
create or replace function public.iller_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

-- 2) isler.olusturan istemciden sahte gönderilemesin; güncellemede değiştirilemesin
create or replace function public.isler_sahip() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.olusturan := auth.uid();
  else new.olusturan := old.olusturan; end if;
  return new;
end $$;
drop trigger if exists isler_sahip on public.isler;
create trigger isler_sahip before insert or update on public.isler
for each row execute function public.isler_sahip();

-- 3) Değişiklik geçmişi (audit log): kim, ne zaman, neyi değiştirdi. Silinen kartlar da burada kalır.
create table if not exists private.degisiklikler (
  id bigint generated always as identity primary key,
  tablo text not null,
  kayit text not null,
  islem text not null,
  eski jsonb,
  yeni jsonb,
  kim uuid default auth.uid(),
  zaman timestamptz not null default now()
);
revoke all on private.degisiklikler from public, anon, authenticated;
create index if not exists degisiklikler_kayit_idx on private.degisiklikler (tablo, kayit, zaman desc);

create or replace function private.kaydet_degisiklik() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into private.degisiklikler (tablo, kayit, islem, eski, yeni)
  values (tg_table_name,
          coalesce(to_jsonb(new) ->> tg_argv[0], to_jsonb(old) ->> tg_argv[0]),
          tg_op,
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end $$;
revoke execute on function private.kaydet_degisiklik() from public, anon, authenticated;

drop trigger if exists isler_gecmis on public.isler;
create trigger isler_gecmis after insert or update or delete on public.isler
for each row execute function private.kaydet_degisiklik('id');
drop trigger if exists iller_gecmis on public.iller;
create trigger iller_gecmis after insert or update or delete on public.iller
for each row execute function private.kaydet_degisiklik('il');

-- 4) Pano sorguları için indeks
create index if not exists isler_durum_sira_idx on public.isler (durum, sira);
