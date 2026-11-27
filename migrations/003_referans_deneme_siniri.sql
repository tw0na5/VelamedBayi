-- 003 · Referans kodu deneme sınırı (B-006)
-- Hatalı kod denemesi private.kayit_denemeleri'ne yazılır. Exception yerine null döner, yoksa kayıt geri alınırdı.
-- DURUM: HAZIR, UYGULANMADI (MCP apply_migration reddedildi 2026-11-28). SQL Editor'de elle çalıştırılabilir.
-- Son 15 dakikada 10 hatalı deneme varsa kayıt geçici olarak kapanır (doğru kodla bile). Tekrar çalıştırılabilir.
create table if not exists private.kayit_denemeleri (
  id bigint generated always as identity primary key,
  zaman timestamptz not null default now(),
  ip text
);
create index if not exists kayit_denemeleri_zaman_idx on private.kayit_denemeleri (zaman);

create or replace function public.kayit_ol(kullanici text, sifre text, referans text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  k text := lower(trim(kullanici));
  e text;
  uid uuid := gen_random_uuid();
  h text;
begin
  if (select count(*) from private.kayit_denemeleri where zaman > now() - interval '15 minutes') >= 10 then
    raise exception 'Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.' using errcode = 'P0001';
  end if;
  select deger into h from private.ayarlar where anahtar = 'referans_hash';
  if referans is null or h is null or extensions.crypt(referans, h) <> h then
    insert into private.kayit_denemeleri (ip)
      values (split_part(coalesce(current_setting('request.headers', true)::jsonb->>'x-forwarded-for', ''), ',', 1));
    delete from private.kayit_denemeleri where zaman < now() - interval '30 days';
    perform pg_sleep(1);
    return null; -- istemci null'u "Referans kodu hatalı" olarak gösterir
  end if;
  if k !~ '^[a-z0-9._-]{3,30}$' then
    raise exception 'Kullanıcı adı 3-30 karakter olmalı; sadece harf, rakam, nokta, tire ve alt çizgi kullanılabilir.' using errcode = 'P0001';
  end if;
  if sifre is null or length(sifre) < 6 then
    raise exception 'Şifre en az 6 karakter olmalı.' using errcode = 'P0001';
  end if;
  e := k || '@bayi.local';
  if exists (select 1 from auth.users where email = e) then
    raise exception 'Bu kullanıcı adı alınmış.' using errcode = 'P0001';
  end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e,
    extensions.crypt(sifre, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('kayit','referans'), now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  insert into public.izinli_kullanicilar (user_id) values (uid);
  return k;
end $$;
grant execute on function public.kayit_ol(text, text, text) to anon, authenticated;
