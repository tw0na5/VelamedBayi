-- 002 · Kartı kişiye atama (B-101)
-- DURUM: UYGULANDI 2026-11-28 (MCP). Doğrulandı ve supabase.sql'e işlendi.
-- Yalnızca sütun ekler; boş (null) = kartın ilinin sorumlusu geçerli. Tekrar çalıştırılabilir.
alter table public.isler add column if not exists atanan text;
alter table public.isler drop constraint if exists isler_atanan_chk;
alter table public.isler add constraint isler_atanan_chk check (atanan is null or atanan in ('Yıldırım','Tuna','Hakan'));
