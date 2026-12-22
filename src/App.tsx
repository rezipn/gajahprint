import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import CityArt from './CityArt';
import ProductArt from './ProductArt';
import AdminDashboard from './AdminDashboard';
import Landing from './Landing';
import {supabaseEnabled,sbSelect,sbInsert,sbUpdate,sbDelete,sbAuth,loadSession,saveSession,sbUploadDesign,sbGoogleEnabled,sbGoogleUrl,sbResetPassword,sbUpdatePassword,sbUser,parseOAuthCallback} from './supabase';

type Opt={label:string;mult?:number;add?:number};
type Product={id:string;name:string;cat:string;sub:string;base:number;unit:string;rating:number;reviews:number;desc:string;eta:string;promo?:number;hue:string;tag?:string};
type CartItem={key:string;productId:string;name:string;size:string;material:string;finishing:string;side:string;qty:number;unitPrice:number;fileName:string;note:string};
type Order={id:string;date:string;customer:string;phone:string;city:string;method:string;branch:string;payment:string;items:CartItem[];subtotal:number;discount?:number;shipping:number;total:number;status:string;proof:string;remoteId?:string;resi?:string;address?:string;demo?:boolean;expiresAt?:number;paidAt?:number;nextAt?:number;history?:{status:string;at:number}[]};
type Route={name:string;param:string;query:URLSearchParams;raw:string};
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
const load=<T,>(k:string,d:T):T=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}};
const save=(k:string,v:any)=>localStorage.setItem(k,JSON.stringify(v));
const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const ADMIN_ROLES=['super_admin','admin_cabang','cs','produksi'];
function authProviders(u:any):string[]{const list=[...(Array.isArray(u?.identities)?u.identities.map((i:any)=>i?.provider):[]),...(Array.isArray(u?.app_metadata?.providers)?u.app_metadata.providers:[]),u?.app_metadata?.provider];return [...new Set(list.filter(Boolean).map((x:any)=>String(x).toLowerCase()))]}
const googleOnlyUser=(u:any)=>{const ps=authProviders(u);return ps.includes('google')&&!ps.includes('email')};

export const TAXONOMY:Record<string,Record<string,string[]>>={
'Print On Paper':{'Buku & Katalog':['Buku dan Majalah'],'Print A3+':['Print A3+ Color','Print A3+ Black White','Long Print'],'Brosur & Flyer':['Brosur A5','Brosur A4','Brosur A6','Flyer 10x21'],'Kartu Nama':['Kartu Nama Standart'],'Thank You Card':['Thank You Card'],'Co Card':['Co Card'],'Hang Tag':['Hang Tag'],'Notebook':['Notebook'],'Buku Yasin':['Buku Yasin'],'Undangan dll.':['Undangan']},
'Print Sticker':{'Sticker A3+ & Cutting':['Stiker Chromo','Stiker HVS','Stiker Craft','Stiker Vinyl Glossy','Stiker Vinyl Doff','Stiker Vinyl Transparant','Stiker Gold Glossy','Stiker Gold Doff','Stiker Silver Glossy','Stiker Silver Doff','Stiker Hologram'],'Stiker Timbul - UV DTF':['Stiker UV DTF Timbul'],'Sticker Per Meter':['Sticker Per Meter']},
'Kalender':{'Kalender Meja':['Kalender Meja'],'Kalender Dinding':['Kalender Dinding']},
'Spanduk & Banner':{'Spanduk':['MMT | Spanduk'],'Banner Stand':['Y Banner','Roll Up Banner'],'Paket Banner':['Paket Banner Event']},
'Large Format':{'Poster':['Poster'],'Premium Paper':['Premium Paper'],'Backlite':['Backlite']},
'Perlengkapan Bisnis':{'Bisnis Kit':['Company Profile','Lanyard Custom','Map','Amplop'],'Kartu & ID':['ID Card PVC'],'Paket Toko':['Stiker Label','Nota NCR']},
'Photography':{'Photobook':['Photobook'],'Foto':['Foto R Series'],'Frame':['Frame / Spanram']},
'Merchandise':{'Minum':['Mug Custom','Tumbler Custom UV'],'Akrilik':['Plakat Akrilik'],'Souvenir':['Pin Custom','Gantungan Kunci']},
'Packaging':{'Box':['Box Packaging'],'Paper Bag':['Paper Bag'],'Label':['Label Packaging']},
'Offset Printing':{'Mesin Offset':['CTCP','SM 52','Oliver 66']},
};
const CATS=Object.keys(TAXONOMY);
const CAT_ICON:Record<string,string>={'Print On Paper':'▤','Print Sticker':'✦','Kalender':'▦','Spanduk & Banner':'▭','Large Format':'▣','Perlengkapan Bisnis':'▥','Photography':'◎','Merchandise':'◇','Packaging':'▧','Offset Printing':'⬢'};
const P=(id:string,name:string,cat:string,sub:string,base:number,unit:string,reviews:number,promo?:number,tag?:string):Product=>({id,name,cat,sub,base,unit,rating:reviews>900?5:4.9,reviews,promo,tag,hue:['#e9fbef','#eef6ff','#fff7e8','#eefbf2','#f6efff'][name.length%5],desc:`${name} dicetak full color dengan pilihan bahan dan finishing. Harga contoh untuk demo, dapat diubah dari data produk.`,eta:unit==='m²'?'Express 3 jam / reguler 1 hari':'1–3 hari kerja'});
const SEED:Product[]=[
P('print-a3-color','Print A3+ Color','Print On Paper','Print A3+',1700,'lembar',2835,undefined,'pilihan'),P('print-a3-bw','Print A3+ Black White','Print On Paper','Print A3+',800,'lembar',640),P('long-print','Long Print','Print On Paper','Print A3+',7000,'lembar',512),
P('brosur-a5','Brosur A5','Print On Paper','Brosur & Flyer',190000,'paket',920,undefined,'pilihan'),P('brosur-a4','Brosur A4','Print On Paper','Brosur & Flyer',320000,'paket',410),P('brosur-a6','Brosur A6','Print On Paper','Brosur & Flyer',120000,'paket',280),P('flyer','Flyer 10x21','Print On Paper','Brosur & Flyer',150000,'paket',356,10),
P('kartu-nama','Kartu Nama Standart','Print On Paper','Kartu Nama',15000,'box',1240,15,'pilihan'),P('thank-you','Thank You Card','Print On Paper','Thank You Card',25000,'box',430,undefined,'bisnis'),P('undangan','Undangan','Print On Paper','Undangan dll.',2500,'pcs',864),P('hang-tag','Hang Tag','Print On Paper','Hang Tag',35000,'pack',210),
P('buku','Buku dan Majalah','Print On Paper','Buku & Katalog',10000,'eksemplar',387),P('notebook','Notebook','Print On Paper','Notebook',28000,'pcs',198),P('yasin','Buku Yasin','Print On Paper','Buku Yasin',12000,'pcs',265),
P('stiker-chromo','Stiker Chromo','Print Sticker','Sticker A3+ & Cutting',3400,'lembar A3+',1382,20,'rekomendasi'),P('stiker-vinyl','Stiker Vinyl Glossy','Print Sticker','Sticker A3+ & Cutting',7300,'lembar A3+',741),P('stiker-doff','Stiker Vinyl Doff','Print Sticker','Sticker A3+ & Cutting',7300,'lembar A3+',390),P('sticker-cutting','Sticker Cutting','Print Sticker','Sticker A3+ & Cutting',9000,'lembar A3+',520),P('uv-dtf','Stiker UV DTF Timbul','Print Sticker','Stiker Timbul - UV DTF',30000,'lembar',298),P('sticker-meter','Sticker Per Meter','Print Sticker','Sticker Per Meter',85000,'meter',176),P('co-card','Co Card','Print On Paper','Co Card',30000,'box',164),
P('stiker-hvs','Stiker HVS','Print Sticker','Sticker A3+ & Cutting',3000,'lembar A3+',512),P('stiker-craft','Stiker Craft','Print Sticker','Sticker A3+ & Cutting',4500,'lembar A3+',388),P('stiker-transparant','Stiker Vinyl Transparant','Print Sticker','Sticker A3+ & Cutting',8500,'lembar A3+',296),P('stiker-gold-glossy','Stiker Gold Glossy','Print Sticker','Sticker A3+ & Cutting',12000,'lembar A3+',241),P('stiker-gold-doff','Stiker Gold Doff','Print Sticker','Sticker A3+ & Cutting',12000,'lembar A3+',203),P('stiker-silver-glossy','Stiker Silver Glossy','Print Sticker','Sticker A3+ & Cutting',12000,'lembar A3+',219),P('stiker-silver-doff','Stiker Silver Doff','Print Sticker','Sticker A3+ & Cutting',12000,'lembar A3+',187),P('stiker-hologram','Stiker Hologram','Print Sticker','Sticker A3+ & Cutting',15000,'lembar A3+',428),

P('kalender-meja','Kalender Meja','Kalender','Kalender Meja',35000,'pcs',476,undefined,'rekomendasi'),P('kalender-dinding','Kalender Dinding','Kalender','Kalender Dinding',18000,'pcs',332),
P('mmt','MMT | Spanduk','Spanduk & Banner','Spanduk',20000,'m²',3885,10,'pilihan'),P('y-banner','Y Banner','Spanduk & Banner','Banner Stand',70000,'set',690,undefined,'pilihan'),P('roll-up','Roll Up Banner','Spanduk & Banner','Banner Stand',220000,'set',420),P('paket-banner','Paket Banner Event','Spanduk & Banner','Paket Banner',350000,'paket',145),
P('poster','Poster','Large Format','Poster',45000,'lembar',260),P('premium-paper','Premium Paper','Large Format','Premium Paper',65000,'lembar',132),P('backlite','Backlite','Large Format','Backlite',95000,'m²',98),
P('company-profile','Company Profile','Perlengkapan Bisnis','Bisnis Kit',75000,'eksemplar',220,undefined,'bisnis'),P('lanyard','Lanyard Custom','Perlengkapan Bisnis','Bisnis Kit',18000,'pcs',540,undefined,'bisnis'),P('map','Map','Perlengkapan Bisnis','Bisnis Kit',4500,'pcs',310,undefined,'bisnis'),P('amplop','Amplop','Perlengkapan Bisnis','Bisnis Kit',2500,'pcs',275,undefined,'bisnis'),P('id-card','ID Card PVC','Perlengkapan Bisnis','Kartu & ID',8000,'pcs',812),P('stiker-label','Stiker Label','Perlengkapan Bisnis','Paket Toko',3400,'lembar A3+',965,undefined,'bisnis'),P('nota','Nota NCR','Perlengkapan Bisnis','Paket Toko',45000,'buku',343),
P('photobook','Photobook','Photography','Photobook',185000,'album',156),P('foto-r','Foto R Series','Photography','Foto',5000,'lembar',620),P('frame','Frame / Spanram','Photography','Frame',85000,'pcs',188),
P('mug','Mug Custom','Merchandise','Minum',35000,'pcs',730,undefined,'rekomendasi'),P('tumbler','Tumbler Custom UV','Merchandise','Minum',65000,'pcs',531,12,'rekomendasi'),P('plakat','Plakat Akrilik','Merchandise','Akrilik',85000,'pcs',654,undefined,'rekomendasi'),P('pin','Pin Custom','Merchandise','Souvenir',5000,'pcs',402),P('ganci','Gantungan Kunci','Merchandise','Souvenir',8000,'pcs',289),
P('box-packaging','Box Packaging','Packaging','Box',6500,'pcs',240),P('paper-bag','Paper Bag','Packaging','Paper Bag',4500,'pcs',318),P('label-packaging','Label Packaging','Packaging','Label',3400,'lembar A3+',455),
P('ctcp','CTCP','Offset Printing','Mesin Offset',35000,'plate',96,undefined,'offset'),P('sm52','SM 52','Offset Printing','Mesin Offset',450000,'job',74,undefined,'offset'),P('oliver66','Oliver 66','Offset Printing','Mesin Offset',650000,'job',61,undefined,'offset')];
const BRANCHES:Record<string,{name:string;addr:string;phone:string}[]>={Semarang:[{name:'Gayamsari',addr:'Jl. Gayamsari No. 10, Kota Semarang',phone:'024 0000 001'},{name:'Sriwijaya',addr:'Jl. Sriwijaya No. 106–108, Semarang Selatan, Kota Semarang',phone:'024 0000 002'}],Surakarta:[{name:'Solo',addr:'Jl. Gatot Subroto No. 192, Serengan, Kota Surakarta',phone:'0271 000 001'}]};
const STATUSES=['Menunggu Pembayaran','Pembayaran Diterima','Dalam Proses Produksi','Selesai Produksi','Pengiriman','Selesai'];
const ALL_STATUSES=['Menunggu Pembayaran','Pembayaran Diterima','Dalam Proses Produksi','Selesai Produksi','Siap Diambil','Pengiriman','Selesai'];
const isPickupOrder=(o:Order)=>o.method==='Ambil di cabang'||o.method==='Ambil di Toko';
const flowFor=(o:Order)=>STATUSES.map(s=>s==='Pengiriman'&&isPickupOrder(o)?'Siap Diambil':s);
const statusIndex=(o:Order)=>{const flow=flowFor(o);const exact=flow.indexOf(o.status);if(exact>=0)return exact;return o.status==='Menunggu Verifikasi'?0:o.status==='Dalam Proses'?2:o.status==='Pesanan Selesai'?5:0};
const statusIcon=(status:string)=>status==='Menunggu Pembayaran'?'card':status==='Pembayaran Diterima'?'check':status==='Dalam Proses Produksi'?'box':status==='Selesai Produksi'?'bag':status==='Siap Diambil'?'store':status==='Pengiriman'?'truck':'check';
const statusText=(o:Order)=>o.status==='Menunggu Pembayaran'?'Selesaikan pembayaran QRIS demo agar pesanan masuk antrean produksi.':o.status==='Pembayaran Diterima'?'Pembayaran demo diterima. Pesanan masuk antrean produksi.':o.status==='Dalam Proses Produksi'?'Tim produksi sedang mencetak dan memeriksa pesananmu.':o.status==='Selesai Produksi'?(isPickupOrder(o)?'Produksi selesai. Pesanan disiapkan di cabang '+o.branch+'.':'Produksi selesai. Pesanan dikemas untuk kurir '+o.method+'.'):o.status==='Siap Diambil'?'Pesanan siap diambil di cabang '+o.branch+'.':o.status==='Pengiriman'?'Kurir sedang membawa pesanan menuju alamatmu.':'Pesanan selesai. Terima kasih sudah mencoba demo Codekita.';
const ORDER_STORAGE_KEY='zeeprint-orders';
const DELETED_ORDER_STORAGE_KEY='zeeprint-deleted-order-ids';
const orderKey=(id:any)=>String(id||'').trim().toUpperCase();
const loadDeletedOrderIds=():string[]=>{const raw=load<any[]>(DELETED_ORDER_STORAGE_KEY,[]);return [...new Set((Array.isArray(raw)?raw:[]).map(orderKey).filter(Boolean))]};
const migrateOrderStatus=(status:any)=>status==='Menunggu Verifikasi'?'Menunggu Pembayaran':status==='Dalam Proses'?'Dalam Proses Produksi':status==='Pesanan Selesai'?'Selesai':String(status||'Menunggu Pembayaran');
const normalizeOrder=(raw:any):Order|null=>{
 if(!raw||!orderKey(raw.id))return null;
 const status=migrateOrderStatus(raw.status);const migrated=status!==raw.status;
 const historyMap=new Map<string,{status:string;at:number}>();
 (Array.isArray(raw.history)?raw.history:[]).forEach((h:any)=>{const hs=migrateOrderStatus(h?.status);const at=Number(h?.at||0);historyMap.set(hs+'-'+at,{status:hs,at})});
 if(migrated&&![...historyMap.values()].some(h=>h.status===status))historyMap.set(status+'-migrated',{status,at:Date.now()});
 const items=(Array.isArray(raw.items)?raw.items:[]).map((i:any,idx:number)=>({...i,key:i?.key||orderKey(raw.id)+'-item-'+idx,qty:Number(i?.qty||1),unitPrice:Number(i?.unitPrice||0)}));
 return {...raw,id:String(raw.id).trim(),remoteId:raw.remoteId||undefined,date:raw.date||'',customer:raw.customer||'',phone:raw.phone||'',city:raw.city||'Semarang',method:raw.method||'Ambil di cabang',branch:raw.branch||'',payment:raw.payment||'QRIS Demo',items,subtotal:Number(raw.subtotal||0),discount:Number(raw.discount||0),shipping:Number(raw.shipping||0),total:Number(raw.total||0),status,proof:raw.proof||'',demo:Boolean(raw.demo||status==='Menunggu Pembayaran'),expiresAt:status==='Menunggu Pembayaran'&&(!raw.expiresAt||migrated)?Date.now()+15*60*1000:raw.expiresAt,history:[...historyMap.values()].sort((a,b)=>a.at-b.at)};
};
const mergeDuplicateOrders=(a:Order,b:Order):Order=>{
 const score=(o:Order)=>statusIndex(o)*100+(o.history?.length||0)*10+(o.demo?5:0)+(o.remoteId?3:0)+Math.min(o.items?.length||0,3)+(o.proof?1:0);
 const rich=score(b)>score(a)?b:a;const other=rich===a?b:a;
 const historyMap=new Map<string,{status:string;at:number}>();
 [...(other.history||[]),...(rich.history||[])].forEach(h=>historyMap.set(h.status+'-'+h.at,h));
 return {...other,...rich,remoteId:rich.remoteId||other.remoteId,items:(rich.items?.length||0)>=(other.items?.length||0)?rich.items:other.items,proof:rich.proof||other.proof,resi:rich.resi||other.resi,address:rich.address||other.address,demo:Boolean(rich.demo||other.demo),expiresAt:rich.status==='Menunggu Pembayaran'?Math.max(rich.expiresAt||0,other.expiresAt||0)||undefined:rich.expiresAt,nextAt:rich.nextAt||other.nextAt,paidAt:rich.paidAt||other.paidAt,history:[...historyMap.values()].sort((x,y)=>x.at-y.at)};
};
const normalizeOrders=(list:any,deletedIds:string[]=loadDeletedOrderIds()):Order[]=>{
 const deleted=new Set(deletedIds.map(orderKey));const byId=new Map<string,Order>();
 (Array.isArray(list)?list:[]).forEach(raw=>{const order=normalizeOrder(raw);if(!order)return;const key=orderKey(order.id);if(deleted.has(key))return;const existing=byId.get(key);byId.set(key,existing?mergeDuplicateOrders(existing,order):order)});
 return [...byId.values()];
};

