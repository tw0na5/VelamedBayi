-- Bayi Sorumluluk Haritası: Supabase SQL Editor'de bir kez çalıştırın.

create table if not exists public.iller (
  il          text primary key,
  sorumlu     text check (sorumlu in ('Yıldırım','Tuna','Hakan')),
  bayi        text,
  yetkili     text,
  tel         text,
  adres       text,
  notlar      text,
  isler       jsonb not null default '[]'::jsonb,
  updated_at  timestamptz not null default now(),
  updated_by  uuid default auth.uid()
);

-- Her değişiklikte zaman ve kişi bilgisini güncelle
create or replace function public.iller_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

drop trigger if exists iller_touch on public.iller;
create trigger iller_touch before insert or update on public.iller
for each row execute function public.iller_touch();

-- Güvenlik: sadece giriş yapmış kullanıcılar okuyup yazabilir
alter table public.iller enable row level security;

drop policy if exists "giris yapan okur" on public.iller;
create policy "giris yapan okur" on public.iller
  for select to authenticated using (true);

drop policy if exists "giris yapan ekler" on public.iller;
create policy "giris yapan ekler" on public.iller
  for insert to authenticated with check (true);

drop policy if exists "giris yapan gunceller" on public.iller;
create policy "giris yapan gunceller" on public.iller
  for update to authenticated using (true) with check (true);

-- Canlı güncelleme (Realtime) için tabloyu yayına ekle
alter publication supabase_realtime add table public.iller;

-- İzin listesi: sadece bu listedeki kullanıcılar verileri görüp değiştirebilir.
-- Dışarıdan açılan hesaplar hiçbir şey göremez.
create table public.izinli_kullanicilar (
  user_id uuid primary key references auth.users(id) on delete cascade,
  eklenme timestamptz not null default now()
);
alter table public.izinli_kullanicilar enable row level security;

create schema if not exists private;
grant usage on schema private to authenticated;
create function private.izinli_mi() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.izinli_kullanicilar where user_id = (select auth.uid()));
$$;
revoke execute on function private.izinli_mi() from public, anon;
grant execute on function private.izinli_mi() to authenticated;

alter policy "giris yapan okur" on public.iller using ((select private.izinli_mi()));
alter policy "giris yapan ekler" on public.iller with check ((select private.izinli_mi()));
alter policy "giris yapan gunceller" on public.iller using ((select private.izinli_mi())) with check ((select private.izinli_mi()));

-- Yeni kullanıcıyı Authentication > Users'tan ekledikten sonra izin verin:
-- insert into public.izinli_kullanicilar (user_id)
-- select id from auth.users where email = 'kullaniciadi@bayi.local';

