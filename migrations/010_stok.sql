-- 010 · Stok: LMA numara / lot / SKT ve kişi (personel/depo) bazlı stok hareketleri (B-106)
-- DURUM: UYGULANMADI (bağlayıcı onay sorusu yanıtsız kaldı). Yalnızca ekleme yapar; veri silmez/değiştirmez. Tekrar çalıştırılabilir.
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
