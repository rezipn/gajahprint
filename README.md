# Gajah Print — Web-to-Print (React + Supabase)

Ecommerce percetakan hasil rombak visual mengikuti audit situs asli: frontend React + Vite + TypeScript,
backend Supabase (Postgres + Auth + Storage + RLS). Versi Laravel tetap
disimpan terpisah di `~/workspace/gajahprint/` sebagai cadangan server klien.

Tanpa konfigurasi apa pun aplikasi langsung jalan **mode dummy lokal**
(data contoh, tersimpan di localStorage browser) untuk presentasi.
Bila env Supabase diisi, katalog diambil dari database, login/daftar memakai
Supabase Auth, pesanan tersimpan ke tabel `orders`/`order_items`, dan admin
(role admin) bisa sinkron produk + status pesanan.

## 1. Buat project Supabase
1. Buka https://supabase.com → New project (gratis cukup untuk demo).
2. Catat **Project URL** (Data API, tanpa `/rest/v1/`) dan **publishable key** di Settings → API Keys.
   Jangan pernah memakai secret key / `service_role` di frontend.

## 2. Jalankan SQL
1. Dashboard → SQL Editor → New query.
2. Tempel seluruh isi `supabase/schema.sql`, klik Run.
   Ini membuat tabel (cities, branches, categories, products, materials,
   material_guides, print_sides, price_tiers, finishing_options, carts,
   orders, payments, shipments, vouchers, reviews, chats, notifications,
   banners, pages, posts, job_openings, faqs, settings, dll.), RLS
   pelanggan/admin, bucket storage privat `design-files`, dan seed dummy
   (Semarang/Solo, 10 kategori, produk contoh, bahan Print A3+ Color).

## 3. Isi env & jalankan frontend
```bash
cp .env.example .env   # isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev            # pengembangan
npm run build          # hasil di dist/, bisa di-host GitHub Pages/hosting statis
```

## 4. Jadikan akunmu admin
Daftar dulu lewat aplikasi, lalu di SQL Editor:
```sql
update public.profiles set role='super_admin' where id =
  (select id from auth.users where email='emailkamu@contoh.id');
```
Role lain: `admin_cabang`, `cs`, `produksi`, `customer`.

## Route penting
- Pelanggan: `#/beranda`, `#/kategorigrid`, `#/search?q=...`, `#/produk/print-a3-color`, `#/keranjang`, `#/checkout`, `#/profile`.
- Admin terpisah dan tidak ditampilkan di navigasi pelanggan: `#/admin`.

## Catatan jujur
- Harga di frontend masih dihitung di browser; sebelum go-live asli,
  hitung ulang harga di server (Supabase Edge Function / RPC) dan jangan
  percaya total dari frontend.
- Pembayaran QRIS (Midtrans/Xendit), ongkir (RajaOngkir/Biteship), email,
  dan WhatsApp butuh Edge Function + kredensial klien; di demo alurnya dummy.
- Upload desain ke bucket `design-files` sudah disiapkan (`sbUploadDesign`
  di `src/supabase.ts`, folder per user id, RLS storage), tinggal disambung
  ke form bila akun Supabase sudah dibuat.
- Logo, banner, foto produk, harga asli masih placeholder/dummy.

## 5. Deploy GitHub Pages (repo `gajahprint`)
1. Buat repo publik baru bernama `gajahprint` di GitHub, push isi folder ini ke branch `main`
   (file `.env` tidak ikut, sudah di `.gitignore`).
2. Di repo → Settings → Secrets and variables → Actions → tab **Variables**,
   tambah dua variable: `VITE_SUPABASE_URL` (Project URL) dan
   `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable key; aman publik karena RLS aktif).
3. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
4. Push berikutnya otomatis deploy lewat `.github/workflows/deploy.yml`.
   Hasil: https://rezipn.github.io/gajahprint/