const GUIDE=[['HVS','Kertas standar berwarna putih dengan permukaan sedikit kasar, sering digunakan untuk fotocopy dan dokumen.',['Dokumen & Surat menyurat','Isi Buku','Formulir'],['Harga terjangkau','Mudah ditulis','Standar Office']],['Art Paper','Kertas dengan permukaan glossy/mengkilap di kedua sisi, memberikan hasil cetak yang vibrant dan eye-catching - Ketebalan kertas Maks. 150 Gsm',['Brosur Promosi','Katalog Produk','Poster Indoor'],['Glossy Finish','Warna cerah','Ekonomis']],['Matte Paper','Kertas dengan permukaan matte/doff di kedua sisi, memberikan hasil cetak yang terkesan mewah dan elegan - Ketebalan kertas Maks. 150 Gsm',['Katalog premium','Flyer','Majalah'],['Elegan','Tidak Silau','Detail tajam']],['Art Carton','Kertas tebal dan berlapis (coated) dengan permukaan halus, licin, dan mengilap. Kertas ini memiliki gramatur antara 190–400 gsm, menjadikannya kuat, kaku, dan terlihat premium.',['Cover Buku','Undangan','Kartu Nama'],['Hasil cetak tajam','Tahan Lama','Premium']]] as const;
function parseRoute():Route{const raw=location.hash.replace(/^#\/?/,'');const [path,qs='']=raw.split('?');const parts=path.split('/').filter(Boolean);return{name:parts[0]||'beranda',param:decodeURIComponent(parts.slice(1).join('/')||''),query:new URLSearchParams(qs),raw}}
function optionsFor(p:Product){const a3=p.id.includes('a3')||p.unit.includes('A3+');
 const materials:Opt[]=a3?[['HVS 80 gsm',.75],['HVS 100 gsm',.85],['Art Paper 120 gsm',.9],['Art Paper 150 gsm',1],['Matte Paper 120 gsm',1.05],['Matte Paper 150 gsm',1.15],['Art Carton 190 gsm',1.35],['Art Carton 260 gsm',1.8],['Art Carton 310 gsm',2.1],['Duplex 310 gsm',1.6],['Jasmine Putih',1.7],['Linen',1.8]].map(([label,mult])=>({label:label as string,mult:mult as number}))
 :p.cat==='Spanduk & Banner'||p.unit==='m²'?[{label:'Flexi 280 gsm',mult:1},{label:'Flexi 340 gsm',mult:1.35},{label:'Kain Satin',mult:2.2}]
 :p.cat==='Merchandise'?[{label:'Standar',mult:1},{label:'Premium',mult:1.45}]
 :[{label:'Art Paper 150 gsm',mult:1},{label:'Art Carton 260 gsm',mult:1.5},{label:'Matte Paper 150 gsm',mult:1.15},{label:'HVS 100 gsm',mult:.8}];
 const sizes:Opt[]=p.unit==='m²'?[{label:'Custom panjang × lebar',mult:1}]:p.unit==='box'?[{label:'9 × 5,5 cm · isi 100 pcs',mult:1},{label:'9 × 9 cm · isi 100 pcs',mult:1.6}]
 :a3?[{label:'A3+ 48,7 × 32,4 cm',mult:1},{label:'A3 42 × 29,7 cm',mult:.9},{label:'A4 29,7 × 21 cm',mult:.6}]
 :[{label:'Ukuran standar',mult:1},{label:'Ukuran besar',mult:1.5},{label:'Ukuran kecil',mult:.75}];
 return{sizes,materials,finishing:[{label:'Tanpa laminasi',add:0},{label:'Laminasi Doff 1 muka',add:Math.max(1000,p.base*.25)},{label:'Laminasi Glossy 1 muka',add:Math.max(1000,p.base*.25)},{label:'Laminasi Doff 2 muka',add:Math.max(2000,p.base*.45)},{label:'Extra Hologram',add:Math.max(3000,p.base*.6)}]}}
function Icon({n}:{n:string}){const paths:Record<string,React.ReactNode>={pin:<><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></>,search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,cart:<><path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.8h8.9a2 2 0 0 0 2-1.6L22 8H6"/><circle cx="10" cy="21" r="1"/><circle cx="19" cy="21" r="1"/></>,bell:<><path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,star:<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>,menu:<path d="M4 6h16M4 12h16M4 18h16"/>,chev:<path d="m9 5 7 7-7 7"/>,down:<path d="m5 9 7 7 7-7"/>,home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10"/></>,user:<><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></>,chat:<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/>,truck:<><path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></>,shield:<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>,clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,headset:<><path d="M4 13a8 8 0 0 1 16 0"/><path d="M4 13v4h3v-7H4zM20 13v4h-3v-7h3zM17 19c0 1.5-2 2-5 2"/></>,upload:<><path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 20h16"/></>,x:<path d="M5 5l14 14M19 5 5 19"/>,check:<path d="m4 12 5 5L20 6"/>,box:<><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></>,card:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></>,trash:<><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/></>,leaf:<><path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z"/><path d="M5 19c3-6 7-9 12-11"/></>,store:<><path d="M4 10v10h16V10M3 6l1.5-3h15L21 6c0 2-1.5 3.5-3.5 3.5S14 8 14 6c0 2-1.5 3.5-3.5 3.5S7 8 7 6c0 2-1.5 3.5-4 3.5C4.5 9.5 3 8 3 6z"/><path d="M9 20v-5h6v5"/></>,bulb:<><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3z"/></>,alert:<><path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17.5v.5"/></>,bag:<><path d="M5 8h14l-1 13H6z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></>,phone:<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2C10 20 4 14 3 6a2 2 0 0 1 2-2z"/>};
 return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[n]||paths.star}</svg>}
function SocialIcon({name}:{name:string}){
 if(name==='Instagram')return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.8"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.1" cy="6.9" r="1.05" fill="currentColor" stroke="none"/></svg>;
 if(name==='Facebook')return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.2 21v-6.8h2.3l.35-2.7h-2.65V9.75c0-.78.22-1.31 1.34-1.31h1.43V6.02c-.25-.03-1.1-.11-2.08-.11-2.06 0-3.47 1.26-3.47 3.56v1.99H9.1v2.7h2.32V21h2.78Z"/></svg>;
 if(name==='TikTok')return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.55 3.2c.36 2.13 1.72 3.55 3.95 3.82v2.92c-1.48.02-2.83-.43-3.95-1.28v6.38c0 3.35-2.36 5.76-5.55 5.76A5.42 5.42 0 0 1 5.5 15.35c0-3.12 2.6-5.55 5.87-5.29v3.02c-1.5-.34-2.9.66-2.9 2.24 0 1.35 1.02 2.36 2.38 2.36 1.5 0 2.62-1.12 2.62-2.85V3.2h3.08Z"/></svg>;
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><rect x="2.8" y="5.2" width="18.4" height="13.6" rx="3.6"/><path d="m10.2 9.3 4.9 2.7-4.9 2.7Z" fill="currentColor" stroke="none"/></svg>}
function Socials({say,footer=false}:{say:(m:string)=>void;footer?:boolean}){
 return <span className={footer?'footer-socials':'socials'}>{['Instagram','Facebook','TikTok','YouTube'].map((name,i)=><button key={name} style={{'--i':i} as React.CSSProperties} aria-label={name} title={name} onClick={()=>say('Tautan '+name+' Codekita masih dummy')}><SocialIcon name={name}/></button>)}</span>}
function BrandBadges({items}:{items:[string,string][]}){
 return <div className="pay-badges">{items.map(([label,cls],i)=><span key={label} className={'brand-badge '+cls} style={{'--d':(i*55)+'ms'} as React.CSSProperties}>{label}</span>)}</div>}

function CatIcon({cat}:{cat:string}){
 const paths:Record<string,React.ReactNode>={
 'Print On Paper':<><path d="M6 2.8h8L19 7.8v13.4H6z"/><path d="M14 2.8v5h5" fill="#fff" opacity=".55"/><path d="M8.6 12h6.8M8.6 15.2h6.8M8.6 18.4h4.4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></>,
 'Print Sticker':<><path d="M4 4h9.2L20 10.8V20H4z"/><path d="M13.2 4v6.8H20" fill="#fff" opacity=".5"/><path d="M4 15.5c2.4 0 4.5 2 4.5 4.5H4z" fill="#fff" opacity=".75"/></>,
 'Kalender':<><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 9.5h17" stroke="#fff" strokeWidth="1.6"/><path d="M7.5 3v4M16.5 3v4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/><circle cx="8" cy="13.5" r="1.15" fill="#fff"/><circle cx="12" cy="13.5" r="1.15" fill="#fff"/><circle cx="16" cy="13.5" r="1.15" fill="#fff"/><circle cx="8" cy="17.3" r="1.15" fill="#fff"/><circle cx="12" cy="17.3" r="1.15" fill="#fff"/></>,
 'Spanduk & Banner':<><path d="M5 21.5v-19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/><path d="M5.8 3.2c4.2-1.9 7.8 1.8 13.2-.2v9.2c-5.4 2-9-1.7-13.2.2z"/></>,
 'Large Format':<><rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.6" cy="9.6" r="1.8" fill="#fff"/><path d="m4.5 18 5.2-5.4 3.4 3.5 2.7-2.8 3.7 4.7z" fill="#fff" opacity=".85"/></>,
 'Perlengkapan Bisnis':<><rect x="3" y="7.5" width="18" height="13" rx="2"/><path d="M9 7.5V6a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v1.5" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M3 12.8h18" stroke="#fff" strokeWidth="1.6"/><rect x="10.2" y="11.4" width="3.6" height="2.8" rx=".6" fill="#fff"/></>,
 'Photography':<><path d="M4 8.2A2.2 2.2 0 0 1 6.2 6h1.7l1.7-2.6h4.8L16.1 6h1.7A2.2 2.2 0 0 1 20 8.2V18a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 18z"/><circle cx="12" cy="13.2" r="3.7" fill="#fff"/><circle cx="12" cy="13.2" r="1.9"/></>,
 'Merchandise':<><rect x="4" y="10" width="16" height="10.5" rx="1"/><rect x="3" y="6.8" width="18" height="3.4" rx="1"/><path d="M12 6.8v13.7" stroke="#fff" strokeWidth="1.8"/><path d="M12 6.5C9.8 6.5 8 5.3 8 3.9 8 2.7 8.9 2 10 2c1.6 0 2 2 2 4.5zm0 0c2.2 0 4-1.2 4-2.6 0-1.2-.9-1.9-2-1.9-1.6 0-2 2-2 4.5z"/></>,
 'Packaging':<><path d="m12 2.8 8.5 4.4v9.6L12 21.2l-8.5-4.4V7.2z"/><path d="m3.8 7.4 8.2 4.3 8.2-4.3M12 11.7v9.2" stroke="#fff" strokeWidth="1.6" fill="none"/><path d="M7.6 5.1l8.5 4.4" stroke="#fff" strokeWidth="1.6"/></>,
 'Offset Printing':<><path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><rect x="7" y="13.5" width="10" height="7" rx="1" fill="#fff"/><path d="M9 16.4h6M9 18.7h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><circle cx="17.6" cy="11" r="1.05" fill="#fff"/></>};
 return <svg className="cat-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{paths[cat]||paths['Print On Paper']}</svg>}

function LogoMark(){return <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g><path d="M0 20C0 12.5231 0 8.78461 1.60769 6C2.66091 4.17577 4.17577 2.66091 6 1.60769C8.78461 0 12.5231 0 20 0C27.4769 0 31.2154 0 34 1.60769C35.8242 2.66091 37.3391 4.17577 38.3923 6C40 8.78461 40 12.5231 40 20C40 27.4769 40 31.2154 38.3923 34C37.3391 35.8242 35.8242 37.3391 34 38.3923C31.2154 40 27.4769 40 20 40C12.5231 40 8.78461 40 6 38.3923C4.17577 37.3391 2.66091 35.8242 1.60769 34C0 31.2154 0 27.4769 0 20Z" fill="#00DC33"/><g><path fillRule="evenodd" clipRule="evenodd" d="M28.0441 7.60927C28.8868 6.80331 30.2152 6.79965 31.0622 7.58229L31.1425 7.66005L31.4164 7.94729C34.1911 10.9318 35.2251 14.4098 34.9599 17.8065C34.6908 21.2511 33.1012 24.4994 30.8836 27.0664C28.6673 29.6316 25.7084 31.6519 22.51 32.5287C19.2714 33.4164 15.7294 33.1334 12.6547 30.9629C10.0469 29.1218 9.05406 26.1465 8.98661 23.2561C7.52323 22.5384 5.98346 21.6463 4.36789 20.5615L3.941 20.2716L3.85006 20.206C2.93285 19.5053 2.72313 18.2084 3.39161 17.2564C4.06029 16.3043 5.36233 16.046 6.34665 16.6512L6.44134 16.7126L6.83024 16.9771C7.79805 17.6269 8.72153 18.1903 9.59966 18.6767C10.1661 16.6889 11.1047 14.7802 12.3413 13.207C14.1938 10.8501 16.9713 8.96525 20.374 9.24647C23.439 9.49995 25.7036 11.081 26.8725 13.3122C28.0044 15.4728 28.0211 18.0719 27.0319 20.307C26.0234 22.5857 23.976 24.484 21.0309 25.2662C18.9114 25.8291 16.4284 25.7905 13.6267 25.0367V25.0377C12.5115 24.7375 11.3427 24.323 10.1212 23.7846C9.8472 23.6638 9.60873 23.8483 10.1212 24.1686C11.5636 25.1924 13.5956 26.0505 14.1836 26.3385C14.4615 26.788 14.8061 27.1568 15.2011 27.4356C17.0188 28.7188 19.1451 28.9539 21.3396 28.3523C23.5743 27.7397 25.8141 26.2625 27.5514 24.2516C29.2873 22.2423 30.4065 19.8348 30.5909 17.4727C30.765 15.2439 30.1218 12.9543 28.1842 10.8736L27.9927 10.6731L27.9162 10.5906C27.1538 9.72748 27.2018 8.41516 28.0441 7.60927ZM20.0092 13.5651C18.6033 13.4489 17.1196 14.189 15.8013 15.8662C14.7973 17.1436 14.0376 18.8033 13.6503 20.5112C16.4093 21.4544 18.4655 21.4608 19.8942 21.0814C21.5481 20.6422 22.5399 19.6477 23.0172 18.5693C23.5137 17.4472 23.4628 16.2245 22.9813 15.3055C22.5369 14.4571 21.6422 13.7002 20.0092 13.5651Z" fill="white"/></g></g></svg>}
function Logo({onClick}:{onClick?:()=>void}){return <button className="logo" onClick={onClick} aria-label="Codekita beranda"><span className="logo-mark" aria-hidden="true"><LogoMark/></span><span className="logo-text"><strong>Code</strong><span>kita</span></span></button>}
function Placeholder({p,large=false,slide=0}:{p:Product;large?:boolean;slide?:number}){return <div className={'ph product-photo '+(large?'ph-large':'')}><ProductArt product={p} slide={slide}/>{p.promo&&<em>-{p.promo}%</em>}</div>}
function Stars(){return <span className="stars" aria-label="rating 5">★★★★★</span>}
function Card({p,i,open}:{p:Product;i:number;open:()=>void}){const price=p.base*(1-(p.promo||0)/100);return <article className="product-card reveal" style={{'--d':((i%5)*70)+'ms'} as React.CSSProperties}><button className="card-img" onClick={open}><Placeholder p={p}/></button><div className="card-body"><button className="card-title" onClick={open}>{p.name}</button><div className="rating"><Stars/><b>{p.rating.toFixed(1)}</b><span>({p.reviews.toLocaleString('id-ID')})</span></div><div className="price-pill"><span>Mulai dari</span><b>{rp(price)}<small>/{p.unit}</small></b></div></div></article>}

export default function App(){
 const [route,setRoute]=useState<Route>(parseRoute);const [city,setCity]=useState(()=>load('zeeprint-city',''));const [cityOpen,setCityOpen]=useState(()=>!load('zeeprint-city',''));const [promoOpen,setPromoOpen]=useState(false);const [cityPick,setCityPick]=useState(()=>load('zeeprint-city','')||'Semarang');const [cityPicking,setCityPicking]=useState(false);
 const introCityRef=useRef(!load('zeeprint-city',''));const promoTimerRef=useRef<number|undefined>(undefined);
 const [products,setProducts]=useState<Product[]>(()=>{const old=load<any[]>('zeeprint-products-v2',[]);return old.length?old:SEED});
 const [cart,setCart]=useState<CartItem[]>(()=>load('zeeprint-cart',[]));const [deletedOrderIds,setDeletedOrderIds]=useState<string[]>(()=>loadDeletedOrderIds());const [orders,setOrdersRaw]=useState<Order[]>(()=>normalizeOrders(load(ORDER_STORAGE_KEY,[]),loadDeletedOrderIds()));
 const [user,setUser]=useState(()=>load('zeeprint-user',''));const [session,setSession]=useState<any>(()=>loadSession());const [profileRole,setProfileRole]=useState('');const [recovery,setRecovery]=useState<any>(null);const [recoveryError,setRecoveryError]=useState('');
 const [toast,setToast]=useState('');const [statusNotice,setStatusNotice]=useState<any>(null);const toastTimerRef=useRef<number|undefined>(undefined);const noticeTimerRef=useRef<number|undefined>(undefined);const ordersRef=useRef<Order[]>(orders);const deletedOrderIdsRef=useRef<string[]>(deletedOrderIds);const setOrders=(next:any)=>{const value=typeof next==='function'?next(ordersRef.current):next;const clean=normalizeOrders(Array.isArray(value)?value:[],deletedOrderIdsRef.current);ordersRef.current=clean;save(ORDER_STORAGE_KEY,clean);setOrdersRaw(clean)};const [confirm,setConfirm]=useState<any>(null);const [auth,setAuth]=useState('');const [pending,setPending]=useState<null|(()=>void)>(null);
 const [drop,setDropRaw]=useState('');const [closingDrop,setClosingDrop]=useState('');const dropTimerRef=useRef<number|undefined>(undefined);const [search,setSearch]=useState('');const [history,setHistory]=useState<string[]>(()=>load('zeeprint-search-history',[]));
 const [chatOpen,setChatOpenRaw]=useState(false);const [chatClosing,setChatClosing]=useState(false);const chatTimerRef=useRef<number|undefined>(undefined);const [chatLift,setChatLift]=useState(false);const [messages,setMessages]=useState<any[]>(()=>load('zeeprint-messages',[{from:'admin',text:'Halo, selamat datang. Ada yang bisa kami bantu?',time:'08.00',read:false}]));
 const [addresses,setAddresses]=useState<any[]>(()=>load('zeeprint-addresses',[]));const [reviews,setReviews]=useState<any[]>(()=>load('zeeprint-reviews',[]));const [notifRead,setNotifRead]=useState<string[]>(()=>load('zeeprint-notif-read',[]));
 const setDrop=(v:string)=>{window.clearTimeout(dropTimerRef.current);
  if(!v){if(drop){setClosingDrop(drop);setDropRaw('');dropTimerRef.current=window.setTimeout(()=>setClosingDrop(''),260)}return}
  setClosingDrop('');setDropRaw(v);window.clearTimeout(chatTimerRef.current);setChatClosing(false);setChatOpenRaw(false)};
 const toggleDrop=(v:string)=>setDrop(drop===v?'':v);
 const openChat=()=>{window.clearTimeout(chatTimerRef.current);window.clearTimeout(dropTimerRef.current);setClosingDrop('');setDropRaw('');setChatClosing(false);setChatOpenRaw(true);setMessages((ms:any[])=>ms.map(m=>({...m,read:true})))};
 const closeChat=()=>{if(!chatOpen||chatClosing)return;window.clearTimeout(chatTimerRef.current);setChatClosing(true);chatTimerRef.current=window.setTimeout(()=>{setChatOpenRaw(false);setChatClosing(false)},260)};
 const toggleChat=()=>chatOpen?closeChat():openChat();
 const panelOn=(n:string)=>drop===n||closingDrop===n;
 const panelCls=(n:string,base:string)=>base+' header-panel'+(closingDrop===n?' closing':'');
 const navigate=(path:string)=>{location.hash='#/'+path.replace(/^\//,'');window.clearTimeout(dropTimerRef.current);window.clearTimeout(chatTimerRef.current);setClosingDrop('');setDropRaw('');setChatClosing(false);setChatOpenRaw(false)};
 useEffect(()=>{const f=()=>{setRoute(parseRoute());window.clearTimeout(dropTimerRef.current);setClosingDrop('');setDropRaw('');window.scrollTo({top:0})};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
 useEffect(()=>{const cb=parseOAuthCallback();if(!cb)return;const isRecovery=cb.type==='recovery';
  window.history.replaceState(null,'',location.pathname+(isRecovery?'#/buat-password':'#/beranda'));setRoute(parseRoute());
  if(isRecovery){setCityOpen(false);setPromoOpen(false);introCityRef.current=false;
   if(cb.error){setRecoveryError(cb.error);return}
   setRecovery(cb.session);
   (async()=>{try{const u=await sbUser(cb.session.access_token);setRecovery((r:any)=>r?{...r,user:u}:r)}catch{/* form tetap tampil, error muncul saat simpan bila token kedaluwarsa */}})();return}
  if(cb.error){say('Login Google gagal: '+cb.error);return}
  (async()=>{try{const u=await sbUser(cb.session.access_token);const ses={...cb.session,user:u};saveSession(ses);setSession(ses);const n=u.user_metadata?.full_name||u.user_metadata?.name||u.email?.split('@')[0]||'Pengguna';setUser(n);save('zeeprint-user',n);say('Selamat datang, '+n)}catch{say('Login Google gagal, coba lagi ya')}})()},[]);
 useEffect(()=>{if(!supabaseEnabled||!session?.access_token||!session?.user?.id){setProfileRole('');return}let live=true;
  (async()=>{try{const [u,rows]=await Promise.all([sbUser(session.access_token).catch(()=>null),sbSelect('profiles','select=role&id=eq.'+encodeURIComponent(session.user.id),session.access_token).catch(()=>null)]);
   if(!live)return;if(u&&JSON.stringify(u)!==JSON.stringify(session.user)){const ses={...session,user:u};saveSession(ses);setSession(ses)}
   setProfileRole(Array.isArray(rows)?(rows[0]?.role||'customer'):'');
  }catch{if(live)setProfileRole('')}})();return()=>{live=false}},[session?.access_token,session?.user?.id]);
 useEffect(()=>{const els=[...document.querySelectorAll('.reveal:not(.inview)')];if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('inview'));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('inview');io.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -36px'});
  els.forEach(e=>io.observe(e));return()=>io.disconnect()},[route.raw,products.length]);
 useEffect(()=>{const f=()=>setChatLift(scrollY+innerHeight>document.documentElement.scrollHeight-150);f();addEventListener('scroll',f,{passive:true});addEventListener('resize',f);return()=>{removeEventListener('scroll',f);removeEventListener('resize',f)}},[route.raw]);
 useEffect(()=>{save('zeeprint-products-v2',products)},[products]);useEffect(()=>save('zeeprint-cart',cart),[cart]);useEffect(()=>{const clean=normalizeOrders(orders,deletedOrderIdsRef.current);ordersRef.current=clean;save(ORDER_STORAGE_KEY,clean);if(JSON.stringify(clean)!==JSON.stringify(orders))setOrdersRaw(clean)},[orders]);useEffect(()=>{deletedOrderIdsRef.current=deletedOrderIds;save(DELETED_ORDER_STORAGE_KEY,deletedOrderIds)},[deletedOrderIds]);useEffect(()=>save('zeeprint-user',user),[user]);
 useEffect(()=>save('zeeprint-search-history',history),[history]);useEffect(()=>save('zeeprint-messages',messages),[messages]);useEffect(()=>save('zeeprint-addresses',addresses),[addresses]);useEffect(()=>save('zeeprint-reviews',reviews),[reviews]);useEffect(()=>save('zeeprint-notif-read',notifRead),[notifRead]);
 useEffect(()=>{if(!supabaseEnabled)return;(async()=>{try{const rows=await sbSelect('products','select=*,categories(name)&is_active=eq.true&order=sort_order');
   if(Array.isArray(rows)&&rows.length)setProducts(prev=>{const next=[...prev];rows.forEach((r:any)=>{const idx=next.findIndex(p=>p.id===r.slug||norm(p.name)===norm(r.name));const base=idx>=0?next[idx]:SEED[0];const merged={...base,id:base.id,name:r.name,cat:CATS.includes(r.categories?.name)?r.categories.name:base.cat,base:Number(r.base_price||base.base),unit:r.unit||base.unit,rating:Number(r.rating||base.rating),reviews:r.review_count??base.reviews,desc:r.description||base.desc,eta:r.eta||base.eta,promo:r.promo_percent||base.promo};if(idx>=0)next[idx]=merged;else next.push({...merged,id:r.slug||r.id,sub:'Produk'});});return next});
   const ses=loadSession();if(ses){const os=await sbSelect('orders','select=*,order_items(*)&order=created_at.desc',ses.access_token);if(Array.isArray(os)){const remote=os.map((o:any)=>({id:o.code||o.id,remoteId:o.id,date:new Date(o.created_at).toLocaleString('id-ID'),customer:o.customer_name,phone:o.customer_phone||'',city:o.city_name||city||'Semarang',method:o.fulfillment==='pickup'?'Ambil di cabang':(o.courier||'Kirim kurir'),branch:o.branch_name||'',payment:o.payment_method||'',items:(o.order_items||[]).map((i:any)=>({key:i.id,productId:i.product_slug||'',name:i.product_name,size:i.size_label||'',material:i.material_label||'',finishing:i.finishing_label||'',side:i.side_label||'',qty:i.qty,unitPrice:Number(i.unit_price),fileName:i.design_file_path||i.design_link||'',note:i.note||''})),subtotal:Number(o.subtotal),discount:Number(o.discount||0),shipping:Number(o.shipping_cost),total:Number(o.total),status:o.status,proof:o.payment_proof_path||''}));const tombstoned=os.filter((o:any)=>deletedOrderIdsRef.current.includes(orderKey(o.code||o.id)));await Promise.allSettled(tombstoned.map((o:any)=>sbDelete('orders','id=eq.'+encodeURIComponent(o.id),ses.access_token)));setOrders((prev:Order[])=>[...remote,...prev]);}}
  }catch{/* katalog lokal tetap dipakai, status backend tidak ditampilkan ke pelanggan */}})()},[]);
 const say=(m:string)=>{window.clearTimeout(toastTimerRef.current);setToast(m);toastTimerRef.current=window.setTimeout(()=>setToast(''),3400)};
 const notifyStatus=(o:Order)=>{window.clearTimeout(noticeTimerRef.current);setStatusNotice({id:o.id+'-'+o.status+'-'+Date.now(),orderId:o.id,title:o.status,text:'Pesanan '+o.id+' · '+statusText(o),icon:statusIcon(o.status)});noticeTimerRef.current=window.setTimeout(()=>setStatusNotice(null),5200)};
 const deleteOrder=async(order:Order)=>{
  const key=orderKey(order.id);if(!key)return;
  const tombstones=[...new Set([...deletedOrderIdsRef.current,key])];
  deletedOrderIdsRef.current=tombstones;setDeletedOrderIds(tombstones);save(DELETED_ORDER_STORAGE_KEY,tombstones);
  const next=ordersRef.current.filter(o=>orderKey(o.id)!==key);ordersRef.current=next;save(ORDER_STORAGE_KEY,next);setOrdersRaw(next);
  let remoteDeleted=!supabaseEnabled||!session;
  if(supabaseEnabled&&session){
   const queries=[order.remoteId?'id=eq.'+encodeURIComponent(order.remoteId):'', 'code=eq.'+encodeURIComponent(order.id)].filter(Boolean);
   for(const query of queries){try{const deleted=await sbDelete('orders',query,session.access_token);if(Array.isArray(deleted)&&deleted.length){remoteDeleted=true;break}}catch{/* tombstone lokal tetap mencegah pesanan muncul lagi */}}
  }
  say(remoteDeleted?'Pesanan '+order.id+' dihapus permanen':'Pesanan '+order.id+' dihapus permanen dari perangkat ini dan tidak akan muncul lagi');
 };
 const payDemoOrder=(id:string)=>{const now=Date.now();let changed:Order|null=null;const next=ordersRef.current.map(o=>{if(o.id!==id||o.status!=='Menunggu Pembayaran')return o;changed={...o,status:'Pembayaran Diterima',paidAt:now,nextAt:now+5000,history:[...(o.history||[]),{status:'Pembayaran Diterima',at:now}]};return changed});if(changed){ordersRef.current=next;setOrders(next);notifyStatus(changed)}};
 const refreshQris=(id:string)=>{const next=ordersRef.current.map(o=>o.id===id&&o.status==='Menunggu Pembayaran'?{...o,expiresAt:Date.now()+15*60*1000}:o);ordersRef.current=next;setOrders(next);say('QRIS demo baru dibuat, nominal tetap terkunci')};
 useEffect(()=>{const tick=()=>{const now=Date.now();const changed:Order[]=[];const next=ordersRef.current.map(o=>{if(!o.demo||!o.nextAt||o.nextAt>now)return o;const flow=flowFor(o);const idx=statusIndex(o);if(idx<=0||idx>=flow.length-1)return {...o,nextAt:undefined};const status=flow[idx+1];const updated={...o,status,nextAt:idx+1>=flow.length-1?undefined:now+5000,resi:status==='Pengiriman'?(o.resi||'ZP-DEMO-'+o.id.replace(/\D/g,'').slice(-7)):o.resi,history:[...(o.history||[]),{status,at:now}]};changed.push(updated);return updated});if(changed.length){ordersRef.current=next;setOrders(next);changed.forEach((o,i)=>window.setTimeout(()=>notifyStatus(o),i*650))}};const id=window.setInterval(tick,250);return()=>window.clearInterval(id)},[]);
 const closePromo=()=>{setPromoOpen(false);try{sessionStorage.setItem('zeeprint-promo-seen','1')}catch{}};
 const showPromoSoon=()=>{let seen=false;try{seen=!!sessionStorage.getItem('zeeprint-promo-seen')}catch{} if(seen)return;window.clearTimeout(promoTimerRef.current);promoTimerRef.current=window.setTimeout(()=>setPromoOpen(true),650)};
 const finishIntroCity=()=>{if(!introCityRef.current)return;introCityRef.current=false;showPromoSoon()};
 const chooseCity=(c:string)=>{let promoSeen=false;try{promoSeen=!!sessionStorage.getItem('zeeprint-promo-seen')}catch{} setCity(c);save('zeeprint-city',c);setCityOpen(false);setDrop('');if(promoSeen)say('Kota dipilih: '+c+'. Pesanan diproduksi di cabang sesuai kota yang anda pilih.');finishIntroCity()};
 const pickCity=(c:string)=>{if(cityPicking)return;setCityPick(c);setCityPicking(true);setTimeout(()=>{setCityPicking(false);chooseCity(c)},420)};
 const closeCityModal=()=>{if(cityPicking)return;if(!city){setCity(cityPick);save('zeeprint-city',cityPick)}setCityOpen(false);finishIntroCity()};
 useEffect(()=>{if(!cityOpen)return;const f=(e:KeyboardEvent)=>{if(e.key==='Escape')closeCityModal()};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[cityOpen,city,cityPick,cityPicking]);
 useEffect(()=>{if(!introCityRef.current)showPromoSoon();return()=>window.clearTimeout(promoTimerRef.current)},[]);
 useEffect(()=>{if(!promoOpen)return;const f=(e:KeyboardEvent)=>{if(e.key==='Escape')closePromo()};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[promoOpen]);
 useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.key!=='Escape'||cityOpen||promoOpen||auth)return;if(chatOpen)closeChat();else if(drop)setDrop('')};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[chatOpen,chatClosing,drop,cityOpen,promoOpen,auth]);
 const cartTotal=cart.reduce((a,i)=>a+i.qty*i.unitPrice,0);const unread=messages.filter(m=>m.from==='admin'&&!m.read).length;
 const notifications=[...orders.flatMap(o=>(o.history?.length?o.history:[{status:o.status,at:0}]).map(h=>({id:o.id+'-'+h.status+'-'+h.at,title:h.status,text:'Pesanan '+o.id+' · '+rp(o.total),route:o.status==='Menunggu Pembayaran'?'pembayaran/'+o.id:'profile?tab=pesanan',at:h.at}))).sort((a,b)=>b.at-a.at).slice(0,8),{id:'promo',title:'Flash Promo',text:'Diskon produk pilihan, syarat berlaku.',route:'promo',at:0}];
 const unreadNotif=notifications.filter(n=>!notifRead.includes(n.id)).length;
 const requireAuth=(fn:()=>void)=>{if(user)fn();else{setPending(()=>fn);setAuth('login')}};
 const submitSearch=(q=search)=>{const v=q.trim();if(!v)return;setHistory(h=>[v,...h.filter(x=>norm(x)!==norm(v))].slice(0,10));navigate('search?q='+encodeURIComponent(v))};
 const openProduct=(p:Product)=>navigate('produk/'+p.id);
 const addCart=(item:CartItem,buy=false)=>{setCart(c=>[...c,item]);say('Masuk keranjang: '+item.name);navigate('keranjang')};
 if(route.name==='landing')return <Landing products={products} navigate={navigate} open={openProduct} user={user} onSignIn={()=>{if(user){navigate('profile')}else{navigate('beranda');window.setTimeout(()=>setAuth('login'),80)}}}/>;
 if(route.name==='admin')return <AdminDashboard user={user} products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} deleteOrder={deleteOrder} reviews={reviews} setReviews={setReviews} messages={messages} setMessages={setMessages} confirm={confirm} setConfirm={setConfirm} say={say} session={session} back={()=>navigate('beranda')} toast={toast} onLogin={()=>{navigate('beranda');setAuth('login')}}/>;
 const product=products.find(p=>p.id===route.param);
 return <div className="app" onClick={()=>drop&&setDrop('')}>
  <div className="topbar"><div className="container topbar-in"><div className="top-left"><button onClick={()=>navigate('tentang-kami')}>Download Aplikasi Codekita</button><span className="sep"/><span>Ikuti Kami di:</span><Socials say={say}/></div>
  <div className="top-right"><button onClick={()=>navigate('cara-order')}>Cara Order</button><span>|</span><button onClick={()=>navigate('karir')}>Karir</button><span>|</span><button onClick={()=>navigate('faq')}>FAQ</button></div></div></div>
  <header className="midbar"><div className="container mid-in"><Logo onClick={()=>navigate('beranda')}/>
   <div className="city-wrap" onClick={e=>e.stopPropagation()}><button className="city-pill" aria-haspopup="dialog" onClick={()=>{window.clearTimeout(promoTimerRef.current);introCityRef.current=true;setDrop('');setCityPick(city||'Semarang');setCityOpen(true)}}><Icon n="pin"/><span>{city||'Pilih Kota'}</span><Icon n="down"/></button></div>
   <div className="search-wrap" onClick={e=>e.stopPropagation()}><div className="search-pill"><input value={search} onFocus={()=>setDrop('search')} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submitSearch()} placeholder="Mau Print Apa Hari ini?"/><button aria-label="Cari" onClick={()=>submitSearch()}><Icon n="search"/></button></div>
   {panelOn('search')&&<div className={panelCls('search','dropdown search-drop')} role="menu" aria-label="Pencarian terakhir"><div className="drop-head"><b>Pencarian Terakhir</b>{history.length>0&&<button onClick={()=>setHistory([])}>Hapus semua</button>}</div>{history.length?history.map(h=><div className="history-row" key={h}><button onClick={()=>{setSearch(h);submitSearch(h)}}>{h}</button><button aria-label="Hapus riwayat" onClick={()=>setHistory(history.filter(x=>x!==h))}>×</button></div>):<p>Belum ada riwayat pencarian.</p>}<small>Populer: Print A3+ Color, MMT, Kartu Nama</small></div>}</div>
   <div className="header-icons" onClick={e=>e.stopPropagation()}>
    <span className="icon-wrap"><button className={'hicon'+(drop==='cart'?' active':'')} aria-label="Keranjang" aria-haspopup="true" aria-expanded={drop==='cart'} onClick={()=>toggleDrop('cart')}><Icon n="cart"/>{cart.length>0&&<em key={cart.length} className="badge-pop">{cart.length}</em>}</button>
    {panelOn('cart')&&<div className={panelCls('cart','dropdown mini-cart')} role="menu" aria-label="Keranjang belanja"><b>Keranjang</b>{cart.length?cart.slice(0,4).map(i=><div className="mini-row" key={i.key}><span>{i.name}<small>{i.qty} × {rp(i.unitPrice)}</small></span><b>{rp(i.qty*i.unitPrice)}</b></div>):<p>Keranjang masih kosong.</p>}<div className="mini-total"><span>Sub total</span><b>{rp(cartTotal)}</b></div><small>Biaya pengiriman dihitung saat Checkout</small><div className="drop-actions"><button className="btn outline" onClick={()=>navigate('kategorigrid')}>Lanjut Order</button><button className="btn primary" onClick={()=>navigate(cart.length?'keranjang':'kategorigrid')}>{cart.length?'Checkout':'Mulai Berbelanja'}</button></div></div>}</span>
    <span className="icon-wrap"><button className={'hicon'+(drop==='notif'?' active':'')} aria-label="Notifikasi" aria-haspopup="true" aria-expanded={drop==='notif'} onClick={()=>toggleDrop('notif')}><Icon n="bell"/>{unreadNotif>0&&<em key={unreadNotif} className="badge-pop">{unreadNotif}</em>}</button>
    {panelOn('notif')&&<div className={panelCls('notif','dropdown notif-drop')} role="menu" aria-label="Notifikasi status order"><b>Notifikasi Status Order</b><div className="status-grid">{STATUSES.map(s=><span key={s}>{s==='Pengiriman'?'Pengiriman / Siap Diambil':s}<b>{orders.filter(o=>o.status===s||(s==='Pengiriman'&&o.status==='Siap Diambil')).length}</b></span>)}</div>{notifications.map(n=><button className="notif-row" key={n.id} onClick={()=>{setNotifRead(r=>[...new Set([...r,n.id])]);navigate(n.route)}}><b>{n.title}</b><small>{n.text}</small></button>)}<div className="promo-mini">Flash Promo produk pilihan</div></div>}</span>
    <span className="icon-wrap"><button className={'hicon'+(drop==='messages'?' active':'')} aria-label="Pesan" aria-haspopup="true" aria-expanded={drop==='messages'} onClick={()=>toggleDrop('messages')}><Icon n="mail"/>{unread>0&&<em key={unread} className="badge-pop">{unread}</em>}</button>
    {panelOn('messages')&&<div className={panelCls('messages','dropdown msg-drop')} role="menu" aria-label="Pesan masuk"><b>Pesan</b>{messages.length?[...messages].slice(-4).reverse().map((m:any,i:number)=><button className="msg-row" key={i} onClick={openChat}><span className="msg-avatar" aria-hidden="true">{m.from==='admin'?<LogoMark/>:(user?user[0]:'A')}</span><span className="msg-copy"><b>{m.from==='admin'?'Admin Codekita':'Kamu'}{m.from==='admin'&&!m.read&&<i className="msg-dot" aria-label="belum dibaca"/>}</b><small>{m.image?'Gambar: '+m.image:m.text}</small></span><small className="msg-time">{m.time}</small></button>):<p>Belum ada pesan.</p>}<div className="drop-actions"><button className="btn primary" onClick={openChat}>Buka Chat Codekita</button></div></div>}</span>
    <span className="icon-wrap hide-tablet"><button className={'hicon'+(drop==='reviews'?' active':'')} aria-label="Ulasan" aria-haspopup="true" aria-expanded={drop==='reviews'} onClick={()=>toggleDrop('reviews')}><Icon n="star"/></button>
    {panelOn('reviews')&&<div className={panelCls('reviews','dropdown review-drop')} role="menu" aria-label="Ulasan pelanggan"><b>Ulasan Pelanggan</b><div className="review-head"><strong>5.0</strong><span><Stars/><small>{products.reduce((a,p)=>a+p.reviews,0).toLocaleString('id-ID')} ulasan produk</small></span></div>{[...products].sort((a,b)=>b.reviews-a.reviews).slice(0,3).map(p=><button className="review-row" key={p.id} onClick={()=>openProduct(p)}><span><b>{p.name}</b><small><Stars/> {p.rating.toFixed(1)} · {p.reviews.toLocaleString('id-ID')} ulasan</small></span><Icon n="chev"/></button>)}<div className="drop-actions"><button className="btn outline" onClick={()=>navigate('profile?tab=ulasan')}>Ulasan Saya</button><button className="btn primary" onClick={()=>navigate('kategorigrid')}>Lihat Produk</button></div></div>}</span>
   </div>
   {user?<div className="account-wrap" onClick={e=>e.stopPropagation()}><button className={'btn outline account-btn'+(drop==='account'?' active':'')} aria-haspopup="true" aria-expanded={drop==='account'} onClick={()=>toggleDrop('account')}><Icon n="user"/>{user.split(' ')[0]}</button>
   {panelOn('account')&&<div className={panelCls('account','dropdown account-drop')} role="menu" aria-label="Menu akun"><button onClick={()=>navigate('profile?tab=alamat')}>Alamat</button><button onClick={()=>navigate('profile?tab=pesanan')}>Pesanan Saya</button>{ADMIN_ROLES.includes(profileRole)&&<button className="account-admin-link" onClick={()=>navigate('admin')}>Dashboard Admin</button>}<button onClick={()=>navigate('profile?tab=password')}>{googleOnlyUser(session?.user)?'Buat Password':'Ubah Password'}</button><button onClick={()=>setConfirm({msg:'Keluar dari akun?',fn:()=>{setUser('');setSession(null);setProfileRole('');saveSession(null);navigate('beranda')}})}>Logout</button></div>}</div>
   :<div className="auth-btns"><button className="btn outline" onClick={()=>setAuth('login')}>Masuk</button><button className="btn primary" onClick={()=>setAuth('daftar')}>Daftar</button></div>}
  </div></header>
  <nav className="menubar"><div className="container menu-in" onClick={e=>e.stopPropagation()}>
   <span className="mega-wrap"><button className={'choose-cat'+(drop==='mega'?' active':'')} aria-haspopup="true" aria-expanded={drop==='mega'} onClick={()=>toggleDrop('mega')}><Icon n="menu"/>Pilih Kategori<Icon n="down"/></button>
   {panelOn('mega')&&<MegaMenu navigate={navigate} products={products} open={openProduct} close={()=>setDrop('')} closing={closingDrop==='mega'}/>}</span>
   {[['beranda','Beranda'],['landing','Platform'],['kategorigrid','Semua Produk'],['promo','Promo'],['jam-layanan','Jam Layanan'],['tentang-kami','Tentang Kami']].map(([r,l])=><button key={r} className={'menu-link '+(route.name===r?'active':'')} onClick={()=>navigate(r)}>{l}</button>)}
   <span className="help">Pusat Bantuan:{(BRANCHES[city||'Semarang']).map(b=><button key={b.name} onClick={()=>say('WhatsApp cabang '+b.name+' masih nomor dummy demo')}>{b.name}</button>)}</span>
  </div></nav>
  {route.name!=='beranda'&&<div className="container page-head"><h1>{route.name==='keranjang'?'Keranjang Belanja':pageTitle(route,product)}</h1><div className="breadcrumb"><button onClick={()=>navigate('beranda')}>Beranda</button><span>›</span><span>{pageTitle(route,product)}</span></div></div>}
  <main>
  {route.name==='beranda'?<Home products={products} navigate={navigate} open={openProduct}/>
  :route.name==='kategorigrid'||route.name==='search'?<Listing key={route.raw} products={products} route={route} navigate={navigate} open={openProduct}/>
  :route.name==='produk'&&product?<Detail key={product.id} p={product} city={city||'Semarang'} navigate={navigate} addCart={addCart} requireAuth={requireAuth} session={session} say={say} reviews={reviews}/>
  :route.name==='keranjang'?<Cart cart={cart} setCart={setCart} navigate={navigate} setConfirm={setConfirm} total={cartTotal} city={city||'Semarang'} products={products}/>
  :route.name==='checkout'?<Checkout route={route} cart={cart} total={cartTotal} city={city||'Semarang'} user={user} addresses={addresses} setAddresses={setAddresses} requireAuth={requireAuth} navigate={navigate} done={async(o:Order)=>{setOrders((x:Order[])=>[o,...x]);setCart([]);
      if(supabaseEnabled&&session){try{const [ord]=await sbInsert('orders',{code:o.id,user_id:session.user.id,customer_name:o.customer,customer_phone:o.phone,city_name:o.city,branch_name:o.branch,fulfillment:o.method==='Ambil di cabang'?'pickup':'delivery',courier:o.method,payment_method:o.payment,subtotal:o.subtotal,shipping_cost:o.shipping,total:o.total,status:o.status},session.access_token);setOrders((prev:Order[])=>prev.map(x=>orderKey(x.id)===orderKey(o.id)?{...x,remoteId:ord.id}:x));await sbInsert('order_items',o.items.map(i=>({order_id:ord.id,product_slug:i.productId,product_name:i.name,size_label:i.size,material_label:i.material,finishing_label:i.finishing,side_label:i.side,qty:i.qty,unit_price:i.unitPrice,design_link:i.fileName,note:i.note})),session.access_token)}catch{/* pesanan lokal tetap tercatat */}}
      say('Pesanan '+o.id+' dibuat. QRIS demo siap, nominal terkunci.');navigate('pembayaran/'+o.id)}}/>
  :route.name==='pembayaran'?<PaymentDemo order={orders.find(o=>orderKey(o.id)===orderKey(route.param))} navigate={navigate} payDemoOrder={payDemoOrder} refreshQris={refreshQris}/>
  :route.name==='buat-password'?<SetPassword recovery={recovery} error={recoveryError} navigate={navigate} say={say} requireAuth={requireAuth} done={(ses:any,n:string)=>{saveSession(ses);setSession(ses);setUser(n);save('zeeprint-user',n);setRecovery(null);setRecoveryError('');navigate('profile?tab=password')}}/>
  :route.name==='profile'?<Profile key={route.raw} route={route} user={user} orders={orders} setOrders={setOrders} deleteOrder={deleteOrder} addresses={addresses} setAddresses={setAddresses} messages={messages} setMessages={setMessages} reviews={reviews} setReviews={setReviews} notifications={notifications} notifRead={notifRead} setNotifRead={setNotifRead} navigate={navigate} setConfirm={setConfirm} say={say} requireAuth={requireAuth} session={session} onSession={(ses:any)=>{saveSession(ses);setSession(ses)}}/>
  :<Content route={route} products={products} navigate={navigate} open={openProduct} say={say}/>}
  </main>
  <Footer navigate={navigate} city={city||'Semarang'} say={say}/>
  <nav className="bottomnav"><button className={route.name==='beranda'?'active':''} onClick={()=>navigate('beranda')}><Icon n="home"/><small>Home</small></button><button onClick={()=>navigate('profile?tab=pesanan')}><Icon n="cart"/><small>Transaksi</small></button><button className={chatOpen?'active':''} aria-expanded={chatOpen} onClick={toggleChat}><Icon n="chat"/><small>Chat</small>{unread>0&&<em key={unread} className="badge-pop">{unread}</em>}</button><button onClick={()=>navigate('profile?tab=notifikasi')}><Icon n="bell"/><small>Notifikasi</small>{unreadNotif>0&&<em key={unreadNotif} className="badge-pop">{unreadNotif}</em>}</button><button onClick={()=>user?navigate('profile'):setAuth('login')}><Icon n="user"/><small>Akun</small></button></nav>
  <button className={'chat-zee '+(chatLift?'lifted ':'')+(chatOpen?'open':'')} aria-expanded={chatOpen} onClick={toggleChat}><span className="chat-mascot" aria-hidden="true"><LogoMark/></span><span>Chat Codekita</span>{unread>0&&<em key={unread} className="badge-pop">{unread}</em>}</button>
  {chatOpen&&<ChatPanel messages={messages} setMessages={setMessages} close={closeChat} closing={chatClosing} user={user} requireAuth={requireAuth}/>}
  {cityOpen&&<div className="overlay city-overlay" onClick={closeCityModal}><div className="dialog city-modal" role="dialog" aria-modal="true" aria-labelledby="city-modal-title" onClick={e=>e.stopPropagation()}>
   <button className="city-modal-x" aria-label="Tutup pilih kota" onClick={closeCityModal}><Icon n="x"/></button>
   <div className="city-modal-head"><h2 id="city-modal-title">Pilih Kota</h2><p>Pilih kota untuk menampilkan produk dan layanan yang tersedia di cabang terdekat</p></div>
   <div className="city-choices">{[
    {value:'Semarang',title:'Kota Semarang',lines:['Jl. Gayamsari No. 10, Kota Semarang','Jl. Sriwijaya No. 106–108, Semarang Selatan'],label:'Kota Semarang'},
    {value:'Surakarta',title:'Kota Solo (Surakarta)',lines:['Jl. Gatot Subroto No. 192, Serengan, Kota Surakarta'],label:'Kota Surakarta'}
   ].map((c,i)=><button key={c.value} type="button" aria-pressed={cityPick===c.value} className={'city-card '+(cityPick===c.value?'selected':'')} style={{'--d':(140+i*110)+'ms'} as React.CSSProperties} onClick={()=>pickCity(c.value)}>
     <CityArt variant={c.value}/>
     <span className="city-card-copy"><span className="city-card-title"><Icon n="pin"/>{c.title}</span>
     <span className="city-card-addr">{c.lines.map(line=><span key={line}>{line}</span>)}</span>
     <span className="city-card-label">{c.label}</span></span>
     <span className="city-check" aria-hidden="true"><Icon n="check"/></span>
    </button>)}</div>
   <p className="city-note">*Pesanan anda akan diproduksi di cabang sesuai <b>Kota</b> yang anda pilih</p>
  </div></div>}
  {promoOpen&&<div className="overlay promo-overlay" onClick={closePromo}><div className="promo-pop" role="dialog" aria-modal="true" aria-label="Promo Cetak Kalender" onClick={e=>e.stopPropagation()}>
   <button className="promo-x" aria-label="Tutup promo" onClick={closePromo}><Icon n="x"/></button>
   <div className="promo-spiral" aria-hidden="true">{Array.from({length:13}).map((_,i)=><span key={i}/>)}</div>
   <div className="promo-badge">2027 SEBENTAR LAGI!</div>
   <h2 className="promo-title">Cetak<br/>Kalender</h2>
   <PromoCalendarArt/>
   <div className="promo-pricebar"><div className="promo-price"><small>Mulai<br/>dari</small><b>5.200</b></div><span className="promo-sep"/><ul><li><Icon n="check"/>Tersedia pilihan Bahan</li><li><Icon n="check"/>Berbagai ukuran</li><li><Icon n="check"/>Pilihan macam Finishing</li></ul></div>
   <button className="promo-cta" onClick={()=>{closePromo();navigate('produk/kalender-meja')}}>PESAN SEKARANG</button>
   <small className="promo-dummy">Promo contoh</small>
  </div></div>}
  {auth&&<Auth mode={auth} close={()=>setAuth('')} switchMode={setAuth} say={say} done={(n:string,ses?:any)=>{setUser(n);if(ses)setSession(ses);setAuth('');say('Selamat datang, '+n);if(pending){const fn=pending;setPending(null);setTimeout(fn,50)}}}/>}
  {confirm&&<Confirm confirm={confirm} close={()=>setConfirm(null)}/>}
  {statusNotice&&<button key={statusNotice.id} className="status-notice" onClick={()=>{setStatusNotice(null);navigate('profile?tab=pesanan')}}><span className="status-notice-icon"><Icon n={statusNotice.icon}/></span><span><b>{statusNotice.title}</b><small>{statusNotice.text}</small></span><Icon n="chev"/></button>}
  {toast&&<div key={toast} className="toast"><Icon n="check"/>{toast}</div>}
 </div>;
}
function pageTitle(route:Route,p?:Product){if(route.name==='produk')return p?.name||'Produk';const map:Record<string,string>={kategorigrid:route.query.get('kategori')||'Semua Produk',search:'Pencarian',keranjang:'Keranjang',checkout:'Checkout',pembayaran:'Pembayaran QRIS Demo',profile:'Akun Saya','buat-password':'Buat Password',promo:'Promo','jam-layanan':'Jam Layanan','tentang-kami':'Tentang Kami','cara-order':'Cara Order','panduan-desain':'Panduan Desain',faq:'FAQ',karir:'Karir',blog:'Blog','syarat-ketentuan':'Syarat & Ketentuan','kebijakan-privasi':'Kebijakan Privasi','komplain-pengembalian':'Komplain & Pengembalian','cabang-lokasi':'Cabang & Lokasi',sitemap:'Sitemap'};return map[route.name]||route.name.replace(/-/g,' ')}
function PromoCalendarArt(){const rows=[0,1,2,3];const cols=[0,1,2,3,4,5,6];return <svg className="promo-art" viewBox="0 0 360 190" role="img" aria-label="Ilustrasi kalender contoh">
 <defs><linearGradient id="promoSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7dd3fc"/><stop offset="1" stopColor="#fef3c7"/></linearGradient><linearGradient id="promoPage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset="1" stopColor="#e8edf3"/></linearGradient></defs>
 <ellipse cx="180" cy="176" rx="128" ry="11" fill="rgba(0,0,0,.28)"/>
 <g transform="rotate(-11 92 112)"><rect x="42" y="52" width="100" height="118" rx="7" fill="url(#promoPage)" stroke="#cbd5e1"/><rect x="42" y="52" width="100" height="46" rx="7" fill="#a7e8df"/><circle cx="70" cy="72" r="11" fill="#fff7ed"/><path d="M42 92 L78 66 L104 86 L124 72 L142 92 L142 98 L42 98Z" fill="#00b52c"/><text x="92" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">FEBRUARY</text>{rows.map(r=>cols.map(c=><circle key={r+'-'+c} cx={56+c*12} cy={130+r*10} r="2.2" fill={c===0?'#008f25':'#94a3b8'}/>))}</g>
 <g transform="rotate(10 272 112)"><rect x="222" y="52" width="100" height="118" rx="7" fill="url(#promoPage)" stroke="#cbd5e1"/><rect x="222" y="52" width="100" height="46" rx="7" fill="#a7f3d0"/><circle cx="296" cy="70" r="10" fill="#fde68a"/><path d="M222 94 L254 68 L280 88 L302 74 L322 94 L322 98 L222 98Z" fill="#34d399"/><text x="272" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">MARCH</text>{rows.map(r=>cols.map(c=><circle key={r+'-'+c} cx={236+c*12} cy={130+r*10} r="2.2" fill={c===0?'#008f25':'#94a3b8'}/>))}</g>
 <g><path d="M118 168 L180 146 L242 168 L242 178 L118 178Z" fill="#1e293b"/><rect x="122" y="34" width="116" height="136" rx="8" fill="url(#promoPage)" stroke="#cbd5e1"/><rect x="122" y="34" width="116" height="62" rx="8" fill="url(#promoSky)"/><circle cx="206" cy="54" r="13" fill="#fbbf24"/><path d="M122 88 L158 58 L188 82 L210 64 L238 88 L238 96 L122 96Z" fill="#38bdf8"/><path d="M122 92 L150 70 L176 90 L200 74 L238 94 L238 96 L122 96Z" fill="#00a82b" opacity=".65"/><text x="136" y="52" fontSize="13" fontWeight="800" fill="#0c4a6e">2027</text><text x="180" y="114" textAnchor="middle" fontSize="13" fontWeight="800" letterSpacing="2" fill="#1e293b">JANUARY</text>{rows.map(r=>cols.map(c=><text key={r+'-'+c} x={140+c*13.5} y={130+r*11} textAnchor="middle" fontSize="7.5" fontWeight="600" fill={c===0?'#008f25':'#64748b'}>{r*7+c+1}</text>))}
 {Array.from({length:9}).map((_,i)=><g key={i}><circle cx={134+i*11.5} cy="34" r="3.4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4"/></g>)}</g>
</svg>}
function Confirm({confirm,close}:any){return <div className="overlay" onClick={close}><div className="dialog small" onClick={e=>e.stopPropagation()}><h3>Konfirmasi</h3><p>{confirm.msg}</p><div className="actions"><button className="btn outline" onClick={close}>Batal</button><button className={'btn '+(confirm.danger?'danger':'primary')} onClick={()=>{confirm.fn();close()}}>{confirm.confirmLabel||'Ya, lanjutkan'}</button></div></div></div>}
function CategoryMenu({navigate,products,open,close,mode,closing}:{navigate:(r:string)=>void;products:Product[];open:(p:Product)=>void;close?:()=>void;mode:'mega'|'hero';closing?:boolean}){
 const [activeCat,setActiveCat]=useState(CATS[0]);
 const [activeSub,setActiveSub]=useState(Object.keys(TAXONOMY[CATS[0]])[0]);
 const [hovering,setHovering]=useState(mode==='mega');
 const [mobile,setMobile]=useState(false);
 const [openCat,setOpenCat]=useState('');
 const [openSub,setOpenSub]=useState('');
 const rootRef=useRef<HTMLDivElement>(null);
 const [rootTop,setRootTop]=useState<number|null>(null);
 useEffect(()=>{const mq=matchMedia('(max-width:768px)');const upd=()=>setMobile(mq.matches);upd();mq.addEventListener?.('change',upd);return()=>mq.removeEventListener?.('change',upd)},[]);
 useLayoutEffect(()=>{const measure=()=>{const el=rootRef.current;if(!el)return;const top=el.getBoundingClientRect().top;setRootTop(prev=>prev===null||Math.abs(prev-top)>0.5?top:prev)};measure();addEventListener('resize',measure);addEventListener('scroll',measure,{passive:true});return()=>{removeEventListener('resize',measure);removeEventListener('scroll',measure)}},[mobile]);
 const subs=Object.keys(TAXONOMY[activeCat]);
 const items=TAXONOMY[activeCat][activeSub]||[];
 // Kolom subkategori sejajar baris kategori yang dihover, kolom produk sejajar
 // baris subkategori; keduanya digeser naik hanya bila akan keluar viewport.
 const ROW=35;
 const catIdx=Math.max(0,CATS.indexOf(activeCat));
 const subIdx=Math.max(0,subs.indexOf(activeSub));
 const available=rootTop===null?Number.POSITIVE_INFINITY:innerHeight-12-rootTop;
 const clampY=(ideal:number,height:number)=>Math.max(0,Math.min(ideal,Math.max(0,available-height)));
 const subY=clampY(catIdx*ROW,subs.length*ROW);
 const prodY=clampY(subY+subIdx*ROW,items.length*ROW);
 const goCat=(c:string)=>{navigate('kategorigrid?kategori='+encodeURIComponent(c));close?.()};
 const goSub=(c:string,sub:string)=>{navigate('kategorigrid?kategori='+encodeURIComponent(c)+'&sub='+encodeURIComponent(sub));close?.()};
 const goProduct=(name:string)=>{const p=products.find(x=>norm(x.name)===norm(name));if(p)open(p);else navigate('search?q='+encodeURIComponent(name));close?.()};
 const enterCat=(c:string)=>{setActiveCat(c);setActiveSub(Object.keys(TAXONOMY[c])[0])};
 if(mobile&&mode==='mega'){
  return <div className={'cat-accordion header-panel'+(closing?' closing':'')} role="menu" aria-label="Pilih Kategori">
   {CATS.map((c,i)=><div key={c} className={'acc-cat '+(openCat===c?'open':'')} style={{'--d':(i*30)+'ms'} as React.CSSProperties}>
    <button type="button" className="acc-cat-head" aria-expanded={openCat===c} onClick={()=>{setOpenCat(openCat===c?'':c);setOpenSub('')}}>
     <CatIcon cat={c}/><span>{c}</span><Icon n="chev"/></button>
    <div className="acc-body"><div className="acc-inner">
     <button type="button" className="acc-all" onClick={()=>goCat(c)}>Semua {c}</button>
     {Object.entries(TAXONOMY[c]).map(([sub,prods])=><div key={sub} className={'acc-sub '+(openSub===c+'|'+sub?'open':'')}>
      <button type="button" className="acc-sub-head" aria-expanded={openSub===c+'|'+sub} onClick={()=>setOpenSub(openSub===c+'|'+sub?'':c+'|'+sub)}>
       <span>{sub}</span><Icon n="chev"/></button>
      <div className="acc-body"><div className="acc-inner">
       <button type="button" className="acc-all" onClick={()=>goSub(c,sub)}>Semua {sub}</button>
       {prods.map(name=><button type="button" key={name} className="acc-prod" onClick={()=>goProduct(name)}>{name}</button>)}
      </div></div>
     </div>)}
    </div></div>
   </div>)}
  </div>}
 return <div ref={rootRef} className={'cat-menu cat-menu-'+mode+(hovering?' show-flyout':'')+(closing?' closing':'')}
   style={{'--sub-y':subY+'px','--prod-y':prodY+'px'} as React.CSSProperties}
   onMouseEnter={()=>setHovering(true)}
   onMouseLeave={()=>{if(mode==='hero')setHovering(false);else close?.()}}
   onFocus={()=>setHovering(true)} role="menu" aria-label="Kategori produk">
  <div className="cat-col cat-col-main">
   {CATS.map((c,i)=><button type="button" key={c} role="menuitem" className={'cat-row '+(activeCat===c?'active':'')}
     style={{'--d':(i*24)+'ms'} as React.CSSProperties}
     onMouseEnter={()=>enterCat(c)} onFocus={()=>enterCat(c)} onClick={()=>goCat(c)}>
     <CatIcon cat={c}/><span>{c}</span><Icon n="chev"/></button>)}
  </div>
  <div className="cat-col cat-col-sub">
   {subs.map((sub,i)=><button type="button" key={sub} role="menuitem" className={'cat-row sub-row '+(activeSub===sub?'active':'')}
     style={{'--d':(i*24)+'ms'} as React.CSSProperties}
     onMouseEnter={()=>setActiveSub(sub)} onFocus={()=>setActiveSub(sub)} onClick={()=>goSub(activeCat,sub)}>
     <span>{sub}</span><Icon n="chev"/></button>)}
  </div>
  <div className="cat-col cat-col-prod">
   {items.map((name,i)=><button type="button" key={name} role="menuitem" className="cat-row prod-row"
     style={{'--d':(i*24)+'ms'} as React.CSSProperties} onClick={()=>goProduct(name)}>
     <span>{name}</span></button>)}
  </div>
 </div>}
function MegaMenu({navigate,products,open,close,closing}:any){
 return <CategoryMenu navigate={navigate} products={products} open={open} close={close} mode="mega" closing={closing}/>}

function SectionHead({title,navigate,route='kategorigrid'}:any){return <div className="section-head reveal"><h2>{title}</h2><span className="dotted"/><button onClick={()=>navigate(route)}>Lihat Semua</button></div>}
function ProductCarousel({items,open}:{items:Product[];open:(p:Product)=>void}){
 const count=items.length;const viewportRef=useRef<HTMLDivElement>(null);const resumeRef=useRef<number|undefined>(undefined);
 const [index,setIndex]=useState(count);const [step,setStep]=useState(245);const [paused,setPaused]=useState(false);const [reduced,setReduced]=useState(false);const [jump,setJump]=useState(false);
 useEffect(()=>{setIndex(count)},[count]);
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(mq.matches);update();mq.addEventListener?.('change',update);return()=>mq.removeEventListener?.('change',update)},[]);
 useEffect(()=>{const viewport=viewportRef.current;if(!viewport)return;const measure=()=>{const slide=viewport.querySelector<HTMLElement>('.carousel-slide');if(slide)setStep(slide.offsetWidth+14)};measure();const ro='ResizeObserver' in window?new ResizeObserver(measure):null;ro?.observe(viewport);addEventListener('resize',measure);return()=>{ro?.disconnect();removeEventListener('resize',measure)}},[count]);
 useEffect(()=>{if(paused||reduced||count<2)return;const t=setInterval(()=>{if(!document.hidden)setIndex(i=>i+1)},2000);return()=>clearInterval(t)},[paused,reduced,count]);
 useEffect(()=>()=>window.clearTimeout(resumeRef.current),[]);
 const pause=()=>{window.clearTimeout(resumeRef.current);setPaused(true)};
 const resume=(delay=0)=>{window.clearTimeout(resumeRef.current);if(delay)resumeRef.current=window.setTimeout(()=>setPaused(false),delay);else setPaused(false)};
 const normalize=()=>{if(index>=count*2||index<count){setJump(true);setIndex(i=>i>=count*2?i-count:i+count);requestAnimationFrame(()=>requestAnimationFrame(()=>setJump(false)))}};
 if(!count)return null;
 const loop=[...items,...items,...items];
 return <div className="product-carousel" role="region" aria-roledescription="carousel" aria-label="Produk Pilihan"
  onMouseEnter={pause} onMouseLeave={()=>resume()} onFocus={pause} onBlur={()=>resume()}
  onTouchStart={pause} onTouchEnd={()=>resume(2500)} onTouchCancel={()=>resume(2500)}
  onPointerDown={pause} onPointerUp={()=>resume(1200)} onPointerCancel={()=>resume(1200)}>
  <div className="carousel-viewport" ref={viewportRef}>
   <div className={'carousel-track '+(jump||reduced?'no-transition':'')} style={{transform:`translate3d(${-index*step}px,0,0)`}} onTransitionEnd={normalize}>
    {loop.map((p,i)=>{const duplicate=i<count||i>=count*2;return <div key={i+'-'+p.id} className="carousel-slide" aria-hidden={duplicate||undefined} {...(duplicate?{inert:true} as any:{})}><Card p={p} i={i%count} open={()=>open(p)}/></div>})}
   </div>
  </div>
  <button type="button" className="carousel-arrow prev" aria-label="Produk Pilihan sebelumnya" onClick={()=>setIndex(i=>i-1)}>‹</button>
  <button type="button" className="carousel-arrow next" aria-label="Produk Pilihan berikutnya" onClick={()=>setIndex(i=>i+1)}>›</button>
 </div>
}
function Home({products,navigate,open}:any){
 const [slide,setSlide]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setSlide(s=>(s+1)%4),5000);return()=>clearInterval(t)},[]);
 const pick=(tag:string,n=5)=>products.filter((p:Product)=>p.tag===tag).concat(products.filter((p:Product)=>p.tag!==tag)).slice(0,n);
 const slides=[['Print Mudah dari Rumah','Upload desain, pilih bahan, kami produksi di kota pilihanmu.'],['Spanduk & Banner Cepat','MMT, Y Banner, Roll Up untuk acara dan promosi usaha.'],['Stiker Label Kemasan','Kiss cut pola bebas untuk brand dan UMKM.'],['Perlengkapan Bisnis','Kartu nama, company profile, lanyard, map, dan amplop.']];
 return <>
 <section className="container hero-grid">
  <aside className="cat-panel reveal"><CategoryMenu navigate={navigate} products={products} open={open} mode="hero"/></aside>
  <div className="slider reveal" style={{'--d':'90ms'} as React.CSSProperties}>{slides.map(([t,d],i)=><div key={t} className={'slide '+(slide===i?'active':'')}><div className="slide-copy"><small>Codekita · Banner dummy {i+1}/4</small><h1>{t}</h1><p>{d}</p><button className="btn primary" onClick={()=>navigate('kategorigrid')}>Lihat Produk</button></div><div className="slide-art"><span>{['▤','▭','✦','▥'][i]}</span></div></div>)}
   <button className="slider-arrow prev" aria-label="Slide sebelumnya" onClick={()=>setSlide((slide+3)%4)}>‹</button><button className="slider-arrow next" aria-label="Slide berikutnya" onClick={()=>setSlide((slide+1)%4)}>›</button>
   <div className="slider-dots">{slides.map((_,i)=><button key={i} aria-label={'Slide '+(i+1)} className={slide===i?'active':''} onClick={()=>setSlide(i)}/>)}</div></div>
  <div className="side-banners reveal" style={{'--d':'180ms'} as React.CSSProperties}><button onClick={()=>navigate('promo')}><small>Promo dummy Codekita</small><b>Flash Promo</b><span>Produk pilihan diskon</span></button><button onClick={()=>navigate('search?q=Stiker')}><small>Promo dummy Codekita</small><b>Stiker Label</b><span>Untuk kemasan usaha</span></button></div>
 </section>
 <section className="container features">{[['truck','Kirim Kemanapun','Pilihan pengiriman dari instan hingga kargo.'],['shield','Berkualitas','Dicetak dengan mesin berteknologi tinggi.'],['clock','Proses Cepat','Produksi cepat, bahkan bisa ditunggu.'],['headset','Online Support','Bantuan online sesuai jam layanan.']].map(([icon,t,d],i)=><div className="feature reveal" style={{'--d':(i*70)+'ms'} as React.CSSProperties} key={t}><span><Icon n={icon}/></span><div><b>{t}</b><p>{d}</p></div></div>)}</section>
 <section className="container section"><SectionHead title="Kategori Produk" navigate={navigate}/><div className="cat-grid">{CATS.map((c,i)=><button key={c} className="cat-tile reveal" style={{'--d':((i%5)*60)+'ms'} as React.CSSProperties} onClick={()=>navigate('kategorigrid?kategori='+encodeURIComponent(c))}><span><CatIcon cat={c}/></span>{c}</button>)}</div></section>
 <section className="band"><div className="container section"><SectionHead title="Produk Pilihan" navigate={navigate}/><ProductCarousel items={pick('pilihan',10)} open={open}/></div></section>
 <section className="container section"><SectionHead title="Produk Rekomendasi" navigate={navigate}/><div className="product-grid">{pick('rekomendasi').map((p:Product,i:number)=><Card key={p.id} p={p} i={i} open={()=>open(p)}/>)}</div></section>
 <section className="container section"><SectionHead title="Penunjang Bisnis Anda" navigate={navigate} route="kategorigrid?kategori=Perlengkapan%20Bisnis"/>
  <div className="business-grid reveal"><div className="business-panel">{products.filter((p:Product)=>['company-profile','lanyard','map','amplop'].includes(p.id)).map((p:Product)=><button key={p.id} className="business-card" onClick={()=>open(p)}><span><CatIcon cat={p.cat}/></span><div><b>{p.name}</b><small>Bisnis Kit</small><strong>{rp(p.base)}/{p.unit}</strong></div></button>)}</div>
  <div className="business-side">{products.filter((p:Product)=>['thank-you','stiker-label'].includes(p.id)).map((p:Product)=><button key={p.id} onClick={()=>open(p)}><Placeholder p={p}/><b>{p.name}</b><span>{rp(p.base)}/{p.unit}</span></button>)}</div></div></section>
 <section className="steps-band reveal"><div className="container"><h2>Cara Mudah Order Online</h2><ol className="steps">{[['1','Login / Daftar','user'],['2','Pilih Produk','box'],['3','Upload Desain','upload'],['4','Checkout','card'],['5','Pengiriman / Diambil','truck']].map(([n,t,icon],i)=><li key={n} className="step reveal" style={{'--d':(i*130)+'ms'} as React.CSSProperties}><span className="step-icon"><Icon n={icon}/><em>{n}</em></span><b>{t}</b></li>)}</ol></div></section>
 <section className="container section"><SectionHead title="Produk Offset Printing" navigate={navigate} route="kategorigrid?kategori=Offset%20Printing"/><div className="product-grid offset-grid">{products.filter((p:Product)=>p.cat==='Offset Printing').map((p:Product,i:number)=><Card key={p.id} p={p} i={i} open={()=>open(p)}/>)}</div></section>
 <section className="container"><button className="flash-banner reveal" onClick={()=>navigate('promo')}><span><small>Flash Promo dummy Codekita</small><b>Flash Promo</b><em>Diskon produk pilihan, cek syarat di halaman Promo.</em></span><strong>Lihat Promo ›</strong></button></section>
 </>}
