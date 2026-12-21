-- Codekita — Audit log admin + kunci role (jalankan sekali di Supabase Dashboard > SQL Editor)
-- Aman dijalankan ulang. Setelah ini, setiap INSERT/UPDATE/DELETE oleh admin di tabel
-- penting otomatis tercatat di admin_audit_logs (siapa, kapan, aksi, data lama/baru).

alter table public.admin_audit_logs add column if not exists admin_email text;
alter table public.admin_audit_logs add column if not exists admin_name text;

create or replace function public.audit_admin_change() returns trigger
language plpgsql security definer set search_path=public as $$
declare
  v_email text; v_name text; v_id text;
begin
  select email into v_email from auth.users where id = auth.uid();
  select full_name into v_name from public.profiles where id = auth.uid();
  v_id := coalesce(
    (case when TG_OP='DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'code',
    (case when TG_OP='DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'slug',
    (case when TG_OP='DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'id');
  insert into public.admin_audit_logs(admin_id, admin_email, admin_name, action, entity, entity_id, detail)
  values (
    auth.uid(), v_email, v_name,
    case TG_OP when 'INSERT' then 'create' when 'UPDATE' then 'update' else 'delete' end,
    TG_TABLE_NAME, v_id,
    jsonb_build_object(
      'old', case when TG_OP='INSERT' then null else to_jsonb(old) end,
      'new', case when TG_OP='DELETE' then null else to_jsonb(new) end));
  return coalesce(new, old);
end $$;

do $$ declare t text; begin
  foreach t in array array['products','orders','vouchers','reviews','profiles','categories','banners']
  loop
    execute format('drop trigger if exists audit_admin_change on public.%I', t);
    execute format('create trigger audit_admin_change after insert or update or delete on public.%I for each row execute function public.audit_admin_change()', t);
  end loop;
end $$;

-- Audit log hanya boleh dibaca admin; tidak bisa diubah/dihapus lewat API (anti utak-atik).
drop policy if exists audit_admin on public.admin_audit_logs;
drop policy if exists audit_admin_read on public.admin_audit_logs;
create policy audit_admin_read on public.admin_audit_logs for select using(public.is_admin());
revoke insert, update, delete on public.admin_audit_logs from anon, authenticated;
grant select on public.admin_audit_logs to authenticated;

-- Pastikan policy hapus pesanan sendiri ada (untuk tombol Hapus Permanen pelanggan):
drop policy if exists own_orders_delete on public.orders;
create policy own_orders_delete on public.orders for delete using(user_id=auth.uid() or public.is_admin());

-- ============================================================
-- LANGKAH TERAKHIR (manual): jadikan akunmu super_admin.
-- 1) Daftar/login dulu di website pakai email yang akan jadi admin.
-- 2) Ganti EMAIL_KAMU di bawah dengan email itu, lalu jalankan baris ini saja:
--
-- update public.profiles set role='super_admin'
-- where id = (select id from auth.users where email='EMAIL_KAMU');
--
-- 3) Verifikasi (hasil harus 1 baris role=super_admin):
-- select p.full_name, u.email, p.role from public.profiles p
-- join auth.users u on u.id=p.id where p.role <> 'customer';
-- ============================================================
