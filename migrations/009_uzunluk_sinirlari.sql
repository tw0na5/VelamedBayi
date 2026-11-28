-- 009 · B-007 (kısmi): serbest metin alanlarına uzunluk sınırı. Veri silmez/değiştirmez; tekrar çalıştırılabilir.
-- DURUM: UYGULANDI 2026-11-28 (Supabase bağlayıcı), doğrulandı. Mevcut en uzun değer: faaliyetler.notlar 2425. Kalan B-007: audit saklama/silme (veri silme, onay ister).
do $$
declare r record;
begin
  for r in select * from (values
    ('iller','notlar',10000),('isler','aciklama',10000),('faaliyetler','ham_metin',5000),
    ('faaliyetler','notlar',10000),('faaliyetler','dogrulama_notu',2000),('faaliyetler','sonuc',2000),
    ('faaliyetler','sonraki_adim',2000),('kurumlar','notlar',10000),('kisiler','notlar',10000)
  ) v(t,c,n) loop
    if not exists (select 1 from pg_constraint where conname=r.t||'_'||r.c||'_uzunluk' and conrelid=('public.'||r.t)::regclass) then
      execute format('alter table public.%I add constraint %I check (char_length(%I) <= %s)', r.t, r.t||'_'||r.c||'_uzunluk', r.c, r.n);
    end if;
  end loop;
end $$;