function Footer({navigate,city,say}:any){return <footer><div className="container footer-grid">
 <div><Logo onClick={()=>navigate('beranda')}/><p>Codekita adalah demo web-to-print untuk kebutuhan cetak personal dan bisnis. Logo, banner, foto, alamat, dan kontak pada demo ini dummy.</p><b>Ikuti Kami</b><Socials say={say} footer/></div>
 <div><h3>Kategori Produk</h3>{CATS.map(c=><button key={c} onClick={()=>navigate('kategorigrid?kategori='+encodeURIComponent(c))}>{c}</button>)}</div>
 <div><h3>Layanan Pelanggan</h3>{[['cara-order','Cara Order'],['panduan-desain','Panduan Desain'],['syarat-ketentuan','Syarat & Ketentuan'],['kebijakan-privasi','Kebijakan Privasi'],['faq','FAQ'],['komplain-pengembalian','Komplain & Pengembalian'],['profile?tab=pesanan','Lacak Pesanan'],['cabang-lokasi','Hubungi Kami']].map(([r,l])=><button key={r} onClick={()=>navigate(r)}>{l}</button>)}</div>
 <div><h3>Tentang Kami</h3>{[['tentang-kami','Profil Perusahaan'],['cabang-lokasi','Cabang & Lokasi'],['karir','Karir'],['blog','Blog']].map(([r,l])=><button key={r} onClick={()=>navigate(r)}>{l}</button>)}
 <h3 className="footer-hours"><Icon n="clock"/>Jam Layanan</h3><p>Senin–Jumat 08:00–00:00<br/>Sabtu–Minggu 08:00–20:00<br/>Libur Nasional tetap buka</p></div>
 <div><h3>Hubungi Kami</h3>{[...BRANCHES.Semarang,...BRANCHES.Surakarta].map(b=><p key={b.name}><b>Codekita - {b.name}</b><br/>{b.addr}<br/>{b.phone}</p>)}<p>info@codekita.id</p><button className="play-btn" aria-label="Download Aplikasi di Google Play" onClick={()=>say('Link aplikasi Codekita masih dummy demo')}><svg className="play-tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.8v18.4L13.2 12Z" fill="#00d2ff"/><path d="M13.2 12 4 2.8l11.6 6.6Z" fill="#00f076"/><path d="M15.6 9.4 20.8 12l-5.2 2.6-2.4-2.6Z" fill="#ffce00"/><path d="M13.2 12 4 21.2l11.6-6.6Z" fill="#ff3a44"/></svg><span className="play-copy"><small>Download Aplikasi</small><b>Google Play</b></span></button></div></div>
 <div className="container footer-bottom reveal"><div><b>Jasa Pengiriman</b><BrandBadges items={[['JNE','jne'],['J&T Express','jnt'],['SiCepat','sicepat'],['AnterAja','anteraja'],['GrabExpress','grab'],['GoSend','gosend']]}/></div>
 <div><b>Metode Pembayaran</b><BrandBadges items={[['BCA','bca'],['Mandiri','mandiri'],['QRIS','qris']]}/></div></div>
 <div className="container copyright"><span>© 2026 Codekita. All Rights Reserved.</span><span><button onClick={()=>navigate('syarat-ketentuan')}>Syarat & Ketentuan</button>|<button onClick={()=>navigate('kebijakan-privasi')}>Kebijakan Privasi</button>|<button onClick={()=>navigate('sitemap')}>Sitemap</button></span></div></footer>}
