import {useEffect,useRef,useState} from 'react';
import ProductArt from './ProductArt';
import './landing.css';

type LandingProduct={id:string;name:string;cat:string;sub:string;base:number;unit:string};
type Props={
  products:LandingProduct[];
  navigate:(path:string)=>void;
  open:(p:any)=>void;
  user:string;
  onSignIn:()=>void;
};

const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');

const TABS=[
  {
    id:'discovery',label:'Penemuan Produk',
    prompt:'Carikan 500 pcs label kemasan yang tahan air untuk produk makanan.',
    reply:'Ini pilihan yang paling sesuai. Semua harga contoh demo, bisa diubah dari data produk.',
    ids:['stiker-label','stiker-vinyl','label-packaging','box-packaging'],
  },
  {
    id:'ai',label:'Rekomendasi Cerdas',
    prompt:'Kami buka cabang baru. Perlengkapan cetak apa saja yang perlu disiapkan?',
    reply:'Paket pembukaan cabang yang biasanya dipesan bersamaan, urut dari yang paling sering dibeli.',
    ids:['kartu-nama','brosur-a5','mmt','id-card'],
  },
  {
    id:'ops',label:'Operasional Cerdas',
    prompt:'Pesanan mana yang perlu dikejar hari ini?',
    reply:'Prioritas produksi hari ini berdasarkan tenggat dan status pembayaran. Data contoh demo.',
    ids:['print-a3-color','kalender-meja','y-banner','tumbler'],
  },
];

const STEPS=[
  ['Hubungkan operasional','Katalog, cabang, harga, dan stok bahan masuk ke satu sistem yang sama.'],
  ['Biarkan sistem membaca sinyal','Pesanan, pembayaran, dan antrean produksi terbaca sebagai satu alur, bukan potongan terpisah.'],
  ['Bertindak pada yang penting','Tim fokus pada pesanan yang mendekati tenggat dan stok yang mulai menipis.'],
  ['Terus bergerak maju','Setiap transaksi tercatat, jadi keputusan berikutnya punya dasar yang jelas.'],
];

const VALUES=[
  ['Data yang rumit harus terasa sederhana.','Operasional tidak butuh dashboard yang melelahkan untuk dipahami.','diamond'],
  ['Sistem harus menunjukkan yang penting.','Nilai otomasi ada pada kejelasan, bukan pada banyaknya menu.','cluster'],
  ['Setiap keputusan harus menggerakkan bisnis.','Dari satu pesanan sampai rencana cabang, semuanya terhubung.','orbit'],
] as const;

const POSTS=[
  ['Menyiapkan File Siap Cetak','CMYK, resolusi, bleed, dan area aman yang sering terlewat.','Panduan Desain'],
  ['Memilih Bahan Stiker Kemasan','Chromo, vinyl, dan UV DTF, mana yang cocok untuk produkmu.','Bahan'],
  ['Banner yang Terbaca dari Jauh','Ukuran huruf, kontras, dan hierarki pesan di ruang terbuka.','Promosi'],
  ['Mengelola Pesanan Banyak Cabang','Satu antrean produksi untuk Semarang dan Solo tanpa saling menunggu.','Operasional'],
];

function GeoIcon({kind}:{kind:string}){
  if(kind==='cluster')return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="32" cy="32" r="7"/><circle cx="18" cy="20" r="5"/><circle cx="46" cy="20" r="5"/><circle cx="18" cy="45" r="5"/><circle cx="46" cy="45" r="5"/><circle cx="32" cy="12" r="4"/><circle cx="32" cy="52" r="4"/><path d="M27 27 21 23M37 27l6-4M27 37l-6 5M37 37l6 5M32 25V16M32 39v9"/></svg>;
  if(kind==='orbit')return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="32" cy="32" r="6"/><ellipse cx="32" cy="32" rx="26" ry="11"/><ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(120 32 32)"/></svg>;
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1"><path d="M32 6 54 32 32 58 10 32Z"/><path d="M10 32h44M32 6 20 32l12 26 12-26Z"/></svg>;
}

