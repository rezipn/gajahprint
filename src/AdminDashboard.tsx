import {useEffect,useMemo,useRef,useState} from 'react';
import ProductArt from './ProductArt';
import {supabaseEnabled,sbInsert,sbUpdate,sbSelect} from './supabase';
import './admin-dashboard.css';

/* Dashboard admin Codekita — layout mengikuti referensi (top nav gelap, kartu
   statistik kiri, grafik besar kanan, ranking, tabel, aktivitas) dengan brand
   hijau Codekita. Data pesanan/produk/ulasan/chat memakai data aplikasi yang
   sama; seri grafik, stok, terjual, ranking kota, dan aktivitas contoh adalah
   data dummy berlabel untuk demo. */

const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
const ALL_STATUSES=['Menunggu Pembayaran','Pembayaran Diterima','Dalam Proses Produksi','Selesai Produksi','Siap Diambil','Pengiriman','Selesai'];
const CATS=['Print On Paper','Print Sticker','Kalender','Spanduk & Banner','Large Format','Perlengkapan Bisnis','Photography','Merchandise','Packaging','Offset Printing'];
const TABS=[['overview','Overview'],['analytics','Analytics'],['orders','Orders'],['products','Products'],['transactions','Transactions'],['shipping','Shipping'],['users','Users'],['history','History']] as const;
type Tab=typeof TABS[number][0];

const hash=(s:string)=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const seeded=(seed:number)=>{let x=seed||1;return()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff}};

function series(period:number){
 const rnd=seeded(20261221+period);const bars=period===7?7:30;
 return Array.from({length:bars},(_,i)=>{
  const wave=Math.sin(i/3.4)*22+Math.cos(i/7)*12;
  const sold=Math.max(18,Math.round(62+wave+rnd()*34));
  const ret=Math.max(2,Math.round(sold*(0.06+rnd()*0.14)));
  const label=period===7?['Sen','Sel','Rab','Kam','Jum','Sab','Min'][i]:period===30?String(i+1)+' Des':'M'+(Math.floor(i/3)+1);
  return{label,sold,ret};
 });
}
const CITIES=[['Semarang',46,'SMG'],['Surakarta',24,'SOL'],['Demak',13,'DMK'],['Yogyakarta',10,'YOG'],['Kudus',7,'KDS']] as const;
const DUMMY_ACTIVITY=[
 ['Rina Amelia','membeli','Kartu Nama Standart','12 menit lalu'],
 ['Budi Santoso','membeli','MMT | Spanduk','38 menit lalu'],
 ['Sari Wulandari','membeli','Stiker Chromo','1 jam lalu'],
 ['Andi Pratama','membeli','Y Banner','2 jam lalu'],
 ['Dimas Saputra','membeli','Brosur A5','3 jam lalu'],
 ['Maya Kusuma','membeli','Kalender Meja','5 jam lalu'],
] as const;
const DUMMY_USERS=[
 ['Rina Amelia','rina@contoh.id','Semarang',14,2450000],['Budi Santoso','budi@contoh.id','Demak',9,1875000],
 ['Sari Wulandari','sari@contoh.id','Surakarta',7,1320000],['Andi Pratama','andi@contoh.id','Semarang',5,980000],
 ['Dimas Saputra','dimas@contoh.id','Kudus',4,760000],['Maya Kusuma','maya@contoh.id','Yogyakarta',3,540000],
] as const;

const DUMMY_ORDERS=[
 {id:'CK-DMY-2401',date:'21 Des 2026, 14.42',customer:'Rina Amelia',phone:'0812-3456-7801',city:'Semarang',method:'JNE Reguler',branch:'Gayamsari',payment:'QRIS Demo',items:[{name:'Kartu Nama Standart',qty:4,unitPrice:15000}],subtotal:60000,shipping:10000,total:70000,status:'Pengiriman',resi:'JNE8821045571',address:'Jl. Majapahit No. 88, Semarang',demo:true,dummy:true},
 {id:'CK-DMY-2402',date:'21 Des 2026, 13.18',customer:'Budi Santoso',phone:'0813-2874-1190',city:'Demak',method:'J&T Express',branch:'Gayamsari',payment:'Transfer BCA',items:[{name:'MMT | Spanduk',qty:3,unitPrice:20000}],subtotal:180000,shipping:14000,total:194000,status:'Dalam Proses Produksi',resi:'',address:'Jl. Sultan Fatah No. 21, Demak',demo:true,dummy:true},
 {id:'CK-DMY-2403',date:'21 Des 2026, 11.05',customer:'Sari Wulandari',phone:'0857-9912-6634',city:'Surakarta',method:'Ambil di cabang',branch:'Solo',payment:'QRIS Demo',items:[{name:'Stiker Chromo',qty:500,unitPrice:450}],subtotal:225000,shipping:0,total:225000,status:'Siap Diambil',resi:'',address:'',demo:true,dummy:true},
 {id:'CK-DMY-2404',date:'21 Des 2026, 10.31',customer:'Andi Pratama',phone:'0821-7745-9028',city:'Semarang',method:'GrabExpress Instant',branch:'Sriwijaya',payment:'QRIS Demo',items:[{name:'Y Banner',qty:2,unitPrice:70000}],subtotal:140000,shipping:22000,total:162000,status:'Selesai Produksi',resi:'GRB-771204',address:'Jl. Pandanaran No. 45, Semarang',demo:true,dummy:true},
 {id:'CK-DMY-2405',date:'21 Des 2026, 09.14',customer:'Dimas Saputra',phone:'0896-3318-4472',city:'Kudus',method:'SiCepat Reguler',branch:'Gayamsari',payment:'Transfer Mandiri',items:[{name:'Brosur A5',qty:1000,unitPrice:190}],subtotal:190000,shipping:16000,total:206000,status:'Pembayaran Diterima',resi:'',address:'Jl. Sunan Muria No. 17, Kudus',demo:true,dummy:true},
 {id:'CK-DMY-2406',date:'20 Des 2026, 19.48',customer:'Maya Kusuma',phone:'0819-2207-8156',city:'Yogyakarta',method:'AnterAja Reguler',branch:'Solo',payment:'QRIS Demo',items:[{name:'Kalender Meja',qty:25,unitPrice:28000}],subtotal:700000,shipping:28000,total:728000,status:'Menunggu Pembayaran',resi:'',address:'Jl. Malioboro No. 112, Yogyakarta',demo:true,dummy:true},
 {id:'CK-DMY-2407',date:'20 Des 2026, 16.22',customer:'Fajar Nugroho',phone:'0852-6641-7309',city:'Semarang',method:'Ambil di cabang',branch:'Gayamsari',payment:'Tunai di kasir',items:[{name:'Print A3+ Color',qty:40,unitPrice:1700}],subtotal:68000,shipping:0,total:68000,status:'Selesai',resi:'',address:'',demo:true,dummy:true},
 {id:'CK-DMY-2408',date:'20 Des 2026, 14.07',customer:'Laras Puspita',phone:'0878-1029-5561',city:'Surakarta',method:'GoSend Same Day',branch:'Solo',payment:'QRIS Demo',items:[{name:'Undangan Pernikahan',qty:300,unitPrice:2500}],subtotal:750000,shipping:18000,total:768000,status:'Pengiriman',resi:'GS-99182734',address:'Jl. Slamet Riyadi No. 301, Surakarta',demo:true,dummy:true},
 {id:'CK-DMY-2409',date:'20 Des 2026, 10.53',customer:'Rizky Ramadhan',phone:'0812-9087-4416',city:'Semarang',method:'JNE Reguler',branch:'Sriwijaya',payment:'Transfer BCA',items:[{name:'Paper Bag Custom',qty:200,unitPrice:4500}],subtotal:900000,shipping:20000,total:920000,status:'Selesai',resi:'JNE7719048820',address:'Jl. Setiabudi No. 66, Semarang',demo:true,dummy:true},
 {id:'CK-DMY-2410',date:'19 Des 2026, 15.36',customer:'Nabila Zahra',phone:'0822-7315-2084',city:'Demak',method:'J&T Express',branch:'Gayamsari',payment:'QRIS Demo',items:[{name:'Plakat Akrilik',qty:6,unitPrice:85000}],subtotal:510000,shipping:15000,total:525000,status:'Menunggu Pembayaran',resi:'',address:'Jl. Bhayangkara No. 9, Demak',demo:true,dummy:true},
];
const DUMMY_REVIEWS=[
 {id:'dmr1',name:'Rina Amelia',rating:5,text:'Hasil cetak tajam, warna sesuai file. Pengiriman cepat.',status:'pending',dummy:true},
 {id:'dmr2',name:'Budi Santoso',rating:5,text:'Spanduk rapi dan admin responsif saat konfirmasi desain.',status:'approved',dummy:true},
 {id:'dmr3',name:'Laras Puspita',rating:4,text:'Undangan bagus, semoga pilihan kertas premium ditambah.',status:'pending',dummy:true},
 {id:'dmr4',name:'Andi Pratama',rating:5,text:'Y Banner kokoh, cetakan tidak pecah sama sekali.',status:'approved',dummy:true},
 {id:'dmr5',name:'Nabila Zahra',rating:5,text:'Plakat akrilik premium, packing aman sampai Demak.',status:'pending',dummy:true},
];
const DUMMY_MESSAGES=[
 {from:'customer',text:'Halo admin, pesanan kartu nama saya sudah masuk produksi?',time:'14.36',dummy:true},
 {from:'admin',text:'Halo Kak Rina, sudah masuk produksi dan estimasi kirim hari ini.',time:'14.38',dummy:true},
 {from:'customer',text:'Siap, terima kasih admin.',time:'14.40',dummy:true},
 {from:'customer',text:'Halo, kalau pesan MMT hari ini bisa selesai besok?',time:'14.52',dummy:true},
 {from:'admin',text:'Bisa Kak, file masuk sebelum 16.00 kami proses hari ini.',time:'14.54',dummy:true},
 {from:'customer',text:'Oke, saya upload desainnya sekarang ya.',time:'14.56',dummy:true},
 {from:'admin',text:'Siap, nanti kami konfirmasi setelah file diterima.',time:'14.57',dummy:true},
];

