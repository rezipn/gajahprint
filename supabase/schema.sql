-- Codekita web-to-print (internal gajahprint) — skema Supabase (Postgres)
-- Jalankan sekali di Supabase Dashboard > SQL Editor. Aman dijalankan ulang (idempotent sebisa mungkin).
create extension if not exists pgcrypto;

create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, role text not null default 'customer'
    check (role in ('customer','super_admin','admin_cabang','cs','produksi')),
  branch_id uuid, created_at timestamptz default now());
create table if not exists public.cities(id uuid primary key default gen_random_uuid(),name text unique not null,slug text unique not null,is_active boolean default true,sort_order int default 0);
create table if not exists public.branches(id uuid primary key default gen_random_uuid(),city_id uuid references public.cities(id),name text not null,address text,phone text,whatsapp text,is_active boolean default true);
do $$ begin
  alter table public.profiles add constraint profiles_branch_fk foreign key(branch_id) references public.branches(id) on delete set null;
exception when duplicate_object then null; end $$;
create table if not exists public.categories(id uuid primary key default gen_random_uuid(),parent_id uuid references public.categories(id),name text not null,slug text unique not null,icon text,sort_order int default 0,is_active boolean default true);
create table if not exists public.products(
  id uuid primary key default gen_random_uuid(),category_id uuid references public.categories(id),
  slug text unique not null,name text not null,description text,base_price numeric not null default 0,unit text default 'pcs',
  emoji text default '🖨️',hue text default '#ffe3e3',rating numeric default 5,review_count int default 0,
  promo_percent int,eta text,sizes jsonb default '[]',materials jsonb default '[]',finishing jsonb default '[]',
  spec_bullets jsonb default '[]',color_note text,detail_config jsonb default '{}',
  is_active boolean default true,sort_order int default 0,created_at timestamptz default now());
create table if not exists public.materials(id uuid primary key default gen_random_uuid(),product_id uuid references public.products(id) on delete cascade,name text not null,gramasi text,min_qty int default 1,sort_order int default 0);
create table if not exists public.material_guides(id uuid primary key default gen_random_uuid(),material_id uuid references public.materials(id) on delete cascade,description text,uses jsonb default '[]',tags jsonb default '[]',sort_order int default 0);
create table if not exists public.print_sides(id uuid primary key default gen_random_uuid(),product_id uuid references public.products(id) on delete cascade,name text not null,multiplier numeric default 1);
create table if not exists public.price_tiers(
  id uuid primary key default gen_random_uuid(),product_id uuid references public.products(id) on delete cascade,
  material_id uuid references public.materials(id) on delete cascade,side_id uuid references public.print_sides(id) on delete cascade,
  city_id uuid references public.cities(id),min_qty int not null default 1,max_qty int,unit_price numeric not null);
create table if not exists public.finishing_options(id uuid primary key default gen_random_uuid(),product_id uuid references public.products(id) on delete cascade,city_id uuid references public.cities(id),name text not null,flat_price numeric default 0,config jsonb default '{}');
create table if not exists public.addresses(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,label text,recipient text,phone text,address text,city text,postal_code text,is_primary boolean default false);
create table if not exists public.carts(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,guest_id text,voucher_code text,created_at timestamptz default now());
create table if not exists public.cart_items(id uuid primary key default gen_random_uuid(),cart_id uuid references public.carts(id) on delete cascade,product_slug text,product_name text,size_label text,material_label text,finishing_label text,side_label text,qty int default 1,unit_price numeric default 0,design_file_path text,design_link text,note text);
create table if not exists public.orders(
  id uuid primary key default gen_random_uuid(),code text unique not null,user_id uuid references auth.users(id),
  customer_name text,customer_phone text,city_id uuid references public.cities(id),branch_id uuid references public.branches(id),
  city_name text,branch_name text,fulfillment text default 'pickup',courier text,payment_method text,
  address_snapshot jsonb,subtotal numeric default 0,shipping_cost numeric default 0,discount numeric default 0,total numeric default 0,
  status text default 'Menunggu Pembayaran',payment_proof_path text,created_at timestamptz default now());