-- Referans koduyla kayıt. Kod veritabanında şifrelenmiş (hash) tutulur; tarayıcıya hiç gönderilmez.
create table private.ayarlar (anahtar text primary key, deger text not null);
revoke all on private.ayarlar from public, anon, authenticated;
-- Kodu belirlemek/değiştirmek için (KODUNUZ yerine yeni kodu yazın):
-- insert into private.ayarlar values ('referans_hash', extensions.crypt('KODUNUZ', extensions.gen_salt('bf')))
--   on conflict (anahtar) do update set deger = excluded.deger;
-- public.kayit_ol: kodu kontrol eder, kullanıcıyı açar ve izin listesine ekler. (Tanım canlıdan alındı, 2026-11-28.)
create or replace function public.kayit_ol(kullanici text, sifre text, referans text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  k text := lower(trim(kullanici));
  e text;
  uid uuid := gen_random_uuid();
  h text;
begin
  select deger into h from private.ayarlar where anahtar = 'referans_hash';
  if referans is null or h is null or extensions.crypt(referans, h) <> h then
    raise exception 'Referans kodu hatalı.' using errcode = 'P0001';
  end if;
  if k !~ '^[a-z0-9._-]{3,30}$' then
    raise exception 'Kullanıcı adı 3-30 karakter olmalı; sadece harf, rakam, nokta, tire ve alt çizgi kullanılabilir.' using errcode = 'P0001';
  end if;
  if sifre is null or length(sifre) < 6 then
    raise exception 'Şifre en az 6 karakter olmalı.' using errcode = 'P0001';
  end if;
  e := k || '@bayi.local';
  if exists (select 1 from auth.users where email = e) then
    raise exception 'Bu kullanıcı adı alınmış.' using errcode = 'P0001';
  end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e,
    extensions.crypt(sifre, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('kayit','referans'), now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  insert into public.izinli_kullanicilar (user_id) values (uid);
  return k;
end $$;
-- Canlıdaki yetki: anon ve authenticated çalıştırabilir (kayıt girişten önce yapılır). Varsayılan PUBLIC yetkisiyle aynı sonuç.
grant execute on function public.kayit_ol(text, text, text) to anon, authenticated;

-- İş Panosu (Trello tarzı kartlar)
create table public.isler (
  id uuid primary key default gen_random_uuid(),
  il text not null,
  baslik text not null check (length(trim(baslik)) > 0),
  aciklama text,
  durum text not null default 'yapilacak' check (durum in ('yapilacak','devam','tamam')),
  sira double precision not null default extract(epoch from now()),
  tarih date,
  olusturan uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index isler_il_idx on public.isler (il);
create function public.isler_touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger isler_touch before update on public.isler
for each row execute function public.isler_touch();
alter table public.isler enable row level security;
create policy "izinli okur" on public.isler for select to authenticated using ((select private.izinli_mi()));
create policy "izinli ekler" on public.isler for insert to authenticated with check ((select private.izinli_mi()));
create policy "izinli gunceller" on public.isler for update to authenticated using ((select private.izinli_mi())) with check ((select private.izinli_mi()));
create policy "izinli siler" on public.isler for delete to authenticated using ((select private.izinli_mi()));
alter publication supabase_realtime add table public.isler;

-- ===== Migration 001 (uygulandı 2026-11-28) =====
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

-- ===== Migration 002 (uygulandı 2026-11-28) =====
alter table public.isler add column if not exists atanan text;
alter table public.isler drop constraint if exists isler_atanan_chk;
alter table public.isler add constraint isler_atanan_chk check (atanan is null or atanan in ('Yıldırım','Tuna','Hakan'));

-- ===== Migration 003 (uygulandı 2026-11-28, SQL Editor) =====
create table if not exists private.kayit_denemeleri (
  id bigint generated always as identity primary key,
  zaman timestamptz not null default now(),
  ip text
);
create index if not exists kayit_denemeleri_zaman_idx on private.kayit_denemeleri (zaman);

create or replace function public.kayit_ol(kullanici text, sifre text, referans text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  k text := lower(trim(kullanici));
  e text;
  uid uuid := gen_random_uuid();
  h text;
begin
  if (select count(*) from private.kayit_denemeleri where zaman > now() - interval '15 minutes') >= 10 then
    raise exception 'Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.' using errcode = 'P0001';
  end if;
  select deger into h from private.ayarlar where anahtar = 'referans_hash';
  if referans is null or h is null or extensions.crypt(referans, h) <> h then
    insert into private.kayit_denemeleri (ip)
      values (split_part(coalesce(current_setting('request.headers', true)::jsonb->>'x-forwarded-for', ''), ',', 1));
    delete from private.kayit_denemeleri where zaman < now() - interval '30 days';
    perform pg_sleep(1);
    return null; -- istemci null'u "Referans kodu hatalı" olarak gösterir
  end if;
  if k !~ '^[a-z0-9._-]{3,30}$' then
    raise exception 'Kullanıcı adı 3-30 karakter olmalı; sadece harf, rakam, nokta, tire ve alt çizgi kullanılabilir.' using errcode = 'P0001';
  end if;
  if sifre is null or length(sifre) < 6 then
    raise exception 'Şifre en az 6 karakter olmalı.' using errcode = 'P0001';
  end if;
  e := k || '@bayi.local';
  if exists (select 1 from auth.users where email = e) then
    raise exception 'Bu kullanıcı adı alınmış.' using errcode = 'P0001';
  end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e,
    extensions.crypt(sifre, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('kayit','referans'), now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  insert into public.izinli_kullanicilar (user_id) values (uid);
  return k;
end $$;
grant execute on function public.kayit_ol(text, text, text) to anon, authenticated;

-- ===== Migration 004 (uygulandı 2026-11-28, Supabase CLI) =====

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

-- ===== Migration 005 (uygulandı 2026-11-28, Supabase CLI) =====
create unique index if not exists kurumlar_il_ad_tekil on public.kurumlar (il, lower(trim(ad)));
alter table public.kurumlar drop constraint if exists kurumlar_ad_uzunluk_chk;
alter table public.kurumlar add constraint kurumlar_ad_uzunluk_chk check (length(ad) <= 200);

-- ===== Migration 006 (uygulandı 2026-11-28, Supabase CLI) =====
-- Seri no için unique kısıt YOK (kaynak listede aynı seri birden çok yerde geçebiliyor); (urun, lower(seri_no)) normal indeks + dogrulama_gerekli kuyruğu.
-- KVKK: hasta kimliği / sağlık verisi alanı yoktur.

-- 1) Cihazlar: her satır bir fiziksel parça (monitör, modül, kablo, prob...). ust_id parçayı monitöre / ana cihaza bağlar.
create table if not exists public.cihazlar (
  id uuid primary key default gen_random_uuid(),
  urun text not null check (length(trim(urun)) > 0),
  parca_tipi text not null default 'diger' check (parca_tipi in ('monitor','modul','kanal_kablosu','guc_kablosu','modul_kablosu','parmak_probu','buyuk_cihaz','kucuk_cihaz','kamera_kolu','diger')),
  alt_tip text,
  seri_no text,
  lot text,
  ust_id uuid references public.cihazlar(id) on delete set null,
  set_no text,
  durum text not null default 'bilinmiyor' check (durum in ('ofiste','demoda','sahada_kullanimda','satildi','serviste','bilinmiyor')),
  kurum_id uuid references public.kurumlar(id) on delete set null,
  konum_notu text,
  sorumlu text check (sorumlu is null or sorumlu in ('Yıldırım','Tuna','Hakan')),
  demo_baslangic date,
  demo_bitis date,
  dogrulama_gerekli boolean not null default false,
  dogrulama_notu text,
  kaynak text,
  notlar text,
  olusturan uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cihazlar_ust_kendisi_chk check (ust_id is null or ust_id <> id),
  constraint cihazlar_demo_tarih_chk check (demo_baslangic is null or demo_bitis is null or demo_bitis >= demo_baslangic)
);
create index if not exists cihazlar_seri_idx on public.cihazlar (urun, lower(seri_no));
create index if not exists cihazlar_ust_idx on public.cihazlar (ust_id);
create index if not exists cihazlar_kurum_idx on public.cihazlar (kurum_id);
create index if not exists cihazlar_durum_idx on public.cihazlar (durum);
create index if not exists cihazlar_dogrulama_idx on public.cihazlar (dogrulama_gerekli) where dogrulama_gerekli;
create index if not exists cihazlar_set_idx on public.cihazlar (urun, set_no);

-- 2) Hareketler: zimmet / konum / durum geçmişi (tetikleyici yazar; elle not da eklenebilir)
create table if not exists public.cihaz_hareketleri (
  id uuid primary key default gen_random_uuid(),
  cihaz_id uuid not null references public.cihazlar(id) on delete cascade,
  tarih timestamptz not null default now(),
  eski_durum text,
  yeni_durum text,
  eski_kurum_id uuid references public.kurumlar(id) on delete set null,
  yeni_kurum_id uuid references public.kurumlar(id) on delete set null,
  konum_notu text,
  aciklama text,
  yapan uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists cihaz_hareket_cihaz_idx on public.cihaz_hareketleri (cihaz_id, tarih desc);
create index if not exists cihaz_hareket_yeni_kurum_idx on public.cihaz_hareketleri (yeni_kurum_id);

-- 3) updated_at + olusturan koruması (004'teki crm_touch); hareketlerde yapan sahteciliğine karşı ayrı fonksiyon
drop trigger if exists cihazlar_touch on public.cihazlar;
create trigger cihazlar_touch before insert or update on public.cihazlar
for each row execute function public.crm_touch();

create or replace function public.cihaz_hareket_yapan() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.yapan := auth.uid();
  return new;
end $$;
drop trigger if exists cihaz_hareketleri_yapan on public.cihaz_hareketleri;
create trigger cihaz_hareketleri_yapan before insert on public.cihaz_hareketleri
for each row execute function public.cihaz_hareket_yapan();

-- 4) Durum / kurum / konum_notu değişince otomatik hareket kaydı (insert'te ilk kayıt)
create or replace function public.cihaz_hareket_yaz() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.cihaz_hareketleri (cihaz_id, yeni_durum, yeni_kurum_id, konum_notu, aciklama)
    values (new.id, new.durum, new.kurum_id, new.konum_notu, 'ilk kayıt');
  elsif new.durum is distinct from old.durum or new.kurum_id is distinct from old.kurum_id or new.konum_notu is distinct from old.konum_notu then
    insert into public.cihaz_hareketleri (cihaz_id, eski_durum, yeni_durum, eski_kurum_id, yeni_kurum_id, konum_notu)
    values (new.id, old.durum, new.durum, old.kurum_id, new.kurum_id, new.konum_notu);
  end if;
  return null;
end $$;
drop trigger if exists cihazlar_hareket on public.cihazlar;
create trigger cihazlar_hareket after insert or update on public.cihazlar
for each row execute function public.cihaz_hareket_yaz();

-- 5) RLS: izin listesine bağlı 4 politika
alter table public.cihazlar enable row level security;
alter table public.cihaz_hareketleri enable row level security;
do $$
declare t text;
begin
  foreach t in array array['cihazlar','cihaz_hareketleri'] loop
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
revoke all on public.cihazlar, public.cihaz_hareketleri from anon;

-- 6) Değişiklik geçmişi (001'deki private.kaydet_degisiklik)
drop trigger if exists cihazlar_gecmis on public.cihazlar;
create trigger cihazlar_gecmis after insert or update or delete on public.cihazlar
for each row execute function private.kaydet_degisiklik('id');
drop trigger if exists cihaz_hareketleri_gecmis on public.cihaz_hareketleri;
create trigger cihaz_hareketleri_gecmis after insert or update or delete on public.cihaz_hareketleri
for each row execute function private.kaydet_degisiklik('id');

-- 7) Realtime (zaten ekliyse atla)
do $$
declare t text;
begin
  foreach t in array array['cihazlar','cihaz_hareketleri'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ===== Migration 007 (uygulandı 2026-11-28, Supabase CLI) =====
-- Planlanan ≠ gerçekleşen: durum (planlandi/gerceklesti/iptal); planlanan_tarih ve gerceklesen_tarih ayrı alanlar.
-- KVKK: hasta kimliği / sağlık verisi YAZILMAZ (notlar, ozet, ham_metin için geçerli; arayüz uyarı gösterir). Kişi = hekim/personel.
-- urunler text[] bilinçli olarak check ile sınırlı değil; arayüz listeden seçtirir (Casibrain BR-100, Narcotrend, SafeLM, LMA, Nutrivent, diger).

-- 1) Faaliyetler
create table if not exists public.faaliyetler (
  id uuid primary key default gen_random_uuid(),
  tur text not null default 'ziyaret' check (tur in ('ziyaret','hekim_gorusmesi','demo','egitim','kurulum','teknik_servis','teslim','satinalma_gorusmesi','bayi_gorusmesi','ihale','kongre','diger')),
  durum text not null default 'gerceklesti' check (durum in ('planlandi','gerceklesti','iptal')),
  planlanan_tarih timestamptz,
  gerceklesen_tarih timestamptz,
  kurum_id uuid references public.kurumlar(id) on delete set null,
  kisi_id uuid references public.kisiler(id) on delete set null,
  urunler text[] not null default '{}',
  cihaz_id uuid references public.cihazlar(id) on delete set null,
  is_id uuid references public.isler(id) on delete set null,
  ozet text,
  notlar text,
  ham_metin text,
  sonuc text check (sonuc is null or sonuc in ('olumlu','notr','olumsuz','belirsiz')),
  sonraki_adim text,
  takip_tarihi date,
  sorumlu text check (sorumlu is null or sorumlu in ('Yıldırım','Tuna','Hakan')),
  kaynak text not null default 'manuel' check (kaynak in ('manuel','dikte','trello')),
  kaynak_url text,
  olusturan uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.faaliyetler.kisi_id is 'Ana muhatap. Ek kişiler (çoklu hekim) faaliyet_kisileri tablosunda.';
comment on column public.faaliyetler.notlar is 'KVKK: hasta adı/kimliği/sağlık verisi YAZILMAZ. Yalnızca iş görüşmesi içeriği.';
comment on column public.faaliyetler.ozet is 'KVKK: hasta bilgisi yazılmaz. Tek satırlık özet (rapor ve zaman çizelgesinde görünür).';
comment on column public.faaliyetler.ham_metin is 'Sesli diktenin düzeltilmemiş hali; ozet/notlardan ayrı tutulur. KVKK: hasta bilgisi yazılmaz.';
comment on column public.faaliyetler.kaynak_url is 'Trello vb. kaynak bağlantısı (B-104 içe aktarma için).';

-- Veri tutarlılığı: gerçekleşti ise gerçekleşen tarih boş kalmasın (içe aktarma/elle girişte now() atanır).
create or replace function public.faaliyet_tarih_varsayilan() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.durum = 'gerceklesti' and new.gerceklesen_tarih is null then new.gerceklesen_tarih := now(); end if;
  return new;
end $$;
drop trigger if exists faaliyetler_tarih on public.faaliyetler;
create trigger faaliyetler_tarih before insert or update on public.faaliyetler
for each row execute function public.faaliyet_tarih_varsayilan();

create index if not exists faaliyetler_kurum_idx on public.faaliyetler (kurum_id, gerceklesen_tarih desc);
create index if not exists faaliyetler_kisi_idx on public.faaliyetler (kisi_id, gerceklesen_tarih desc);
create index if not exists faaliyetler_gerceklesen_idx on public.faaliyetler (gerceklesen_tarih desc);
create index if not exists faaliyetler_planlanan_idx on public.faaliyetler (planlanan_tarih) where durum = 'planlandi';
create index if not exists faaliyetler_sorumlu_idx on public.faaliyetler (sorumlu, gerceklesen_tarih desc);
create index if not exists faaliyetler_takip_idx on public.faaliyetler (takip_tarihi) where takip_tarihi is not null;
create index if not exists faaliyetler_cihaz_idx on public.faaliyetler (cihaz_id) where cihaz_id is not null;
create index if not exists faaliyetler_is_idx on public.faaliyetler (is_id) where is_id is not null;
create index if not exists faaliyetler_urunler_idx on public.faaliyetler using gin (urunler);

-- 2) Ek kişiler (aynı görüşmede birden çok hekim)
create table if not exists public.faaliyet_kisileri (
  id uuid primary key default gen_random_uuid(),
  faaliyet_id uuid not null references public.faaliyetler(id) on delete cascade,
  kisi_id uuid not null references public.kisiler(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint faaliyet_kisileri_uq unique (faaliyet_id, kisi_id)
);
create index if not exists faaliyet_kisileri_kisi_idx on public.faaliyet_kisileri (kisi_id);

-- 3) updated_at + olusturan koruması (004'teki crm_touch)
drop trigger if exists faaliyetler_touch on public.faaliyetler;
create trigger faaliyetler_touch before insert or update on public.faaliyetler
for each row execute function public.crm_touch();

-- 4) RLS: izin listesine bağlı 4 politika
alter table public.faaliyetler enable row level security;
alter table public.faaliyet_kisileri enable row level security;
do $$
declare t text;
begin
  foreach t in array array['faaliyetler','faaliyet_kisileri'] loop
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
revoke all on public.faaliyetler, public.faaliyet_kisileri from anon;

-- 5) Değişiklik geçmişi (001'deki private.kaydet_degisiklik)
drop trigger if exists faaliyetler_gecmis on public.faaliyetler;
create trigger faaliyetler_gecmis after insert or update or delete on public.faaliyetler
for each row execute function private.kaydet_degisiklik('id');
drop trigger if exists faaliyet_kisileri_gecmis on public.faaliyet_kisileri;
create trigger faaliyet_kisileri_gecmis after insert or update or delete on public.faaliyet_kisileri
for each row execute function private.kaydet_degisiklik('id');

-- 6) Realtime (zaten ekliyse atla)
do $$
declare t text;
begin
  foreach t in array array['faaliyetler','faaliyet_kisileri'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ===== Migration 008 (uygulandı 2026-11-28, Supabase CLI) =====
-- 008 · Trello içe aktarma altyapısı (B-104). Tekrar çalıştırılabilir; veri silmez.
-- trello_ham: kart başına ham kaynak (kişisel veri). Yalnız izinli kullanıcı OKUR; yazma politikası yok, aktarım CLI (postgres rolü) ile yapılır.
-- Erkan sorumlu listesine eklenir (DECISIONS: "TAMAMLANDI - Erkan"). iller.sorumlu bilinçli olarak değişmez.
-- urunler text[] check'siz (007), değişiklik gerekmez.

-- 1) faaliyetler: doğrulama kuyruğu + idempotency
alter table public.faaliyetler add column if not exists dogrulama_gerekli boolean not null default false;
alter table public.faaliyetler add column if not exists dogrulama_notu text;
create unique index if not exists faaliyetler_kaynak_url_tekil on public.faaliyetler (kaynak_url) where kaynak_url is not null;
create index if not exists faaliyetler_dogrulama_idx on public.faaliyetler (created_at desc) where dogrulama_gerekli;

-- 2) Erkan: sorumlu/atanan check kısıtlarını genişlet (inline kısıtların otomatik adı ne olursa olsun sütundaki check'ler düşürülür)
do $$
declare r record;
begin
  for r in select c.conrelid::regclass as t, c.conname from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=any(c.conkey)
    where c.contype='c' and ((c.conrelid='public.faaliyetler'::regclass and a.attname='sorumlu') or (c.conrelid='public.cihazlar'::regclass and a.attname='sorumlu') or (c.conrelid='public.isler'::regclass and a.attname='atanan'))
  loop execute format('alter table %s drop constraint if exists %I', r.t, r.conname); end loop;
end $$;
alter table public.faaliyetler add constraint faaliyetler_sorumlu_chk check (sorumlu is null or sorumlu in ('Yıldırım','Tuna','Hakan','Erkan'));
alter table public.cihazlar add constraint cihazlar_sorumlu_chk check (sorumlu is null or sorumlu in ('Yıldırım','Tuna','Hakan','Erkan'));
alter table public.isler add constraint isler_atanan_chk check (atanan is null or atanan in ('Yıldırım','Tuna','Hakan','Erkan'));

-- 3) trello_ham
create table if not exists public.trello_ham (
  id uuid primary key default gen_random_uuid(),
  kart_id text not null unique,
  short_link text, url text, pano text, liste text,
  ad text not null, aciklama text,
  etiketler text[] not null default '{}',
  due timestamptz, date_completed timestamptz,
  checklist jsonb, yorumlar jsonb,
  aktarim_zamani timestamptz not null default now(),
  faaliyet_id uuid references public.faaliyetler(id) on delete set null
);
comment on table public.trello_ham is 'Trello dışa aktarımından ham kart satırları (kişisel veri; KVKK saklama kararı bekliyor). Yazma yalnız CLI ile.';
create index if not exists trello_ham_faaliyet_idx on public.trello_ham (faaliyet_id);
alter table public.trello_ham enable row level security;
drop policy if exists "izinli okur" on public.trello_ham;
create policy "izinli okur" on public.trello_ham for select to authenticated using ((select private.izinli_mi()));
revoke all on public.trello_ham from anon;
revoke insert, update, delete, truncate on public.trello_ham from authenticated;
grant select on public.trello_ham to authenticated;