const DUMMY_AUDIT=[
 ['Rezi Palifta','super_admin','update','products','mmt-spanduk','Mengubah harga MMT | Spanduk Rp18.000 → Rp20.000','21 Des 2026, 15.12'],
 ['Sinta Dewi','admin_cabang','update','orders','CK-DMY-2401','Status Pengiriman, resi JNE8821045571 diinput','21 Des 2026, 14.47'],
 ['Bima Aditya','produksi','update','orders','CK-DMY-2402','Status → Dalam Proses Produksi','21 Des 2026, 13.20'],
 ['Rani Putri','cs','update','reviews','dmr2','Menyetujui ulasan Budi Santoso (5 ★)','21 Des 2026, 12.05'],
 ['Fajar Nugroho','admin_cabang','create','products','stiker-label','Menambah produk Stiker Label Rp3.400','21 Des 2026, 11.31'],
 ['Dewi Lestari','cs','update','orders','CK-DMY-2403','Status → Siap Diambil, pelanggan dihubungi','21 Des 2026, 11.08'],
 ['Agus Salim','produksi','update','orders','CK-DMY-2404','Status → Selesai Produksi','21 Des 2026, 10.44'],
 ['Maya Kusuma','admin_cabang','update','vouchers','KITA10','Kuota voucher KITA10 50 → 100','21 Des 2026, 09.57'],
 ['Rudi Hartono','cs','delete','reviews','dmr-spam','Menghapus ulasan spam','21 Des 2026, 09.12'],
 ['Tia Rahmawati','super_admin','update','profiles','sinta@contoh.id','Role Sinta Dewi → admin_cabang','20 Des 2026, 16.40'],
 ['Rezi Palifta','super_admin','create','banners','flash-promo','Banner Flash Promo diterbitkan','20 Des 2026, 15.02'],
 ['Bima Aditya','produksi','update','orders','CK-DMY-2408','Status → Pengiriman, resi GS-99182734','20 Des 2026, 14.15'],
 ['Sinta Dewi','admin_cabang','update','products','print-a3-color','Stok Print A3+ Color diperbarui','20 Des 2026, 13.26'],
 ['Rani Putri','cs','create','vouchers','HEMAT25','Voucher HEMAT25 dibuat','20 Des 2026, 10.03'],
] as const;