create table if not exists public.order_items(id uuid primary key default gen_random_uuid(),order_id uuid references public.orders(id) on delete cascade,product_slug text,product_name text,size_label text,material_label text,finishing_label text,side_label text,qty int default 1,unit_price numeric default 0,design_file_path text,design_link text,note text);
create table if not exists public.order_status_histories(id uuid primary key default gen_random_uuid(),order_id uuid references public.orders(id) on delete cascade,status text,note text,created_at timestamptz default now());
create table if not exists public.payments(id uuid primary key default gen_random_uuid(),order_id uuid references public.orders(id) on delete cascade,method text,provider text,amount numeric,status text default 'pending',proof_path text,verified_by uuid,verified_at timestamptz,created_at timestamptz default now());
create table if not exists public.shipments(id uuid primary key default gen_random_uuid(),order_id uuid references public.orders(id) on delete cascade,courier text,service text,tracking_number text,cost numeric default 0,status text,shipped_at timestamptz,delivered_at timestamptz);
create table if not exists public.vouchers(id uuid primary key default gen_random_uuid(),code text unique not null,type text default 'percent',value numeric not null,min_spend numeric default 0,max_discount numeric,quota int,used int default 0,is_active boolean default true,expires_at timestamptz);
create table if not exists public.reviews(id uuid primary key default gen_random_uuid(),product_id uuid references public.products(id) on delete cascade,order_item_id uuid references public.order_items(id),user_id uuid references auth.users(id),rating int check(rating between 1 and 5),body text,photo_path text,moderation_status text default 'pending',created_at timestamptz default now());
create table if not exists public.chats(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,branch_id uuid references public.branches(id),assigned_admin_id uuid,status text default 'open',created_at timestamptz default now());
create table if not exists public.chat_messages(id uuid primary key default gen_random_uuid(),chat_id uuid references public.chats(id) on delete cascade,sender_id uuid,body text,image_path text,is_read boolean default false,created_at timestamptz default now());
create table if not exists public.notifications(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,title text,body text,order_id uuid references public.orders(id) on delete cascade,is_read boolean default false,created_at timestamptz default now());
create table if not exists public.banners(id uuid primary key default gen_random_uuid(),city_id uuid references public.cities(id),title text,subtitle text,image_url text,link_url text,position text default 'hero',sort_order int default 0,is_active boolean default true);
create table if not exists public.pages(id uuid primary key default gen_random_uuid(),slug text unique not null,title text,body text,meta_title text,meta_description text,is_active boolean default true);
create table if not exists public.posts(id uuid primary key default gen_random_uuid(),slug text unique not null,title text,excerpt text,body text,category text,published_at timestamptz);
create table if not exists public.job_openings(id uuid primary key default gen_random_uuid(),slug text unique not null,title text,location text,type text,description text,deadline date,is_active boolean default true);
create table if not exists public.faqs(id uuid primary key default gen_random_uuid(),category text,question text,answer text,sort_order int default 0,is_active boolean default true);
create table if not exists public.search_history(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,guest_id text,keyword text,created_at timestamptz default now());
create table if not exists public.settings(key text primary key,value jsonb);
create table if not exists public.admin_audit_logs(id uuid primary key default gen_random_uuid(),admin_id uuid,action text,entity text,entity_id text,detail jsonb,created_at timestamptz default now());

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('super_admin','admin_cabang','cs','produksi')) $$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into public.profiles(id,full_name) values(new.id,new.raw_user_meta_data->>'full_name') on conflict(id) do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
-- Cegah pelanggan menaikkan role/cabang sendiri lewat API. SQL Editor/service role tetap bisa.
create or replace function public.protect_profile_role() returns trigger language plpgsql security definer set search_path=public as
$$ begin
  if auth.uid() is not null and not public.is_admin() and (new.role is distinct from old.role or new.branch_id is distinct from old.branch_id) then
    raise exception 'Role dan cabang hanya bisa diubah admin';
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles for each row execute function public.protect_profile_role();

