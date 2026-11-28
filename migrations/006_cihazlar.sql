-- 006 · Cihaz / demo / seri no takibi ve zimmet-konum geçmişi (B-105)
-- DURUM: UYGULANDI 2026-11-28 (Supabase CLI). Doğrulandı ve supabase.sql'e işlendi.
-- Yalnızca ekleme yapar; veri silmez. Tekrar çalıştırılabilir.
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
