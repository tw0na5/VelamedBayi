-- 014 · Satış fırsatı / teklif / ihale takibi (B-205) — SADE: yeni tablo yok, faaliyet kartına opsiyonel alanlar
-- DURUM: TASLAK (uygulanmadı). Onaydan sonra CLI ile uygulanır, sonra supabase.sql'e işlenir.
-- Yalnızca nullable sütunlar, check kısıtları ve kısmi indeksler; veri silmez, mevcut satırlar etkilenmez. Tekrar çalıştırılabilir.
-- firsat_asama null = fırsat değil (kart sıradan faaliyet). Ürün kombinasyonu mevcut urunler[] alanından gelir.
-- RLS değişmez (faaliyetler politikaları satır bazlı, sütunları kapsar). Değişiklik geçmişi (faaliyetler_gecmis) ve realtime kendiliğinden kapsar.
-- KVKK: rakip/kayip_nedeni iş içeriğidir; hasta bilgisi yazılmaz.

alter table public.faaliyetler add column if not exists firsat_asama text;
alter table public.faaliyetler add column if not exists tahmini_tutar numeric(14,2);
alter table public.faaliyetler add column if not exists teklif_tarihi date;
alter table public.faaliyetler add column if not exists ihale_tarihi date;
alter table public.faaliyetler add column if not exists rakip text;
alter table public.faaliyetler add column if not exists kayip_nedeni text;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_firsat_asama_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_firsat_asama_chk
      check (firsat_asama is null or firsat_asama in ('ilgi','demo','teklif','ihale','kazanildi','kaybedildi'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_tahmini_tutar_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_tahmini_tutar_chk
      check (tahmini_tutar is null or (tahmini_tutar >= 0 and tahmini_tutar < 100000000000));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_rakip_len_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_rakip_len_chk check (rakip is null or char_length(rakip) <= 200);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'faaliyetler_kayip_nedeni_len_chk' and conrelid = 'public.faaliyetler'::regclass) then
    alter table public.faaliyetler add constraint faaliyetler_kayip_nedeni_len_chk check (kayip_nedeni is null or char_length(kayip_nedeni) <= 500);
  end if;
end $$;

comment on column public.faaliyetler.firsat_asama is 'Null = fırsat değil. ilgi/demo/teklif/ihale = açık; kazanildi/kaybedildi = kapalı.';
comment on column public.faaliyetler.tahmini_tutar is 'Tahmini ciro, TL (KDV hariç varsayılır). Yalnızca fırsat kartında anlamlı.';
comment on column public.faaliyetler.teklif_tarihi is 'Teklif verilen/verilecek tarih (Bu hafta önerisi için).';
comment on column public.faaliyetler.ihale_tarihi is 'İhale tarihi (Bu hafta önerisi için).';
comment on column public.faaliyetler.rakip is 'Rakip firma/ürün, serbest metin (≤200).';
comment on column public.faaliyetler.kayip_nedeni is 'firsat_asama = kaybedildi iken neden (≤500). KVKK: hasta bilgisi yazılmaz.';

-- Açık/kapalı fırsat listesi ve huni için; yaklaşan teklif/ihale için
create index if not exists faaliyetler_firsat_idx on public.faaliyetler (firsat_asama) where firsat_asama is not null;
create index if not exists faaliyetler_teklif_tarihi_idx on public.faaliyetler (teklif_tarihi) where teklif_tarihi is not null;
create index if not exists faaliyetler_ihale_tarihi_idx on public.faaliyetler (ihale_tarihi) where ihale_tarihi is not null;