function Listing({products,route,navigate,open}:any){
 const q=(route.query.get('q')||'').toLowerCase();const [cat,setCat]=useState(route.query.get('kategori')||'Semua');const [sub,setSub]=useState(route.query.get('sub')||'');
 const [maxPrice,setMaxPrice]=useState(500000);const [minRating,setMinRating]=useState(0);const [sort,setSort]=useState('populer');const [page,setPage]=useState(1);
 const filtered=useMemo(()=>{let list=products.filter((p:Product)=>(cat==='Semua'||p.cat===cat)&&(!sub||p.sub===sub)&&p.base<=maxPrice&&p.rating>=minRating&&(!q||norm(p.name+' '+p.cat+' '+p.sub).includes(norm(q))));
  if(sort==='termurah')list.sort((a:Product,b:Product)=>a.base-b.base);else if(sort==='termahal')list.sort((a:Product,b:Product)=>b.base-a.base);else if(sort==='rating')list.sort((a:Product,b:Product)=>b.rating-a.rating||b.reviews-a.reviews);else if(sort==='ulasan')list.sort((a:Product,b:Product)=>b.reviews-a.reviews);else list.sort((a:Product,b:Product)=>b.reviews-a.reviews);return list},[products,cat,sub,maxPrice,minRating,sort,q]);
 const pages=Math.max(1,Math.ceil(filtered.length/10));const shown=filtered.slice((page-1)*10,page*10);
 return <section className="container listing"><aside className="filters"><h2>Filter</h2><label>Kategori<select value={cat} onChange={e=>{setCat(e.target.value);setSub('');setPage(1)}}><option>Semua</option>{CATS.map(c=><option key={c}>{c}</option>)}</select></label>
 {cat!=='Semua'&&<div className="filter-subs"><b>Subkategori</b><button className={!sub?'active':''} onClick={()=>setSub('')}>Semua</button>{Object.keys(TAXONOMY[cat]).map(s=><button key={s} className={sub===s?'active':''} onClick={()=>{setSub(s);setPage(1)}}>{s}</button>)}</div>}
 <label>Harga maksimum<b>{rp(maxPrice)}</b><input type="range" min="5000" max="500000" step="5000" value={maxPrice} onChange={e=>setMaxPrice(+e.target.value)}/></label>
 <label>Rating minimum<select value={minRating} onChange={e=>setMinRating(+e.target.value)}><option value="0">Semua rating</option><option value="4.9">4.9 ke atas</option><option value="5">5.0</option></select></label>
 <button className="btn outline full" onClick={()=>{setCat('Semua');setSub('');setMaxPrice(500000);setMinRating(0);setPage(1)}}>Reset Filter</button></aside>
 <div><div className="listing-toolbar"><span><b>{filtered.length}</b> produk{q&&<> untuk “{route.query.get('q')}”</>}</span><label>Urutkan<select value={sort} onChange={e=>setSort(e.target.value)}><option value="populer">Paling populer</option><option value="termurah">Harga termurah</option><option value="termahal">Harga termahal</option><option value="rating">Rating tertinggi</option><option value="ulasan">Ulasan terbanyak</option></select></label></div>
 {shown.length?<div className="product-grid listing-grid">{shown.map((p:Product,i:number)=><Card key={p.id} p={p} i={i} open={()=>open(p)}/>)}</div>:<div className="empty">Produk tidak ditemukan.<button className="btn primary" onClick={()=>navigate('kategorigrid')}>Lihat Semua Produk</button></div>}
 <div className="pagination"><button disabled={page<=1} onClick={()=>setPage(page-1)}>‹</button>{Array.from({length:pages},(_,i)=><button key={i} className={page===i+1?'active':''} onClick={()=>setPage(i+1)}>{i+1}</button>)}<button disabled={page>=pages} onClick={()=>setPage(page+1)}>›</button></div></div></section>}