-- RLS
do $$ declare t text; begin
  foreach t in array array['profiles','cities','branches','categories','products','materials','material_guides','print_sides','price_tiers','finishing_options','addresses','carts','cart_items','orders','order_items','order_status_histories','payments','shipments','vouchers','reviews','chats','chat_messages','notifications','banners','pages','posts','job_openings','faqs','search_history','settings','admin_audit_logs']
  loop execute format('alter table public.%I enable row level security',t); end loop;
end $$;
-- Katalog & konten: publik boleh baca, admin boleh tulis
do $$ declare t text; begin
  foreach t in array array['cities','branches','categories','products','materials','material_guides','print_sides','price_tiers','finishing_options','vouchers','banners','pages','posts','job_openings','faqs','settings']
  loop
    execute format('drop policy if exists %I on public.%I','public_read',t);
    execute format('create policy public_read on public.%I for select using(true)',t);
    execute format('drop policy if exists %I on public.%I','admin_write',t);
    execute format('create policy admin_write on public.%I for all using(public.is_admin()) with check(public.is_admin())',t);
  end loop;
end $$;
-- Data milik sendiri
drop policy if exists own_profile on public.profiles;
create policy own_profile on public.profiles for all using(id=auth.uid() or public.is_admin()) with check(id=auth.uid() or public.is_admin());
drop policy if exists own_addresses on public.addresses;
create policy own_addresses on public.addresses for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
drop policy if exists own_carts on public.carts;
create policy own_carts on public.carts for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
drop policy if exists own_cart_items on public.cart_items;
create policy own_cart_items on public.cart_items for all using(exists(select 1 from public.carts c where c.id=cart_id and (c.user_id=auth.uid() or public.is_admin()))) with check(exists(select 1 from public.carts c where c.id=cart_id and (c.user_id=auth.uid() or public.is_admin())));
drop policy if exists own_orders on public.orders;
create policy own_orders on public.orders for select using(user_id=auth.uid() or public.is_admin());
drop policy if exists own_orders_insert on public.orders;
create policy own_orders_insert on public.orders for insert with check(user_id=auth.uid() or public.is_admin());
drop policy if exists admin_orders_update on public.orders;
create policy admin_orders_update on public.orders for update using(public.is_admin()) with check(public.is_admin());
drop policy if exists admin_orders_delete on public.orders;
drop policy if exists own_orders_delete on public.orders;
create policy own_orders_delete on public.orders for delete using(user_id=auth.uid() or public.is_admin());
drop policy if exists own_order_items on public.order_items;
create policy own_order_items on public.order_items for select using(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())));
drop policy if exists own_order_items_insert on public.order_items;
create policy own_order_items_insert on public.order_items for insert with check(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())));
drop policy if exists admin_order_items_write on public.order_items;
create policy admin_order_items_write on public.order_items for update using(public.is_admin()) with check(public.is_admin());
drop policy if exists admin_order_items_delete on public.order_items;
create policy admin_order_items_delete on public.order_items for delete using(public.is_admin());
do $$ declare t text; begin
  foreach t in array array['order_status_histories','payments','shipments']
  loop
    execute format('drop policy if exists own_order_child on public.%I',t);
    execute format('create policy own_order_child on public.%I for select using(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())))',t);
    execute format('drop policy if exists admin_order_child_write on public.%I',t);
    execute format('create policy admin_order_child_write on public.%I for update using(public.is_admin()) with check(public.is_admin())',t);
    execute format('drop policy if exists admin_order_child_delete on public.%I',t);
    execute format('create policy admin_order_child_delete on public.%I for delete using(public.is_admin())',t);
  end loop;
