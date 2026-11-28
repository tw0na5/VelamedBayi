-- 004 · Kurum ve kişi tabloları, kart ↔ kurum ↔ kişi ilişkisi (B-102)
-- DURUM: UYGULANDI 2026-11-28 (Supabase CLI). Doğrulandı ve supabase.sql'e işlendi.
-- Yalnızca ekleme yapar; veri silmez. Tekrar çalıştırılabilir.
-- KVKK: hasta kimliği / sağlık verisi alanı yoktur. Aynı isimli kişiler için unique kısıt yoktur (otomatik birleştirme yok).

-- 1) Kurumlar: hastane / klinik / bayi / diger; ust_id ile birim (ör. hastane içindeki ameliyathane, YBÜ)
create table if not exists public.kurumlar (
  id uuid primary key default gen_random_uuid(),
  il text not null,
  ad text not null check (length(trim(ad)) > 0),
  tur text not null default 'diger' check (tur in ('hastane','klinik','bayi','diger')),
  ust_id uuid references public.kurumlar(id) on delete set null,
  notlar text,
  olusturan uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint kurumlar_ust_kendisi_chk check (ust_id is null or ust_id <> id)
);
create index if not exists kurumlar_il_idx on public.kurumlar (il);
create index if not exists kurumlar_ust_idx on public.kurumlar (ust_id);

-- 2) Kişiler: kuruma bağlı; rol serbest metin değil, sınırlı liste + unvan serbest
create table if not exists public.kisiler (
  id uuid primary key default gen_random_uuid(),
  kurum_id uuid references public.kurumlar(id) on delete set null,
  ad text not null check (length(trim(ad)) > 0),
  rol text not null default 'diger' check (rol in ('hekim','hemsire','teknisyen','satinalma','bayi_yetkilisi','yonetici','diger')),
  unvan text,
  tel text,
  eposta text,
  notlar text,
  olusturan uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists kisiler_kurum_idx on public.kisiler (kurum_id);

-- 3) Kart ilişkisi (nullable; kurum/kişi silinirse kart kalır)
alter table public.isler add column if not exists kurum_id uuid references public.kurumlar(id) on delete set null;
alter table public.isler add column if not exists kisi_id uuid references public.kisiler(id) on delete set null;
create index if not exists isler_kurum_idx on public.isler (kurum_id);
create index if not exists isler_kisi_idx on public.isler (kisi_id);

-- 4) updated_at + olusturan koruması (isler_touch / isler_sahip ile aynı mantık, ortak fonksiyon)
create or replace function public.crm_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.olusturan := auth.uid();
  else new.olusturan := old.olusturan; new.updated_at := now(); end if;
  return new;
end $$;
drop trigger if exists kurumlar_touch on public.kurumlar;
create trigger kurumlar_touch before insert or update on public.kurumlar
for each row execute function public.crm_touch();
drop trigger if exists kisiler_touch on public.kisiler;
create trigger kisiler_touch before insert or update on public.kisiler
for each row execute function public.crm_touch();

-- 5) RLS: izin listesine bağlı 4 politika
alter table public.kurumlar enable row level security;
alter table public.kisiler enable row level security;
do $$
declare t text;
begin
  foreach t in array array['kurumlar','kisiler'] loop
    execute format('drop policy if exists "izinli okur" on public.%I', t);
    execute format('drop policy if exists "izinli ekler" on public.%I', t);
    execute format('drop policy if exists "izinli gunceller" on public.%I', t);
    execute format('drop policy if exists "izinli siler" on public.%I', t);
    execute format('create policy "izinli okur" on public.%I for select to authenticated using ((select private.izinli_mi()))', t);
    execute format('create policy "izinli ekler" on public.%I for insert to authenticated with check ((select private.izinli_mi()))', t);
    execute format('create policy "izinli gunceller" on public.%I for update to authenticated using ((select private.izinli_mi())) with check ((select private.izinli_mi()))', t);
    execute format('create policy "izinli siler" on public.%I for delete to authenticated using ((select private.izinli_mi()))', t);
  end loop;
end $$;
revoke all on public.kurumlar, public.kisiler from anon;

-- 6) Değişiklik geçmişi (001'deki private.kaydet_degisiklik)
drop trigger if exists kurumlar_gecmis on public.kurumlar;
create trigger kurumlar_gecmis after insert or update or delete on public.kurumlar
for each row execute function private.kaydet_degisiklik('id');
drop trigger if exists kisiler_gecmis on public.kisiler;
create trigger kisiler_gecmis after insert or update or delete on public.kisiler
for each row execute function private.kaydet_degisiklik('id');

-- 7) Realtime (zaten ekliyse atla)
do $$
declare t text;
begin
  foreach t in array array['kurumlar','kisiler'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