function Detail({p,city,navigate,addCart,requireAuth,session,say,reviews}:any){
 const opts=optionsFor(p);const [gallery,setGallery]=useState(0);const [size,setSize]=useState(0);const [mat,setMat]=useState(Math.min(3,opts.materials.length-1));const [side,setSide]=useState('1 Muka');
 const [qty,setQty]=useState(p.unit==='box'?1:p.base<5000?10:1);const [length,setLength]=useState(100);const [width,setWidth]=useState(100);const [finishTab,setFinishTab]=useState('potong');
 const [cut,setCut]=useState('Tanpa Potong');const [lamination,setLamination]=useState(0);const [note,setNote]=useState('');const [uploadTab,setUploadTab]=useState('file');
 const [file,setFile]=useState<File|null>(null);const [filePath,setFilePath]=useState('');const [link,setLink]=useState('');const [progress,setProgress]=useState(0);const [guide,setGuide]=useState(false);const [tab,setTab]=useState('deskripsi');
 const [reviewFilter,setReviewFilter]=useState(0);const [reviewPage,setReviewPage]=useState(1);const [uploadWarn,setUploadWarn]=useState('');const [warnKey,setWarnKey]=useState(0);const uploadRef=useRef<HTMLDivElement>(null);const uploadTabRef=useRef<HTMLButtonElement>(null);const linkRef=useRef<HTMLInputElement>(null);
 const area=p.unit==='m²'?Math.max(.01,length*width/10000):1;const tier=qty>=500?.82:qty>=100?.88:qty>=50?.93:qty>=10?.97:1;
 const unit=Math.max(0,Math.round(p.base*(opts.sizes[size]?.mult||1)*(opts.materials[mat]?.mult||1)*area*(side==='2 Muka'?1.7:1)*tier*(1-(p.promo||0)/100)+(opts.finishing[lamination]?.add||0)));
 const cutFee=cut==='Tanpa Potong'?0:cut.includes('Pola')?25000:10000;const total=unit*qty+cutFee;
 const sampleReviews=useMemo(()=>Array.from({length:12},(_,i)=>({name:['Rina','Budi','Sari','Andi','Maya','Dimas'][i%6],rating:i%7===6?4:5,text:['Hasil cetak rapi dan warna sesuai harapan.','Proses cepat, admin responsif.','Kualitas bahan bagus untuk harga segini.','Sudah beberapa kali order, konsisten.'][i%4],date:'Desember 2026',photo:i%3===0})),[]);
 const allReviews=[...reviews.filter((r:any)=>r.productId===p.id&&r.status==='approved'),...sampleReviews].filter(r=>!reviewFilter||r.rating===reviewFilter);
 const warnUpload=(msg:string)=>{setUploadWarn(msg);setWarnKey(k=>k+1);requestAnimationFrame(()=>{uploadRef.current?.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>{if(uploadTab==='link')linkRef.current?.focus({preventScroll:true});else uploadTabRef.current?.focus({preventScroll:true})},650)})};
 const validateDesign=()=>{if(uploadTab==='link'){try{const u=new URL(link);if(!['http:','https:'].includes(u.protocol))throw 0}catch{warnUpload('Link desain belum valid. Isi link desain yang benar dulu ya.');return false}setUploadWarn('');return true}
  if(!file){warnUpload('Upload file desain atau isi link desain dulu');return false}setUploadWarn('');return true};
 const submit=(buy:boolean)=>{if(!validateDesign())return;requireAuth(()=>addCart({key:Date.now()+'',productId:p.id,name:p.name,size:p.unit==='m²'?`${length} × ${width} cm`:opts.sizes[size].label,material:opts.materials[mat].label,finishing:`${opts.finishing[lamination].label} · ${cut}`,side,qty,unitPrice:Math.round(total/qty),fileName:uploadTab==='link'?link:(filePath||file?.name||''),note},buy))};
 const chooseFile=async(f?:File)=>{if(!f)return;const ext=f.name.split('.').pop()?.toLowerCase()||'';if(!['pdf','ai','cdr','psd','jpg','jpeg','png','zip','rar'].includes(ext)){say('Format file belum diterima');return}if(f.size>50*1024*1024){say('Ukuran file maksimal 50MB');return}
  setFile(f);setUploadWarn('');setProgress(15);const t=setInterval(()=>setProgress(x=>Math.min(90,x+25)),180);
  if(supabaseEnabled&&session){try{const path=await sbUploadDesign(f,session.user.id,session.access_token);setFilePath(path)}catch{setFilePath(f.name)}}else setFilePath(f.name);
  clearInterval(t);setProgress(100)};
 const specs=p.id==='print-a3-color'?['Tersedia banyak pilihan bahan','Cetak Full Color','Ukuran kertas 48.7 x 32.4 cm','Area cetak 47 x 31 cm','Untuk potong maksimal 25 mata dalam 1 lembar','Untuk potong pola, area cetak maksimal 43 x 29 cm','Dicetak menggunakan mesin teknologi terkini','Estimasi produksi maksimal 1 hari']
 :['Tersedia banyak pilihan bahan','Cetak Full Color','Ukuran mengikuti pilihan pada form order','Dicetak menggunakan mesin teknologi terkini','Estimasi produksi '+p.eta];
 return <section className="container detail-page">
  <div className="detail-top"><div className="gallery"><div className="gallery-main"><Placeholder p={p} large slide={gallery}/><button className="gallery-arrow prev" onClick={()=>setGallery((gallery+2)%3)}>‹</button><button className="gallery-arrow next" onClick={()=>setGallery((gallery+1)%3)}>›</button><div className="slider-dots dark">{[0,1,2].map(i=><button key={i} className={gallery===i?'active':''} onClick={()=>setGallery(i)}/>)}</div></div>
  <div className="gallery-thumbs">{[0,1,2].map(i=><button key={i} className={gallery===i?'active':''} onClick={()=>setGallery(i)}><Placeholder p={p} slide={i}/></button>)}</div></div>
  <div className="detail-info"><h1>{p.name}</h1><div className="detail-rating"><Stars/><b>{p.rating.toFixed(1)}</b><span>|</span><button onClick={()=>{setTab('ulasan');document.getElementById('detail-tabs')?.scrollIntoView({behavior:'smooth'})}}>{p.reviews.toLocaleString('id-ID')} Ulasan</button></div>
  <div className="share"><span>Bagikan:</span>{['WhatsApp','Instagram','TikTok','Facebook','X'].map(s=><button key={s} onClick={()=>say('Bagikan ke '+s+' menunggu tautan resmi')}>{s[0]}</button>)}<button onClick={async()=>{try{await navigator.clipboard.writeText(location.href);say('Link disalin')}catch{say(location.href)}}}>⧉</button></div>
  <div className="spec-box"><h2><span>i</span>Spesifikasi Produk</h2><ul>{specs.map(s=><li key={s}>{s}</li>)}</ul></div>
  <div className="color-note"><b>Catatan Penting tentang Warna</b><p>Warna hasil cetak mungkin sedikit berbeda dengan tampilan di layar Anda. Hal ini normal karena layar menggunakan sistem warna RGB (Red, Green, Blue) berbasis cahaya, sedangkan printer menggunakan tinta CMYK (Cyan, Magenta, Yellow, Black).</p><p className="red-check">✓ Tim kami akan memastikan hasil cetak tetap optimal dan sesuai standar kualitas terbaik.</p></div>
  <p className="muted">Produksi di {city} · {p.eta}</p></div></div>
  <div className="detail-stepper">{[['1','Tentukan Pilihan','Bahan & spesifikasi'],['2','Upload Desain','File atau link'],['3','Checkout','Bayar & selesai']].map(([n,t,d])=><div key={n}><span>{n}</span><div><b>{t}</b><small>{d}</small></div></div>)}</div>
  <div className="detail-cards"><div className="form-card"><h2>▤ Form Order</h2>
   <label>Ukuran *<select value={size} onChange={e=>setSize(+e.target.value)}>{opts.sizes.map((o,i)=><option key={o.label} value={i}>{o.label}</option>)}</select></label>
   {p.unit==='m²'&&<div className="two-fields"><label>Panjang (cm)<input type="number" min="10" value={length} onChange={e=>setLength(Math.max(10,+e.target.value||10))}/></label><label>Lebar (cm)<input type="number" min="10" value={width} onChange={e=>setWidth(Math.max(10,+e.target.value||10))}/></label></div>}
   <label><span>Bahan * <button type="button" className="info-link" onClick={()=>setGuide(true)}>ⓘ Info Bahan</button></span><select value={mat} onChange={e=>setMat(+e.target.value)}><option value="-1" disabled>Pilih Bahan</option>{opts.materials.map((o,i)=><option key={o.label} value={i}>{o.label}</option>)}</select></label>
   <label>Cetak Sisi *<select value={side} onChange={e=>setSide(e.target.value)}><option>1 Muka</option><option>2 Muka</option></select></label>
   <label>Jumlah *<input type="number" min="1" value={qty} onChange={e=>setQty(Math.max(1,+e.target.value||1))} placeholder="Masukkan jumlah"/><small>Satuan {p.unit}{tier<1?' · harga tier grosir aktif':''}</small></label>
   <label>Harga Satuan<input readOnly value={rp(unit)+' / '+p.unit}/></label>
   <div className="addition"><h3>TAMBAHAN</h3><div className="mini-tabs"><button className={finishTab==='potong'?'active':''} onClick={()=>{setFinishTab('potong');setCut('Tanpa Potong')}}>Potong</button><button className={finishTab==='pola'?'active':''} onClick={()=>{setFinishTab('pola');setCut('Potong Pola')}}>Potong Pola</button></div>
   {finishTab==='potong'?<label>Potong<select value={cut} onChange={e=>setCut(e.target.value)}><option>Tanpa Potong</option><option>Potong Standar</option><option>Potong 10 mata</option><option>Potong 25 mata</option></select></label>
   :<label>Potong Pola<select value={cut} onChange={e=>setCut(e.target.value)}><option>Potong Pola</option><option>Potong Pola + Laminasi</option></select><small>Batas area cetak maksimal 43 x 29 cm.</small></label>}
   <label>Laminasi<select value={lamination} onChange={e=>setLamination(+e.target.value)}>{opts.finishing.map((o,i)=><option key={o.label} value={i}>{o.label}</option>)}</select></label>
   <label>Harga Per Order<input readOnly value={rp(cutFee)}/></label></div>
   <label>Catatan<textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Masukkan catatan khusus untuk pesanan ini..."/></label></div>
  <div className="detail-side"><div ref={uploadRef} key={'up'+warnKey} className={'form-card upload-card'+(uploadWarn?' upload-warn-flash':'')}><h2>⇧ Upload Desain</h2>{uploadWarn&&<div className="upload-warning" role="alert"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 1.8 21h20.4L12 3z" fill="#ffb300" stroke="#e65100" strokeWidth="1.4" strokeLinejoin="round"/><path d="M12 9.5v5" stroke="#4e2600" strokeWidth="2.2" strokeLinecap="round"/><circle cx="12" cy="17.6" r="1.25" fill="#4e2600"/></svg><span><b>Desain belum diupload!</b>{uploadWarn}. Pilih file di bawah ini atau isi link desain, baru bisa lanjut.</span></div>}<div className="mini-tabs"><button ref={uploadTabRef} className={uploadTab==='file'?'active':''} onClick={()=>setUploadTab('file')}>Upload File</button><button className={uploadTab==='link'?'active':''} onClick={()=>setUploadTab('link')}>Link Desain</button></div>
   {uploadTab==='file'?<><label className="dropzone" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();chooseFile(e.dataTransfer.files[0])}}><Icon n="upload"/><span>Drag & Drop file desain Anda di sini atau klik untuk memilih file</span><b className="btn primary">Pilih File</b><input type="file" hidden accept=".pdf,.ai,.cdr,.psd,.jpg,.jpeg,.png,.zip,.rar" onChange={e=>chooseFile(e.target.files?.[0])}/></label>
   {file&&<div className="file-row">{file.type.startsWith('image/')&&<img src={URL.createObjectURL(file)} alt="Preview desain"/>}<span><b>{file.name}</b><small>{(file.size/1024/1024).toFixed(2)} MB</small><span className="progress"><i style={{width:progress+'%'}}/></span></span><button onClick={()=>{setFile(null);setFilePath('');setProgress(0)}}>Hapus</button></div>}</>
   :<label>Link Google Drive / Canva / lainnya<input ref={linkRef} value={link} onChange={e=>{setLink(e.target.value);if(e.target.value)setUploadWarn('')}} placeholder="https://..."/><small>Pastikan link dapat diakses publik.</small></label>}
   <div className="upload-tips"><b>Tips Upload Desain</b><ul><li>Pastikan desain siap cetak.</li><li>Resolusi minimal 300 DPI untuk hasil terbaik.</li><li>Gunakan mode warna CMYK untuk hasil akurat.</li></ul></div>
   <p className="muted">Format yang diterima: PDF, AI, CDR, PSD, JPG, PNG, ZIP, RAR. Jika file lebih dari 1 (satu), silakan gabung dengan ZIP/RAR.</p><p className="muted">Ukuran maksimal: 50MB per file.</p>
   <button className="text-link" onClick={()=>navigate('panduan-desain')}>Lihat Panduan Desain</button></div>
  <div className="form-card checkout-card"><span>Total Pesanan</span><strong>{rp(total)}</strong><small>Belum termasuk biaya pengiriman</small>
   <div className="detail-actions"><button className="btn outline" onClick={()=>submit(false)}>Tambah ke Keranjang</button><button className="btn primary" onClick={()=>submit(true)}>Bayar Sekarang</button></div></div></div></div>
  <div className="detail-tabs" id="detail-tabs"><div className="tab-head"><button className={tab==='deskripsi'?'active':''} onClick={()=>setTab('deskripsi')}>Deskripsi</button><button className={tab==='ulasan'?'active':''} onClick={()=>setTab('ulasan')}>Ulasan</button></div>
  {tab==='deskripsi'?<div className="tab-panel"><h2>Deskripsi {p.name}</h2><p>{p.desc}</p><p>Harga berubah mengikuti bahan, sisi cetak, jumlah, finishing, dan kota produksi. Data harga pada demo ini contoh dan siap diganti dari katalog resmi.</p></div>
  :<div className="tab-panel"><div className="review-summary"><div><strong>{p.rating.toFixed(1)}</strong><Stars/><span>{p.reviews.toLocaleString('id-ID')} ulasan</span></div><div className="dist">{[5,4,3,2,1].map(s=><button key={s} className={reviewFilter===s?'active':''} onClick={()=>{setReviewFilter(reviewFilter===s?0:s);setReviewPage(1)}}>{s} ★<span><i style={{width:(s===5?92:s===4?6:1)+'%'}}/></span>{s===5?'92%':s===4?'6%':'<1%'}</button>)}</div></div>
   {allReviews.slice((reviewPage-1)*4,reviewPage*4).map((r:any,i:number)=><div className="review" key={i}><span className="avatar">{r.name[0]}</span><div><b>{r.name}</b><Stars/><p>{r.text}</p><small>{r.date}</small>{r.photo&&<div className="review-photo">Foto ulasan placeholder</div>}</div></div>)}
   <div className="pagination"><button disabled={reviewPage<=1} onClick={()=>setReviewPage(reviewPage-1)}>‹</button><span>Halaman {reviewPage}</span><button disabled={reviewPage*4>=allReviews.length} onClick={()=>setReviewPage(reviewPage+1)}>›</button></div></div>}</div>
  {guide&&<div className="overlay" onClick={()=>setGuide(false)}><div className="dialog guide-modal" onClick={e=>e.stopPropagation()}><div className="guide-head"><h2>▤ Panduan Pilihan Bahan</h2><button aria-label="Tutup" onClick={()=>setGuide(false)}><Icon n="x"/></button></div>
   <div className="guide-scroll">{GUIDE.map(([name,desc,uses,tags],i)=><article className="guide-card" key={name}><h3><span>{i+1}</span>{name}</h3><p><b>Deskripsi:</b> {desc}</p><p><b>Kegunaan:</b></p><ul>{uses.map(u=><li key={u}>{u}</li>)}</ul><div className="guide-tags">{tags.map(t=><span key={t}>✓ {t}</span>)}</div></article>)}</div></div></div>}
 </section>}

