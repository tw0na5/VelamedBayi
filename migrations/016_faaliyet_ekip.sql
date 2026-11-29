-- 016 · Faaliyete "birlikte gidilen" ekip alanı (geri bildirim tur 3: ortak ziyaret iki kişinin raporunda da sayılsın)
-- DURUM: UYGULANDI 2026-11-30 (yerel CLI).
-- Yalnızca nullable sütun ve kısıt ekler; veri silmez. Tekrar çalıştırılabilir.
alter table public.faaliyetler add column if not exists ekip text[];
alter table public.faaliyetler drop constraint if exists faaliyetler_ekip_chk;
alter table public.faaliyetler add constraint faaliyetler_ekip_chk check (ekip is null or ekip <@ array['Yıldırım','Tuna','Hakan','Erkan']::text[]);
create index if not exists faaliyetler_ekip_idx on public.faaliyetler using gin (ekip) where ekip is not null;
