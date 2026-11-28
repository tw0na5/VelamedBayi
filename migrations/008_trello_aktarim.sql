-- 008 · Trello içe aktarma altyapısı (B-104). Tekrar çalıştırılabilir; veri silmez.
-- DURUM: UYGULANDI 2026-11-28 (Supabase CLI), doğrulandı. Not: authenticated için SELECT grant yok; trello_ham arayüzden okunamaz (bilinçli).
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