-- GERİ ALMA (ÇALIŞTIRILMAZ; yalnız gerekirse elle, yedekten sonra):
-- delete from public.faaliyetler where kaynak='trello';
-- truncate public.trello_ham;

-- 009 · uzunluk sınırları (B-007 kısmi)
do $$
declare r record;
begin
  for r in select * from (values
    ('iller','notlar',10000),('isler','aciklama',10000),('faaliyetler','ham_metin',5000),
    ('faaliyetler','notlar',10000),('faaliyetler','dogrulama_notu',2000),('faaliyetler','sonuc',2000),
    ('faaliyetler','sonraki_adim',2000),('kurumlar','notlar',10000),('kisiler','notlar',10000)
  ) v(t,c,n) loop
    if not exists (select 1 from pg_constraint where conname=r.t||'_'||r.c||'_uzunluk' and conrelid=('public.'||r.t)::regclass) then
      execute format('alter table public.%I add constraint %I check (char_length(%I) <= %s)', r.t, r.t||'_'||r.c||'_uzunluk', r.c, r.n);
    end if;
  end loop;
end $$;

-- ===== Migration 010 (uygulandı 2026-11-29, yerel CLI) =====
-- Stok = hareket toplamı (kalem × kişi). Negatif stok DB'de engellenmez; arayüz uyarı gösterir.
-- Transfer: tek hareket değil, aynı transfer_id'li iki satır (kaynak -n, hedef +n); istemci tek insert çağrısında (atomik) yazar.
-- Sütun adı "not" SQL ayrılmış sözcüğü olduğundan notu (kullanıcının "not" alanı) olarak adlandırıldı.
-- KVKK: hasta kimliği / sağlık verisi alanı yoktur.

