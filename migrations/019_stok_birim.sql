-- 019 · Stok kalemine birim (adet/kutu/paket) — geri bildirim tur 5 (Tuna: "30 kutu solüsyon")
-- DURUM: UYGULANDI 2026-11-30 (yerel CLI).
-- Yalnızca nullable+varsayılanlı sütun ekler; veri silmez. Tekrar çalıştırılabilir.
alter table public.stok_kalemleri add column if not exists birim text not null default 'adet';
alter table public.stok_kalemleri drop constraint if exists stok_kalemleri_birim_chk;
alter table public.stok_kalemleri add constraint stok_kalemleri_birim_chk check (birim in ('adet','kutu','paket','set','şişe'));