end $$;
drop policy if exists own_payments_insert on public.payments;
create policy own_payments_insert on public.payments for insert with check(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())));
drop policy if exists admin_history_insert on public.order_status_histories;
create policy admin_history_insert on public.order_status_histories for insert with check(public.is_admin());
drop policy if exists admin_shipment_insert on public.shipments;
create policy admin_shipment_insert on public.shipments for insert with check(public.is_admin());
drop policy if exists reviews_read on public.reviews;
create policy reviews_read on public.reviews for select using(moderation_status='approved' or user_id=auth.uid() or public.is_admin());
drop policy if exists reviews_write on public.reviews;
create policy reviews_write on public.reviews for insert with check(user_id=auth.uid() or public.is_admin());
drop policy if exists reviews_admin_update on public.reviews;
create policy reviews_admin_update on public.reviews for update using(public.is_admin()) with check(public.is_admin());
drop policy if exists reviews_admin_delete on public.reviews;
create policy reviews_admin_delete on public.reviews for delete using(public.is_admin());
drop policy if exists own_chats on public.chats;
create policy own_chats on public.chats for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
drop policy if exists own_chat_messages on public.chat_messages;
create policy own_chat_messages on public.chat_messages for all using(exists(select 1 from public.chats c where c.id=chat_id and (c.user_id=auth.uid() or public.is_admin()))) with check(exists(select 1 from public.chats c where c.id=chat_id and (c.user_id=auth.uid() or public.is_admin())));
drop policy if exists own_notifications on public.notifications;
create policy own_notifications on public.notifications for select using(user_id=auth.uid() or public.is_admin());
drop policy if exists own_notifications_update on public.notifications;
create policy own_notifications_update on public.notifications for update using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
drop policy if exists admin_notifications_insert on public.notifications;
create policy admin_notifications_insert on public.notifications for insert with check(public.is_admin());
drop policy if exists admin_notifications_delete on public.notifications;
create policy admin_notifications_delete on public.notifications for delete using(public.is_admin());
drop policy if exists own_search on public.search_history;
create policy own_search on public.search_history for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
drop policy if exists audit_admin on public.admin_audit_logs;
create policy audit_admin on public.admin_audit_logs for all using(public.is_admin()) with check(public.is_admin());

-- Hak akses Data API; RLS di atas tetap menentukan baris yang boleh diakses.
grant usage on schema public to anon, authenticated;
grant select on public.cities,public.branches,public.categories,public.products,public.materials,public.material_guides,public.print_sides,public.price_tiers,public.finishing_options,public.vouchers,public.reviews,public.banners,public.pages,public.posts,public.job_openings,public.faqs,public.settings to anon;
grant select,insert,update,delete on all tables in schema public to authenticated;

-- Storage: bucket privat untuk file desain & bukti pembayaran (folder = user id)
insert into storage.buckets(id,name,public) values('design-files','design-files',false) on conflict(id) do nothing;
drop policy if exists design_own on storage.objects;
create policy design_own on storage.objects for all to authenticated
  using(bucket_id='design-files' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()))
  with check(bucket_id='design-files' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));

-- Seed dummy
insert into public.cities(name,slug,sort_order) values('Semarang','semarang',1),('Surakarta','surakarta',2) on conflict(slug) do nothing;
insert into public.branches(city_id,name,address,phone)
 select c.id,v.name,v.address,v.phone from public.cities c
 join (values
  ('semarang','Codekita - Gayamsari','Jl. Gayamsari No. 10, Kota Semarang','024 0000 001'),
  ('semarang','Codekita - Sriwijaya','Jl. Sriwijaya No. 106–108, Semarang Selatan, Kota Semarang','024 0000 002'),
  ('surakarta','Codekita - Solo','Jl. Gatot Subroto No. 192, Serengan, Kota Surakarta','0271 000 001')
 ) v(slug,name,address,phone) on v.slug=c.slug