-- 1) Kalemler: urun + numara + lot kombinasyonu (SKT lota bağlıdır)
create table if not exists public.stok_kalemleri (
  id uuid primary key default gen_random_uuid(),
  urun text not null default 'LMA' check (length(trim(urun)) > 0 and char_length(urun) <= 100),
  numara text check (numara is null or char_length(numara) <= 50),
  lot text not null check (length(trim(lot)) > 0 and char_length(lot) <= 100),
  skt date,
  aciklama text check (aciklama is null or char_length(aciklama) <= 2000),
  olusturan uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- unique(urun, numara, lot): numara null olabildiği için coalesce'li; lot büyük/küçük harf duyarsız
create unique index if not exists stok_kalemleri_tekil_idx on public.stok_kalemleri (urun, coalesce(numara, ''), lower(lot));
create index if not exists stok_kalemleri_skt_idx on public.stok_kalemleri (skt);

-- 2) Hareketler: miktar + giriş / - çıkış; kisi = stoğun bulunduğu yer
create table if not exists public.stok_hareketleri (
  id uuid primary key default gen_random_uuid(),
  kalem_id uuid not null references public.stok_kalemleri(id) on delete restrict,
  miktar int not null check (miktar <> 0 and abs(miktar) <= 1000000),
  kisi text not null check (kisi in ('Yıldırım','Tuna','Hakan','Erkan','depo')),
  tur text not null check (tur in ('giris','transfer','kullanim','sayim','iade')),
  transfer_id uuid,
  kurum_id uuid references public.kurumlar(id) on delete set null,
  notu text check (notu is null or char_length(notu) <= 2000),
  olusturan uuid default auth.uid(),
  created_at timestamptz not null default now(),
  -- giriş/iade yalnızca +, kullanım yalnızca -; transfer (iki satır) ve sayım (düzeltme farkı) iki yönlü
  constraint stok_hareketleri_isaret_chk check (case when tur in ('giris','iade') then miktar > 0 when tur = 'kullanim' then miktar < 0 else true end),
  constraint stok_hareketleri_transfer_chk check (tur = 'transfer' or transfer_id is null)
);
create index if not exists stok_hareket_kalem_idx on public.stok_hareketleri (kalem_id, created_at desc);
create index if not exists stok_hareket_kisi_idx on public.stok_hareketleri (kisi);
create index if not exists stok_hareket_kurum_idx on public.stok_hareketleri (kurum_id);
create index if not exists stok_hareket_transfer_idx on public.stok_hareketleri (transfer_id) where transfer_id is not null;
create index if not exists stok_hareket_tarih_idx on public.stok_hareketleri (created_at desc);

