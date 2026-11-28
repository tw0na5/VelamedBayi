-- 007 · Faaliyet kaydı: ziyaret/görüşme/demo/eğitim... (B-103); sesli/hızlı kayıt (B-209) ve haftalık rapor (B-200) temeli
-- DURUM: UYGULANDI 2026-11-28 (Supabase CLI). Doğrulandı ve supabase.sql'e işlendi.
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