function KemasanArt(){return <svg className="kemasan-art" viewBox="0 0 120 120" role="img" aria-label="Kemasan kantong plastik">
 <rect width="120" height="120" rx="14" fill="#eef7f0"/>
 <path d="M38 44h44l4 58H34z" fill="#12212b"/>
 <path d="M38 44h44l1.4 20H36.6z" fill="#1d3542"/>
 <path d="M46 44c0-12 6-19 14-19s14 7 14 19" fill="none" stroke="#12212b" strokeWidth="7" strokeLinecap="round"/>
 <path d="M48 66c8 7 16 7 24 0" fill="none" stroke="#00dc33" strokeWidth="5" strokeLinecap="round"/>
 <ellipse cx="88" cy="88" rx="17" ry="17" fill="#f4f4f5" stroke="#12212b" strokeWidth="5"/>
 <ellipse cx="88" cy="88" rx="6" ry="6" fill="#d4d4d8"/>
 <path d="M76 100c-12 5-24 6-36 3" fill="none" stroke="#12212b" strokeWidth="5" strokeLinecap="round"/>
</svg>}
const TIPS:[string,string,string][]=[
 ['check','1. Pastikan Detail Order Sudah Sesuai','Periksa kembali item, jumlah, dan detail pesanan Anda sebelum melanjutkan checkout.'],
 ['store','2. Pilih Cabang Toko','Jika ada pilihan cabang toko, pastikan Anda sudah memilih cabang yang diinginkan.'],
 ['truck','3. Pilih Metode Pengiriman','Pilih antara Ambil di Toko (gratis) atau Antar ke Alamat (pilih kurir).'],
 ['pin','4. Verifikasi Alamat Pengiriman','Untuk pengiriman ke alamat, pastikan titik lokasi dan alamat lengkap sudah benar sebelum checkout.'],
 ['alert','5. Checkout & Pembayaran','Penting: Pastikan Anda memilih metode pembayaran terlebih dahulu, kemudian bayar sesuai nominal yang muncul di layar pembayaran karena kami sudah menggunakan sistem pembayaran verifikasi otomatis.']];
function Cart({cart,setCart,navigate,setConfirm,total,city,products}:any){
 const [voucher,setVoucher]=useState('');const [discount,setDiscount]=useState(0);const [msg,setMsg]=useState('');
 const branches=BRANCHES[city]||BRANCHES.Semarang;
 const [branch,setBranch]=useState(branches[0].name);
 const [method,setMethod]=useState('Ambil di Toko');
 const [courier,setCourier]=useState('JNE Reguler');
 const [modal,setModal]=useState('');
 const [hideTips,setHideTips]=useState(false);
 useEffect(()=>{if(!branches.some(b=>b.name===branch))setBranch(branches[0].name)},[city]);
 useEffect(()=>{if(!modal)return;const f=(e:KeyboardEvent)=>{if(e.key==='Escape')setModal('')};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[modal]);
 const shipping=method==='Ambil di Toko'?0:courier.includes('Instan')?25000:courier.includes('Kargo')?45000:15000;
 const apply=()=>{const code=voucher.trim().toUpperCase();if((code==='KITA10'||code==='ZEE10')&&total>=50000){setDiscount(Math.min(50000,total*.1));setMsg('Voucher '+code+' aktif')}else if(code==='HEMAT25'&&total>=200000){setDiscount(25000);setMsg('Voucher HEMAT25 aktif')}else{setDiscount(0);setMsg('Kode tidak valid atau minimum belanja belum tercapai')}};
 if(!cart.length)return <section className="container cart-empty-wrap"><div className="panel cart-empty"><span className="cart-empty-icon"><Icon n="cart"/></span><h2>Keranjang Anda Kosong</h2><p>Belum ada produk di keranjang. Yuk, mulai pilih kebutuhan cetak Anda.</p><button className="btn primary" onClick={()=>navigate('kategorigrid')}>Mulai Berbelanja</button></div></section>;
 const goCheckout=()=>{setModal('');navigate('checkout?discount='+discount+'&branch='+encodeURIComponent(branch)+'&method='+encodeURIComponent(method)+'&courier='+encodeURIComponent(courier))};
 const choosePack=(withPack:boolean)=>{
  setCart((c:CartItem[])=>{
   const has=c.some(i=>i.productId==='kemasan');
   if(withPack&&!has)return [...c,{key:'kemasan-'+Date.now(),productId:'kemasan',name:'Kemasan',size:'Kemasan / Kantong Plastik',material:'',finishing:'',side:'',qty:1,unitPrice:1500,fileName:'',note:''}];
   if(!withPack&&has)return c.filter(i=>i.productId!=='kemasan');
   return c;});
  if(load('zeeprint-tips-hide',false))goCheckout();else setModal('tips');};
 const finishTips=()=>{if(hideTips)save('zeeprint-tips-hide',true);goCheckout()};
 const setQty=(i:CartItem,q:number)=>setCart(cart.map((x:CartItem)=>x.key===i.key?{...x,qty:Math.max(1,q)}:x));
 return <section className="container cart-layout">
  <div className="panel cart-panel">
   <div className="cart-panel-head"><h2>Item Pesanan ({cart.length} item)</h2>
    <button className="btn danger sm" onClick={()=>setConfirm({msg:'Hapus semua item dari keranjang?',fn:()=>setCart([])})}><Icon n="trash"/>Hapus Semua</button></div>
   <div className="cart-table-wrap"><table className="cart-table">
    <thead><tr><th>Gambar</th><th>Produk</th><th>Qty</th><th>Harga</th><th>Total</th><th>Action</th></tr></thead>
    <tbody>{cart.map((i:CartItem,idx:number)=>{const p=products.find((x:Product)=>x.id===i.productId);return <tr key={i.key} className="cart-row" style={{'--d':(idx*80)+'ms'} as React.CSSProperties}>
     <td><div className="cart-thumb">{i.productId==='kemasan'?<KemasanArt/>:p?<Placeholder p={p}/>:<span className="cart-thumb-fallback"><Icon n="box"/></span>}</div></td>
     <td className="cart-prod"><b>{i.name}</b>
      {i.productId==='kemasan'?<p>{i.size}</p>:<ul>
       {i.material&&<li>Bahan : {i.material}</li>}
       {i.size&&<li>Ukuran : {i.size}</li>}
       {i.side&&<li>Cetak Sisi : {i.side}</li>}
       {i.finishing&&i.finishing!=='Tanpa laminasi'&&<li>Finishing : {i.finishing}</li>}
      </ul>}
      {i.fileName&&<small>Desain: {i.fileName}</small>}
      {i.productId!=='kemasan'&&<label className="cart-note">Catatan item<input value={i.note} onChange={e=>setCart(cart.map((x:CartItem)=>x.key===i.key?{...x,note:e.target.value}:x))}/></label>}
     </td>
     <td><div className="qty"><button aria-label="Kurangi jumlah" onClick={()=>setQty(i,i.qty-1)}>−</button><b>{i.qty}</b><button aria-label="Tambah jumlah" onClick={()=>setQty(i,i.qty+1)}>+</button></div></td>
     <td className="cart-price">{rp(i.unitPrice)}</td>
     <td className="cart-total-cell">{rp(i.qty*i.unitPrice)}</td>
     <td><button className="cart-trash" aria-label={'Hapus '+i.name} onClick={()=>setConfirm({msg:'Hapus '+i.name+' dari keranjang?',fn:()=>setCart(cart.filter((x:CartItem)=>x.key!==i.key))})}><Icon n="trash"/></button></td>
    </tr>})}</tbody>
   </table></div>
   <div className="cart-subtotal"><span>• Subtotal:</span><b>{rp(total)}</b></div>
  </div>
  <aside className="panel summary cart-summary">
   <h2><Icon n="card"/>Ringkasan Pesanan</h2>
   <h3 className="summary-label"><Icon n="store"/>Pilih Cabang Toko</h3>
   <div className={'branch-choices'+(branches.length===1?' single':'')}>{branches.map(b=>
    <button key={b.name} type="button" aria-pressed={branch===b.name} className={branch===b.name?'active':''} onClick={()=>setBranch(b.name)}>
     <b>{b.name}</b><small>{b.addr}</small></button>)}</div>
   <h3 className="summary-label"><Icon n="truck"/>Pilihan Pengiriman</h3>
   <div className="ship-choices">
    <button type="button" aria-pressed={method==='Ambil di Toko'} className={method==='Ambil di Toko'?'active':''} onClick={()=>setMethod('Ambil di Toko')}>
     <span className="ship-icon"><Icon n="store"/></span><span><b>Ambil di Toko</b><small>Gratis</small></span></button>
    <button type="button" aria-pressed={method==='Antar ke Alamat'} className={method==='Antar ke Alamat'?'active':''} onClick={()=>setMethod('Antar ke Alamat')}>
     <span className="ship-icon"><Icon n="truck"/></span><span><b>Antar Ke Alamat</b><small>Pilih Kurir</small></span></button>
   </div>
   {method==='Antar ke Alamat'&&<label className="courier-field">Kurir<select value={courier} onChange={e=>setCourier(e.target.value)}>
    {['JNE Reguler','J&T Express','SiCepat','AnterAja','Grab Instan','GoSend Instan','Kargo'].map(c=><option key={c}>{c}</option>)}</select></label>}
   <label className="voucher-field">Kode promo / voucher<div className="inline-field"><input value={voucher} onChange={e=>setVoucher(e.target.value)} placeholder="KITA10"/><button className="btn outline" onClick={apply}>Pakai</button></div></label>
   {msg&&<p className="muted voucher-msg">{msg}</p>}
   <div className="summary-lines">
    <div className="row"><span>Subtotal ({cart.length} item)</span><b>{rp(total)}</b></div>
    {discount>0&&<div className="row"><span>Diskon voucher</span><b className="red">-{rp(discount)}</b></div>}
    <div className="row"><span>Biaya Pengiriman</span><b>{shipping?rp(shipping):'Gratis'}</b></div>
    <div className="row total"><span>Total</span><b>{rp(total-discount+shipping)}</b></div>
   </div>
   <div className="cart-actions">
    <button className="btn outline" onClick={()=>navigate('kategorigrid')}>← Lanjut Belanja</button>
    <button className="btn primary" onClick={()=>setModal('tas')}><Icon n="card"/>Checkout</button>
   </div>
  </aside>
  {modal==='tas'&&<div className="overlay checkout-overlay" onClick={()=>setModal('')}>
   <div className="dialog tas-modal" role="dialog" aria-modal="true" aria-labelledby="tas-title" onClick={e=>e.stopPropagation()}>
    <div className="tas-head"><span className="tas-head-icon"><Icon n="leaf"/></span><h2 id="tas-title">Bawa Tas Sendiri, Yuk!</h2></div>
    <div className="tas-body">
     <p className="tas-lead"><b>#GoGreen</b> — bawa tas sendiri. Kurangi plastik &amp; bantu kami menyesuaikan biaya kemasan/plastik yang terus meningkat.</p>
     <p>Perlu kemasan? <b>Kemasan / Kantong Plastik</b> · <b>Rp 1.500</b>/pesanan</p>
     <div className="tas-info ship"><Icon n="truck"/><p><b>Pengiriman ke alamat:</b> Untuk menjaga kondisi produk selama perjalanan, pesanan pengiriman <b>memerlukan kemasan</b> sebagai perlindungan standar.</p></div>
     <div className="tas-info pickup"><Icon n="store"/><p><b>Pengambilan di toko:</b> Anda dapat membawa tas sendiri atau memilih tanpa kemasan. Tanpa kemasan, risiko lekukan atau kerusakan ringan dapat meningkat—tergantung jenis produk. Silakan sesuaikan dengan kebutuhan Anda.</p></div>
     <small className="tas-note">Tombol “Tanpa Kemasan” berlaku untuk pesanan pengambilan di toko.</small>
     <div className="tas-actions">
      <button className="btn primary" onClick={()=>choosePack(true)}><Icon n="bag"/>Oke, Tambah Kemasan</button>
      <button className="btn tas-skip" disabled={method!=='Ambil di Toko'} title={method!=='Ambil di Toko'?'Pengiriman ke alamat memerlukan kemasan':undefined} onClick={()=>choosePack(false)}>Tanpa Kemasan</button>
     </div>
    </div>
   </div></div>}
  {modal==='tips'&&<div className="overlay checkout-overlay" onClick={()=>setModal('')}>
   <div className="dialog tips-modal" role="dialog" aria-modal="true" aria-labelledby="tips-title" onClick={e=>e.stopPropagation()}>
    <div className="tips-head"><span className="tas-head-icon"><Icon n="bulb"/></span><h2 id="tips-title">Tips Checkout &amp; Pembayaran</h2>
     <button className="tips-x" aria-label="Tutup tips checkout" onClick={()=>setModal('')}><Icon n="x"/></button></div>
    <div className="tips-scroll">{TIPS.map(([icon,title,desc],idx)=>
     <article key={title} className={'tip-card'+(idx===4?' important':'')} style={{'--d':(idx*90)+'ms'} as React.CSSProperties}>
      <span className="tip-icon"><Icon n={icon}/></span>
      <div><h3>{title}</h3><p>{idx===2?<>{'Pilih antara '}<b className="tip-accent">Ambil di Toko</b>{' (gratis) atau '}<b className="tip-accent">Antar ke Alamat</b>{' (pilih kurir).'}</>
       :idx===4?<><b className="tip-accent">Penting:</b>{' Pastikan Anda memilih metode pembayaran terlebih dahulu, kemudian bayar sesuai nominal yang muncul di layar pembayaran karena kami sudah menggunakan sistem '}<b>pembayaran verifikasi otomatis.</b></>
       :desc}</p></div>
     </article>)}</div>
    <div className="tips-foot">
     <label className="check tips-hide"><input type="checkbox" checked={hideTips} onChange={e=>setHideTips(e.target.checked)}/>Jangan tampilkan lagi</label>
     <button className="btn primary" onClick={finishTips}><Icon n="check"/>Mengerti</button>
    </div>
   </div></div>}
 </section>}

function DummyQr({seed}:{seed:string}){
 const size=29;let h=2166136261;for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 const rand=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%1000)/1000};
 const finder=(x:number,y:number)=>x<8&&y<8||x>=size-8&&y<8||x<8&&y>=size-8;
 const finderOn=(x:number,y:number)=>{const lx=x>=size-8?x-(size-7):x;const ly=y>=size-8?y-(size-7):y;return lx===0||lx===6||ly===0||ly===6||(lx>=2&&lx<=4&&ly>=2&&ly<=4)};
 const cells=[];for(let y=0;y<size;y++)for(let x=0;x<size;x++){const center=x>=12&&x<=16&&y>=12&&y<=16;const on=!center&&(finder(x,y)?finderOn(x,y):rand()>.52);if(on)cells.push(<rect key={x+'-'+y} x={x} y={y} width="1.02" height="1.02" rx=".12"/>)}
 return <svg className="dummy-qr" viewBox="0 0 29 29" role="img" aria-label="Kode QRIS dummy, bukan kode pembayaran asli">{cells}<rect x="11.7" y="11.7" width="5.6" height="5.6" rx="1.25" fill="#fff"/><rect x="12.25" y="12.25" width="4.5" height="4.5" rx="1" fill="#00dc33"/><text x="14.5" y="15.85" textAnchor="middle" fontSize="3.4" fontWeight="800" fill="#fff" fontFamily="Poppins, sans-serif">Z</text></svg>}