where not exists(select 1 from public.branches b where b.city_id=c.id and b.name=v.name);
insert into public.categories(name,slug,icon,sort_order) values
('Print On Paper','print-on-paper','🖨️',1),('Print Sticker','print-sticker','⭐',2),('Kalender','kalender','🗓️',3),
('Spanduk & Banner','spanduk-banner','🎪',4),('Large Format','large-format','🖼️',5),('Perlengkapan Bisnis','perlengkapan-bisnis','💼',6),
('Photography','photography','📷',7),('Merchandise','merchandise','🥤',8),('Packaging','packaging','📦',9),('Offset Printing','offset-printing','🏭',10)
on conflict(slug) do nothing;
insert into public.products(category_id,slug,name,description,base_price,unit,emoji,rating,review_count,eta,sizes,materials,finishing,spec_bullets,sort_order)
select c.id,v.slug,v.name,v.descr,v.price,v.unit,v.emoji,5,v.rev,'1 hari kerja',
 '[{"label":"Standar","mult":1}]'::jsonb,'[{"label":"Standar","mult":1}]'::jsonb,'[{"label":"Tanpa finishing","add":0}]'::jsonb,
 '["Tersedia banyak pilihan bahan","Cetak Full Color","Mesin teknologi terkini"]'::jsonb,v.ord
