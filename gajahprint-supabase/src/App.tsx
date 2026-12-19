import {useEffect,useMemo,useState} from 'react';
import {supabaseEnabled,sbSelect,sbInsert,sbUpdate,sbDelete,sbAuth,loadSession,saveSession,sbUploadDesign} from './supabase';

type Opt={label:string;mult?:number;add?:number};
type Product={id:string;name:string;cat:string;base:number;unit:string;rating:number;reviews:number;emoji:string;hue:string;desc:string;sizes:Opt[];materials:Opt[];finishing:Opt[];eta:string;promo?:number};
type CartItem={key:string;productId:string;name:string;size:string;material:string;finishing:string;side:string;qty:number;unitPrice:number;fileName:string;note:string};
type Order={id:string;date:string;customer:string;phone:string;city:string;method:string;branch:string;payment:string;items:CartItem[];subtotal:number;shipping:number;total:number;status:string;proof:string};
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
const CATS=['Semua','Print A3+','Brosur & Flyer','Kartu Nama','Stiker','Spanduk & Banner','Plakat Akrilik','Buku & Majalah','Kalender','Merchandise','Undangan','Nota & ID Card'];
const S=(...a:[string,number][]):Opt[]=>a.map(([label,mult])=>({label,mult}));
const F=(...a:[string,number][]):Opt[]=>a.map(([label,add])=>({label,add}));
const SEED:Product[]=[
{id:'a3c',name:'Print A3+ Color',cat:'Print A3+',base:1700,unit:'lembar',rating:5,reviews:5210,emoji:'🖨️',hue:'#ffe3e3',desc:'Cetak warna area maksimal 47,5 × 31,5 cm, hasil tajam untuk poster dan dokumen.',sizes:S(['A3+ 32×48 cm',1],['A3 29,7×42 cm',0.9],['A4 21×29,7 cm',0.6]),materials:S(['Art Paper 150 gsm',1],['Art Carton 260 gsm',1.8],['HVS 100 gsm',0.8]),finishing:F(['Tanpa finishing',0],['Laminasi doff',3000],['Laminasi glossy',3000]),eta:'1–3 jam setelah pembayaran terverifikasi'},
{id:'long',name:'Long Print',cat:'Print A3+',base:7000,unit:'lembar',rating:4.9,reviews:640,emoji:'📜',hue:'#fff0d6',desc:'Cetak memanjang untuk banner kertas, timeline, dan backdrop kecil.',sizes:S(['32×100 cm',1],['32×150 cm',1.5],['32×200 cm',2]),materials:S(['Art Paper 150 gsm',1],['Albatros',1.6]),finishing:F(['Tanpa finishing',0],['Mata ayam 4 titik',8000]),eta:'1 hari kerja'},
{id:'flyer',name:'Flyer 10×21',cat:'Brosur & Flyer',base:150000,unit:'paket',rating:5,reviews:56,emoji:'📰',hue:'#e3f2ff',desc:'Flyer promosi ramping, cocok dibagikan di kasir dan event.',sizes:S(['10×21 cm',1],['A6 10,5×14,8 cm',0.8],['A5 14,8×21 cm',1.3]),materials:S(['Art Paper 150 gsm',1],['Art Paper 120 gsm',0.9]),finishing:F(['Tanpa finishing',0],['Lipat dua',25000]),eta:'1–3 hari kerja',promo:10},
{id:'brosur5',name:'Brosur A5',cat:'Brosur & Flyer',base:85000,unit:'paket',rating:4.9,reviews:210,emoji:'📄',hue:'#e6ffe9',desc:'Brosur A5 untuk menu, katalog singkat, dan promosi usaha.',sizes:S(['A5',1],['A4',1.7],['A6',0.65]),materials:S(['Art Paper 150 gsm',1],['Art Carton 210 gsm',1.5]),finishing:F(['Tanpa finishing',0],['Laminasi doff',40000]),eta:'1–3 hari kerja'},
{id:'kn-std',name:'Kartu Nama Standart',cat:'Kartu Nama',base:15000,unit:'box',rating:5,reviews:430,emoji:'💳',hue:'#ffe9f3',desc:'Kartu nama 9 × 5,5 cm, 1 box isi 100 pcs (dummy).',sizes:S(['9×5,5 cm',1],['9×9 cm',1.6]),materials:S(['Art Carton 260 gsm',1],['Art Carton 310 gsm',1.4],['Blues White',1.8]),finishing:F(['Tanpa laminasi',0],['Laminasi doff',10000],['Laminasi glossy',10000],['Sudut rounded',15000]),eta:'1 hari kerja',promo:15},
{id:'kn-hook',name:'Kartu Nama Hook',cat:'Kartu Nama',base:35000,unit:'box',rating:5,reviews:36,emoji:'🏷️',hue:'#f0e8ff',desc:'Kartu nama dengan aksen warna di tepi, tampil beda.',sizes:S(['9×5,5 cm',1]),materials:S(['Art Carton 310 gsm',1],['PVC',2]),finishing:F(['Laminasi doff',0],['Spot UV',25000]),eta:'2 hari kerja'},
{id:'st-chromo',name:'Stiker Chromo',cat:'Stiker',base:3400,unit:'lembar A3+',rating:5,reviews:1382,emoji:'⭐',hue:'#fff7cc',desc:'Stiker chromo untuk label kemasan, bisa kiss cut pola bebas.',sizes:S(['A3+',1],['A3',0.85]),materials:S(['Chromo',1],['Chromo + laminasi',1.5]),finishing:F(['Kiss cut',0],['Die cut',5000],['Tanpa potong',-1000]),eta:'1–3 jam setelah pembayaran terverifikasi',promo:20},
{id:'st-vinyl',name:'Stiker Vinyl Glossy',cat:'Stiker',base:7300,unit:'lembar A3+',rating:5,reviews:741,emoji:'💧',hue:'#dff7ff',desc:'Vinyl tahan air untuk botol, outdoor, dan branding.',sizes:S(['A3+',1],['Per meter 100×100 cm',8]),materials:S(['Vinyl glossy',1],['Vinyl doff',1],['Vinyl transparan',1.2]),finishing:F(['Kiss cut',0],['Die cut',6000]),eta:'1 hari kerja'},
{id:'st-uv',name:'Stiker UV DTF Timbul',cat:'Stiker',base:30000,unit:'lembar',rating:4.9,reviews:98,emoji:'✨',hue:'#ffe3ec',desc:'Stiker timbul UV DTF untuk tumbler, helm, dan merchandise.',sizes:S(['A4',1],['A3',1.8],['Per meter',6]),materials:S(['UV DTF',1]),finishing:F(['Siap tempel',0]),eta:'2 hari kerja'},
{id:'mmt',name:'MMT | Spanduk',cat:'Spanduk & Banner',base:20000,unit:'m²',rating:5,reviews:3885,emoji:'🎪',hue:'#ffe8d6',desc:'Spanduk outdoor flexi, harga per meter persegi, express tersedia.',sizes:S(['100×100 cm (1 m²)',1],['200×100 cm (2 m²)',2],['300×100 cm (3 m²)',3],['400×150 cm (6 m²)',6]),materials:S(['Flexi 280 gsm',1],['Flexi 340 gsm',1.35],['Kain satin',2.2]),finishing:F(['Mata ayam',0],['Selongsong atas-bawah',10000],['Tanpa finishing',0]),eta:'Express 3 jam / reguler 1 hari',promo:10},
{id:'rollup',name:'Roll Up Banner',cat:'Spanduk & Banner',base:220000,unit:'set',rating:4.9,reviews:320,emoji:'🪧',hue:'#e8e3ff',desc:'Roll up banner 60×160 cm termasuk stand aluminium (dummy).',sizes:S(['60×160 cm',1],['80×200 cm',1.5]),materials:S(['Albatros',1],['PVC',1.3]),finishing:F(['Stand standar',0],['Stand premium',75000]),eta:'1–2 hari kerja'},
{id:'plakat8',name:'Plakat Akrilik 8 mm',cat:'Plakat Akrilik',base:85000,unit:'pcs',rating:5,reviews:154,emoji:'🏆',hue:'#dff3ff',desc:'Plakat akrilik custom untuk penghargaan dan kenang-kenangan.',sizes:S(['A5 15×21 cm',1],['A4 21×30 cm',1.7],['Custom 12×18 cm',0.85]),materials:S(['Akrilik 8 mm',1],['Akrilik 15 mm',1.6],['Akrilik premium 15 mm',2.1]),finishing:F(['Box beludru',25000],['Box karton',0],['Tanpa box',-10000]),eta:'2–3 hari kerja'},
{id:'buku',name:'Buku dan Majalah',cat:'Buku & Majalah',base:10000,unit:'eksemplar',rating:4.8,reviews:87,emoji:'📚',hue:'#e9ffe3',desc:'Cetak buku mulai 1 eksemplar, jilid softcover atau spiral.',sizes:S(['A5',1],['A4',1.6],['B5',1.25]),materials:S(['HVS 80 gsm isi',1],['Art Paper 120 gsm isi',1.8]),finishing:F(['Softcover lem panas',15000],['Spiral kawat',20000],['Hardcover',60000]),eta:'3–5 hari kerja'},
{id:'kalender',name:'Kalender Meja',cat:'Kalender',base:35000,unit:'pcs',rating:4.9,reviews:176,emoji:'🗓️',hue:'#fff3d6',desc:'Kalender meja 15×21 cm, 13 lembar, dudukan hardboard.',sizes:S(['15×21 cm',1],['21×15 cm landscape',1]),materials:S(['Art Carton 260 gsm',1],['Art Paper 210 gsm',0.85]),finishing:F(['Spiral + dudukan',0],['Tanpa dudukan',-8000]),eta:'3 hari kerja'},
{id:'undangan',name:'Undangan Nikah',cat:'Undangan',base:2500,unit:'pcs',rating:4.9,reviews:264,emoji:'💌',hue:'#ffe9f6',desc:'Undangan custom, pilihan kertas dan laminasi.',sizes:S(['12×18 cm',1],['15×21 cm',1.4]),materials:S(['Art Carton 260 gsm',1],['Jasmine',1.6],['Blues White',1.8]),finishing:F(['Tanpa laminasi',0],['Laminasi doff',800],['Foil emas',2500]),eta:'3–5 hari kerja'},
{id:'nota',name:'Nota NCR',cat:'Nota & ID Card',base:45000,unit:'buku',rating:4.9,reviews:143,emoji:'🧾',hue:'#e3fff4',desc:'Nota rangkap NCR 2–4 ply dengan nomorator.',sizes:S(['1/4 folio',1],['1/2 folio',1.7],['Folio',3]),materials:S(['NCR 2 ply',1],['NCR 3 ply',1.4],['NCR 4 ply',1.8]),finishing:F(['Jilid lem + perforasi',0],['Nomorator',10000]),eta:'2–3 hari kerja'},
{id:'idcard',name:'ID Card PVC',cat:'Nota & ID Card',base:8000,unit:'pcs',rating:5,reviews:512,emoji:'🪪',hue:'#e6ecff',desc:'ID card PVC full color dua sisi, opsi tali lanyard.',sizes:S(['5,5×8,5 cm',1]),materials:S(['PVC standar',1],['PVC premium',1.5]),finishing:F(['Tanpa tali',0],['Tali lanyard',12000],['Holder + tali',18000]),eta:'1–2 hari kerja'},
{id:'tumbler',name:'Tumbler Custom UV',cat:'Merchandise',base:65000,unit:'pcs',rating:4.9,reviews:231,emoji:'🥤',hue:'#ffe6e6',desc:'Tumbler custom cetak UV, cocok souvenir kantor.',sizes:S(['500 ml',1],['750 ml',1.3]),materials:S(['Stainless',1],['Plastik Tritan',0.8]),finishing:F(['Box satuan',8000],['Tanpa box',0]),eta:'2–3 hari kerja',promo:12},
];
const BRANCHES:Record<string,{name:string;addr:string;phone:string}[]>={Semarang:[{name:'Gajah Print — Cabang Semarang 1',addr:'Jl. Contoh Raya No. 10, Semarang (alamat dummy)',phone:'024-0000-001'},{name:'Gajah Print — Cabang Semarang 2',addr:'Jl. Contoh Selatan No. 106, Semarang (alamat dummy)',phone:'024-0000-002'}],Surakarta:[{name:'Gajah Print — Cabang Solo 1',addr:'Jl. Contoh Subroto No. 192, Surakarta (alamat dummy)',phone:'0271-0000-001'}]};
const STATUSES=['Menunggu Verifikasi','Dalam Proses','Selesai Produksi','Dikirim / Siap Diambil','Selesai'];
function load<T>(k:string,d:T):T{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}}
export default function App(){
 const [view,setView]=useState('beranda');const [city,setCity]=useState('Semarang');const [cat,setCat]=useState('Semua');const [q,setQ]=useState('');
 const [products,setProducts]=useState<Product[]>(()=>load('gp-products',SEED));const [cart,setCart]=useState<CartItem[]>(()=>load('gp-cart',[]));
 const [orders,setOrders]=useState<Order[]>(()=>load('gp-orders',[]));const [user,setUser]=useState<string>(()=>load('gp-user',''));
 const [sel,setSel]=useState<Product|null>(null);const [toast,setToast]=useState('');const [confirm,setConfirm]=useState<{msg:string;fn:()=>void}|null>(null);
 const [modal,setModal]=useState('');const [adminTab,setAdminTab]=useState('produk');
 const [session,setSession]=useState<any>(()=>loadSession());const [sbMsg,setSbMsg]=useState(supabaseEnabled?'Supabase: menghubungkan…':'Mode dummy lokal (Supabase belum diisi di .env)');
 useEffect(()=>{if(!supabaseEnabled)return;(async()=>{try{
   const rows=await sbSelect('products','select=*,categories(name)&is_active=eq.true&order=sort_order');
   if(Array.isArray(rows)&&rows.length){setProducts(rows.map((r:any)=>({id:r.slug||r.id,name:r.name,cat:r.categories?.name||'Produk',base:Number(r.base_price||0),unit:r.unit||'pcs',rating:Number(r.rating||5),reviews:r.review_count||0,emoji:r.emoji||'🖨️',hue:r.hue||'#ffe3e3',desc:r.description||'',sizes:r.sizes?.length?r.sizes:SEED[0].sizes,materials:r.materials?.length?r.materials:SEED[0].materials,finishing:r.finishing?.length?r.finishing:SEED[0].finishing,eta:r.eta||'1 hari kerja',promo:r.promo_percent||undefined})));}
   setSbMsg('Supabase: terhubung ✓ katalog dari database');
   const ses=loadSession();
   if(ses){const os=await sbSelect('orders','select=*,order_items(*)&order=created_at.desc',ses.access_token);
     if(Array.isArray(os))setOrders(os.map((o:any)=>({id:o.code||o.id,date:new Date(o.created_at).toLocaleString('id-ID'),customer:o.customer_name,phone:o.customer_phone||'',city:o.city_name||city,method:o.fulfillment==='pickup'?'Ambil di cabang':(o.courier||'Kirim kurir'),branch:o.branch_name||'',payment:o.payment_method||'',items:(o.order_items||[]).map((i:any)=>({key:i.id,productId:i.product_slug||'',name:i.product_name,size:i.size_label||'',material:i.material_label||'',finishing:i.finishing_label||'',side:i.side_label||'',qty:i.qty,unitPrice:Number(i.unit_price),fileName:i.design_file_path||i.design_link||'',note:i.note||''})),subtotal:Number(o.subtotal),shipping:Number(o.shipping_cost),total:Number(o.total),status:o.status,proof:o.payment_proof_path||''})));}
 }catch(e:any){setSbMsg('Supabase gagal: '+e.message+' — memakai data dummy lokal')}})()},[]);
 useEffect(()=>{localStorage.setItem('gp-products',JSON.stringify(products))},[products]);
 useEffect(()=>{localStorage.setItem('gp-cart',JSON.stringify(cart))},[cart]);
 useEffect(()=>{localStorage.setItem('gp-orders',JSON.stringify(orders))},[orders]);
 useEffect(()=>{localStorage.setItem('gp-user',JSON.stringify(user))},[user]);
 const say=(m:string)=>{setToast(m);setTimeout(()=>setToast(''),3200)};
 const go=(v:string)=>{setView(v);setSel(null);window.scrollTo({top:0,behavior:'smooth'})};
 const filtered=products.filter(p=>(cat==='Semua'||p.cat===cat)&&(p.name+' '+p.cat).toLowerCase().includes(q.toLowerCase()));
 const cartTotal=cart.reduce((a,i)=>a+i.qty*i.unitPrice,0);
 return <div className="app">
  <div className="topbar"><span>📍 Kota produksi: <b>{city}</b></span><span className="hide-m">Pesanan akan diproduksi di cabang sesuai kota yang dipilih · {sbMsg}</span>
   <span className="citybtns">{Object.keys(BRANCHES).map(c=><button key={c} className={city===c?'on':''} onClick={()=>{setCity(c);say('Kota produksi diganti ke '+c)}}>{c}</button>)}</span></div>
  <header className="head"><button className="logo" onClick={()=>go('beranda')}><span className="mark">🐘</span><span>GAJAH <b>PRINT</b><small>DEMO · #PrintMudahDariRumah</small></span></button>
   <div className="search"><input value={q} onChange={e=>{setQ(e.target.value);setView('produk')}} placeholder="Mau print apa hari ini? Cari banner, stiker, kartu nama…"/><button onClick={()=>go('produk')}>Cari</button></div>
   <div className="hact"><button className="iconbtn" onClick={()=>go('pesanan')} title="Pesanan saya">🧾{orders.length>0&&<em>{orders.length}</em>}</button>
   <button className="iconbtn" onClick={()=>go('keranjang')} title="Keranjang">🛒{cart.length>0&&<em>{cart.length}</em>}</button>
   {user?<button className="login" onClick={()=>setConfirm({msg:'Keluar dari akun demo '+user+'?',fn:()=>{setUser('');setSession(null);saveSession(null);say('Sudah keluar')}})}>👤 {user}</button>
   :<><button className="ghost" onClick={()=>setModal('login')}>Login</button><button className="login" onClick={()=>setModal('daftar')}>Daftar</button></>}</div></header>
  <nav className="nav"><button className={view==='beranda'?'on':''} onClick={()=>go('beranda')}>Beranda</button>
  <span className="mega-wrap"><button className={view==='produk'?'on':''} onClick={()=>go('produk')}>Semua Produk ▾</button>
  <span className="mega">{CATS.slice(1).map(c=><button key={c} onClick={()=>{setCat(c);go('produk')}}>{c}<small>{products.filter(p=>p.cat===c).length} produk</small></button>)}</span></span>
  {[['promo','Promo'],['jam','Jam Layanan'],['tentang','Tentang Kami'],['cara','Cara Order'],['admin','Admin Demo']].map(([v,l])=><button key={v} className={view===v?'on':''} onClick={()=>go(v)}>{l}</button>)}</nav>

  {sel?<Detail p={sel} city={city} back={()=>setSel(null)} add={(it:CartItem)=>{setCart(c=>[...c,it]);say('Masuk keranjang: '+it.name);go('keranjang')}}/>
  :view==='beranda'?<Home products={products} city={city} open={setSel} go={go} setCat={(c:string)=>{setCat(c);go('produk')}}/>
  :view==='produk'||view==='promo'?<section className="wrap"><h1 className="rise">{view==='promo'?'Promo Spesial 🎉':'Semua Produk'}</h1>
    <div className="chips">{CATS.map((c,i)=><button key={c} style={{animationDelay:i*40+'ms'}} className={cat===c?'on':''} onClick={()=>setCat(c)}>{c}</button>)}</div>
    {filtered.length===0?<div className="empty">Produk tidak ditemukan. <button onClick={()=>{setQ('');setCat('Semua')}}>Reset filter</button></div>
    :<div className="grid">{filtered.filter(p=>view!=='promo'||p.promo).map((p,i)=><Card key={p.id} p={p} i={i} open={()=>setSel(p)}/>)}</div>}</section>
  :view==='keranjang'?<Cart cart={cart} setCart={setCart} go={go} confirm={setConfirm} total={cartTotal}/>
  :view==='checkout'?<Checkout cart={cart} total={cartTotal} city={city} user={user} done={async(o:Order)=>{setOrders(x=>[o,...x]);setCart([]);
  if(supabaseEnabled&&session){try{const [ord]=await sbInsert('orders',{code:o.id,user_id:session.user.id,customer_name:o.customer,customer_phone:o.phone,city_name:o.city,branch_name:o.branch,fulfillment:o.method==='Ambil di cabang'?'pickup':'delivery',courier:o.method,payment_method:o.payment,subtotal:o.subtotal,shipping_cost:o.shipping,total:o.total,status:o.status},session.access_token);
   await sbInsert('order_items',o.items.map(i=>({order_id:ord.id,product_slug:i.productId,product_name:i.name,size_label:i.size,material_label:i.material,finishing_label:i.finishing,side_label:i.side,qty:i.qty,unit_price:i.unitPrice,design_link:i.fileName,note:i.note})),session.access_token);
   say('Pesanan '+o.id+' tersimpan di Supabase ✓');}catch(e:any){say('Pesanan lokal dibuat, Supabase gagal: '+e.message)}}
  else say('Pesanan '+o.id+' dibuat (dummy lokal), bayar maks 1×24 jam');go('pesanan')}} back={()=>go('keranjang')}/>
  :view==='pesanan'?<Orders orders={orders} setOrders={setOrders} confirm={setConfirm} say={say} go={go}/>
  :view==='jam'?<section className="wrap narrow"><h1 className="rise">Jam Layanan</h1><div className="panel rise">
    <div className="row"><span>Senin – Jumat</span><b>08.00 – 00.00</b></div><div className="row"><span>Sabtu – Minggu</span><b>08.00 – 20.00</b></div>
    <div className="row"><span>Libur Nasional</span><b className="red">Tetap Buka</b></div>
    <p className="muted">Jika ada perubahan jam layanan atau libur akan diinformasikan melalui website. Bantuan online sesuai jam layanan.</p>
    <h3>Cabang {city}</h3>{BRANCHES[city].map(b=><div className="row" key={b.name}><span>{b.name}<br/><small className="muted">{b.addr}</small></span><b>{b.phone}</b></div>)}
    <button className="primary" onClick={()=>go('produk')}>Mulai Order</button></div></section>
  :view==='tentang'?<section className="wrap narrow"><h1 className="rise">Tentang Kami</h1><div className="panel rise">
    <p><b>Gajah Print (Demo)</b> adalah demo ecommerce percetakan (nama dan data dummy, bukan merek asli) untuk menunjukkan alur order online: pilih kota produksi, pilih produk dan spesifikasi, upload file desain, checkout, bayar, lalu pantau status produksi sampai dikirim atau diambil di cabang.</p>
    <div className="feat">{[['🚚','Kirim Kemanapun','Pilihan pengiriman dari instan hingga kargo.'],['🏭','Berkualitas','Dicetak dengan mesin berteknologi tinggi.'],['⚡','Proses Cepat','Produksi cepat, bahkan bisa ditunggu.'],['💬','Online Support','Bantuan online sesuai jam layanan.']].map(([e,t,d])=><div key={t}><span>{e}</span><b>{t}</b><p>{d}</p></div>)}</div>
    <button className="primary" onClick={()=>go('cara')}>Lihat Cara Order</button></div></section>
  :view==='cara'?<section className="wrap narrow"><h1 className="rise">Cara Order</h1>
    {[['Login / Daftar Akun','Isi nama, email, nomor WhatsApp, dan alamat.'],['Pilih Produk','Pilih kategori: brosur, kartu nama, stiker, banner, buku, plakat, dan lainnya.'],['Pilih Spesifikasi','Ukuran, bahan, jumlah, finishing, cetak 1 atau 2 muka. Harga terupdate otomatis.'],['Upload File Desain','PDF paling disarankan, juga JPG/PNG/AI/PSD/CDR/EPS, atau ZIP/RAR.'],['Tambahkan ke Keranjang','Review spesifikasi, bisa tambah produk lain.'],['Checkout','Pilih kurir atau ambil di toko (Semarang & Solo), ongkir terhitung otomatis.'],['Pembayaran','Transfer bank atau QRIS, maks 1×24 jam, lalu upload bukti pembayaran.'],['Verifikasi & Produksi','Status: Menunggu Verifikasi → Dalam Proses → Selesai → Dikirim / siap diambil.']].map(([t,d],i)=>
    <div className="step rise" style={{animationDelay:i*70+'ms'}} key={t}><em>{i+1}</em><div><b>{t}</b><p>{d}</p></div></div>)}
    <button className="primary" onClick={()=>go('produk')}>Pilih Produk Sekarang</button></section>
  :<Admin products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} tab={adminTab} setTab={setAdminTab} confirm={setConfirm} say={say} session={session}/>}

  <footer><div className="fgrid"><div><b className="flogo">ZeePrint <span>DEMO</span></b><p>Digital printing untuk semua kebutuhan cetak Anda. Nama, harga, cabang, dan kontak di demo ini dummy.</p></div>
   <div><b>Menu</b>{[['beranda','Beranda'],['produk','Semua Produk'],['promo','Promo'],['jam','Jam Layanan'],['tentang','Tentang Kami'],['cara','Cara Order']].map(([v,l])=><button key={v} onClick={()=>go(v)}>{l}</button>)}</div>
   <div><b>Kategori Populer</b>{CATS.slice(1,7).map(c=><button key={c} onClick={()=>{setCat(c);go('produk')}}>{c}</button>)}</div>
   <div><b>Cabang {city}</b>{BRANCHES[city].map(b=><p key={b.name}>{b.name}<br/><small>{b.addr}<br/>{b.phone}</small></p>)}<p>info@gajahprint.co.id</p></div></div>
   <div className="fbot">© 2026 Gajah Print (Demo) — data dummy untuk presentasi calon klien.</div></footer>
  <nav className="bottomnav">{[['beranda','🏠','Beranda'],['produk','🛍️','Produk'],['keranjang','🛒','Keranjang'],['pesanan','🧾','Pesanan'],['admin','🛠️','Admin']].map(([v,e,l])=><button key={v} className={view===v?'on':''} onClick={()=>go(v)}>{e}<small>{l}</small>{v==='keranjang'&&cart.length>0&&<em>{cart.length}</em>}</button>)}</nav>
  {modal&&<Auth mode={modal} close={()=>setModal('')} done={(n:string,ses?:any)=>{setUser(n);if(ses)setSession(ses);setModal('');say('Selamat datang, '+n)}} switchMode={setModal}/>}
  {confirm&&<div className="overlay" onClick={()=>setConfirm(null)}><div className="dialog" onClick={e=>e.stopPropagation()}><h3>Konfirmasi</h3><p>{confirm.msg}</p><div className="dact"><button className="ghost" onClick={()=>setConfirm(null)}>Batal</button><button className="danger" onClick={()=>{confirm.fn();setConfirm(null)}}>Ya, lanjutkan</button></div></div></div>}
  <button className="chatgajah" onClick={()=>say('Chat Gajah: halo, ada yang bisa dibantu? (demo)')}>🐘<span>Chat Gajah</span></button>
  {toast&&<div className="toast">✅ {toast}</div>}
 </div>;
}
function Card({p,i,open}:{p:Product;i:number;open:()=>void}){
 return <article className="card rise" style={{animationDelay:(i%12)*60+'ms'}}><button className="thumb" style={{background:p.hue}} onClick={open}><span>{p.emoji}</span>{p.promo&&<em>-{p.promo}%</em>}</button>
 <div className="cbody"><small className="cat">{p.cat}</small><button className="ctitle" onClick={open}>{p.name}</button>
 <div className="rate">★ {p.rating.toFixed(1)} <span>· {p.reviews.toLocaleString('id-ID')} ulasan</span></div>
 <div className="price">{p.promo&&<s>{rp(p.base)}</s>}<b>{rp(p.base*(1-(p.promo||0)/100))}</b><span>/{p.unit}</span></div>
 <button className="primary sm" onClick={open}>Pesan Sekarang</button></div></article>;
}
function Home({products,city,open,go,setCat}:any){
 const pop=[...products].sort((a:Product,b:Product)=>b.reviews-a.reviews).slice(0,8);
 const slides=[['Selamat datang di Gajah Print (Demo)!','Digital printing terbaik untuk semua kebutuhan cetak Anda. Silakan, mau print apa kamu hari ini?'],['Banner Express 3 Jam','Spanduk MMT siap cepat untuk acara besok, produksi di kota pilihanmu.'],['Stiker Mulai Rp3.400','Label kemasan kiss cut pola bebas, upload desain langsung dari rumah.']];
 const [slide,setSlide]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setSlide(x=>(x+1)%slides.length),4500);return ()=>clearInterval(t)},[]);
 return <main>
  <section className="hero"><div className="hero-in"><div className="rise"><span className="badge">DEMO · Data dummy · Kota {city}</span>
   <div key={slide} className="slide"><h1>{slides[slide][0]}</h1><p>{slides[slide][1]}</p></div><div className="dots">{slides.map((_,i)=><button key={i} aria-label={'Slide '+(i+1)} className={slide===i?'on':''} onClick={()=>setSlide(i)}/>)}</div>
   <div className="hbtns"><button className="primary big" onClick={()=>go('produk')}>Lihat Semua Produk</button><button className="ghost big" onClick={()=>go('promo')}>Lihat Promo 🎉</button></div>
   <div className="hstats"><span><b>18+</b> produk</span><span><b>3 jam</b> express banner</span><span><b>08–00</b> jam layanan</span></div></div>
   <div className="hero-art rise"><div className="mock m1">🎪<b>Spanduk</b><small>mulai Rp20.000/m²</small></div><div className="mock m2">💳<b>Kartu Nama</b><small>Rp15.000/box</small></div><div className="mock m3">⭐<b>Stiker</b><small>Rp3.400/lembar</small></div><div className="mock m4">🏆<b>Plakat</b><small>custom akrilik</small></div></div></div></section>
  <section className="wrap"><h2 className="rise">Pilih Kategori</h2><div className="catgrid">{CATS.slice(1).map((c,i)=><button key={c} className="catcard rise" style={{animationDelay:i*45+'ms'}} onClick={()=>setCat(c)}><span>{['🖨️','📰','💳','⭐','🎪','🏆','📚','🗓️','🥤','💌','🧾'][i]}</span>{c}</button>)}</div>
   <div className="sec-head"><h2>Produk Terlaris</h2><button onClick={()=>go('produk')}>Lihat semua →</button></div>
   <div className="grid">{pop.map((p:Product,i:number)=><Card key={p.id} p={p} i={i} open={()=>open(p)}/>)}</div>
   <div className="promo-banner rise"><div><h2>Promo Demo 🎉</h2><p>Diskon sampai 20% untuk stiker, kartu nama, dan banner pilihan. Harga dummy untuk presentasi.</p></div><button className="primary big" onClick={()=>go('promo')}>Ambil Promo</button></div>
   <div className="feat big-feat">{[['🚚','Kirim Kemanapun','Tersedia pilihan pengiriman, dari instan hingga kargo.'],['🏭','Berkualitas','Dicetak dengan mesin berteknologi tinggi.'],['⚡','Proses Cepat','Proses produksi cepat, bahkan bisa ditunggu.'],['💬','Online Support','Bantuan online sesuai jam layanan.']].map(([e,t,d],i)=><div key={t} className="rise" style={{animationDelay:i*80+'ms'}}><span>{e}</span><b>{t}</b><p>{d}</p></div>)}</div>
  </section></main>;
}
function Detail({p,city,back,add}:{p:Product;city:string;back:()=>void;add:(i:CartItem)=>void}){
 const [size,setSize]=useState(0);const [mat,setMat]=useState(0);const [fin,setFin]=useState(0);const [side,setSide]=useState('1 muka');const [qty,setQty]=useState(1);
 const [file,setFile]=useState('');const [note,setNote]=useState('');const [guide,setGuide]=useState(false);
 const unit=Math.max(0,Math.round((p.base*(p.sizes[size]?.mult||1)*(p.materials[mat]?.mult||1)+(p.finishing[fin]?.add||0))*(side==='2 muka'?1.7:1)*(1-(p.promo||0)/100)));
 const disc=qty>=100?0.15:qty>=50?0.1:qty>=10?0.05:0;const total=Math.round(unit*qty*(1-disc));
 return <section className="wrap"><button className="back" onClick={back}>← Kembali ke katalog</button>
  <div className="detail"><div className="dthumb rise" style={{background:p.hue}}><span>{p.emoji}</span>{p.promo&&<em>Promo -{p.promo}%</em>}</div>
  <div className="panel rise"><small className="cat">{p.cat} · Produksi di {city}</small><h1>{p.name}</h1>
   <div className="rate">★ {p.rating.toFixed(1)} · {p.reviews.toLocaleString('id-ID')} ulasan dummy</div><p>{p.desc}</p>
   <p className="eta">⏱️ Estimasi: {p.eta}</p>
   <div className="spec"><b>ℹ️ Spesifikasi Produk</b><ul><li>Tersedia banyak pilihan bahan</li><li>Cetak Full Color</li><li>Area cetak mengikuti ukuran terpilih</li><li>Dicetak menggunakan mesin teknologi terkini</li><li>Estimasi produksi maksimal 1 hari (produk tertentu)</li></ul></div>
   <div className="warnbox"><b>Catatan Penting tentang Warna</b><p>Warna hasil cetak mungkin sedikit berbeda dengan tampilan layar (RGB) karena printer memakai tinta CMYK.</p><p className="red">✓ Tim kami memastikan hasil cetak optimal sesuai standar kualitas terbaik.</p></div>
   <div className="stepper"><span><b>1</b>Tentukan Pilihan<small>Bahan & spesifikasi</small></span><span><b>2</b>Upload Desain<small>File atau link</small></span><span><b>3</b>Checkout<small>Bayar & selesai</small></span></div>
   <label>Ukuran</label><div className="opts">{p.sizes.map((o,i)=><button key={o.label} className={size===i?'on':''} onClick={()=>setSize(i)}>{o.label}</button>)}</div>
   <label>Bahan * <button type="button" className="linkbtn inline" onClick={()=>setGuide(true)}>ⓘ Info Bahan</button></label><div className="opts">{p.materials.map((o,i)=><button key={o.label} className={mat===i?'on':''} onClick={()=>setMat(i)}>{o.label}</button>)}</div>
   <label>Finishing</label><div className="opts">{p.finishing.map((o,i)=><button key={o.label} className={fin===i?'on':''} onClick={()=>setFin(i)}>{o.label}{o.add?` (${o.add>0?'+':''}${rp(o.add)})`:''}</button>)}</div>
   <label>Cetak Sisi</label><div className="opts">{['1 muka','2 muka'].map(s=><button key={s} className={side===s?'on':''} onClick={()=>setSide(s)}>{s}</button>)}</div>
   <label>Jumlah ({p.unit}) {disc>0&&<span className="red">· diskon grosir {disc*100}%</span>}</label>
   <div className="qty"><button onClick={()=>setQty(Math.max(1,qty-1))}>−</button><input type="number" min={1} value={qty} onChange={e=>setQty(Math.max(1,+e.target.value||1))}/><button onClick={()=>setQty(qty+1)}>+</button></div>
   <label>Upload File Desain (dummy, file tidak dikirim ke server)</label>
   <label className="upload">📎 {file||'Pilih file PDF / JPG / PNG / AI / PSD / CDR / ZIP'}<input type="file" hidden onChange={e=>setFile(e.target.files?.[0]?e.target.files[0].name+' ('+Math.round(e.target.files[0].size/1024)+' KB)':'')}/></label>
   {file&&<button className="linkbtn" onClick={()=>setFile('')}>Hapus file</button>}
   <label>Catatan</label><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Catatan khusus untuk produksi…"/>
   <div className="pricebox"><span>Harga satuan<b>{rp(unit)}/{p.unit}</b></span><span>Total<b className="red big-price">{rp(total)}</b></span></div>
   <button className="primary big full" onClick={()=>add({key:Date.now()+'',productId:p.id,name:p.name,size:p.sizes[size].label,material:p.materials[mat].label,finishing:p.finishing[fin].label,side,qty,unitPrice:Math.round(total/qty),fileName:file,note})}>🛒 Tambahkan ke Keranjang</button>
   <p className="muted">Harga terupdate otomatis sesuai spesifikasi dan kota. Belum termasuk ongkir.</p></div></div>
  {guide&&<div className="overlay" onClick={()=>setGuide(false)}><div className="dialog wide-dialog" onClick={e=>e.stopPropagation()}><h3 className="red">📄 Panduan Pilihan Bahan</h3>
   {[['HVS','Kertas standar putih sedikit kasar, untuk fotocopy dan dokumen.','Dokumen & surat; Isi buku; Formulir','Harga terjangkau · Mudah ditulis · Standar office'],
     ['Art Paper','Glossy kedua sisi, hasil vibrant. Ketebalan maks. 150 gsm.','Brosur promosi; Katalog produk; Poster indoor','Glossy finish · Warna cerah · Ekonomis'],
     ['Matte Paper','Matte/doff kedua sisi, terkesan mewah elegan. Maks. 150 gsm.','Katalog premium; Flyer; Majalah','Elegan · Tidak silau · Detail tajam'],
     ['Art Carton','Tebal coated halus mengilap, gramatur 190–400 gsm, kuat premium.','Cover buku; Undangan; Kartu nama','Hasil tajam · Tahan lama · Premium']].map(([n,d,u,t],i)=>
   <div className="guide-card" key={n}><b><em>{i+1}</em> {n}</b><p><b>Deskripsi:</b> {d}</p><p><b>Kegunaan:</b> {u}</p><p className="tags">✓ {t}</p></div>)}
   <button className="primary full" onClick={()=>setGuide(false)}>Tutup</button></div></div>}</section>;
}
function Cart({cart,setCart,go,confirm,total}:any){
 if(!cart.length)return <section className="wrap narrow"><h1>Keranjang</h1><div className="empty">🛒 Keranjang masih kosong.<br/><button className="primary" onClick={()=>go('produk')}>Lihat Produk</button></div></section>;
 return <section className="wrap narrow"><h1 className="rise">Keranjang Belanja</h1>
 {cart.map((i:CartItem,idx:number)=><div className="panel cartitem rise" style={{animationDelay:idx*60+'ms'}} key={i.key}><div><b>{i.name}</b>
  <p className="muted">{i.size} · {i.material} · {i.finishing} · {i.side}{i.fileName&&<><br/>📎 {i.fileName}</>}{i.note&&<><br/>Catatan: {i.note}</>}</p></div>
  <div className="qty"><button onClick={()=>setCart(cart.map((x:CartItem)=>x.key===i.key?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button><b>{i.qty}</b>
  <button onClick={()=>setCart(cart.map((x:CartItem)=>x.key===i.key?{...x,qty:x.qty+1}:x))}>+</button></div>
  <b>{rp(i.qty*i.unitPrice)}</b>
  <button className="danger sm" onClick={()=>confirm({msg:'Hapus '+i.name+' dari keranjang?',fn:()=>setCart(cart.filter((x:CartItem)=>x.key!==i.key))})}>Hapus</button></div>)}
 <div className="panel"><div className="row"><span>Subtotal</span><b>{rp(total)}</b></div><p className="muted">Ongkir dihitung saat checkout, ambil di cabang gratis.</p>
 <div className="dact"><button className="ghost" onClick={()=>go('produk')}>Tambah Produk Lain</button><button className="primary big" onClick={()=>go('checkout')}>Checkout →</button></div></div></section>;
}
function Checkout({cart,total,city,user,done,back}:any){
 const [f,setF]=useState({name:user||'',phone:'',address:'',method:'Ambil di cabang',branch:BRANCHES[city][0].name,courier:'JNE Reguler',payment:'QRIS'});
 const ship=f.method==='Ambil di cabang'?0:f.courier.includes('Instan')?25000:f.courier.includes('Kargo')?45000:15000;
 const set=(k:string,v:string)=>setF({...f,[k]:v});
 const submit=()=>{if(!f.name||!f.phone||(f.method!=='Ambil di cabang'&&!f.address)){alert('Lengkapi nama, nomor WhatsApp, dan alamat (jika dikirim).');return}
  done({id:'ZP-'+Date.now().toString().slice(-6),date:new Date().toLocaleString('id-ID'),customer:f.name,phone:f.phone,city,method:f.method==='Ambil di cabang'?'Ambil di cabang':f.courier,branch:f.branch,payment:f.payment,items:cart,subtotal:total,shipping:ship,total:total+ship,status:STATUSES[0],proof:''})};
 return <section className="wrap narrow"><button className="back" onClick={back}>← Kembali ke keranjang</button><h1 className="rise">Checkout</h1>
 <div className="panel rise"><label>Nama lengkap</label><input value={f.name} onChange={e=>set('name',e.target.value)} placeholder="Nama penerima"/>
 <label>Nomor telepon / WhatsApp</label><input value={f.phone} onChange={e=>set('phone',e.target.value)} placeholder="08xxxxxxxxxx"/>
 <label>Metode pengiriman</label><div className="opts">{['Ambil di cabang','Kirim kurir'].map(m=><button key={m} className={f.method===m?'on':''} onClick={()=>set('method',m)}>{m}</button>)}</div>
 {f.method==='Ambil di cabang'?<><label>Cabang pengambilan ({city})</label><select value={f.branch} onChange={e=>set('branch',e.target.value)}>{BRANCHES[city].map(b=><option key={b.name}>{b.name}</option>)}</select></>
 :<><label>Kurir</label><select value={f.courier} onChange={e=>set('courier',e.target.value)}>{['JNE Reguler','J&T Express','SiCepat','AnterAja','GoSend Instan','Grab Instan','Kargo'].map(c=><option key={c}>{c}</option>)}</select>
 <label>Alamat pengiriman</label><textarea value={f.address} onChange={e=>set('address',e.target.value)} placeholder="Jalan, kecamatan, kota, kode pos"/></>}
 <label>Metode pembayaran (dummy)</label><div className="opts">{['QRIS','Transfer Bank','Bayar di cabang'].map(m=><button key={m} className={f.payment===m?'on':''} onClick={()=>set('payment',m)}>{m}</button>)}</div>
 <div className="row"><span>Subtotal produk</span><b>{rp(total)}</b></div><div className="row"><span>Ongkos kirim</span><b>{ship?rp(ship):'Gratis'}</b></div>
 <div className="row total"><span>Total bayar</span><b className="red">{rp(total+ship)}</b></div>
 <p className="muted">Pembayaran maksimal 1×24 jam setelah pesanan dibuat. Setelah bayar, upload bukti di menu Pesanan Saya.</p>
 <button className="primary big full" onClick={submit}>Buat Pesanan</button></div></section>;
}
function Orders({orders,setOrders,confirm,say,go}:any){
 if(!orders.length)return <section className="wrap narrow"><h1>Pesanan Saya</h1><div className="empty">🧾 Belum ada pesanan.<br/><button className="primary" onClick={()=>go('produk')}>Mulai Order</button></div></section>;
 return <section className="wrap narrow"><h1 className="rise">Pesanan Saya</h1>{orders.map((o:Order,i:number)=>{const st=STATUSES.indexOf(o.status);
 return <div className="panel rise" style={{animationDelay:i*60+'ms'}} key={o.id}><div className="row"><b>{o.id}</b><span className="status">{o.status}</span></div>
 <p className="muted">{o.date} · {o.customer} · Produksi {o.city} · {o.method}{o.method==='Ambil di cabang'?' · '+o.branch:''} · Bayar {o.payment}</p>
 {o.items.map(it=><div className="row" key={it.key}><span>{it.name} × {it.qty}<br/><small className="muted">{it.size} · {it.material} · {it.finishing}</small></span><b>{rp(it.qty*it.unitPrice)}</b></div>)}
 <div className="row"><span>Ongkir</span><b>{o.shipping?rp(o.shipping):'Gratis'}</b></div><div className="row total"><span>Total</span><b className="red">{rp(o.total)}</b></div>
 <div className="timeline">{STATUSES.map((s,j)=><div key={s} className={j<=st?'done':''}><em>{j<=st?'✓':j+1}</em><small>{s}</small></div>)}</div>
 <div className="dact"><label className="ghost filebtn">📎 {o.proof||'Upload Bukti Pembayaran'}<input type="file" hidden onChange={e=>{const n=e.target.files?.[0]?.name||'';setOrders(orders.map((x:Order)=>x.id===o.id?{...x,proof:n}:x));say('Bukti pembayaran tersimpan (dummy)')}}/></label>
 <button className="danger sm" onClick={()=>confirm({msg:'Batalkan dan hapus pesanan '+o.id+'?',fn:()=>setOrders(orders.filter((x:Order)=>x.id!==o.id))})}>Batalkan Pesanan</button></div></div>})}</section>;
}
function Auth({mode,close,done,switchMode}:any){
 const [name,setName]=useState('');const [email,setEmail]=useState('');const [pass,setPass]=useState('');const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
 const submit=async()=>{if(!supabaseEnabled){done(name||email.split('@')[0]||'Pelanggan Demo');return}
  setBusy(true);setErr('');try{const ses=await sbAuth(mode,email,pass,name);done(name||ses.user.user_metadata?.full_name||email.split('@')[0],ses)}catch(e:any){setErr(e.message)}finally{setBusy(false)}};
 return <div className="overlay" onClick={close}><div className="dialog" onClick={e=>e.stopPropagation()}><h3>{mode==='login'?'Login':'Daftar Akun'} <small className="muted">(demo)</small></h3>
 {mode==='daftar'&&<><label>Nama lengkap</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Nama kamu"/></>}
 <label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email@contoh.id"/>
 <label>Password</label><input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Minimal 6 karakter"/>{err&&<p className="red">{err}</p>}<p className="muted">{supabaseEnabled?'Auth Supabase aktif.':'Mode dummy lokal, password tidak dikirim ke mana pun.'}</p>
 <button className="primary big full" disabled={busy} onClick={submit}>{busy?'Memproses…':mode==='login'?'Masuk':'Daftar'}</button>
 <button className="linkbtn" onClick={()=>switchMode(mode==='login'?'daftar':'login')}>{mode==='login'?'Belum punya akun? Daftar':'Sudah punya akun? Login'}</button>
 <button className="linkbtn" onClick={close}>Tutup</button></div></div>;
}
function Admin({products,setProducts,orders,setOrders,tab,setTab,confirm,say,session}:any){
 const [form,setForm]=useState<any>(null);
 const save=()=>{if(!form.name||!form.base){alert('Nama dan harga wajib diisi');return}
  if(form.id&&products.some((p:Product)=>p.id===form.id))setProducts(products.map((p:Product)=>p.id===form.id?{...p,...form,base:+form.base}:p));
  else setProducts([{...SEED[0],...form,id:'p'+Date.now(),base:+form.base,rating:5,reviews:0},...products]);
  setForm(null);say('Produk tersimpan');
  if(supabaseEnabled&&session){const row={slug:form.id&&products.some((p:Product)=>p.id===form.id)?form.id:'p'+Date.now(),name:form.name,base_price:+form.base,unit:form.unit,emoji:form.emoji,description:form.desc,eta:form.eta};
   sbInsert('products',row,session.access_token).catch(()=>sbUpdate('products','slug=eq.'+row.slug,row,session.access_token)).then(()=>say('Produk tersinkron ke Supabase ✓')).catch((e:any)=>say('Supabase: '+e.message+' (perlu role admin)'));}};
 return <section className="wrap"><h1 className="rise">Admin Demo</h1><p className="muted">Kelola produk dan pesanan. {supabaseEnabled?'Terhubung Supabase, perubahan produk/status disinkronkan bila akun role admin.':'Mode dummy lokal, perubahan tersimpan di browser ini.'}</p>
 <div className="stats"><div><b>{products.length}</b><span>Produk</span></div><div><b>{orders.length}</b><span>Pesanan</span></div><div><b>{rp(orders.reduce((a:number,o:Order)=>a+o.total,0))}</b><span>Total penjualan dummy</span></div><div><b>{orders.filter((o:Order)=>o.status==='Menunggu Verifikasi').length}</b><span>Menunggu verifikasi</span></div></div>
 <div className="chips"><button className={tab==='produk'?'on':''} onClick={()=>setTab('produk')}>Produk</button><button className={tab==='pesanan'?'on':''} onClick={()=>setTab('pesanan')}>Pesanan</button>
 {tab==='produk'&&<button className="primary sm" onClick={()=>setForm({name:'',cat:'Stiker',base:10000,unit:'pcs',emoji:'🖨️',desc:'Produk baru demo.',eta:'1 hari kerja'})}>+ Tambah Produk</button>}
 <button className="ghost sm" onClick={()=>confirm({msg:'Reset semua data demo ke awal?',fn:()=>{localStorage.clear();location.reload()}})}>Reset Data Demo</button></div>
 {form&&<div className="panel formgrid"><label>Nama<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
 <label>Kategori<select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>{CATS.slice(1).map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Harga dasar<input type="number" value={form.base} onChange={e=>setForm({...form,base:e.target.value})}/></label>
 <label>Satuan<input value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}/></label>
 <label>Emoji<input value={form.emoji} onChange={e=>setForm({...form,emoji:e.target.value})}/></label>
 <label>Estimasi<input value={form.eta} onChange={e=>setForm({...form,eta:e.target.value})}/></label>
 <label className="wide">Deskripsi<textarea value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})}/></label>
 <div className="dact wide"><button className="ghost" onClick={()=>setForm(null)}>Batal</button><button className="primary" onClick={save}>Simpan Produk</button></div></div>}
 {tab==='produk'?<div className="panel tablewrap"><table><thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Ulasan</th><th>Aksi</th></tr></thead><tbody>
 {products.map((p:Product)=><tr key={p.id}><td>{p.emoji} <b>{p.name}</b></td><td>{p.cat}</td><td>{rp(p.base)}/{p.unit}</td><td>{p.reviews}</td>
 <td><button className="ghost sm" onClick={()=>setForm({...p})}>Edit</button> <button className="danger sm" onClick={()=>confirm({msg:'Hapus produk '+p.name+'?',fn:()=>setProducts(products.filter((x:Product)=>x.id!==p.id))})}>Hapus</button></td></tr>)}</tbody></table></div>
 :orders.length===0?<div className="empty">Belum ada pesanan masuk.</div>
 :<div className="panel tablewrap"><table><thead><tr><th>Pesanan</th><th>Pelanggan</th><th>Kota / Metode</th><th>Total</th><th>Bukti Bayar</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
 {orders.map((o:Order)=><tr key={o.id}><td><b>{o.id}</b><br/><small>{o.date}</small></td><td>{o.customer}<br/><small>{o.phone}</small></td><td>{o.city}<br/><small>{o.method}</small></td><td>{rp(o.total)}</td><td>{o.proof||'—'}</td>
 <td><select value={o.status} onChange={e=>{const v=e.target.value;setOrders(orders.map((x:Order)=>x.id===o.id?{...x,status:v}:x));say('Status '+o.id+' → '+v);if(supabaseEnabled&&session)sbUpdate('orders','code=eq.'+o.id,{status:v},session.access_token).catch((err:any)=>say('Supabase: '+err.message))}}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></td>
 <td><button className="danger sm" onClick={()=>confirm({msg:'Hapus pesanan '+o.id+'?',fn:()=>setOrders(orders.filter((x:Order)=>x.id!==o.id))})}>Hapus</button></td></tr>)}</tbody></table></div>}
 </section>;
}