function Confetti(){return <div className="confetti" aria-hidden="true">{Array.from({length:38}).map((_,i)=><i key={i} style={{'--x':((i*37)%190-95)+'px','--y':(-35-((i*29)%115))+'px','--r':((i*47)%260-130)+'deg','--d':((i%9)*35)+'ms','--c':['#00dc33','#00a8e8','#ffc107','#ff7a59','#7c5cff'][i%5]} as React.CSSProperties}/>)}</div>}
function OrderTimeline({order}:{order:Order}){
 const flow=flowFor(order);const idx=statusIndex(order);const pct=flow.length>1?(idx/(flow.length-1))*100:100;
 return <div className="order-progress">
  <div className="order-timeline" aria-label={'Status pesanan '+order.status}>
   <span className="timeline-track"/><span className="timeline-fill" style={{width:'calc('+(pct*.84)+'% )'}}/>
   {flow.map((status,j)=><div key={status} className={'timeline-step '+(j<idx?'done':j===idx?'active':'')} style={{'--d':(j*90)+'ms'} as React.CSSProperties}>
    <span className="timeline-icon"><Icon n={j<idx?'check':statusIcon(status)}/></span><small>{status}</small>
   </div>)}
  </div>
  {order.status==='Pengiriman'&&<div className="courier-track" aria-hidden="true"><span className="courier-road"/><span className="courier-dot d1"/><span className="courier-dot d2"/><span className="courier-dot d3"/><span className="courier-truck"><Icon n="truck"/></span><b>{order.method}</b></div>}
  {order.status==='Siap Diambil'&&<div className="pickup-track"><span><Icon n="store"/></span><b>Siap di cabang {order.branch}</b><small>Tunjukkan nomor pesanan {order.id} saat pengambilan.</small></div>}
 </div>}
function PaymentDemo({order,navigate,payDemoOrder,refreshQris}:any){
 const [now,setNow]=useState(Date.now());const [verifying,setVerifying]=useState(false);const [justPaid,setJustPaid]=useState(false);
 useEffect(()=>{const id=window.setInterval(()=>setNow(Date.now()),100);return()=>window.clearInterval(id)},[]);
 if(!order)return <section className="container narrow"><div className="empty payment-empty"><h2>Pesanan tidak ditemukan</h2><p>Link pembayaran demo ini sudah tidak tersedia di perangkat ini.</p><button className="btn primary" onClick={()=>navigate('profile?tab=pesanan')}>Lihat Pesanan Saya</button></div></section>;
 const waiting=order.status==='Menunggu Pembayaran';const remaining=Math.max(0,(order.expiresAt||now)-now);const expired=waiting&&remaining<=0;
 const mm=String(Math.floor(remaining/60000)).padStart(2,'0');const ss=String(Math.floor(remaining%60000/1000)).padStart(2,'0');
 const nextIn=order.nextAt?Math.max(0,order.nextAt-now):0;const nextPct=order.nextAt?Math.min(100,Math.max(0,(1-nextIn/5000)*100)):100;
 const pay=()=>{if(verifying||expired)return;setVerifying(true);window.setTimeout(()=>{payDemoOrder(order.id);setVerifying(false);setJustPaid(true)},950)};
 return <section className="container payment-layout">
  <div className="payment-main panel">
   <div className="demo-ribbon"><Icon n="alert"/><span><b>DEMO / DUMMY</b><small>Bukan pembayaran asli. QR ini tidak bisa dipakai membayar.</small></span></div>
   {waiting?<>
    <div className="payment-head stagger-in"><span className="qris-badge">QRIS</span><div><h2>Bayar dengan QRIS Demo</h2><p>Nominal sudah terkunci untuk pesanan <b>{order.id}</b>.</p></div></div>
    <div className={'qr-stage'+(expired?' expired':'')}>
     <div className="qr-card"><div className="qr-merchant"><span>C</span><div><b>CODEKITA DEMO</b><small>Merchant contoh · {order.city}</small></div></div>
      <div className="qr-wrap"><DummyQr seed={order.id+'-'+order.total+'-'+(order.expiresAt||0)}/>{!expired&&<span className="qr-scanline"/>}{expired&&<span className="qr-expired">Kedaluwarsa</span>}</div>
      <div className="qr-amount"><small>Nominal terkunci</small><strong>{rp(order.total)}</strong><span>Scan contoh, lalu tekan tombol simulasi di bawah.</span></div>
     </div>
    </div>
    <div className={'countdown-pill'+(remaining<60000?' urgent':'')}><Icon n="clock"/><span>{expired?'QRIS demo kedaluwarsa':'Selesaikan dalam'} <b>{mm}:{ss}</b></span></div>
    <ol className="pay-steps">{['Buka aplikasi bank/e-wallet (simulasi)','Pindai QRIS dummy di atas','Nominal tampil otomatis '+rp(order.total),'Tekan Saya Sudah Bayar'].map((t,i)=><li key={t} style={{'--d':(i*90)+'ms'} as React.CSSProperties}><span>{i+1}</span>{t}</li>)}</ol>
    {expired?<button className="btn primary full big pay-button" onClick={()=>refreshQris(order.id)}>Buat QRIS Demo Baru</button>
    :<button className="btn primary full big pay-button" disabled={verifying} onClick={pay}>{verifying?<><span className="pay-spinner"/>Memverifikasi pembayaran demo…</>:<><Icon n="check"/>Saya Sudah Bayar (Simulasi)</>}</button>}
    <button className="btn outline full" onClick={()=>navigate('profile?tab=pesanan')}>Lihat Pesanan Saya</button>
   </>:<>
    <div className="payment-success">{justPaid&&<Confetti/>}
     <span className="success-check"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span>
     <small className="success-kicker">Pembayaran demo diterima</small>
     <h2 key={order.status} className="status-slide">{order.status}</h2>
     <p key={order.status+'-text'} className="status-slide delay">{statusText(order)}</p>
     {order.resi&&<div className="resi-pill"><Icon n="truck"/>Resi demo <b>{order.resi}</b></div>}
    </div>
    <OrderTimeline order={order}/>
    {order.nextAt&&order.status!=='Selesai'&&<div className="next-status"><div><span>Status berikutnya otomatis</span><b>{Math.ceil(nextIn/1000)} detik</b></div><span className="next-bar"><i style={{width:nextPct+'%'}}/></span><small>Simulasi berjalan tiap 5 detik, tetap lanjut walau pindah halaman.</small></div>}
    {order.status==='Selesai'&&<div className="demo-finished"><Icon n="star"/><span><b>Transaksi demo selesai</b><small>Pesanan tersimpan di profil dan siap diulas.</small></span></div>}
    <div className="payment-actions"><button className="btn primary" onClick={()=>navigate('profile?tab=pesanan')}>Lihat Pesanan Saya</button><button className="btn outline" onClick={()=>navigate('kategorigrid')}>Belanja Lagi</button></div>
   </>}
  </div>
  <aside className="panel summary payment-summary">
   <div className="summary-demo-label">Ringkasan Demo</div><h2>Pesanan {order.id}</h2>
   <p className="muted">{order.date} · {order.customer}</p>
   {order.items.map((i:CartItem,idx:number)=><div className="row payment-item" key={i.key} style={{'--d':(idx*80)+'ms'} as React.CSSProperties}><span>{i.name} × {i.qty}<small>{[i.material,i.size,i.side,i.finishing].filter(Boolean).join(' · ')}</small></span><b>{rp(i.qty*i.unitPrice)}</b></div>)}
   <div className="row"><span>Subtotal</span><b>{rp(order.subtotal)}</b></div>
   {!!order.discount&&<div className="row"><span>Diskon voucher</span><b className="red">-{rp(order.discount)}</b></div>}
   <div className="row"><span>{isPickupOrder(order)?'Pengambilan':'Ongkos kirim'}</span><b>{order.shipping?rp(order.shipping):'Gratis'}</b></div>
   <div className="row total"><span>Total terkunci</span><b>{rp(order.total)}</b></div>
   <div className="fulfillment-card"><span><Icon n={isPickupOrder(order)?'store':'truck'}/></span><div><b>{isPickupOrder(order)?'Ambil di cabang '+order.branch:order.method}</b><small>{isPickupOrder(order)?order.city:(order.address||order.city)}</small></div></div>
   <div className="payment-status-mini"><span>Status saat ini</span><b key={order.status} className="status-slide">{order.status}</b></div>
  </aside>
 </section>}

function Checkout({route,cart,total,city,user,addresses,setAddresses,requireAuth,navigate,done}:any){
 const q=route?.query||new URLSearchParams(location.hash.split('?')[1]||'');
 const discount=Number(q.get('discount')||0);
 const qBranch=q.get('branch')||'';const qMethod=q.get('method')==='Antar ke Alamat'?'Kirim':'Ambil di Toko';
 const [f,setF]=useState({name:user||'',phone:'',address:'',method:qMethod,branch:BRANCHES[city].some(b=>b.name===qBranch)?qBranch:BRANCHES[city][0].name,courier:q.get('courier')||'JNE Reguler',payment:'QRIS Demo'});
 const shipping=f.method==='Ambil di Toko'?0:f.courier.includes('Instan')?25000:f.courier.includes('Kargo')?45000:15000;const set=(k:string,v:string)=>setF({...f,[k]:v});
 if(!cart.length)return <section className="container narrow"><div className="empty">Keranjang kosong, checkout belum bisa dilanjutkan.<button className="btn primary" onClick={()=>navigate('kategorigrid')}>Lihat Produk</button></div></section>;
 const submit=()=>requireAuth(()=>{if(!f.name||!f.phone||(f.method!=='Ambil di Toko'&&!f.address)){alert('Lengkapi nama, nomor WhatsApp, dan alamat pengiriman.');return}
  const now=Date.now();done({id:'ZP-'+now.toString().slice(-7),date:new Date(now).toLocaleString('id-ID'),customer:f.name,phone:f.phone,city,method:f.method==='Ambil di Toko'?'Ambil di cabang':f.courier,branch:f.branch,payment:f.payment,items:cart,subtotal:total,discount,shipping,total:total-discount+shipping,status:STATUSES[0],proof:'',address:f.address,demo:true,expiresAt:now+15*60*1000,history:[{status:STATUSES[0],at:now}]})});
 return <section className="container checkout-layout"><div className="panel"><h2>Data Pemesan</h2><div className="two-fields"><label>Nama Lengkap<input value={f.name} onChange={e=>set('name',e.target.value)}/></label><label>No Telpon / WA<input value={f.phone} onChange={e=>set('phone',e.target.value)} placeholder="08xxxxxxxxxx"/></label></div>
 <h2>Pengiriman</h2><div className="choice-row">{['Ambil di Toko','Kirim'].map(m=><button key={m} className={f.method===m?'active':''} onClick={()=>set('method',m)}>{m}</button>)}</div>
 {f.method==='Ambil di Toko'?<label>Pilih Cabang {city}<select value={f.branch} onChange={e=>set('branch',e.target.value)}>{BRANCHES[city].map(b=><option key={b.name} value={b.name}>{b.name} — {b.addr}</option>)}</select></label>
 :<><label>Buku Alamat<select onChange={e=>{const a=addresses.find((x:any)=>x.id===e.target.value);if(a)set('address',a.text)}}><option value="">Pilih alamat tersimpan</option>{addresses.map((a:any)=><option key={a.id} value={a.id}>{a.label} — {a.text}</option>)}</select></label>
 <label>Alamat Pengiriman<textarea value={f.address} onChange={e=>set('address',e.target.value)} placeholder="Jalan, kecamatan, kota, kode pos"/></label>
 <button className="text-link" onClick={()=>{if(f.address)setAddresses([...addresses,{id:Date.now()+'',label:'Alamat '+(addresses.length+1),text:f.address,main:addresses.length===0}])}}>Simpan ke buku alamat</button>
 <label>Kurir<select value={f.courier} onChange={e=>set('courier',e.target.value)}>{['JNE Reguler','J&T Express','SiCepat','AnterAja','Grab Instan','GoSend Instan','Kargo'].map(c=><option key={c}>{c}</option>)}</select></label></>}
 <h2>Pembayaran</h2><div className="qris-choice active"><span className="qris-badge">QRIS</span><span><b>QRIS Demo · Nominal Terkunci</b><small>Setelah pesanan dibuat, QR dummy tampil dengan countdown 15 menit.</small></span><em>DEMO</em></div>
 <p className="muted">Ini simulasi untuk sample customer, bukan pembayaran asli. Tekan “Saya Sudah Bayar” di halaman QRIS, lalu status berjalan otomatis tiap 5 detik sampai selesai.</p></div>
 <aside className="panel summary"><h2>Ringkasan Pesanan</h2>{cart.map((i:CartItem)=><div className="row" key={i.key}><span>{i.name} × {i.qty}</span><b>{rp(i.qty*i.unitPrice)}</b></div>)}
 <div className="row"><span>Sub total</span><b>{rp(total)}</b></div>{discount>0&&<div className="row"><span>Diskon voucher</span><b className="red">-{rp(discount)}</b></div>}
 <div className="row"><span>Ongkos kirim</span><b>{shipping?rp(shipping):'Gratis'}</b></div><div className="row total"><span>Total</span><b>{rp(total-discount+shipping)}</b></div>
 <button className="btn primary full big" onClick={submit}>Buat Pesanan &amp; Tampilkan QRIS Demo</button><button className="btn outline full" onClick={()=>navigate('keranjang')}>Kembali ke Keranjang</button></aside></section>}
function Profile({route,user,orders,setOrders,deleteOrder,addresses,setAddresses,messages,setMessages,reviews,setReviews,notifications,notifRead,setNotifRead,navigate,setConfirm,say,requireAuth,session,onSession}:any){
 const [tab,setTab]=useState(route.query.get('tab')||'pesanan');const [status,setStatus]=useState('Semua');const [addr,setAddr]=useState({label:'',text:''});const [pass,setPass]=useState({old:'',next:'',confirm:''});
 const [reviewForm,setReviewForm]=useState<any>({rating:5,text:'',photo:''});
 const [passBusy,setPassBusy]=useState(false);const [passErr,setPassErr]=useState('');const [mailBusy,setMailBusy]=useState(false);const [mailSent,setMailSent]=useState(false);const [providerChecked,setProviderChecked]=useState(false);
 const providers=authProviders(session?.user);const googleOnly=providers.includes('google')&&!providers.includes('email');
 const providerUnknown=Boolean(session?.access_token&&providers.length===0);
 useEffect(()=>{if(!providerUnknown){setProviderChecked(true);return}let live=true;
  (async()=>{try{const u=await sbUser(session.access_token);if(live&&u)onSession?.({...session,user:u})}catch{}finally{if(live)setProviderChecked(true)}})();
  return()=>{live=false}},[providerUnknown,session?.access_token]);
 const sendCreatePassword=async()=>{const email=session?.user?.email;setPassErr('');
  if(!email){setPassErr('Email akun tidak ditemukan. Keluar lalu masuk lagi dengan Google, kemudian coba lagi.');return}
  if(!supabaseEnabled){setPassErr('Login Google belum aktif di demo ini.');return}
  setMailBusy(true);try{await sbResetPassword(email);setMailSent(true);say('Link buat password dikirim ke '+email)}catch(e:any){setPassErr(e.message||'Gagal mengirim link, coba lagi ya')}finally{setMailBusy(false)}};
 const changePassword=async()=>{setPassErr('');
  if(pass.next.length<6){setPassErr('Password baru minimal 6 karakter.');return}
  if(pass.next!==pass.confirm){setPassErr('Konfirmasi password baru harus sama.');return}
  if(!supabaseEnabled||!session?.user?.email){setPass({old:'',next:'',confirm:''});say('Password berhasil diubah');return}
  setPassBusy(true);try{const fresh=await sbAuth('login',session.user.email,pass.old);
   await sbUpdatePassword(pass.next,fresh.access_token);
   let u=fresh.user;try{u=await sbUser(fresh.access_token)}catch{}
   onSession?.({...fresh,user:u});setPass({old:'',next:'',confirm:''});say('Password berhasil diubah');
  }catch(e:any){setPassErr(/invalid login|invalid credentials/i.test(e.message||'')?'Password saat ini salah.':(e.message||'Gagal mengubah password, coba lagi ya'))}finally{setPassBusy(false)}};
 if(!user)return <section className="container narrow"><div className="empty">Anda belum login.<button className="btn primary" onClick={()=>requireAuth(()=>{})}>Login / Daftar</button></div></section>;
 const cleanOrders=normalizeOrders(orders);const shown=cleanOrders.filter((o:Order)=>status==='Semua'||o.status===status);
 return <section className="container profile-layout"><aside className="profile-menu"><div className="avatar big-avatar">{user[0]}</div><b>{user}</b>{[['pesanan','Pesanan'],['alamat','Alamat'],['password',googleOnly||providerUnknown?'Buat Password':'Ubah Password'],['chat','Chat'],['ulasan','Ulasan'],['notifikasi','Notifikasi']].map(([k,l])=><button key={k} className={tab===k?'active':''} onClick={()=>setTab(k)}>{l}</button>)}</aside>
 <div className="panel profile-panel">
 {tab==='pesanan'&&<><h2>Pesanan Saya</h2><div className="mini-tabs wrap-tabs">{['Semua',...ALL_STATUSES].map(s=><button key={s} className={status===s?'active':''} onClick={()=>setStatus(s)}>{s} ({s==='Semua'?cleanOrders.length:cleanOrders.filter((o:Order)=>o.status===s).length})</button>)}</div>
 {shown.length?shown.map((o:Order)=><article className="order-card" key={o.id}><div className="row"><b>{o.id}{o.demo&&<em className="demo-badge">DEMO</em>}</b><span key={o.status} className="status status-slide">{o.status}</span></div><p className="muted">{o.date} · {o.city} · {o.method} · {o.payment}</p>
 {o.items.map(i=><div className="row" key={i.key}><span>{i.name} × {i.qty}<small>{i.material} · {i.finishing}</small></span><b>{rp(i.qty*i.unitPrice)}</b></div>)}
 <div className="row total"><span>Total</span><b>{rp(o.total)}</b></div><OrderTimeline order={o}/>{o.demo&&o.nextAt&&<div className="profile-next"><span className="next-pulse"/>Status demo berikutnya otomatis dalam ±5 detik</div>}
 {o.resi&&<p>Lacak resi demo: <b>{o.resi}</b></p>}<div className="actions">{o.status==='Menunggu Pembayaran'?<button className="btn primary" onClick={()=>navigate('pembayaran/'+o.id)}>Lanjut Bayar QRIS Demo</button>:o.demo&&o.status!=='Selesai'&&<button className="btn primary" onClick={()=>navigate('pembayaran/'+o.id)}>Lihat Simulasi Status</button>}{!o.demo&&o.status!=='Menunggu Pembayaran'&&<label className="btn outline file-btn">{o.proof||'Upload Bukti Pembayaran'}<input type="file" hidden onChange={e=>{setOrders(orders.map((x:Order)=>x.id===o.id?{...x,proof:e.target.files?.[0]?.name||''}:x));say('Bukti pembayaran tersimpan')}}/></label>}
 <button className="btn outline" onClick={()=>say('Invoice PDF disiapkan dari data pesanan '+o.id)}>Invoice PDF</button>
 <button className="btn danger sm" onClick={()=>setConfirm({msg:'Hapus permanen pesanan '+o.id+'? Pesanan akan dihapus dari perangkat ini dan Supabase bila ada, lalu tidak akan muncul lagi setelah refresh. Tindakan ini tidak bisa dibatalkan.',confirmLabel:'Hapus Permanen',danger:true,fn:()=>deleteOrder(o)})}>Hapus Permanen</button></div></article>):<div className="empty">Belum ada pesanan pada status ini.</div>}</>}
 {tab==='alamat'&&<><h2>Buku Alamat</h2>{addresses.map((a:any)=><div className="row address-row" key={a.id}><span><b>{a.label}</b>{a.main&&<em>Utama</em>}<small>{a.text}</small></span><span><button className="btn outline sm" onClick={()=>setAddresses(addresses.map((x:any)=>({...x,main:x.id===a.id})))}>Jadikan Utama</button><button className="btn danger sm" onClick={()=>setConfirm({msg:'Hapus alamat '+a.label+'?',fn:()=>setAddresses(addresses.filter((x:any)=>x.id!==a.id))})}>Hapus</button></span></div>)}
 <div className="two-fields"><label>Label alamat<input value={addr.label} onChange={e=>setAddr({...addr,label:e.target.value})} placeholder="Rumah / Kantor"/></label><label>Alamat lengkap<input value={addr.text} onChange={e=>setAddr({...addr,text:e.target.value})}/></label></div>
 <button className="btn primary" onClick={()=>{if(addr.label&&addr.text){setAddresses([...addresses,{...addr,id:Date.now()+'',main:addresses.length===0}]);setAddr({label:'',text:''});say('Alamat tersimpan')}}}>Tambah Alamat</button></>}
 {tab==='password'&&(providerUnknown&&!providerChecked
  ?<><h2>Password</h2><p className="muted">Mengecek cara login akunmu...</p></>
  :googleOnly||providerUnknown
  ?<><h2>Buat Password</h2>
   <div className="password-provider-card"><span className="password-provider-icon"><GoogleG/></span><div><b>Kamu masuk dengan Google</b><p>Akun ini belum punya password Codekita, jadi kolom password saat ini tidak perlu diisi. Kami kirim link aman ke <b>{session?.user?.email||'email akunmu'}</b> untuk membuat password. Setelah itu kamu bisa masuk pakai Google atau email + password.</p></div></div>
   {mailSent&&<p className="password-mail-sent" role="status"><Icon n="check"/> Link sudah dikirim. Buka emailmu, klik linknya, lalu buat password baru. Link berlaku terbatas, cek juga folder Spam/Promosi.</p>}
   {passErr&&<p className="error auth-error" role="alert">{passErr}</p>}
   <button className="btn primary" disabled={mailBusy} onClick={sendCreatePassword}>{mailBusy?'Mengirim link...':mailSent?'Kirim Ulang Link Buat Password':'Kirim Link Buat Password'}</button></>
  :<><h2>Ubah Password</h2>
   {providers.includes('google')&&<p className="muted">Akunmu terhubung ke Google dan sudah punya password email. Form ini untuk mengganti password emailmu.</p>}
   <label>Password saat ini<input type="password" autoComplete="current-password" value={pass.old} onChange={e=>setPass({...pass,old:e.target.value})}/></label>
   <label>Password baru<input type="password" autoComplete="new-password" value={pass.next} onChange={e=>setPass({...pass,next:e.target.value})} placeholder="Minimal 6 karakter"/></label>
   <label>Konfirmasi password baru<input type="password" autoComplete="new-password" value={pass.confirm} onChange={e=>setPass({...pass,confirm:e.target.value})}/></label>
   {passErr&&<p className="error auth-error" role="alert">{passErr}</p>}
   <button className="btn primary" disabled={passBusy} onClick={changePassword}>{passBusy?'Menyimpan...':'Simpan Password'}</button></>)}
 {tab==='chat'&&<><h2>Chat</h2><ChatMessages messages={messages} setMessages={setMessages} from="customer"/></>}
 {tab==='notifikasi'&&<><h2>Notifikasi</h2>{notifications.map((n:any)=><button className="notif-list" key={n.id} onClick={()=>{setNotifRead([...new Set([...notifRead,n.id])]);navigate(n.route)}}><b>{n.title}</b><span>{n.text}</span>{!notifRead.includes(n.id)&&<em>Baru</em>}</button>)}</>}
 {tab==='ulasan'&&<><h2>Ulasan</h2><p className="muted">Ulasan hanya untuk pesanan selesai dan tampil setelah moderasi admin.</p>
 {cleanOrders.filter((o:Order)=>o.status==='Selesai').flatMap((o:Order)=>o.items).map((i:CartItem)=><div className="panel review-form" key={i.key}><b>{i.name}</b><label>Rating<select value={reviewForm.rating} onChange={e=>setReviewForm({...reviewForm,rating:+e.target.value})}>{[5,4,3,2,1].map(s=><option key={s} value={s}>{s} bintang</option>)}</select></label>
 <label>Ulasan<textarea value={reviewForm.text} onChange={e=>setReviewForm({...reviewForm,text:e.target.value})}/></label><label>Foto<input type="file" accept="image/*" onChange={e=>setReviewForm({...reviewForm,photo:e.target.files?.[0]?.name||''})}/></label>
 <button className="btn primary" onClick={()=>{setReviews([{id:Date.now()+'',productId:i.productId,name:user,...reviewForm,status:'pending',date:'Baru saja'},...reviews]);say('Ulasan terkirim, menunggu moderasi')}}>Kirim Ulasan</button></div>)}
 {!cleanOrders.some((o:Order)=>o.status==='Selesai')&&<div className="empty">Belum ada pesanan selesai yang bisa diulas.</div>}
 {reviews.filter((r:any)=>r.name===user).map((r:any)=><div className="row" key={r.id}><span>{r.text||'Ulasan tanpa teks'}<small>Status moderasi: {r.status}</small></span><b>{r.rating} ★</b></div>)}</>}
 </div></section>}
