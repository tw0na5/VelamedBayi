-- 011 · Kurum konumu (harita yakınlaştırma için)
-- DURUM: UYGULANDI 2026-11-29 (yerel CLI).
-- Yalnızca nullable sütun ekler; veri silmez. Tekrar çalıştırılabilir.
-- Konum dış servisle bulunmaz (kurum adı dışarı gönderilmez); kullanıcı haritada işaretler.
alter table public.kurumlar add column if not exists lat double precision;
alter table public.kurumlar add column if not exists lon double precision;
alter table public.kurumlar drop constraint if exists kurumlar_konum_chk;
alter table public.kurumlar add constraint kurumlar_konum_chk check ((lat is null and lon is null) or (lat between 35 and 43 and lon between 25 and 45.5));