export default function Landing({products,navigate,open,user,onSignIn}:Props){
  const [tab,setTab]=useState(TABS[0].id);
  const [menu,setMenu]=useState(false);
  const rootRef=useRef<HTMLDivElement>(null);
  const active=TABS.find(t=>t.id===tab)||TABS[0];
  const tabProducts=active.ids.map(id=>products.find(p=>p.id===id)).filter(Boolean) as LandingProduct[];

  useEffect(()=>{
    const root=rootRef.current;if(!root)return;
    const els=[...root.querySelectorAll('.ck-fade:not(.ck-in)')];
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){
      els.forEach(e=>e.classList.add('ck-in'));return;
    }
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('ck-in');io.unobserve(e.target)}
    }),{threshold:.12,rootMargin:'0px 0px -40px'});
    els.forEach(e=>io.observe(e));
    return ()=>io.disconnect();
  },[tab]);

  const go=(id:string)=>{setMenu(false);document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'})};
  const nav:[string,string][]=[['Platform','ck-fitur'],['Solusi','ck-cara'],['Sumber Daya','ck-blog'],['Perusahaan','ck-nilai']];

  return <div className="ck-landing" ref={rootRef}>
    {/* 1 · HERO */}
    <section className="ck-hero">
      <div className="ck-hero-lines" aria-hidden="true"><i/><i/><i/></div>
      <header className="ck-nav">
        <button className="ck-logo" onClick={()=>go('ck-top')} aria-label="Codekita, kembali ke atas">
          <span className="ck-logo-mark" aria-hidden="true">C</span>CODEKITA
        </button>
        <nav className="ck-nav-pill" aria-label="Navigasi landing">
          {nav.map(([label,id])=><button key={id} onClick={()=>go(id)}>{label}</button>)}
        </nav>
        <div className="ck-nav-actions">
          <button className="ck-signin" onClick={onSignIn}>{user?user.split(' ')[0]:'Sign In'}</button>
          <button className={'ck-burger'+(menu?' open':'')} aria-label={menu?'Tutup menu':'Buka menu'} aria-expanded={menu} onClick={()=>setMenu(m=>!m)}>
            <i/><i/><i/>
          </button>
        </div>
        {menu&&<nav className="ck-mobile-menu" aria-label="Menu mobile">
          {nav.map(([label,id])=><button key={id} onClick={()=>go(id)}>{label}</button>)}
          <button onClick={()=>{setMenu(false);navigate('beranda')}}>Buka Toko Demo</button>
          <button onClick={()=>{setMenu(false);onSignIn()}}>{user?'Akun Saya':'Sign In'}</button>
        </nav>}
      </header>

      <div className="ck-wrap" id="ck-top">
        <p className="ck-eyebrow ck-fade">WEB-TO-PRINT · DEMO · DATA DUMMY</p>
        <h1 className="ck-fade" style={{'--d':'80ms'} as React.CSSProperties}>Jual lebih cerdas<br/>Berkembang lebih cepat</h1>
        <p className="ck-hero-sub ck-fade" style={{'--d':'160ms'} as React.CSSProperties}>
          Codekita menyatukan katalog, upload desain, checkout QRIS, antrean produksi,
          dan dashboard admin dalam satu platform commerce untuk bisnis percetakan.
        </p>
        <div className="ck-hero-cta ck-fade" style={{'--d':'240ms'} as React.CSSProperties}>
          <button className="ck-btn ck-btn-light" onClick={()=>navigate('beranda')}>→ Book a Demo</button>
          <button className="ck-btn ck-btn-ghost" onClick={()=>go('ck-fitur')}>→ Explore Platform</button>
        </div>

        <div className="ck-glass-row">
          <article className="ck-glass ck-fade" style={{'--d':'120ms'} as React.CSSProperties}>
            <small>RINGKASAN PENJUALAN · DUMMY</small>
            <div className="ck-glass-num">Rp482,9 jt <em>▲ 18,4%</em></div>
            <div className="ck-bars" aria-hidden="true">{[38,55,44,70,58,86,64,95].map((h,i)=><i key={i} style={{height:h+'%'}}/>)}</div>
          </article>
          <article className="ck-glass ck-fade" style={{'--d':'220ms'} as React.CSSProperties}>
            <small>WAWASAN INVENTARIS · DUMMY</small>
            <div className="ck-glass-num">+20%</div>
            <p>24 bahan perlu perhatian sebelum stok benar-benar habis.</p>
            <div className="ck-dots" aria-hidden="true">{[22,40,34,58,48,72,62,84,70,92].map((h,i)=><i key={i} style={{bottom:h+'%'}}/>)}</div>
          </article>
          <article className="ck-glass ck-fade" style={{'--d':'320ms'} as React.CSSProperties}>
            <small>TARGET CABANG · DUMMY</small>
            <div className="ck-glass-num">Rp450,0 jt</div>
            <p>Lacak target tiap cabang dan sesuaikan rencana produksi.</p>
            <div className="ck-ticks" aria-hidden="true">{Array.from({length:24}).map((_,i)=><i key={i} className={i<15?'on':''}/>)}</div>
          </article>
        </div>
      </div>
    </section>

    {/* 2 · FITUR + TAB + CHAT */}
    <section className="ck-section ck-wrap" id="ck-fitur">
      <p className="ck-label ck-fade">PLATFORM WEB-TO-PRINT</p>
      <h2 className="ck-h2 ck-center ck-fade">Dibangun untuk setiap<br/>alur kerja percetakan</h2>
      <p className="ck-lead ck-center ck-fade">Dari penemuan produk sampai pesanan berulang, seluruh operasional
        commerce berjalan dalam satu sistem.</p>

      <div className="ck-tabs ck-fade" role="tablist" aria-label="Fitur platform">
        {TABS.map(t=><button key={t.id} role="tab" aria-selected={tab===t.id}
          className={tab===t.id?'active':''} onClick={()=>setTab(t.id)}>{t.label}</button>)}
      </div>

      <div className="ck-chat-stage ck-fade">
        <div className="ck-chat" key={active.id}>
          <div className="ck-chat-head"><span className="ck-logo-mark sm" aria-hidden="true">C</span><b>CODEKITA</b><span>Chat</span><span className="ck-chat-help">Bantuan ○</span></div>
          <p className="ck-chat-time">Hari ini 12.09 · contoh percakapan demo</p>
          <p className="ck-bubble user">{active.prompt}</p>
          <p className="ck-bubble bot">{active.reply}</p>
          <div className="ck-chat-products">
            {tabProducts.map((p,i)=><button key={p.id} className="ck-chat-card" style={{'--d':(i*90)+'ms'} as React.CSSProperties} onClick={()=>open(p)}>
              <span className="ck-chat-art"><ProductArt product={p}/></span>
              <b>{p.name}</b><small>Mulai {rp(p.base)}/{p.unit} · dummy</small>
            </button>)}
          </div>
          <div className="ck-chat-foot">
            <span aria-hidden="true">▭ ○ ⇧</span>
            <button onClick={()=>navigate('kategorigrid')}>Lihat semua produk →</button>
          </div>
        </div>
      </div>
    </section>

    {/* 3 · STATISTIK */}
    <section className="ck-section ck-wrap">
      <p className="ck-label ck-fade">COMMERCE, TERHUBUNG</p>
      <div className="ck-stat-head">
        <h2 className="ck-h2 ck-fade">Codekita menghubungkan produk, pelanggan,
          inventaris, pesanan, dan tim produksi dalam satu pengalaman.</h2>
        <button className="ck-btn ck-btn-dark ck-fade" onClick={()=>navigate('tentang-kami')}>→ Tentang Kami</button>
      </div>
      <div className="ck-stats">
        {[['10','Kategori produk dalam katalog demo'],['2','Kota produksi, Semarang dan Solo'],['10','Admin dengan audit history tercatat']].map(([n,d],i)=>
          <article key={d} className="ck-stat ck-fade" style={{'--d':(i*110)+'ms'} as React.CSSProperties}>
            <strong>{n}</strong><p>{d}</p>
          </article>)}
      </div>
      <p className="ck-note ck-fade">Angka di atas adalah kemampuan demo yang bisa dicoba sekarang, bukan klaim pelanggan atau omzet.</p>
    </section>

    {/* 4 · CARA KERJA */}
    <section className="ck-how" id="ck-cara">
      <div className="ck-wrap">
        <p className="ck-label light ck-fade">CARA KERJA</p>
        <div className="ck-how-head">
          <h2 className="ck-h2 light ck-fade">Dari data yang tersebar<br/>menjadi keputusan yang jelas.</h2>
          <p className="ck-fade">Codekita mengubah aktivitas percetakan sehari-hari menjadi
            wawasan yang sederhana dan bisa langsung ditindaklanjuti tim.</p>
        </div>
        <div className="ck-how-grid">
          <div className="ck-how-visual ck-fade" aria-hidden="true">
            <span className="ck-how-dot"/>
            <div className="ck-how-bars">{Array.from({length:28}).map((_,i)=>
              <i key={i} style={{height:(26+Math.round(58*Math.abs(Math.sin(i/4.4))))+'%'}}/>)}</div>
          </div>
          <ol className="ck-steps">
            {STEPS.map(([title,desc],i)=><li key={title} className="ck-fade" style={{'--d':(i*110)+'ms'} as React.CSSProperties}>
              <small>LANGKAH 0{i+1}</small><h3>{title}</h3><p>{desc}</p>
            </li>)}
          </ol>
        </div>
      </div>
    </section>

    {/* 5 · NILAI */}
    <section className="ck-section ck-wrap" id="ck-nilai">
      <p className="ck-label ck-fade">YANG KAMI PERCAYA</p>
      <h2 className="ck-h2 ck-fade">Commerce yang lebih baik dimulai<br/>dari keputusan yang lebih baik.</h2>
      <div className="ck-values">
        {VALUES.map(([title,desc,icon],i)=><article key={title} className="ck-value ck-fade" style={{'--d':(i*110)+'ms'} as React.CSSProperties}>
          <span className="ck-value-icon"><GeoIcon kind={icon}/></span>
          <h3>{title}</h3><p>{desc}</p>
        </article>)}
      </div>
    </section>

    {/* 6 · TESTIMONI */}
    <section className="ck-section ck-wrap ck-testi-sec">
      <p className="ck-label ck-fade">DARI TIM YANG MEMAKAI CODEKITA</p>
      <div className="ck-testi-head">
        <h2 className="ck-h2 ck-fade">Dibangun untuk bisnis<br/>yang berpikir ke depan.</h2>
        <p className="ck-fade">Sebelum Codekita, tim kami terus bereaksi terhadap pesanan kemarin.
          Sekarang kami bisa melihat yang akan datang dan bertindak sebelum jadi masalah.</p>
      </div>
      <figure className="ck-testi ck-fade">
        <div className="ck-testi-photo" role="img" aria-label="Foto testimoni placeholder">
          <span aria-hidden="true">DF</span><small>Foto placeholder</small>
        </div>
        <blockquote>
          <span className="ck-quote" aria-hidden="true">“</span>
          <p>Sebelum Codekita, tim kami terus bereaksi terhadap pesanan kemarin. Sekarang kami
            bisa melihat yang akan datang dan bertindak sebelum jadi masalah.</p>
          <figcaption><b>Daniel Foster</b><span>Chief Operations Officer · contoh testimoni, data dummy</span></figcaption>
          <span className="ck-client-logo">Logo klien · dummy</span>
        </blockquote>
      </figure>
    </section>

    {/* 7 · BLOG */}
    <section className="ck-section ck-wrap" id="ck-blog">
      <p className="ck-label ck-fade">WAWASAN COMMERCE</p>
      <div className="ck-blog-head">
        <h2 className="ck-h2 ck-fade">Ide untuk membangun<br/>bisnis yang lebih cerdas.</h2>
        <p className="ck-fade">Pandangan praktis tentang web-to-print, bahan cetak,
          dan masa depan operasional percetakan.</p>
      </div>
      <div className="ck-blog-grid">
        <article className="ck-blog-intro ck-fade">
          <span className="ck-blog-badge" aria-hidden="true">▤</span>
          <h3>Wawasan terbaru</h3>
          <p>Bagaimana sistem yang terhubung membantu tim menjual lebih banyak dan mengelola lebih sedikit.</p>
          <button className="ck-btn ck-btn-dark" onClick={()=>navigate('blog')}>→ Lihat Semua Artikel</button>
        </article>
        {POSTS.map(([title,desc,cat],i)=><article key={title} className="ck-post ck-fade" style={{'--d':((i%2)*110)+'ms'} as React.CSSProperties}>
          <button className="ck-post-art" onClick={()=>navigate('blog')} aria-label={'Baca: '+title}>
            <span className={'ck-post-shape s'+(i+1)} aria-hidden="true"/><small>Gambar placeholder</small>
          </button>
          <p className="ck-post-meta">22 Juli 2026 · {cat} · contoh artikel</p>
          <h3><button onClick={()=>navigate('blog')}>{title}</button></h3>
          <p>{desc}</p>
        </article>)}
      </div>
    </section>

    {/* 8 · CTA */}
    <section className="ck-cta">
      <div className="ck-wrap ck-cta-grid">
        <div className="ck-cta-photo ck-fade" role="img" aria-label="Ilustrasi dashboard Codekita placeholder">
          <div className="ck-cta-screen" aria-hidden="true">
            <span className="ck-cta-bar"/><span className="ck-cta-bar short"/>
            <div className="ck-cta-chart">{[34,52,44,68,58,84,72].map((h,i)=><i key={i} style={{height:h+'%'}}/>)}</div>
            <span className="ck-cta-pill">QRIS Demo · nominal terkunci</span>
          </div>
          <small>Ilustrasi placeholder</small>
        </div>
        <div className="ck-cta-copy">
          <p className="ck-label light ck-fade">TERHUBUNG DENGAN KAMI</p>
          <h2 className="ck-h2 light ck-fade">Keputusan cerdas<br/>berikutnya dimulai<br/>di sini.</h2>
          <button className="ck-btn ck-btn-light ck-fade" onClick={()=>navigate('beranda')}>→ Book a Demo</button>
          <p className="ck-cta-note ck-fade">Demo berjalan dengan data dummy. QRIS di dalam demo adalah simulasi, bukan pembayaran asli.</p>
        </div>
      </div>
    </section>

    {/* 9 · FOOTER */}
    <footer className="ck-footer">
      <div className="ck-wrap ck-footer-grid">
        <div className="ck-footer-brand">
          <button className="ck-logo light" onClick={()=>go('ck-top')}><span className="ck-logo-mark" aria-hidden="true">C</span>CODEKITA</button>
          <p>Hubungkan commerce percetakanmu, temukan sinyalnya, dan bergerak dengan keyakinan lebih besar.</p>
        </div>
        <nav aria-label="Platform"><h3>PLATFORM</h3>
          <button onClick={()=>go('ck-fitur')}>Web-to-Print</button>
          <button onClick={()=>navigate('kategorigrid')}>Katalog Produk</button>
          <button onClick={()=>navigate('cara-order')}>Cara Order</button>
          <button onClick={()=>navigate('admin')}>Dashboard Admin</button>
        </nav>
        <nav aria-label="Solusi"><h3>SOLUSI</h3>
          <button onClick={()=>go('ck-cara')}>Untuk Distributor</button>
          <button onClick={()=>go('ck-cara')}>Untuk Percetakan</button>
          <button onClick={()=>go('ck-cara')}>Untuk Grosir</button>
          <button onClick={()=>go('ck-cara')}>Untuk Enterprise</button>
        </nav>
        <nav aria-label="Perusahaan"><h3>PERUSAHAAN</h3>
          <button onClick={()=>navigate('tentang-kami')}>Tentang Kami</button>
          <button onClick={()=>navigate('karir')}>Karir</button>
          <button onClick={()=>navigate('faq')}>Kontak & FAQ</button>
          <button onClick={()=>navigate('cabang-lokasi')}>Cabang & Lokasi</button>
        </nav>
      </div>
      <div className="ck-wrap ck-footer-base">
        <span>©2026 Codekita. Demo dengan data dummy.</span>
        <span><button onClick={()=>navigate('kebijakan-privasi')}>Kebijakan Privasi</button> · <button onClick={()=>navigate('syarat-ketentuan')}>Syarat & Ketentuan</button></span>
      </div>
    </footer>
  </div>;
}