-- 3) Kişi bazlı güncel stok (RLS çağıran kullanıcıya göre uygulanır)
create or replace view public.stok_durum with (security_invoker = true) as
select kalem_id, kisi, sum(miktar)::int as adet, max(created_at) as son_hareket
from public.stok_hareketleri group by kalem_id, kisi;
revoke all on public.stok_durum from anon;
grant select on public.stok_durum to authenticated;

-- 4) updated_at + olusturan koruması (004 crm_touch); hareketlerde olusturan sahteciliğine karşı ayrı fonksiyon
drop trigger if exists stok_kalemleri_touch on public.stok_kalemleri;
create trigger stok_kalemleri_touch before insert or update on public.stok_kalemleri
for each row execute function public.crm_touch();

create or replace function public.stok_hareket_sahip() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.olusturan := auth.uid(); new.created_at := now();
  else new.olusturan := old.olusturan; new.created_at := old.created_at; end if;
  return new;
end $$;
drop trigger if exists stok_hareketleri_sahip on public.stok_hareketleri;
create trigger stok_hareketleri_sahip before insert or update on public.stok_hareketleri
for each row execute function public.stok_hareket_sahip();

-- 5) RLS: izin listesine bağlı 4 politika
alter table public.stok_kalemleri enable row level security;
alter table public.stok_hareketleri enable row level security;
do $$
declare t text;
begin
  foreach t in array array['stok_kalemleri','stok_hareketleri'] loop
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
-- Hareketler defter gibidir: düzeltme yeni (sayım/ters) hareketle yapılır; güncelleme/silme politikası yok.
drop policy if exists "izinli gunceller" on public.stok_hareketleri;
drop policy if exists "izinli siler" on public.stok_hareketleri;