from (values
 ('print-on-paper','print-a3-color','Print A3+ Color','Cetak warna A3+ dummy.',1700,'lembar','🖨️',2835,1),
 ('print-on-paper','brosur-a5','Brosur A5','Brosur promosi dummy.',190000,'paket','📰',210,2),
 ('perlengkapan-bisnis','kartu-nama-standart','Kartu Nama Standart','Kartu nama dummy.',15000,'box','💳',430,3),
 ('spanduk-banner','mmt-spanduk','MMT | Spanduk','Spanduk per meter dummy.',20000,'m²','🎪',3885,4),
 ('spanduk-banner','y-banner','Y Banner','Y banner dummy.',70000,'set','🪧',320,5),
 ('print-sticker','stiker-chromo','Stiker Chromo','Stiker label dummy.',3400,'lembar A3+','⭐',1382,6)
) as v(cat,slug,name,descr,price,unit,emoji,rev,ord)
join public.categories c on c.slug=v.cat
on conflict(slug) do nothing;
-- Bahan + panduan Print A3+ Color
insert into public.materials(product_id,name,gramasi,sort_order)
select p.id,v.name,v.gram,v.ord from public.products p,
(values('HVS','70–100 gsm',1),('Art Paper','120–150 gsm',2),('Matte Paper','120–150 gsm',3),('Art Carton','190–400 gsm',4)) v(name,gram,ord)
where p.slug='print-a3-color' and not exists(select 1 from public.materials m where m.product_id=p.id and m.name=v.name);
insert into public.material_guides(material_id,description,uses,tags,sort_order)
select m.id,v.descr,v.uses::jsonb,v.tags::jsonb,m.sort_order from public.materials m
join public.products p on p.id=m.product_id and p.slug='print-a3-color'
join (values
 ('HVS','Kertas standar putih sedikit kasar untuk fotocopy dan dokumen.','["Dokumen & Surat menyurat","Isi Buku","Formulir"]','["Harga terjangkau","Mudah ditulis","Standar Office"]'),
 ('Art Paper','Glossy kedua sisi, vibrant. Maks. 150 gsm.','["Brosur Promosi","Katalog Produk","Poster Indoor"]','["Glossy Finish","Warna cerah","Ekonomis"]'),
 ('Matte Paper','Matte/doff kedua sisi, mewah elegan. Maks. 150 gsm.','["Katalog premium","Flyer","Majalah"]','["Elegan","Tidak Silau","Detail tajam"]'),
 ('Art Carton','Tebal coated halus mengilap, 190–400 gsm, premium.','["Cover Buku","Undangan","Kartu Nama"]','["Hasil cetak tajam","Tahan Lama","Premium"]')
) v(name,descr,uses,tags) on v.name=m.name
where not exists(select 1 from public.material_guides g where g.material_id=m.id);
insert into public.print_sides(product_id,name,multiplier)
select p.id,v.name,v.mult from public.products p cross join (values('1 Muka',1::numeric),('2 Muka',1.7::numeric)) v(name,mult)
where p.slug='print-a3-color' and not exists(select 1 from public.print_sides s where s.product_id=p.id and s.name=v.name);
insert into public.price_tiers(product_id,material_id,side_id,city_id,min_qty,max_qty,unit_price)
select p.id,m.id,s.id,c.id,t.mn,t.mx,round(1700*t.mult*(case when c.slug='surakarta' then 0.95 else 1 end))
from public.products p join public.materials m on m.product_id=p.id
join public.print_sides s on s.product_id=p.id and s.name='1 Muka'
cross join public.cities c
cross join (values(1,9,1.4),(10,49,1.0),(50,99,0.85),(100,499,0.7),(500,null,0.55)) t(mn,mx,mult)
where p.slug='print-a3-color' and m.name='Art Paper' and not exists(select 1 from public.price_tiers x where x.product_id=p.id and x.material_id=m.id and x.side_id=s.id and x.city_id=c.id and x.min_qty=t.mn);
insert into public.finishing_options(product_id,city_id,name,flat_price)
select p.id,c.id,v.name,v.price from public.products p cross join public.cities c
cross join (values('Tanpa Potong',0),('Potong',15000),('Potong Pola',35000)) v(name,price) where p.slug='print-a3-color' and not exists(select 1 from public.finishing_options f where f.product_id=p.id and f.city_id=c.id and f.name=v.name);
insert into public.vouchers(code,type,value,min_spend,max_discount,quota) values('KITA10','percent',10,50000,50000,100),('ZEE10','percent',10,50000,50000,100),('HEMAT25','fixed',25000,200000,null,50) on conflict(code) do nothing;
insert into public.banners(title,subtitle,position,sort_order)
select v.title,v.subtitle,v.position,1 from (values('Selamat datang di Codekita!','Digital printing terbaik untuk semua kebutuhan cetak Anda.','hero'),('Flash Promo','Diskon produk pilihan.','promo')) v(title,subtitle,position)
where not exists(select 1 from public.banners b where b.title=v.title and b.position=v.position);
insert into public.pages(slug,title,body) values
('cara-order','Cara Order','Login, pilih produk, upload desain, checkout, pengiriman/diambil.'),
('panduan-desain','Panduan Desain','File CMYK, resolusi 300 DPI, beri bleed 3mm.'),
('syarat-ketentuan','Syarat & Ketentuan','Teks dummy menunggu teks resmi klien.'),
('kebijakan-privasi','Kebijakan Privasi','Teks dummy menunggu teks resmi klien.')
on conflict(slug) do nothing;
insert into public.faqs(category,question,answer,sort_order)
select v.category,v.question,v.answer,v.ord from (values
('Order','Bagaimana cara order?','Pilih kota, produk, upload desain, checkout.',1),
('Pembayaran','Bayar pakai apa?','QRIS demo nominal terkunci untuk simulasi; pembayaran asli menyusul setelah gateway aktif.',2),
('Pengiriman','Bisa ambil di cabang?','Bisa, pilih cabang kota produksi.',3)) v(category,question,answer,ord)
where not exists(select 1 from public.faqs f where f.question=v.question);
insert into public.settings(key,value) values
('jam_layanan','{"senin_jumat":"08:00-00:00","sabtu_minggu":"08:00-20:00","libur_nasional":"Tetap buka"}'::jsonb),
('kontak','{"email":"info@codekita.id"}'::jsonb)
on conflict(key) do nothing;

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


-- Cek hasil (hasilnya boleh di-screenshot untuk verifikasi):
select 'cities' as tabel, count(*) as jumlah from public.cities
union all select 'branches', count(*) from public.branches
union all select 'categories', count(*) from public.categories
union all select 'products', count(*) from public.products
union all select 'materials', count(*) from public.materials;
