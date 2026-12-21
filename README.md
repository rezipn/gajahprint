# Codekita — Web-to-Print (React + Supabase)

Demo ecommerce percetakan Codekita (nama tampilan; internal tetap gajahprint) (identitas teal, navy, lime): frontend React + Vite + TypeScript,
backend Supabase (Postgres + Auth + Storage + RLS). Versi Laravel tetap
disimpan terpisah di `~/workspace/gajahprint/` sebagai cadangan.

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
- Pelanggan: `#/beranda`, `#/kategorigrid`, `#/search?q=...`, `#/produk/print-a3-color`, `#/keranjang`, `#/checkout`, `#/pembayaran/<id-pesanan>`, `#/profile`.
- Admin: `#/admin`. Menu **Dashboard Admin** di dropdown akun header hanya
  tampil untuk role admin (`super_admin`/`admin_cabang`/`cs`/`produksi`);
  pelanggan biasa tidak melihatnya.
- Buat password akun Google: `#/buat-password` (dibuka dari link email
  recovery Supabase; token `type=recovery` di hash diarahkan aplikasi ke sini).

## Catatan jujur
- Harga di frontend masih dihitung di browser; sebelum go-live asli,
  hitung ulang harga di server (Supabase Edge Function / RPC) dan jangan
  percaya total dari frontend.
- Demo transaksi end-to-end: checkout membuat QRIS dummy nominal terkunci
  (countdown 15 menit, label DEMO/DUMMY). Tombol **Saya Sudah Bayar (Simulasi)**
  mengubah status ke Pembayaran Diterima, lalu otomatis tiap 5 detik:
  Dalam Proses Produksi → Selesai Produksi → Pengiriman/Siap Diambil → Selesai.
  Pesanan dan riwayat status tersimpan di profil/localStorage.
- Pembayaran QRIS asli (Midtrans/Xendit), ongkir (RajaOngkir/Biteship), email,
  dan WhatsApp butuh Edge Function + kredensial klien; QR demo tidak bisa dibayar.
- Upload desain ke bucket `design-files` sudah disiapkan (`sbUploadDesign`
  di `src/supabase.ts`, folder per user id, RLS storage), tinggal disambung
  ke form bila akun Supabase sudah dibuat.
- Logo, banner, foto produk, harga asli masih placeholder/dummy.

## 5. Deploy GitHub Pages (repo demo saat ini `gajahprint`)
1. Buat repo publik baru bernama `gajahprint` di GitHub, push isi folder ini ke branch `main`
   (file `.env` tidak ikut, sudah di `.gitignore`).
2. Di repo → Settings → Secrets and variables → Actions → tab **Variables**,
   tambah dua variable: `VITE_SUPABASE_URL` (Project URL) dan
   `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable key; aman publik karena RLS aktif).
3. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
4. Push berikutnya otomatis deploy lewat `.github/workflows/deploy.yml`.
   Hasil: https://rezipn.github.io/gajahprint/


## Update hapus pesanan permanen

Untuk database Supabase yang sudah berjalan, jalankan sekali di SQL Editor agar pelanggan dapat menghapus pesanannya sendiri dari server (aplikasi juga menyimpan tombstone lokal agar pesanan terhapus tidak muncul lagi saat sinkronisasi):

```sql
drop policy if exists admin_orders_delete on public.orders;
drop policy if exists own_orders_delete on public.orders;
create policy own_orders_delete on public.orders
  for delete using (user_id = auth.uid() or public.is_admin());
```

## Audit log admin + kunci dashboard (2026-12-21)

Dashboard `#/admin` sekarang wajib login dengan role admin
(`super_admin` / `admin_cabang` / `cs` / `produksi` di `public.profiles`).
Menu **History** menampilkan audit log: siapa mengubah apa dan kapan.

Langkah sekali jalan:

1. Daftar/login di website dengan email yang akan jadi admin.
2. Buka Supabase Dashboard → SQL Editor, jalankan isi
   `supabase/audit-admin.sql` (trigger audit di products, orders, vouchers,
   reviews, profiles, categories, banners + policy baca admin saja).
3. Di akhir file itu ada baris `update public.profiles set role='super_admin' …`
   — ganti `EMAIL_KAMU` dengan email adminmu, jalankan baris itu saja.
4. Verifikasi query di akhir file: harus muncul 1 baris role `super_admin`.
   Kalau kosong, email loginmu beda dari yang ditulis.
5. Login ulang di website, buka `#/admin`. Aksi admin berikutnya
   (ubah produk/pesanan/dll lewat Supabase) otomatis masuk History.


## Buat Password untuk akun Google (2026-12-21)

Akun yang masuk dengan Google dan belum punya identity `email` tidak lagi
melihat form "Password saat ini". Di Akun Saya tab-nya menjadi **Buat
Password**: tombolnya mengirim email recovery Supabase
(`POST /auth/v1/recover`, `redirect_to` = URL dasar situs yang terdaftar di
Auth → URL Configuration). Link email kembali dengan hash
`#access_token=...&type=recovery`, aplikasi membuka `#/buat-password`, dan
password baru disimpan lewat `PUT /auth/v1/user`. Setelah itu login
email + password dan Google sama-sama bisa dipakai. Form Ubah Password lama
hanya tampil untuk akun yang sudah punya password email (termasuk akun
Google+email), dan kini benar-benar memverifikasi password saat ini lalu
mengubahnya di Supabase.