function LogoMark(){return <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M0 20C0 12.5231 0 8.78461 1.60769 6C2.66091 4.17577 4.17577 2.66091 6 1.60769C8.78461 0 12.5231 0 20 0C27.4769 0 31.2154 0 34 1.60769C35.8242 2.66091 37.3391 4.17577 38.3923 6C40 8.78461 40 12.5231 40 20C40 27.4769 40 31.2154 38.3923 34C37.3391 35.8242 35.8242 37.3391 34 38.3923C31.2154 40 27.4769 40 20 40C12.5231 40 8.78461 40 6 38.3923C4.17577 37.3391 2.66091 35.8242 1.60769 34C0 31.2154 0 27.4769 0 20Z" fill="#00DC33"/><path fillRule="evenodd" clipRule="evenodd" d="M28.0441 7.60927C28.8868 6.80331 30.2152 6.79965 31.0622 7.58229L31.1425 7.66005L31.4164 7.94729C34.1911 10.9318 35.2251 14.4098 34.9599 17.8065C34.6908 21.2511 33.1012 24.4994 30.8836 27.0664C28.6673 29.6316 25.7084 31.6519 22.51 32.5287C19.2714 33.4164 15.7294 33.1334 12.6547 30.9629C10.0469 29.1218 9.05406 26.1465 8.98661 23.2561C7.52323 22.5384 5.98346 21.6463 4.36789 20.5615L3.941 20.2716L3.85006 20.206C2.93285 19.5053 2.72313 18.2084 3.39161 17.2564C4.06029 16.3043 5.36233 16.046 6.34665 16.6512L6.44134 16.7126L6.83024 16.9771C7.79805 17.6269 8.72153 18.1903 9.59966 18.6767C10.1661 16.6889 11.1047 14.7802 12.3413 13.207C14.1938 10.8501 16.9713 8.96525 20.374 9.24647C23.439 9.49995 25.7036 11.081 26.8725 13.3122C28.0044 15.4728 28.0211 18.0719 27.0319 20.307C26.0234 22.5857 23.976 24.484 21.0309 25.2662C18.9114 25.8291 16.4284 25.7905 13.6267 25.0367V25.0377C12.5115 24.7375 11.3427 24.323 10.1212 23.7846C9.8472 23.6638 9.60873 23.8483 10.1212 24.1686C11.5636 25.1924 13.5956 26.0505 14.1836 26.3385C14.4615 26.788 14.8061 27.1568 15.2011 27.4356C17.0188 28.7188 19.1451 28.9539 21.3396 28.3523C23.5743 27.7397 25.8141 26.2625 27.5514 24.2516C29.2873 22.2423 30.4065 19.8348 30.5909 17.4727C30.765 15.2439 30.1218 12.9543 28.1842 10.8736L27.9927 10.6731L27.9162 10.5906C27.1538 9.72748 27.2018 8.41516 28.0441 7.60927ZM20.0092 13.5651C18.6033 13.4489 17.1196 14.189 15.8013 15.8662C14.7973 17.1436 14.0376 18.8033 13.6503 20.5112C16.4093 21.4544 18.4655 21.4608 19.8942 21.0814C21.5481 20.6422 22.5399 19.6477 23.0172 18.5693C23.5137 17.4472 23.4628 16.2245 22.9813 15.3055C22.5369 14.4571 21.6422 13.7002 20.0092 13.5651Z" fill="#fff"/></svg>}
const I=({n}:{n:string})=>{const p:Record<string,React.ReactNode>={search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,bell:<><path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,chev:<path d="m6 9 6 6 6-6"/>,dl:<><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M4 20h16"/></>,x:<path d="M5 5l14 14M19 5 5 19"/>,check:<path d="m4 12 5 5L20 6"/>,truck:<><path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></>,store:<><path d="M4 10v10h16V10M3 6l1.5-3h15L21 6c0 2-1.5 3.5-3.5 3.5S14 8 14 6c0 2-1.5 3.5-3.5 3.5S7 8 7 6c0 2-1.5 3.5-4 3.5C4.5 9.5 3 8 3 6z"/></>};
 return <svg className="ckd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[n]||p.check}</svg>};

function downloadCsv(name:string,rows:(string|number)[][]){
 const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);
}

export default function AdminDashboard(props:any){
 const{products,setProducts,orders,setOrders,deleteOrder,reviews,setReviews,messages,setMessages,confirm,setConfirm,say,session,back,toast,user,onLogin}=props;
 const[tab,setTab]=useState<Tab>('overview');
 const[period,setPeriod]=useState(30);
 const[loading,setLoading]=useState(true);
 const[menu,setMenu]=useState('');
 const[globalQ,setGlobalQ]=useState('');const[searchOpen,setSearchOpen]=useState(false);
 const[showSold,setShowSold]=useState(true);const[showRet,setShowRet]=useState(true);
 const[hover,setHover]=useState(-1);
 const[tableQ,setTableQ]=useState('');const[sortKey,setSortKey]=useState('sold');const[sortDir,setSortDir]=useState(-1);const[page,setPage]=useState(1);
 const[form,setForm]=useState<any>(null);const[prodQ,setProdQ]=useState('');
 const[orderQ,setOrderQ]=useState('');const[statusF,setStatusF]=useState('Semua');
 const[txF,setTxF]=useState('Semua');const[shipF,setShipF]=useState('Semua');
 const[chatText,setChatText]=useState('');const[actAll,setActAll]=useState(false);
 const[dummyOrders,setDummyOrders]=useState<any[]>(DUMMY_ORDERS);
 const[guard,setGuard]=useState<'checking'|'ok'|'login'|'denied'>('checking');
 const[adminRole,setAdminRole]=useState('');
 const[auditReal,setAuditReal]=useState<any[]>([]);
 const[auditNote,setAuditNote]=useState('');
 const[localAudit,setLocalAudit]=useState<any[]>([]);
 const[auditQ,setAuditQ]=useState('');const[auditF,setAuditF]=useState('Semua');
 const[dummyReviews,setDummyReviews]=useState<any[]>(DUMMY_REVIEWS);
 const[localMessages,setLocalMessages]=useState<any[]>([]);
 const allOrders=[...orders,...dummyOrders];
 const allReviews=[...reviews,...dummyReviews];
 const allMessages=[...messages,...DUMMY_MESSAGES,...localMessages];
 const navRef=useRef<HTMLElement>(null);

 useEffect(()=>{const t=setTimeout(()=>setLoading(false),520);return()=>clearTimeout(t)},[]);
 useEffect(()=>{(async()=>{
  if(!supabaseEnabled){setGuard('denied');return}
  if(!session?.access_token||!session?.user?.id){setGuard('login');return}
  try{
   const rows=await sbSelect('profiles','select=role,full_name&id=eq.'+session.user.id,session.access_token);
   const role=rows?.[0]?.role||'customer';
   if(['super_admin','admin_cabang','cs','produksi'].includes(role)){
    setAdminRole(role);setGuard('ok');
    try{const logs=await sbSelect('admin_audit_logs','select=*&order=created_at.desc&limit=100',session.access_token);setAuditReal(Array.isArray(logs)?logs:[])}
    catch{setAuditNote('Audit log server belum terbaca, jalankan supabase/audit-admin.sql di SQL Editor.')}
   }else setGuard('denied');
  }catch{setGuard('denied')}
 })()},[session]);
 useEffect(()=>{const f=(e:MouseEvent)=>{if(!(e.target as HTMLElement).closest('.ckd-popwrap'))setMenu('')};addEventListener('click',f);return()=>removeEventListener('click',f)},[]);
 const go=(t:Tab)=>{setTab(t);setMenu('');window.scrollTo({top:0,behavior:'smooth'})};

 const data=useMemo(()=>series(period),[period]);
 const maxV=Math.max(...data.map(d=>Math.max(d.sold,d.ret)),10);
 const scale=period===7?0.26:period===30?1:2.85;
 const realRevenue=allOrders.reduce((a:number,o:any)=>a+o.total,0);
 const revenue=Math.round(27430000*scale)+realRevenue;
 const customers=Math.round(1226*scale)+new Set(allOrders.map((o:any)=>o.customer)).size;
 const totalOrders=Math.round(15210*scale/10)+allOrders.length;
 const unpaid=allOrders.filter((o:any)=>o.status==='Menunggu Pembayaran').length;
 const pendingReviews=allReviews.filter((r:any)=>r.status==='pending').length;

 const enriched=useMemo(()=>products.map((p:any)=>{
  const h=hash(p.id);const sold=Math.round(p.reviews*0.58+(h%180));const stock=8+(h%220);
  return{...p,sold,stock,status:stock<25?'Stok menipis':sold>900?'Terlaris':'Aktif'};
 }),[products]);
 const tableRows=useMemo(()=>{
  const q=tableQ.toLowerCase();
  const rows=enriched.filter((p:any)=>!q||p.name.toLowerCase().includes(q)||p.cat.toLowerCase().includes(q));
  return[...rows].sort((a:any,b:any)=>{const av=a[sortKey],bv=b[sortKey];return(typeof av==='string'?av.localeCompare(bv):av-bv)*sortDir});
 },[enriched,tableQ,sortKey,sortDir]);
 const perPage=5;const pages=Math.max(1,Math.ceil(tableRows.length/perPage));const safePage=Math.min(page,pages);
 const pageRows=tableRows.slice((safePage-1)*perPage,safePage*perPage);
 const sortBy=(k:string)=>{if(sortKey===k)setSortDir(d=>-d);else{setSortKey(k);setSortDir(k==='name'?1:-1)}setPage(1)};

 const topProducts=[...enriched].sort((a:any,b:any)=>b.sold-a.sold).slice(0,3);
 const lowStock=enriched.filter((p:any)=>p.stock<25).length;
 const inProduction=allOrders.filter((o:any)=>o.status==='Dalam Proses Produksi').length;
 const activity=useMemo(()=>{
  const real=allOrders.slice(0,3).map((o:any)=>[o.customer||'Pelanggan','memesan',o.items?.[0]?.name||o.id,o.date||'baru saja']);
  return[...real,...DUMMY_ACTIVITY];
 },[allOrders]);
 const exportOverview=()=>{downloadCsv('codekita-overview.csv',[['Produk','Kategori','Stok (dummy)','Terjual (dummy)','Harga','Status'],...enriched.map((p:any)=>[p.name,p.cat,p.stock,p.sold,p.base,p.status])]);say('Export overview diunduh (CSV)')};
 const exportOrders=()=>{downloadCsv('codekita-transaksi.csv',[['ID','Tanggal','Pelanggan','Kota','Pembayaran','Status','Total','Sumber'],...allOrders.map((o:any)=>[o.id,o.date,o.customer,o.city,o.payment,o.status,o.total,o.dummy?'dummy':'data aplikasi'])]);say('Export transaksi diunduh (CSV)')};

 const logLocal=(action:string,entity:string,entityId:string,detail:string)=>{
  setLocalAudit(prev=>[{name:user||'Admin',role:adminRole||'admin',action,entity,entityId,detail,time:'Baru saja',local:true},...prev]);
 };
 const saveProduct=()=>{
  if(!form?.name||!form?.base){say('Nama dan harga produk wajib diisi');return}
  const row={...form,base:+form.base,rating:form.rating||5,reviews:form.reviews||0};
  if(form.id&&products.some((p:any)=>p.id===form.id))setProducts(products.map((p:any)=>p.id===form.id?row:p));
  else setProducts([{id:'p'+Date.now(),hue:'#e9fbef',tag:undefined,promo:undefined,...row},...products]);
  setForm(null);say('Produk tersimpan');logLocal(form.id?'update':'create','products',row.name,'Produk '+(form.id?'diubah':'ditambah')+': '+row.name+' '+rp(row.base));
  if(supabaseEnabled&&session)sbInsert('products',{slug:row.id||'p'+Date.now(),name:row.name,base_price:row.base,unit:row.unit,description:row.desc,eta:row.eta},session.access_token).catch(()=>{});
 };
 const updateOrder=(o:any,patch:any)=>{
  if(o.dummy)setDummyOrders(prev=>prev.map((x:any)=>x.id===o.id?{...x,...patch}:x));
  else setOrders(orders.map((x:any)=>x.id===o.id?{...x,...patch}:x));
 };
 const removeOrder=(o:any)=>{if(o.dummy){setDummyOrders(prev=>prev.filter((x:any)=>x.id!==o.id));say('Pesanan dummy '+o.id+' dihapus')}else deleteOrder(o)};
 const setOrderStatus=(o:any,status:string)=>{
  updateOrder(o,{status,nextAt:undefined,history:[...(o.history||[]),{status,at:Date.now()}]});
  say('Status '+o.id+' → '+status+(o.dummy?' (dummy)':''));logLocal('update','orders',o.id,'Status → '+status);
  if(!o.dummy&&supabaseEnabled&&session)sbUpdate('orders','code=eq.'+o.id,{status},session.access_token).catch(()=>{});
 };
 const advance=(o:any)=>{const i=ALL_STATUSES.indexOf(o.status);if(i<ALL_STATUSES.length-1)setOrderStatus(o,ALL_STATUSES[i+1]);else say('Pesanan sudah selesai')};
 const globalSearch=(e:React.FormEvent)=>{e.preventDefault();const q=globalQ.trim().toLowerCase();if(!q)return;
  if(allOrders.some((o:any)=>o.id.toLowerCase().includes(q))){setOrderQ(globalQ);go('orders')}
  else{setProdQ(globalQ);setTableQ(globalQ);go('products')}
  setSearchOpen(false)};
 const sendChat=()=>{if(!chatText.trim())return;setLocalMessages(prev=>[...prev,{from:'admin',text:chatText.trim(),time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),read:true}]);setChatText('');say('Balasan terkirim')};

 const chart=(tall=false)=>(
  <div className={'ckd-chart'+(tall?' tall':'')} onMouseLeave={()=>setHover(-1)}>
   <div className="ckd-yaxis"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
   <div className="ckd-bars">
    {data.map((d,i)=>(
     <button type="button" key={i} className={'ckd-bargroup'+(hover===i?' on':'')} onMouseEnter={()=>setHover(i)} onFocus={()=>setHover(i)} onClick={()=>setHover(i)} aria-label={d.label+': '+d.sold+' terjual, '+d.ret+' retur'}>
      <span className="ckd-barwrap">
       {showRet&&<i className="ret" style={{height:(d.ret/maxV*88)+'%',animationDelay:(i*55)+'ms'}}/>}
       {showSold&&<i className="sold" style={{height:(d.sold/maxV*88)+'%',animationDelay:(i*55)+'ms'}}/>}
      </span>
      {(period===7||i%5===0||i===data.length-1)&&<small>{d.label}</small>}
      {hover===i&&<span className="ckd-tip"><b>{d.label}</b><span><i className="dot sold"/>{d.sold} terjual</span><span><i className="dot ret"/>{d.ret} retur</span></span>}
     </button>))}
   </div>
  </div>);

 const statCards=(
  <div className="ckd-stats">
   <article className="ckd-card ckd-stat hero rise" style={{'--d':'0ms'} as React.CSSProperties}>
    <div><h3>Total Revenue</h3><p className="ckd-big">{rp(revenue)} <em className="up">+12,3%</em></p><small>{rp(Math.round(revenue/1.123))} periode lalu</small></div>
    <div className="ckd-mini-bars" aria-hidden="true">{[42,58,50,74,88].map((h,i)=><span key={i}><i style={{height:(h*0.62)+'px',animationDelay:(i*140)+'ms'}}/><small>{['Apr','Mei','Jun','Jul','Agu'][i]}</small></span>)}</div>
   </article>
   <article className="ckd-card ckd-stat rise" style={{'--d':'150ms'} as React.CSSProperties}>
    <div><h3>Total Customers</h3><p className="ckd-big">{customers.toLocaleString('id-ID')} <em className="up">+2,2%</em></p><small>{Math.round(customers*0.46).toLocaleString('id-ID')} pelanggan periode lalu</small></div>
    <div className="ckd-donutwrap">
     <svg className="ckd-donut" viewBox="0 0 80 80" role="img" aria-label="Distribusi pelanggan 63 persen bisnis, 37 persen personal">
      <circle cx="40" cy="40" r="30" className="track"/><circle cx="40" cy="40" r="30" className="seg a"/><circle cx="40" cy="40" r="30" className="seg b"/>
     </svg>
     <span className="ckd-donut-label">63%</span>
     <small><i className="dot sold"/>Bisnis 63% · <i className="dot ret"/>Personal 37%</small>
    </div>
   </article>
   <article className="ckd-card ckd-stat rise" style={{'--d':'300ms'} as React.CSSProperties}>
    <div><h3>Total Orders</h3><p className="ckd-big">{totalOrders.toLocaleString('id-ID')} <em className="up">+5,6%</em></p><small>{Math.round(totalOrders*0.66).toLocaleString('id-ID')} order periode lalu</small></div>
    <div className="ckd-spark">
     <svg viewBox="0 0 140 56" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ckdSpark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#00DC33" stopOpacity=".35"/><stop offset="1" stopColor="#00DC33" stopOpacity="0"/></linearGradient></defs>
      <path className="area" d="M2 12 C26 14 34 40 56 44 C78 48 88 20 110 16 L138 6 L138 56 L2 56 Z" fill="url(#ckdSpark)"/>
      <path className="line" d="M2 12 C26 14 34 40 56 44 C78 48 88 20 110 16 L138 6"/></svg>
     <span><small>1 Des</small><small>8 Des</small><small>16 Des</small><small>25 Des</small></span>
    </div>
   </article>
  </div>);

 const productTable=(full=false)=>{
  const rows=full?tableRows.slice(0,10):pageRows;
  return <div className="ckd-card ckd-bottom-card rise" style={{'--d':'560ms'} as React.CSSProperties}>
   <div className="ckd-cardhead"><h3>Product sales</h3>
    <label className="ckd-search"><I n="search"/><input value={tableQ} onChange={e=>{setTableQ(e.target.value);setPage(1)}} placeholder="Cari produk…" aria-label="Cari produk di tabel"/></label></div>
   <div className="ckd-tablewrap"><table className="ckd-table">
    <thead><tr>{[['name','Name'],['stock','Stock'],['sold','Sold'],['base','Price'],['status','Status']].map(([k,l])=>(
     <th key={k}><button onClick={()=>sortBy(k)} aria-label={'Urutkan '+l}>{l}{sortKey===k?(sortDir===1?' ↑':' ↓'):''}</button></th>))}</tr></thead>
    <tbody>{rows.map((p:any,i:number)=>(
     <tr key={p.id} className="ckd-row-in" style={{animationDelay:(i*150)+'ms'} as React.CSSProperties} onClick={()=>{setProdQ(p.name);go('products')}} title="Buka di Products">
      <td><span className="ckd-prod"><span className="ckd-thumb"><ProductArt product={p}/></span><span><b>{p.name}</b><small>{p.cat}</small></span></span></td>
      <td>{p.stock}</td><td>{p.sold.toLocaleString('id-ID')}</td><td>{rp(p.base)}<small>/{p.unit}</small></td>
      <td><em className={'ckd-pill '+(p.status==='Stok menipis'?'warn':p.status==='Terlaris'?'hot':'ok')}>{p.status}</em></td>
     </tr>))}
     {!rows.length&&<tr><td colSpan={5} className="ckd-empty">Produk tidak ditemukan.</td></tr>}
    </tbody></table></div>
   {!full&&<div className="ckd-pager"><span>{tableRows.length} produk · halaman {safePage}/{pages}</span>
    <span><button disabled={safePage<=1} onClick={()=>setPage(safePage-1)}>← Prev</button>
    {Array.from({length:pages},(_,i)=>i+1).filter(p=>p===1||p===pages||Math.abs(p-safePage)<=1).map(p=><button key={p} className={p===safePage?'on':''} onClick={()=>setPage(p)}>{p}</button>)}
    <button disabled={safePage>=pages} onClick={()=>setPage(safePage+1)}>Next →</button></span></div>}
  </div>};

 const ordersTable=(list:any[])=>(
  <div className="ckd-tablewrap"><table className="ckd-table">
   <thead><tr><th>Pesanan</th><th>Pelanggan</th><th>Kota / Cabang</th><th>Total</th><th>Status</th><th>Resi</th><th>Aksi</th></tr></thead>
   <tbody>{list.map((o:any,i:number)=>(
    <tr key={o.id} className="ckd-row-in" style={{animationDelay:(i*150)+'ms'} as React.CSSProperties}><td><b>{o.id}</b><small>{o.date}{o.dummy?' · DUMMY':o.demo?' · DEMO':''}</small></td>
     <td>{o.customer}<small>{o.phone}</small></td><td>{o.city}<small>{o.branch} · {o.method}</small></td>
     <td>{rp(o.total)}</td>
     <td><select className="ckd-select sm" value={o.status} onChange={e=>setOrderStatus(o,e.target.value)} aria-label={'Status '+o.id}>{ALL_STATUSES.map(s=><option key={s}>{s}</option>)}</select></td>
     <td><input className="ckd-input sm" value={o.resi||''} placeholder="Input resi" onChange={e=>updateOrder(o,{resi:e.target.value})} aria-label={'Resi '+o.id}/></td>
     <td><span className="ckd-rowbtns"><button className="ckd-btn ghost sm" onClick={()=>advance(o)}>Lanjut status</button>
      <button className="ckd-btn danger sm" onClick={()=>setConfirm({msg:'Hapus permanen pesanan '+o.id+'? Tindakan ini tidak bisa dibatalkan.',confirmLabel:'Hapus Permanen',danger:true,fn:()=>removeOrder(o)})}>Hapus</button></span></td></tr>))}
    {!list.length&&<tr><td colSpan={7} className="ckd-empty">Belum ada pesanan pada filter ini. Buat order demo dari toko untuk mengisi data.</td></tr>}
   </tbody></table></div>);

 const auditRows=[
  ...localAudit,
  ...auditReal.map((r:any)=>({name:r.admin_name||r.admin_email||'Admin',role:'admin',action:r.action||'update',entity:r.entity||'-',entityId:r.entity_id||'-',
    detail:(r.action||'update')+' '+(r.entity||'')+' '+(r.entity_id||''),time:r.created_at?new Date(r.created_at).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'-',real:true})),
  ...DUMMY_AUDIT.map(([name,role,action,entity,entityId,detail,time])=>({name,role,action,entity,entityId,detail,time,dummy:true})),
 ].filter((r:any)=>(auditF==='Semua'||(auditF==='Produk'&&r.entity==='products')||(auditF==='Pesanan'&&r.entity==='orders')||(auditF==='Pengguna'&&['profiles','reviews'].includes(r.entity))||(auditF==='Sistem'&&['vouchers','banners','categories'].includes(r.entity)))
  &&(!auditQ||(r.name+' '+r.action+' '+r.entity+' '+r.entityId+' '+r.detail).toLowerCase().includes(auditQ.toLowerCase())));
 const auditPeople=new Set(auditRows.map((r:any)=>r.name)).size;
 const filteredOrders=allOrders.filter((o:any)=>(statusF==='Semua'||o.status===statusF)&&(!orderQ||(o.id+' '+o.customer).toLowerCase().includes(orderQ.toLowerCase())));

 if(guard!=='ok')return <div className="ckd"><main className="ckd-main ckd-guardwrap">
  <section className="ckd-card ckd-guard rise">
   <LogoMark/>
   <h1>{guard==='checking'?'Memeriksa akses admin…':guard==='login'?'Login dulu untuk dashboard admin':'Akses admin ditolak'}</h1>
   <p>{guard==='checking'?'Sebentar, role akunmu sedang dicek ke Supabase.'
     :guard==='login'?'Dashboard admin Codekita sekarang terkunci. Masuk dengan akun yang role-nya admin (super_admin / admin_cabang / cs / produksi).'
     :'Akun ini belum punya role admin. Jalankan supabase/audit-admin.sql di Supabase SQL Editor, lalu jadikan emailmu super_admin (instruksi ada di akhir file SQL), kemudian login ulang.'}</p>
   <div className="ckd-guardbtns">
    {guard!=='checking'&&<button className="ckd-btn primary" onClick={onLogin}>Login</button>}
    <button className="ckd-btn ghost" onClick={back}>← Kembali ke toko</button>
   </div>
  </section>
 </main></div>;

 return <div className="ckd">
  <header className="ckd-top">
   <button className="ckd-brand" onClick={back} aria-label="Codekita, kembali ke toko"><LogoMark/><span>Code<b>kita</b></span></button>
   <nav ref={navRef} className="ckd-nav" aria-label="Menu dashboard admin">
    {TABS.map(([k,l])=><button key={k} className={tab===k?'on':''} onClick={()=>go(k)}>{l}{k==='orders'&&unpaid>0&&<em>{unpaid}</em>}</button>)}
   </nav>
   <div className="ckd-topright">
    <span className="ckd-popwrap">
     <button className="ckd-iconbtn" aria-label="Cari produk atau pesanan" aria-expanded={searchOpen} onClick={()=>{setSearchOpen(v=>!v);setMenu('')}}><I n="search"/></button>
     {searchOpen&&<form className="ckd-pop search" onSubmit={globalSearch}><input autoFocus value={globalQ} onChange={e=>setGlobalQ(e.target.value)} placeholder="Cari produk / ID pesanan…" aria-label="Kata kunci pencarian"/><button className="ckd-btn primary sm" type="submit">Cari</button></form>}
    </span>
    <span className="ckd-popwrap">
     <button className="ckd-iconbtn" aria-label="Notifikasi admin" aria-expanded={menu==='bell'} onClick={()=>{setMenu(menu==='bell'?'':'bell');setSearchOpen(false)}}><I n="bell"/>{(unpaid+pendingReviews)>0&&<em className="ckd-dotbadge">{unpaid+pendingReviews}</em>}</button>
     {menu==='bell'&&<div className="ckd-pop">
      <b>Notifikasi</b>
      <button onClick={()=>go('orders')}>{unpaid} pesanan menunggu pembayaran</button>
      <button onClick={()=>go('users')}>{pendingReviews} ulasan menunggu moderasi</button>
      <button onClick={()=>{setTableQ('');setSortKey('stock');setSortDir(1);go('overview')}}>{enriched.filter((p:any)=>p.stock<25).length} produk stok menipis (dummy)</button>
     </div>}
    </span>
    <span className="ckd-popwrap">
     <button className="ckd-avatar" aria-label="Menu akun admin" aria-expanded={menu==='avatar'} onClick={()=>{setMenu(menu==='avatar'?'':'avatar');setSearchOpen(false)}}>{(user||'A')[0].toUpperCase()}</button>
     {menu==='avatar'&&<div className="ckd-pop"><b>{user||'Admin Codekita'}</b><small>{(session?.user?.email||'')+' · role '+adminRole}</small>
      <button onClick={()=>go('users')}>Users & moderasi</button><button onClick={back}>← Kembali ke toko</button></div>}
    </span>
   </div>
  </header>

  <main className="ckd-main">
   {loading?<div className="ckd-skeleton" aria-label="Memuat dashboard"><span/><span/><span/><span/></div>:<>
   {tab==='overview'&&<>
    <div className="ckd-head rise">
     <div><h1>Overview</h1><p>Detailed information about your store <em className="ckd-demo">DEMO · grafik & stok dummy</em></p></div>
     <div className="ckd-headactions">
      <label className="ckd-period"><select value={period} onChange={e=>setPeriod(+e.target.value)} aria-label="Filter periode">
       <option value={7}>7 hari</option><option value={30}>This month</option><option value={90}>90 hari</option></select><I n="chev"/></label>
      <button className="ckd-btn primary" onClick={exportOverview}><I n="dl"/> Export</button>
     </div>
    </div>
    <div className="ckd-grid-top">
     {statCards}
     <section className="ckd-card ckd-sales rise" style={{'--d':'220ms'} as React.CSSProperties}>
      <div className="ckd-cardhead"><h3>Product Sales</h3>
       <div className="ckd-legend">
        <button className={showSold?'on':''} onClick={()=>setShowSold(v=>!v)} aria-pressed={showSold}><i className="dot sold"/>Product sold</button>
        <button className={showRet?'on':''} onClick={()=>setShowRet(v=>!v)} aria-pressed={showRet}><i className="dot ret"/>Product return</button>
       </div></div>
      {chart()}
     </section>
    </div>
    <div className="ckd-grid-bottom">
     <section className="ckd-card ckd-bottom-card rise" style={{'--d':'420ms'} as React.CSSProperties}>
      <div className="ckd-cardhead"><h3>Top sales by city</h3><em className="ckd-demo">dummy</em></div>
      <div className="ckd-fill-list">
      {CITIES.map(([city,pct,code],i)=>(
       <button key={city} className="ckd-city ckd-row-in" style={{animationDelay:(i*150)+'ms'} as React.CSSProperties} onClick={()=>{setOrderQ('');setStatusF('Semua');go('orders');say('Menampilkan pesanan, kota teratas '+city+' (dummy)')}}>
        <span className="ckd-flag">{code}</span><span className="ckd-cityname">{city}</span>
        <span className="ckd-progress"><i style={{width:pct+'%',animationDelay:(i*160)+'ms'}}/></span><b>{pct}%</b>
       </button>))}
      </div>
      <div className="ckd-subpanel">
       <div className="ckd-cardhead"><h4>Top products</h4><button className="ckd-link" onClick={()=>go('products')}>Lihat semua</button></div>
       {topProducts.map((p:any,i:number)=>(
        <button key={p.id} className="ckd-topprod ckd-row-in" style={{animationDelay:(800+i*160)+'ms'} as React.CSSProperties} onClick={()=>{setProdQ(p.name);go('products')}}>
         <span className="ckd-rank">{i+1}</span>
         <span className="ckd-thumb sm"><ProductArt product={p}/></span>
         <span className="ckd-topprod-main"><b>{p.name}</b><small>{p.sold.toLocaleString('id-ID')} terjual · stok {p.stock} (dummy)</small></span>
         <b className="ckd-topprod-price">{rp(p.base)}</b>
        </button>))}
      </div>
     </section>
     {productTable()}
     <section className="ckd-card ckd-bottom-card rise" style={{'--d':'700ms'} as React.CSSProperties}>
      <div className="ckd-cardhead"><h3>Activity</h3><button className="ckd-link" onClick={()=>setActAll(v=>!v)}>{actAll?'Ringkas':'View all'}</button></div>
      {(actAll?activity:activity.slice(0,5)).map(([name,verb,prod,time],i)=>(
       <button key={i} className="ckd-activity ckd-row-in" style={{animationDelay:(i*150)+'ms'} as React.CSSProperties} onClick={()=>go('orders')}>
        <span className="ckd-ava" style={{'--h':(hash(name)%360)} as React.CSSProperties}>{name[0]}</span>
        <span><b>{name}</b><small>{verb} <em>{prod}</em></small></span><time>{time}</time>
       </button>))}
      <small className="ckd-note">Aktivitas contoh dummy, pesanan asli tampil di urutan atas.</small>
      <div className="ckd-subpanel">
       <div className="ckd-cardhead"><h4>Perlu perhatian</h4><em className="ckd-demo">live + dummy</em></div>
       <div className="ckd-attention">
        <button className="ckd-row-in" style={{animationDelay:'900ms'} as React.CSSProperties} onClick={()=>{setStatusF('Menunggu Pembayaran');go('orders')}}><b>{unpaid}</b><small>Belum bayar</small></button>
        <button className="ckd-row-in" style={{animationDelay:'1060ms'} as React.CSSProperties} onClick={()=>{setStatusF('Dalam Proses Produksi');go('orders')}}><b>{inProduction}</b><small>Di produksi</small></button>
        <button className="ckd-row-in" style={{animationDelay:'1220ms'} as React.CSSProperties} onClick={()=>{setTableQ('');setSortKey('stock');setSortDir(1);setPage(1);say(lowStock+' produk stok menipis (dummy)')}}><b>{lowStock}</b><small>Stok menipis</small></button>
       </div>
      </div>
     </section>
    </div>
   </>}

   {tab==='analytics'&&<>
    <div className="ckd-head rise"><div><h1>Analytics</h1><p>Penjualan, kategori, dan status pesanan <em className="ckd-demo">seri dummy</em></p></div>
     <div className="ckd-headactions"><label className="ckd-period"><select value={period} onChange={e=>setPeriod(+e.target.value)} aria-label="Filter periode analytics"><option value={7}>7 hari</option><option value={30}>This month</option><option value={90}>90 hari</option></select><I n="chev"/></label>
     <button className="ckd-btn primary" onClick={exportOverview}><I n="dl"/> Export</button></div></div>
    <section className="ckd-card rise"><div className="ckd-cardhead"><h3>Product Sales</h3>
     <div className="ckd-legend"><button className={showSold?'on':''} onClick={()=>setShowSold(v=>!v)}><i className="dot sold"/>Product sold</button>
     <button className={showRet?'on':''} onClick={()=>setShowRet(v=>!v)}><i className="dot ret"/>Product return</button></div></div>{chart(true)}</section>
    <div className="ckd-grid-2">
     <section className="ckd-card ckd-bottom-card rise" style={{'--d':'220ms'} as React.CSSProperties}><h3>Terjual per kategori (dummy)</h3><div className="ckd-fill-list">
      {CATS.map((c,i)=>{const v=enriched.filter((p:any)=>p.cat===c).reduce((a:number,p:any)=>a+p.sold,0);const mx=Math.max(...CATS.map(x=>enriched.filter((p:any)=>p.cat===x).reduce((a:number,p:any)=>a+p.sold,0)),1);
       return <div className="ckd-bar-row ckd-row-in" style={{animationDelay:(i*130)+'ms'} as React.CSSProperties} key={c}><span>{c}</span><span className="ckd-progress"><i style={{width:(v/mx*100)+'%',animationDelay:(i*130)+'ms'}}/></span><b>{v.toLocaleString('id-ID')}</b></div>})}
      </div>
      <div className="ckd-subpanel"><div className="ckd-attention">
       <button className="ckd-row-in" style={{animationDelay:'1100ms'} as React.CSSProperties} onClick={()=>go('products')}><b>{enriched.length}</b><small>Produk aktif</small></button>
       <button className="ckd-row-in" style={{animationDelay:'1260ms'} as React.CSSProperties} onClick={()=>go('overview')}><b>{topProducts[0]?.sold.toLocaleString('id-ID')}</b><small>Terlaris (dummy)</small></button>
       <button className="ckd-row-in" style={{animationDelay:'1420ms'} as React.CSSProperties} onClick={()=>{setSortKey('stock');setSortDir(1);go('overview')}}><b>{lowStock}</b><small>Stok menipis</small></button>
      </div></div>
     </section>
     <section className="ckd-card ckd-bottom-card rise" style={{'--d':'380ms'} as React.CSSProperties}><h3>Pesanan per status <em className="ckd-demo">live + dummy</em></h3><div className="ckd-fill-list">
      {ALL_STATUSES.map((s,i)=>{const v=allOrders.filter((o:any)=>o.status===s).length;
       return <button className="ckd-bar-row btn ckd-row-in" style={{animationDelay:(i*130)+'ms'} as React.CSSProperties} key={s} onClick={()=>{setStatusF(s);go('orders')}}><span>{s}</span><span className="ckd-progress"><i style={{width:Math.max(4,Math.min(100,v/Math.max(allOrders.length,1)*100))+'%',animationDelay:(i*130)+'ms'}}/></span><b>{v}</b></button>})}
      </div>
      <div className="ckd-subpanel">
       <div className="ckd-cardhead"><h4>Ringkasan pesanan</h4><button className="ckd-link" onClick={()=>{setStatusF('Semua');go('orders')}}>Lihat semua</button></div>
       <div className="ckd-attention">
        <button className="ckd-row-in" style={{animationDelay:'1100ms'} as React.CSSProperties} onClick={()=>{setStatusF('Semua');go('orders')}}><b>{allOrders.length}</b><small>Total pesanan</small></button>
        <button className="ckd-row-in" style={{animationDelay:'1260ms'} as React.CSSProperties} onClick={()=>{setStatusF('Selesai');go('orders')}}><b>{allOrders.filter((o:any)=>o.status==='Selesai').length}</b><small>Selesai</small></button>
        <button className="ckd-row-in" style={{animationDelay:'1420ms'} as React.CSSProperties} onClick={()=>go('transactions')}><b>{rp(realRevenue)}</b><small>Total tercatat</small></button>
       </div>
       <p className="ckd-note">Klik status untuk membuka daftar pesanan terfilter.</p>
      </div>
     </section>
    </div>
   </>}

   {tab==='orders'&&<>
    <div className="ckd-head rise"><div><h1>Orders</h1><p>{allOrders.length} pesanan · {orders.length} data aplikasi + {dummyOrders.length} dummy berlabel</p></div>
     <button className="ckd-btn primary" onClick={exportOrders}><I n="dl"/> Export</button></div>
    <section className="ckd-card rise">
     <div className="ckd-toolbar">
      <label className="ckd-search grow"><I n="search"/><input value={orderQ} onChange={e=>setOrderQ(e.target.value)} placeholder="Cari ID / pelanggan…" aria-label="Cari pesanan"/></label>
      <select className="ckd-select" value={statusF} onChange={e=>setStatusF(e.target.value)} aria-label="Filter status pesanan"><option>Semua</option>{ALL_STATUSES.map(s=><option key={s}>{s}</option>)}</select>
     </div>
     {ordersTable(filteredOrders)}
    </section>
   </>}

   {tab==='products'&&<>
    <div className="ckd-head rise"><div><h1>Products</h1><p>{products.length} produk · stok & terjual dummy</p></div>
     <button className="ckd-btn primary" onClick={()=>setForm({name:'',cat:CATS[0],sub:'',base:10000,unit:'pcs',desc:'',eta:'1 hari kerja'})}>+ Tambah Produk</button></div>
    {form&&<section className="ckd-card ckd-form rise">
     <label>Nama<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
     <label>Kategori<select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</select></label>
     <label>Subkategori<input value={form.sub||''} onChange={e=>setForm({...form,sub:e.target.value})}/></label>
     <label>Harga<input type="number" value={form.base} onChange={e=>setForm({...form,base:e.target.value})}/></label>
     <label>Satuan<input value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}/></label>
     <label>Estimasi<input value={form.eta} onChange={e=>setForm({...form,eta:e.target.value})}/></label>
     <label className="wide">Deskripsi<textarea value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})}/></label>
     <div className="ckd-formactions"><button className="ckd-btn ghost" onClick={()=>setForm(null)}>Batal</button><button className="ckd-btn primary" onClick={saveProduct}>Simpan</button></div>
    </section>}
    <section className="ckd-card rise">
     <div className="ckd-toolbar"><label className="ckd-search grow"><I n="search"/><input value={prodQ} onChange={e=>setProdQ(e.target.value)} placeholder="Cari produk…" aria-label="Cari produk"/></label></div>
     <div className="ckd-tablewrap"><table className="ckd-table">
      <thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Stock</th><th>Sold</th><th>Aksi</th></tr></thead>
      <tbody>{enriched.filter((p:any)=>!prodQ||p.name.toLowerCase().includes(prodQ.toLowerCase())).map((p:any,i:number)=>(
       <tr key={p.id} className="ckd-row-in" style={{animationDelay:(Math.min(i,12)*120)+'ms'} as React.CSSProperties}><td><span className="ckd-prod"><span className="ckd-thumb"><ProductArt product={p}/></span><span><b>{p.name}</b><small>{p.sub}</small></span></span></td>
        <td>{p.cat}</td><td>{rp(p.base)}/{p.unit}</td><td>{p.stock}</td><td>{p.sold.toLocaleString('id-ID')}</td>
        <td><span className="ckd-rowbtns"><button className="ckd-btn ghost sm" onClick={()=>setForm({...p})}>Edit</button>
         <button className="ckd-btn danger sm" onClick={()=>setConfirm({msg:'Hapus produk '+p.name+'?',fn:()=>setProducts(products.filter((x:any)=>x.id!==p.id))})}>Hapus</button></span></td></tr>))}
      </tbody></table></div>
    </section>
   </>}

   {tab==='transactions'&&<>
    <div className="ckd-head rise"><div><h1>Transactions</h1><p>Pembayaran pesanan · QRIS demo belum terhubung gateway <em className="ckd-demo">termasuk {dummyOrders.length} transaksi dummy</em></p></div>
     <button className="ckd-btn primary" onClick={exportOrders}><I n="dl"/> Export</button></div>
    <div className="ckd-kpis">
     {[['Total tercatat',rp(realRevenue)],['Sudah dibayar',rp(allOrders.filter((o:any)=>o.status!=='Menunggu Pembayaran').reduce((a:number,o:any)=>a+o.total,0))],['Menunggu pembayaran',String(unpaid)],['Transaksi',String(allOrders.length)]].map(([l,v],i)=>(
      <article className="ckd-card ckd-kpi rise" key={l} style={{'--d':(i*170)+'ms'} as React.CSSProperties}><small>{l}</small><b>{v}</b></article>))}
    </div>
    <section className="ckd-card rise">
     <div className="ckd-toolbar">{['Semua','Sudah dibayar','Menunggu'].map(f=><button key={f} className={'ckd-chip'+(txF===f?' on':'')} onClick={()=>setTxF(f)}>{f}</button>)}</div>
     <div className="ckd-tablewrap"><table className="ckd-table">
      <thead><tr><th>Transaksi</th><th>Pelanggan</th><th>Metode</th><th>Status</th><th>Nominal</th><th>Aksi</th></tr></thead>
      <tbody>{allOrders.filter((o:any)=>txF==='Semua'||(txF==='Menunggu'?o.status==='Menunggu Pembayaran':o.status!=='Menunggu Pembayaran' )).map((o:any,i:number)=>(
       <tr key={o.id} className="ckd-row-in" style={{animationDelay:(i*150)+'ms'} as React.CSSProperties}><td><b>{o.id}</b><small>{o.date}{o.dummy?' · DUMMY':''}</small></td><td>{o.customer}{o.dummy&&<small>pelanggan dummy</small>}</td><td>{o.payment}</td>
        <td><em className={'ckd-pill '+(o.status==='Menunggu Pembayaran'?'warn':'ok')}>{o.status==='Menunggu Pembayaran'?'Menunggu':'Dibayar'}</em><small>{o.status}</small></td>
        <td>{rp(o.total)}</td><td><button className="ckd-btn ghost sm" onClick={()=>{setOrderQ(o.id);go('orders')}}>Detail order</button></td></tr>))}
       {!allOrders.length&&<tr><td colSpan={6} className="ckd-empty">Belum ada transaksi pada filter ini.</td></tr>}
      </tbody></table></div>
    </section>
   </>}

   {tab==='shipping'&&<>
    <div className="ckd-head rise"><div><h1>Shipping</h1><p>Pengiriman kurir dan pengambilan cabang <em className="ckd-demo">termasuk {dummyOrders.length} pengiriman dummy</em></p></div></div>
    <section className="ckd-card rise">
     <div className="ckd-toolbar">{['Semua','Kurir','Ambil di toko','Selesai'].map(f=><button key={f} className={'ckd-chip'+(shipF===f?' on':'')} onClick={()=>setShipF(f)}>{f}</button>)}</div>
     <div className="ckd-shiplist">
      {allOrders.filter((o:any)=>shipF==='Semua'||(shipF==='Selesai'?o.status==='Selesai':shipF==='Ambil di toko'?/ambil/i.test(o.method):!/ambil/i.test(o.method) )).map((o:any,i:number)=>(
       <article className="ckd-ship ckd-row-in" style={{animationDelay:(i*160)+'ms'} as React.CSSProperties} key={o.id}>
        <span className="ckd-shipicon"><I n={/ambil/i.test(o.method)?'store':'truck'}/></span>
        <span className="ckd-shipmain"><b>{o.id} · {o.customer}</b>{o.dummy&&<em className="ckd-demo fit">DUMMY</em>}<small>{o.method} · {o.branch}, {o.city}{o.address?' · '+o.address:''}</small>
         <span className="ckd-progress"><i style={{width:(Math.max(0,ALL_STATUSES.indexOf(o.status))+1)/ALL_STATUSES.length*100+'%'}}/></span>
         <small>{o.status}</small></span>
        <span className="ckd-shipactions">
         <input className="ckd-input sm" value={o.resi||''} placeholder="Resi" aria-label={'Resi '+o.id} onChange={e=>updateOrder(o,{resi:e.target.value})}/>
         <button className="ckd-btn primary sm" disabled={o.status==='Selesai'} onClick={()=>advance(o)}>{o.status==='Selesai'?'Selesai':'Lanjut status'}</button>
        </span>
       </article>))}
      {!allOrders.filter((o:any)=>shipF==='Semua'||(shipF==='Selesai'?o.status==='Selesai':shipF==='Ambil di toko'?/ambil/i.test(o.method):!/ambil/i.test(o.method))).length&&<div className="ckd-empty">Belum ada pengiriman pada filter ini.</div>}
     </div>
    </section>
   </>}

   {tab==='users'&&<>
    <div className="ckd-head rise"><div><h1>Users</h1><p>Pelanggan, moderasi ulasan, dan inbox chat</p></div></div>
    <section className="ckd-card rise"><div className="ckd-cardhead"><h3>Pelanggan</h3><em className="ckd-demo">contoh dummy + order asli</em></div>
     <div className="ckd-tablewrap"><table className="ckd-table">
      <thead><tr><th>Pelanggan</th><th>Kontak</th><th>Kota</th><th>Pesanan</th><th>Total belanja</th></tr></thead>
      <tbody>
       {([...new Map(orders.map((o:any)=>[o.customer,o])).values()] as any[]).map((o:any)=>(
        <tr key={o.id}><td><span className="ckd-prod"><span className="ckd-ava" style={{'--h':(hash(o.customer||'A')%360)} as React.CSSProperties}>{(o.customer||'A')[0]}</span><b>{o.customer}</b></span></td>
         <td>{o.phone}</td><td>{o.city}</td><td>{orders.filter((x:any)=>x.customer===o.customer).length}</td>
         <td>{rp(orders.filter((x:any)=>x.customer===o.customer).reduce((a:number,x:any)=>a+x.total,0))}</td></tr>))}
       {DUMMY_USERS.map(([name,email,city,count,total],i)=>(
        <tr key={email} className="ckd-row-in" style={{animationDelay:(i*140)+'ms'} as React.CSSProperties}><td><span className="ckd-prod"><span className="ckd-ava" style={{'--h':(hash(name)%360)} as React.CSSProperties}>{name[0]}</span><span><b>{name}</b><small>dummy</small></span></span></td>
         <td>{email}</td><td>{city}</td><td>{count}</td><td>{rp(total)}</td></tr>))}
      </tbody></table></div>
    </section>
    <div className="ckd-grid-2">
     <section className="ckd-card ckd-bottom-card rise" style={{'--d':'220ms'} as React.CSSProperties}><div className="ckd-cardhead"><h3>Moderasi ulasan</h3><em className="ckd-demo">{pendingReviews} menunggu</em></div><div className="ckd-fill-list">
      {allReviews.length?allReviews.map((r:any,i:number)=>(
       <div className="ckd-review ckd-row-in" style={{animationDelay:(i*150)+'ms'} as React.CSSProperties} key={r.id}><span><b>{r.name}</b> · {r.rating} ★{r.dummy&&<em className="ckd-demo">DUMMY</em>}<small>{r.text} · {r.status}</small></span>
        <span className="ckd-rowbtns"><button className="ckd-btn primary sm" onClick={()=>r.dummy?setDummyReviews(prev=>prev.map((x:any)=>x.id===r.id?{...x,status:'approved'}:x)):setReviews(reviews.map((x:any)=>x.id===r.id?{...x,status:'approved'}:x))}>Setujui</button>
        <button className="ckd-btn danger sm" onClick={()=>setConfirm({msg:'Tolak ulasan ini?',fn:()=>r.dummy?setDummyReviews(prev=>prev.filter((x:any)=>x.id!==r.id)):setReviews(reviews.map((x:any)=>x.id===r.id?{...x,status:'rejected'}:x))})}>Tolak</button></span></div>))
      :<div className="ckd-empty">Belum ada ulasan masuk.</div>}
      </div>
      <div className="ckd-subpanel"><div className="ckd-attention">
       <button className="ckd-row-in" style={{animationDelay:'1000ms'} as React.CSSProperties} onClick={()=>say(allReviews.length+' ulasan total (termasuk dummy)')}><b>{allReviews.length}</b><small>Total ulasan</small></button>
       <button className="ckd-row-in" style={{animationDelay:'1160ms'} as React.CSSProperties} onClick={()=>say(pendingReviews+' ulasan menunggu moderasi')}><b>{pendingReviews}</b><small>Menunggu</small></button>
       <button className="ckd-row-in" style={{animationDelay:'1320ms'} as React.CSSProperties} onClick={()=>say('Rata-rata rating ulasan dummy')}><b>{allReviews.length?(allReviews.reduce((a:number,r:any)=>a+r.rating,0)/allReviews.length).toFixed(1):'0'} ★</b><small>Rata-rata</small></button>
      </div></div>
     </section>
     <section className="ckd-card ckd-bottom-card rise" style={{'--d':'380ms'} as React.CSSProperties}><div className="ckd-cardhead"><h3>Inbox chat</h3><em className="ckd-demo">dummy berlabel</em></div>
      <div className="ckd-chat">{allMessages.map((m:any,i:number)=>(
       <div key={i} className={'ckd-msg ckd-row-in '+(m.from==='admin'?'me':'them')} style={{animationDelay:(i*140)+'ms'} as React.CSSProperties}><span>{m.image?'Gambar: '+m.image:m.text}</span><small>{m.from==='admin'?'Admin':'Pelanggan'} · {m.time}{m.dummy?' · dummy':''}</small></div>))}
      </div>
      <form className="ckd-chatform" onSubmit={e=>{e.preventDefault();sendChat()}}>
       <input value={chatText} onChange={e=>setChatText(e.target.value)} placeholder="Balas sebagai admin…" aria-label="Balasan chat admin"/>
       <button className="ckd-btn primary" type="submit">Kirim</button></form>
     </section>
    </div>
   </>}

   {tab==='history'&&<>
    <div className="ckd-head rise"><div><h1>History / Audit Log</h1><p>Siapa mengubah apa, kapan <em className="ckd-demo">10 admin contoh dummy + log server</em></p></div>
     <button className="ckd-btn primary" onClick={()=>{downloadCsv('codekita-audit-log.csv',[['Admin','Role','Aksi','Entitas','ID','Detail','Waktu','Sumber'],...auditRows.map((r:any)=>[r.name,r.role,r.action,r.entity,r.entityId,r.detail,r.time,r.dummy?'dummy':r.local?'sesi ini':'server'])]);say('Export audit log diunduh (CSV)')}}><I n="dl"/> Export</button></div>
    <div className="ckd-kpis">
     {[['Total aktivitas',String(auditRows.length)],['Admin tercatat',String(auditPeople)],['Log server asli',String(auditReal.length)],['Contoh dummy',String(DUMMY_AUDIT.length)]].map(([l,v],i)=>(
      <article className="ckd-card ckd-kpi rise" key={l} style={{'--d':(i*170)+'ms'} as React.CSSProperties}><small>{l}</small><b>{v}</b></article>))}
    </div>
    <section className="ckd-card rise">
     <div className="ckd-toolbar">
      <label className="ckd-search grow"><I n="search"/><input value={auditQ} onChange={e=>setAuditQ(e.target.value)} placeholder="Cari admin / aksi / produk / pesanan…" aria-label="Cari audit log"/></label>
      {['Semua','Produk','Pesanan','Pengguna','Sistem'].map(f=><button key={f} className={'ckd-chip'+(auditF===f?' on':'')} onClick={()=>setAuditF(f)}>{f}</button>)}
     </div>
     {auditNote&&<p className="ckd-note">{auditNote}</p>}
     <div className="ckd-tablewrap"><table className="ckd-table">
      <thead><tr><th>Admin</th><th>Aksi</th><th>Entitas</th><th>Detail</th><th>Waktu</th><th>Sumber</th></tr></thead>
      <tbody>{auditRows.map((r:any,i:number)=>(
       <tr key={i} className="ckd-row-in" style={{animationDelay:(Math.min(i,14)*130)+'ms'} as React.CSSProperties}>
        <td><span className="ckd-prod"><span className="ckd-ava" style={{'--h':(hash(r.name)%360)} as React.CSSProperties}>{r.name[0]}</span><span><b>{r.name}</b><small>{r.role}</small></span></span></td>
        <td><em className={'ckd-pill '+(r.action==='delete'?'warn':r.action==='create'?'hot':'ok')}>{r.action}</em></td>
        <td>{r.entity}<small>{r.entityId}</small></td>
        <td>{r.detail}</td><td>{r.time}</td>
        <td>{r.dummy?<em className="ckd-demo">DUMMY</em>:r.local?<em className="ckd-pill ok">sesi ini</em>:<em className="ckd-pill hot">server</em>}</td></tr>))}
       {!auditRows.length&&<tr><td colSpan={6} className="ckd-empty">Tidak ada aktivitas pada filter ini.</td></tr>}
      </tbody></table></div>
     <p className="ckd-note">Log server terisi otomatis oleh trigger Supabase setiap admin mengubah produk, pesanan, voucher, ulasan, profil, kategori, atau banner. Baris DUMMY hanya contoh tampilan.</p>
    </section>
   </>}
   </>}
  </main>

  {confirm&&<div className="overlay" onClick={()=>setConfirm(null)}><div className="dialog small" onClick={e=>e.stopPropagation()}>
   <h3>Konfirmasi</h3><p>{confirm.msg}</p>
   <div className="actions"><button className="btn outline" onClick={()=>setConfirm(null)}>Batal</button>
   <button className={'btn '+(confirm.danger?'danger':'primary')} onClick={()=>{confirm.fn();setConfirm(null)}}>{confirm.confirmLabel||'Ya, lanjutkan'}</button></div></div></div>}
  {toast&&<div className="toast"><I n="check"/>{toast}</div>}
 </div>;
}
