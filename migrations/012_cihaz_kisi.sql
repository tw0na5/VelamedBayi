-- 012 · Cihaz ↔ hoca bağı (Şehir > Hastane > Klinik > Hoca > Cihaz yapısı)
-- DURUM: UYGULANDI 2026-11-29 (yerel CLI). Yalnızca nullable sütun ve indeks ekler; veri silmez. Tekrar çalıştırılabilir.
-- Kurum bağı zaten cihazlar.kurum_id ile var; bu sütun cihazın hangi hocanın yanında olduğunu tutar.
-- Hoca silinirse cihaz kalır (on delete set null). Değişiklik geçmişi tetikleyicisi (cihazlar_gecmis) sütunu kendiliğinden kapsar.
alter table public.cihazlar add column if not exists kisi_id uuid references public.kisiler(id) on delete set null;
create index if not exists cihazlar_kisi_idx on public.cihazlar (kisi_id) where kisi_id is not null;
comment on column public.cihazlar.kisi_id is 'Cihazın yanında bulunduğu hoca/muhatap (kaynak: konum notu); doğrulanmamış olabilir.';
