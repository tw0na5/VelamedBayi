-- 005 · Aynı ilde aynı adlı kurum engeli (B-102, kod inceleme bulgu 5)
-- DURUM: UYGULANDI 2026-11-28 (Supabase CLI).
-- Yalnızca indeks ve kısıt ekler, veri silmez. Tekrar çalıştırılabilir. (Kişilerde bilinçli olarak tekil kısıt yok.)
create unique index if not exists kurumlar_il_ad_tekil on public.kurumlar (il, lower(trim(ad)));
alter table public.kurumlar drop constraint if exists kurumlar_ad_uzunluk_chk;
alter table public.kurumlar add constraint kurumlar_ad_uzunluk_chk check (length(ad) <= 200);