function SetPassword({recovery,error,navigate,say,requireAuth,done}:any){
 const [pass,setPass]=useState('');const [confirm,setConfirm]=useState('');const [show,setShow]=useState(false);const [busy,setBusy]=useState(false);const [err,setErr]=useState('');
 const email=recovery?.user?.email||'';
 const submit=async()=>{setErr('');
  if(pass.length<6){setErr('Password baru minimal 6 karakter.');return}
  if(pass!==confirm){setErr('Konfirmasi password harus sama.');return}
  setBusy(true);try{await sbUpdatePassword(pass,recovery.access_token);
   let u=recovery.user;try{u=await sbUser(recovery.access_token)}catch{}
   const ses={...recovery,user:u};const n=u?.user_metadata?.full_name||u?.user_metadata?.name||u?.email?.split('@')[0]||'Pengguna';
   say('Password berhasil dibuat. Sekarang kamu bisa masuk pakai email + password atau Google.');done(ses,n);
  }catch(e:any){setErr(/expired|invalid|jwt|token/i.test(e.message||'')?'Link ini sudah kedaluwarsa atau tidak valid. Minta link baru dari Akun Saya → Buat Password.':(e.message||'Gagal membuat password, coba lagi ya'))}finally{setBusy(false)}};
 if(error||!recovery?.access_token)return <section className="container narrow set-password-wrap"><div className="panel set-password-card">
  <span className="set-password-icon"><Icon n="x"/></span><h2>Link Buat Password Tidak Valid</h2>
  <p className="muted">{error?'Link dari email sudah kedaluwarsa atau sudah pernah dipakai.':'Halaman ini dibuka dari link yang kami kirim ke emailmu.'} Masuk dengan Google, buka Akun Saya → Buat Password, lalu minta link baru.</p>
  <div className="actions set-password-actions"><button className="btn outline" onClick={()=>navigate('profile?tab=password')}>Ke Akun Saya</button>
  <button className="btn primary" onClick={()=>requireAuth(()=>navigate('profile?tab=password'))}>Masuk dengan Google</button></div></div></section>;
 return <section className="container narrow set-password-wrap"><div className="panel set-password-card">
  <span className="set-password-icon"><Icon n="check"/></span><h2>Buat Password Baru</h2>
  <p className="muted">Buat password untuk {email?<b>{email}</b>:'akun Codekita kamu'}. Setelah disimpan, kamu bisa masuk pakai email + password, dan login Google tetap bisa dipakai.</p>
  <label>Password baru<span className="pass-wrap"><input type={show?'text':'password'} autoComplete="new-password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Minimal 6 karakter"/><button type="button" className="pass-toggle" onClick={()=>setShow(!show)}>{show?'Sembunyikan':'Lihat'}</button></span></label>
  <label>Konfirmasi password baru<input type={show?'text':'password'} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()}/></label>
  {err&&<p className="error auth-error" role="alert">{err}</p>}
  <button className="btn primary full big" disabled={busy} onClick={submit}>{busy?'Menyimpan password...':'Simpan Password'}</button>
 </div></section>}
function ChatMessages({messages,setMessages,from}:any){const [text,setText]=useState('');const send=()=>{if(!text.trim())return;setMessages([...messages,{from,text,time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),read:true}]);setText('');
 if(from==='customer')setTimeout(()=>setMessages((ms:any[])=>[...ms,{from:'admin',text:'Terima kasih, pesan diterima. Admin akan membalas sesuai jam layanan.',time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),read:false}]),700)};
 return <div className="chat-box"><div className="chat-messages">{messages.map((m:any,i:number)=><div key={i} className={'bubble '+(m.from===from?'mine':'theirs')}>{m.image&&<div className="chat-image">Gambar: {m.image}</div>}{m.text}<small>{m.time}</small></div>)}</div>
 <div className="chat-input"><label className="attach">＋<input type="file" accept="image/*" hidden onChange={e=>{const n=e.target.files?.[0]?.name;if(n)setMessages([...messages,{from,text:'',image:n,time:'baru',read:true}])}}/></label><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Tulis pesan..."/><button className="btn primary" onClick={send}>Kirim</button></div></div>}
function ChatPanel({messages,setMessages,close,closing,user,requireAuth}:any){return <div className={'chat-panel header-panel'+(closing?' closing':'')} role="dialog" aria-label="Chat Codekita"><div className="chat-head"><span className="chat-avatar" aria-hidden="true"><LogoMark/></span><div><b>Chat Codekita</b><small>Online sesuai jam layanan</small></div><button aria-label="Tutup chat" onClick={close}><Icon n="x"/></button></div>
 {user?<ChatMessages messages={messages} setMessages={setMessages} from="customer"/>:<div className="empty">Masuk dulu untuk chat dengan admin.<button className="btn primary" onClick={()=>requireAuth(()=>{})}>Masuk / Daftar</button></div>}</div>}
function GoogleG(){return <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.6 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>}
function Auth({mode,close,switchMode,done,say}:any){const [f,setF]=useState({name:'',phone:'',email:'',pass:'',agree:false});const [err,setErr]=useState('');const [busy,setBusy]=useState(false);const [gBusy,setGBusy]=useState(false);const [forgot,setForgot]=useState(false);const [showPass,setShowPass]=useState(false);
 const submit=async()=>{setErr('');
  if(forgot){if(!/^\S+@\S+\.\S+$/.test(f.email)){setErr('Masukkan email yang valid untuk menerima link reset.');return}
   setBusy(true);try{if(supabaseEnabled)await sbResetPassword(f.email);say('Link reset password dikirim ke '+f.email+', berlaku 1 jam');close()}catch(e:any){setErr(e.message)}finally{setBusy(false)}return}
  if(mode==='daftar'&&(!f.name||!f.phone||!f.agree)){setErr('Lengkapi nama, No Telpon/WA, dan persetujuan S&K.');return}
  if(!/^\S+@\S+\.\S+$/.test(f.email)||f.pass.length<6){setErr('Email harus valid dan password minimal 6 karakter.');return}
  if(!supabaseEnabled){done(f.name||f.email.split('@')[0]);return}
  setBusy(true);try{const ses=await sbAuth(mode,f.email,f.pass,f.name);done(f.name||ses.user.user_metadata?.full_name||f.email.split('@')[0],ses)}catch(e:any){setErr(e.message)}finally{setBusy(false)}};
 const google=async()=>{setErr('');if(!supabaseEnabled){setErr('Login Google belum aktif di demo ini.');return}
  setGBusy(true);const on=await sbGoogleEnabled();if(!on){setGBusy(false);setErr('Login Google belum aktif. Aktifkan provider Google di Supabase Auth → Providers, lalu coba lagi.');return}
  window.location.href=sbGoogleUrl()};
 const title=forgot?'Lupa Password':mode==='login'?'Selamat Datang':'Buat Akun';
 const sub=forgot?'Masukkan email akunmu, kami kirim link untuk membuat password baru.':mode==='login'?'Masuk untuk melanjutkan pesanan dan memantau status produksi.':'Daftar untuk mulai order dan memantau status produksi.';
 return <div className="overlay auth-overlay" onClick={close}><div className="dialog auth-dialog" role="dialog" aria-modal="true" aria-label={title} onClick={e=>e.stopPropagation()}>
  <button className="dialog-x auth-x" aria-label="Tutup" onClick={close}><Icon n="x"/></button>
  <div className="auth-head"><Logo/><h2>{title}</h2><p>{sub}</p></div>
  {!forgot&&<div className="auth-tabs" role="tablist"><button role="tab" aria-selected={mode==='login'} className={mode==='login'?'active':''} onClick={()=>{setErr('');switchMode('login')}}>Masuk</button><button role="tab" aria-selected={mode==='daftar'} className={mode==='daftar'?'active':''} onClick={()=>{setErr('');switchMode('daftar')}}>Daftar</button></div>}
  <div className="auth-body" key={forgot?'forgot':mode}>
  {mode==='daftar'&&!forgot&&<><label>Nama Lengkap<input autoComplete="name" placeholder="Nama sesuai KTP" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></label><label>No Telpon / WA<input autoComplete="tel" inputMode="tel" placeholder="08xxxxxxxxxx" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></label></>}
  <label>Email<input type="email" autoComplete="email" placeholder="nama@email.com" value={f.email} onChange={e=>setF({...f,email:e.target.value})} onKeyDown={e=>e.key==='Enter'&&submit()}/></label>
  {!forgot&&<label>Password<span className="pass-wrap"><input type={showPass?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} value={f.pass} onChange={e=>setF({...f,pass:e.target.value})} onKeyDown={e=>e.key==='Enter'&&submit()} placeholder="Minimal 6 karakter"/><button type="button" className="pass-toggle" onClick={()=>setShowPass(!showPass)}>{showPass?'Sembunyikan':'Lihat'}</button></span></label>}
  {!forgot&&mode==='login'&&<div className="auth-forgot"><button className="text-link" onClick={()=>{setErr('');setForgot(true)}}>Lupa password?</button></div>}
  {mode==='daftar'&&!forgot&&<label className="check"><input type="checkbox" checked={f.agree} onChange={e=>setF({...f,agree:e.target.checked})}/>Saya menyetujui Syarat &amp; Ketentuan</label>}
  {err&&<p className="error auth-error" role="alert">{err}</p>}
  <button className="btn primary full big auth-submit" disabled={busy||gBusy} onClick={submit}>{busy?'Memproses...':forgot?'Kirim Link Reset':mode==='login'?'Masuk':'Daftar'}</button>
  {!forgot&&<><div className="auth-divider"><span>atau</span></div>
  <button className="btn google-btn full big" disabled={busy||gBusy} onClick={google}><GoogleG/>{gBusy?'Menghubungkan ke Google...':'Lanjut dengan Google'}</button></>}
  </div>
  <p className="auth-switch">{forgot?<><span>Ingat passwordmu?</span><button className="text-link" onClick={()=>{setErr('');setForgot(false);switchMode('login')}}>Kembali Masuk</button></>
   :mode==='login'?<><span>Belum punya akun?</span><button className="text-link" onClick={()=>{setErr('');switchMode('daftar')}}>Daftar</button></>
   :<><span>Sudah punya akun?</span><button className="text-link" onClick={()=>{setErr('');switchMode('login')}}>Masuk</button></>}</p>
 </div></div>}
function Content({route,products,navigate,open,say}:any){
 if(route.name==='promo')return <section className="container section"><div className="flash-banner static"><span><small>Flash Promo dummy Codekita</small><b>Flash Promo</b><em>Diskon produk pilihan. Voucher demo KITA10 dan HEMAT25 dapat dicoba di keranjang.</em></span></div><div className="product-grid">{products.filter((p:Product)=>p.promo).slice(0,10).map((p:Product,i:number)=><Card key={p.id} p={p} i={i} open={()=>open(p)}/>)}</div></section>;
 if(route.name==='jam-layanan')return <section className="container narrow"><div className="panel"><div className="row"><span>Senin–Jumat</span><b>08:00–00:00</b></div><div className="row"><span>Sabtu–Minggu</span><b>08:00–20:00</b></div><div className="row"><span>Libur Nasional</span><b className="red">Tetap buka</b></div>{Object.entries(BRANCHES).map(([city,bs])=><div key={city}><h3>{city}</h3>{bs.map(b=><div className="row" key={b.name}><span>{b.name}<small>{b.addr}</small></span><b>{b.phone}</b></div>)}</div>)}</div></section>;
 if(route.name==='cara-order')return <section className="container narrow">{[['Login / Daftar','Buat akun dengan nama, nomor WhatsApp, dan email.'],['Pilih Produk','Pilih kategori dan spesifikasi bahan, sisi, jumlah, finishing.'],['Upload Desain','Upload file atau tempel link desain.'],['Checkout','Pilih ambil di cabang atau kirim kurir, lalu bayar.'],['Pengiriman / Diambil','Pantau status sampai pesanan selesai dan dikirim atau siap diambil.']].map(([t,d],i)=><div className="content-step" key={t}><span>{i+1}</span><div><b>{t}</b><p>{d}</p></div></div>)}<button className="btn primary" onClick={()=>navigate('kategorigrid')}>Mulai Order</button></section>;
 if(route.name==='panduan-desain')return <section className="container narrow"><div className="panel"><h2>Ketentuan File Desain</h2><ul className="check-list"><li>Format PDF, AI, CDR, PSD, JPG, PNG, ZIP, RAR.</li><li>Resolusi minimal 300 DPI.</li><li>Gunakan mode warna CMYK.</li><li>Tambahkan bleed dan area aman sesuai produk.</li><li>Ukuran maksimal 50MB per file.</li></ul><h3>Unduh Template</h3>{['Template Kartu Nama','Template Brosur A5','Template Stiker A3+'].map(t=><div className="row" key={t}><span>{t}</span><button className="btn outline sm" onClick={()=>say('Template Codekita masih dummy demo')}>Unduh</button></div>)}</div></section>;
 if(route.name==='faq')return <section className="container narrow">{[['Bagaimana cara order?','Pilih kota, produk, spesifikasi, upload desain, checkout, lalu bayar.'],['Format desain apa saja?','PDF, AI, CDR, PSD, JPG, PNG, ZIP, dan RAR maksimal 50MB.'],['Berapa lama produksi?','Tergantung produk, estimasi tampil di halaman detail.'],['Bisa ambil di cabang?','Bisa, pilih cabang sesuai kota produksi saat checkout.'],['Bagaimana melacak pesanan?','Buka Akun, tab Pesanan, lihat timeline dan resi.']].map(([q,a])=><details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>;
 if(route.name==='karir')return <section className="container narrow"><div className="panel"><h2>Lowongan</h2>{[['Customer Service','Semarang'],['Operator Produksi','Semarang'],['Desainer Grafis','Solo']].map(([t,c])=><div className="row" key={t}><span><b>{t}</b><small>{c} · Full time</small></span><span className="status">Dibuka</span></div>)}
 <h3>Form Lamaran</h3><label>Nama Lengkap<input/></label><label>Email<input/></label><label>Posisi<select><option>Customer Service</option><option>Operator Produksi</option><option>Desainer Grafis</option></select></label><label>CV PDF<input type="file" accept=".pdf"/></label><button className="btn primary" onClick={()=>say('Lamaran terkirim (demo)')}>Kirim Lamaran</button></div></section>;
 if(route.name==='blog')return <section className="container section"><div className="blog-grid">{[['Tips Menyiapkan File Siap Cetak','CMYK, DPI, bleed, dan area aman.'],['Memilih Bahan Stiker Kemasan','Chromo, vinyl, dan UV DTF.'],['Banner yang Terbaca dari Jauh','Ukuran huruf, kontras, dan hierarki pesan.']].map(([t,d])=><article className="blog-card" key={t}><div className="blog-img">Foto blog placeholder</div><h2>{t}</h2><p>{d}</p><button className="text-link" onClick={()=>say('Detail blog menunggu konten resmi')}>Baca Selengkapnya</button></article>)}</div></section>;
 if(route.name==='cabang-lokasi'||route.name==='tentang-kami')return <section className="container"><div className="panel"><h2>Profil Perusahaan</h2><p>Layanan digital printing untuk personal dan bisnis dengan produksi per kota, order online, upload desain, pembayaran, dan pengiriman atau pengambilan di cabang.</p>
 <div className="branch-grid">{Object.entries(BRANCHES).flatMap(([city,bs])=>bs.map(b=><article key={b.name}><div className="map-placeholder">Peta placeholder<br/><small>{b.addr}</small></div><h3>Codekita - {b.name}</h3><p>{city}<br/>{b.addr}<br/>{b.phone}</p></article>))}</div></div></section>;
 if(route.name==='sitemap')return <section className="container narrow"><div className="panel sitemap">{['beranda','kategorigrid','promo','jam-layanan','tentang-kami','cara-order','panduan-desain','faq','karir','blog','cabang-lokasi'].map(r=><button key={r} onClick={()=>navigate(r)}>{r.replace(/-/g,' ')}</button>)}</div></section>;
 const legal:Record<string,string>={'syarat-ketentuan':'Pesanan diproses setelah pembayaran terverifikasi. Pelanggan bertanggung jawab atas isi dan hak pakai file desain yang diunggah. Estimasi produksi dapat berubah mengikuti antrean dan ketersediaan bahan.','kebijakan-privasi':'Data akun, alamat, dan file desain digunakan untuk memproses pesanan, pengiriman, dan layanan pelanggan. Data tidak dijual ke pihak lain.','komplain-pengembalian':'Komplain hasil cetak dapat diajukan dengan foto bukti dan nomor pesanan. Pemeriksaan dilakukan terhadap file desain, spesifikasi, dan hasil produksi.'};
 return <section className="container narrow"><div className="panel"><p>{legal[route.name]||'Konten halaman ini dapat diedit dari panel admin dan masih teks dummy demo Codekita.'}</p></div></section>}