revoke all on public.stok_kalemleri, public.stok_hareketleri from anon;

-- 6) Değişiklik geçmişi (001'deki private.kaydet_degisiklik)
drop trigger if exists stok_kalemleri_gecmis on public.stok_kalemleri;
create trigger stok_kalemleri_gecmis after insert or update or delete on public.stok_kalemleri
for each row execute function private.kaydet_degisiklik('id');
drop trigger if exists stok_hareketleri_gecmis on public.stok_hareketleri;
create trigger stok_hareketleri_gecmis after insert or update or delete on public.stok_hareketleri
for each row execute function private.kaydet_degisiklik('id');

-- 7) Realtime (zaten ekliyse atla)
do $$
declare t text;
begin
  foreach t in array array['stok_kalemleri','stok_hareketleri'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ===== Migration 011 (uygulandı 2026-11-29, yerel CLI) =====
alter table public.kurumlar add column if not exists lat double precision;
alter table public.kurumlar add column if not exists lon double precision;
alter table public.kurumlar drop constraint if exists kurumlar_konum_chk;
alter table public.kurumlar add constraint kurumlar_konum_chk check ((lat is null and lon is null) or (lat between 35 and 43 and lon between 25 and 45.5));

-- ===== Migration 012 (uygulandı 2026-11-29, yerel CLI) =====
-- Kurum bağı zaten cihazlar.kurum_id ile var; bu sütun cihazın hangi hocanın yanında olduğunu tutar.
-- Hoca silinirse cihaz kalır (on delete set null). Değişiklik geçmişi tetikleyicisi (cihazlar_gecmis) sütunu kendiliğinden kapsar.
alter table public.cihazlar add column if not exists kisi_id uuid references public.kisiler(id) on delete set null;
create index if not exists cihazlar_kisi_idx on public.cihazlar (kisi_id) where kisi_id is not null;
comment on column public.cihazlar.kisi_id is 'Cihazın yanında bulunduğu hoca/muhatap (kaynak: konum notu); doğrulanmamış olabilir.';

-- ===== Migration 013 (uygulandı 2026-11-29, yerel CLI) =====
-- 013 · Cihaz yumuşak silme / arşiv (B-214)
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

-- ===== Migration 014 (uygulandı 2026-11-29, yerel CLI) =====
-- 014 · Satış fırsatı / teklif / ihale takibi (B-205) — SADE: yeni tablo yok, faaliyet kartına opsiyonel alanlar
-- DURUM: TASLAK (uygulanmadı). Onaydan sonra CLI ile uygulanır, sonra supabase.sql'e işlenir.
-- Yalnızca nullable sütunlar, check kısıtları ve kısmi indeksler; veri silmez, mevcut satırlar etkilenmez. Tekrar çalıştırılabilir.
-- firsat_asama null = fırsat değil (kart sıradan faaliyet). Ürün kombinasyonu mevcut urunler[] alanından gelir.
-- RLS değişmez (faaliyetler politikaları satır bazlı, sütunları kapsar). Değişiklik geçmişi (faaliyetler_gecmis) ve realtime kendiliğinden kapsar.
-- KVKK: rakip/kayip_nedeni iş içeriğidir; hasta bilgisi yazılmaz.

alter table public.faaliyetler add column if not exists firsat_asama text;
alter table public.faaliyetler add column if not exists tahmini_tutar numeric(14,2);
alter table public.faaliyetler add column if not exists teklif_tarihi date;
alter table public.faaliyetler add column if not exists ihale_tarihi date;
alter table public.faaliyetler add column if not exists rakip text;
alter table public.faaliyetler add column if not exists kayip_nedeni text;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_firsat_asama_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_firsat_asama_chk
      check (firsat_asama is null or firsat_asama in ('ilgi','demo','teklif','ihale','kazanildi','kaybedildi'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_tahmini_tutar_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_tahmini_tutar_chk
      check (tahmini_tutar is null or (tahmini_tutar >= 0 and tahmini_tutar < 100000000000));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_rakip_len_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_rakip_len_chk check (rakip is null or char_length(rakip) <= 200);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_kayip_nedeni_len_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_kayip_nedeni_len_chk check (kayip_nedeni is null or char_length(kayip_nedeni) <= 500);
  end if;
end $$;

comment on column public.faaliyetler.firsat_asama is 'Null = fırsat değil. ilgi/demo/teklif/ihale = açık; kazanildi/kaybedildi = kapalı.';
comment on column public.faaliyetler.tahmini_tutar is 'Tahmini ciro, TL (KDV hariç varsayılır). Yalnızca fırsat kartında anlamlı.';
comment on column public.faaliyetler.teklif_tarihi is 'Teklif verilen/verilecek tarih (Bu hafta önerisi için).';
comment on column public.faaliyetler.ihale_tarihi is 'İhale tarihi (Bu hafta önerisi için).';
comment on column public.faaliyetler.rakip is 'Rakip firma/ürün, serbest metin (≤200).';
comment on column public.faaliyetler.kayip_nedeni is 'firsat_asama = kaybedildi iken neden (≤500). KVKK: hasta bilgisi yazılmaz.';

-- Açık/kapalı fırsat listesi ve huni için; yaklaşan teklif/ihale için
create index if not exists faaliyetler_firsat_idx on public.faaliyetler (firsat_asama) where firsat_asama is not null;
create index if not exists faaliyetler_teklif_tarihi_idx on public.faaliyetler (teklif_tarihi) where teklif_tarihi is not null;
create index if not exists faaliyetler_ihale_tarihi_idx on public.faaliyetler (ihale_tarihi) where ihale_tarihi is not null;

-- ===== Migration 015 (uygulandı 2026-11-29, yerel CLI) =====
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

-- ===== Migration 016 (uygulandı 2026-11-30, yerel CLI) =====
alter table public.faaliyetler add column if not exists ekip text[];
alter table public.faaliyetler drop constraint if exists faaliyetler_ekip_chk;
alter table public.faaliyetler add constraint faaliyetler_ekip_chk check (ekip is null or ekip <@ array['Yıldırım','Tuna','Hakan','Erkan']::text[]);
create index if not exists faaliyetler_ekip_idx on public.faaliyetler using gin (ekip) where ekip is not null;

-- ===== Migration 017 (uygulandı 2026-11-30, yerel CLI) =====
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

-- ===== Migration 018 (uygulandı 2026-11-30, yerel CLI) =====
-- 018 · Cihaz sorumlu değişimi hareket geçmişine yazılır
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

-- ===== Migration 019 (uygulandı 2026-11-30, yerel CLI) =====
alter table public.stok_kalemleri add column if not exists birim text not null default 'adet';
alter table public.stok_kalemleri drop constraint if exists stok_kalemleri_birim_chk;
alter table public.stok_kalemleri add constraint stok_kalemleri_birim_chk check (birim in ('adet','kutu','paket','set','şişe'));
