import {useId} from 'react';

type ArtProduct={id:string;name:string;cat:string;sub:string};
type Palette={a:string;b:string;c:string;dark:string;light:string;paper:string};

const PALETTES:Palette[]=[
 {a:'#d32f2f',b:'#ff8a65',c:'#ffd54f',dark:'#7f1d1d',light:'#fff1f2',paper:'#ffffff'},
 {a:'#0369a1',b:'#38bdf8',c:'#a7f3d0',dark:'#0c4a6e',light:'#e0f2fe',paper:'#ffffff'},
 {a:'#047857',b:'#34d399',c:'#fde68a',dark:'#064e3b',light:'#ecfdf5',paper:'#fffef7'},
 {a:'#6d28d9',b:'#c084fc',c:'#fbcfe8',dark:'#4c1d95',light:'#f5f3ff',paper:'#ffffff'},
 {a:'#ea580c',b:'#fb923c',c:'#fde68a',dark:'#7c2d12',light:'#fff7ed',paper:'#fffdf7'},
 {a:'#0f766e',b:'#2dd4bf',c:'#fef08a',dark:'#134e4a',light:'#f0fdfa',paper:'#ffffff'},
];

function hash(value:string){let h=0;for(let i=0;i<value.length;i++)h=(h*31+value.charCodeAt(i))>>>0;return h}
function kindOf(p:ArtProduct){
 const id=p.id.toLowerCase(),name=p.name.toLowerCase(),sub=p.sub.toLowerCase();
 if(id.includes('undangan')||name.includes('undangan'))return'invitation';
 if(id.includes('kalender')||p.cat==='Kalender')return'calendar';
 if(id.includes('mug'))return'mug';
 if(id.includes('tumbler'))return'tumbler';
 if(id.includes('plakat'))return'plaque';
 if(id.includes('kartu-nama')||id.includes('thank-you')||id.includes('hang-tag')||id.includes('id-card'))return'card';
 if(id.includes('brosur')||id.includes('flyer'))return'brochure';
 if(id.includes('buku')||id.includes('notebook')||id.includes('yasin')||id.includes('photobook')||id.includes('company-profile'))return'book';
 if(id.includes('y-banner')||id.includes('roll-up'))return'stand-banner';
 if(p.cat==='Spanduk & Banner'||id.includes('mmt')||id.includes('spanduk'))return'banner';
 if(p.cat==='Print Sticker'||id.includes('stiker')||id.includes('sticker')||id.includes('label'))return'sticker';
 if(id.includes('box'))return'box';
 if(id.includes('paper-bag'))return'bag';
 if(id.includes('lanyard'))return'lanyard';
 if(id.includes('amplop'))return'envelope';
 if(id.includes('pin'))return'pin';
 if(id.includes('ganci'))return'keychain';
 if(p.cat==='Photography'||id.includes('foto')||id.includes('frame'))return'photo';
 if(p.cat==='Offset Printing')return'press';
 if(id.includes('poster')||id.includes('backlite')||id.includes('premium-paper'))return'poster';
 return'sheet';
}

export default function ProductArt({product,slide=0}:{product:ArtProduct;slide?:number}){
 const rawId=useId().replace(/[^a-zA-Z0-9]/g,'');
 const uid='pa'+rawId;
 const palette=PALETTES[(hash(product.id)+slide)%PALETTES.length];
 const kind=kindOf(product);
 const {a,b,c,dark,light,paper}=palette;
 const g=(name:string)=>`url(#${uid}-${name})`;
 const label=product.name.replace(/\s+/g,' ').slice(0,24);
 const lines=(x:number,y:number,widths:number[],color='#cbd5e1',gap=15,height=7,opacity=.9)=><g opacity={opacity}>{widths.map((w,i)=><rect key={i} x={x} y={y+i*gap} width={w} height={height} rx={height/2} fill={color}/>)}</g>;
 const landscape=(x:number,y:number,w:number,h:number,r=14)=><g>
   <clipPath id={`${uid}-clip-${x}-${y}`}><rect x={x} y={y} width={w} height={h} rx={r}/></clipPath>
   <g clipPath={`url(#${uid}-clip-${x}-${y})`}>
     <rect x={x} y={y} width={w} height={h} fill={g('sky')}/>
     <circle cx={x+w*.78} cy={y+h*.25} r={h*.16} fill="#fbbf24"/>
     <circle cx={x+w*.78} cy={y+h*.25} r={h*.24} fill="#fde68a" opacity=".35"/>
     <path d={`M${x} ${y+h*.78} L${x+w*.3} ${y+h*.38} L${x+w*.52} ${y+h*.66} L${x+w*.72} ${y+h*.42} L${x+w} ${y+h*.76} L${x+w} ${y+h} L${x} ${y+h}Z`} fill={b} opacity=".82"/>
     <path d={`M${x} ${y+h*.88} L${x+w*.36} ${y+h*.55} L${x+w*.62} ${y+h*.82} L${x+w*.84} ${y+h*.62} L${x+w} ${y+h*.82} L${x+w} ${y+h} L${x} ${y+h}Z`} fill={dark} opacity=".72"/>
     <path d={`M${x} ${y} L${x+w*.48} ${y} L${x+w*.18} ${y+h} L${x} ${y+h}Z`} fill="#fff" opacity=".16"/>
   </g>
   <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke="#ffffff" strokeOpacity=".65" strokeWidth="2"/>
 </g>;
 const floor=<><ellipse cx="230" cy="342" rx="154" ry="25" fill="#0f172a" opacity=".16"/><ellipse cx="230" cy="336" rx="118" ry="17" fill="#0f172a" opacity=".12"/></>;
 const sheetStack=(x=118,y=58,w=224,h=272,rotate=-3)=><g transform={`rotate(${rotate} 230 200)`}>
   <rect x={x+18} y={y+16} width={w} height={h} rx="14" fill="#cbd5e1" opacity=".65"/>
   <rect x={x+9} y={y+8} width={w} height={h} rx="14" fill="#e2e8f0"/>
   <rect x={x} y={y} width={w} height={h} rx="14" fill={g('paper')} stroke="#e2e8f0"/>
   <rect x={x} y={y} width={w} height={h} rx="14" fill={g('dots')} opacity=".35"/>
 </g>;

 let scene:React.ReactNode=null;
 if(kind==='invitation'){
   scene=<g>{floor}
     <path d="M78 150 L230 72 L382 150 L382 326 Q382 342 366 342 L94 342 Q78 342 78 326Z" fill={g('main')}/>
     <path d="M78 150 L230 250 L382 150 L382 326 Q382 342 366 342 L94 342 Q78 342 78 326Z" fill={dark} opacity=".18"/>
     <g transform="rotate(-2 230 190)"><rect x="132" y="48" width="196" height="252" rx="18" fill={g('paper')} stroke="#f3d7a4" strokeWidth="3"/>
       <rect x="148" y="64" width="164" height="220" rx="13" fill="none" stroke="#d4a017" strokeWidth="2" strokeDasharray="3 6"/>
       <circle cx="207" cy="126" r="27" fill="none" stroke="#d4a017" strokeWidth="7"/><circle cx="253" cy="126" r="27" fill="none" stroke="#f2c94c" strokeWidth="7"/>
       <path d="M230 82 l10 18 -10 13 -10-13Z" fill="#fff7ed" stroke="#d4a017"/>
       <text x="230" y="190" textAnchor="middle" fontSize="25" fontWeight="800" fill={dark} letterSpacing="3">UNDANGAN</text>
       {lines(176,212,[108,84,96],'#d6c7a8',17,7)}
       {Array.from({length:9}).map((_,i)=><circle key={i} cx={154+i*19} cy={i%2?76:264} r="5" fill={i%2?c:b} opacity=".85"/>)}
     </g>
     <path d="M78 150 L230 252 L382 150" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3"/>
   </g>;
 }else if(kind==='book'){
   scene=<g>{floor}
     <path d="M142 58 L326 42 L326 326 L142 342Z" fill="#f8fafc"/>
     {Array.from({length:9}).map((_,i)=><path key={i} d={`M326 ${58+i*30} L342 ${50+i*30} L342 ${66+i*30} L326 ${74+i*30}`} fill={i%2?'#e2e8f0':'#f1f5f9'}/>)}
     <path d="M118 48 L326 42 L326 326 L118 342Z" fill={g('main')}/>
     <path d="M118 48 L150 46 L150 340 L118 342Z" fill={dark} opacity=".45"/>
     <path d="M150 46 L326 42 L326 326 L150 340Z" fill={g('shine')}/>
     {landscape(176,78,122,104,12)}
     <text x="237" y="220" textAnchor="middle" fontSize="25" fontWeight="900" fill="#fff" letterSpacing="2">{product.id.includes('yasin')?'YASIN':product.id.includes('notebook')?'NOTES':'MAJALAH'}</text>
     {lines(190,238,[94,72],'#ffffff',16,7,.72)}
     <rect x="176" y="292" width="122" height="22" rx="11" fill="#fff" opacity=".92"/><text x="237" y="308" textAnchor="middle" fontSize="12" fontWeight="800" fill={dark}>EDISI CONTOH</text>
   </g>;
 }else if(kind==='brochure'){
   scene=<g>{floor}
     <g transform="rotate(-5 230 205)">
       <path d="M92 82 L188 64 L188 326 L92 342Z" fill={light} stroke="#e2e8f0"/>
       <path d="M188 64 L284 82 L284 342 L188 326Z" fill={g('paper')} stroke="#e2e8f0"/>
       <path d="M284 82 L380 64 L380 326 L284 342Z" fill={g('main')}/>
       {landscape(108,96,64,74,9)}
       <text x="140" y="202" textAnchor="middle" fontSize="17" fontWeight="900" fill={dark}>PROMO</text>{lines(112,220,[56,44,52],'#b6c2cf',15,6)}
       <text x="236" y="112" textAnchor="middle" fontSize="23" fontWeight="900" fill={a}>BROSUR</text>
       {lines(206,136,[62,50,58,42],'#cbd5e1',17,7)}
       <circle cx="236" cy="252" r="34" fill={g('accent')}/><text x="236" y="260" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">50%</text>
       <text x="332" y="116" textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff">BARU</text>
       {lines(306,142,[54,42,50],'#ffffff',17,7,.75)}
       <rect x="304" y="252" width="56" height="34" rx="8" fill="#fff"/><path d="M312 278 l12-16 10 10 8-7 14 13Z" fill={b}/>
     </g>
   </g>;
 }else if(kind==='card'){
   scene=<g>{floor}
     <g transform="rotate(-8 220 205)"><rect x="78" y="112" width="292" height="176" rx="18" fill="#dbeafe"/><rect x="78" y="112" width="292" height="176" rx="18" fill={g('dots')} opacity=".3"/></g>
     <g transform="rotate(4 230 205)"><rect x="84" y="92" width="292" height="176" rx="18" fill={g('paper')} stroke="#e2e8f0" strokeWidth="2"/>
       <path d="M84 110 Q84 92 102 92 L376 92 L376 160 Q250 196 84 146Z" fill={g('main')}/>
       <circle cx="140" cy="132" r="27" fill="#fff"/><circle cx="140" cy="132" r="18" fill={g('accent')}/><path d="M129 132 l8 8 15-17" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round"/>
       <text x="182" y="126" fontSize="24" fontWeight="900" fill="#fff">NAMA ANDA</text><text x="183" y="150" fontSize="13" fontWeight="700" fill="#fff" opacity=".88">JABATAN · PERUSAHAAN</text>
       {lines(116,196,[150,118,132],'#cbd5e1',19,8)}
       <g transform="translate(306 190)"><rect width="48" height="48" rx="7" fill="#fff" stroke="#cbd5e1"/>{[6,18,30].map(x=>[6,18,30].map(y=><rect key={x+'-'+y} x={x} y={y} width="8" height="8" fill={(x+y)%24?dark:'#fff'}/>))}</g>
     </g>
     <g transform="rotate(-3 300 300)"><rect x="218" y="272" width="164" height="64" rx="12" fill={dark}/><text x="300" y="312" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff">KARTU NAMA</text></g>
   </g>;
 }else if(kind==='banner'||kind==='stand-banner'){
   const stand=kind==='stand-banner';
   scene=<g>{floor}
     {stand?<>
       <path d="M164 42 L296 42 L306 318 L154 318Z" fill={g('main')}/>
       <path d="M164 42 L296 42 L306 318 L154 318Z" fill={g('shine')}/>
       <rect x="146" y="314" width="168" height="24" rx="12" fill="#334155"/><rect x="166" y="338" width="128" height="10" rx="5" fill="#94a3b8"/>
       <text x="230" y="104" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fff">PROMO</text>
       <text x="230" y="140" textAnchor="middle" fontSize="22" fontWeight="800" fill={c}>SPESIAL</text>
       {landscape(184,164,92,76,12)}
       {lines(190,262,[80,58],'#ffffff',17,8,.78)}
     </>:<>
       <rect x="54" y="78" width="352" height="218" rx="10" fill={g('main')}/>
       <rect x="54" y="78" width="352" height="218" rx="10" fill={g('diagonal')} opacity=".28"/>
       <path d="M54 238 Q150 190 238 232 T406 218 L406 296 L54 296Z" fill={dark} opacity=".35"/>
       <circle cx="330" cy="128" r="48" fill={c} opacity=".92"/><circle cx="330" cy="128" r="34" fill="#fff" opacity=".24"/>
       <text x="92" y="142" fontSize="42" fontWeight="900" fill="#fff">SPANDUK</text>
       <text x="94" y="178" fontSize="24" fontWeight="800" fill={c}>CETAK CEPAT</text>
       {lines(94,202,[150,112],'#ffffff',19,9,.78)}
       {[72,388].map(x=>[96,278].map(y=><g key={x+'-'+y}><circle cx={x} cy={y} r="10" fill="#e2e8f0"/><circle cx={x} cy={y} r="5" fill="#64748b"/></g>))}
       <path d="M72 96 Q40 58 18 72 M388 96 Q420 58 442 72" stroke="#94a3b8" strokeWidth="4" fill="none"/>
     </>}
   </g>;
 }else if(kind==='calendar'){
   scene=<g>{floor}
     <path d="M118 318 L230 286 L342 318 L342 344 L118 344Z" fill="#1e293b"/>
     <g transform="rotate(-2 230 195)"><rect x="116" y="66" width="228" height="252" rx="16" fill={g('paper')} stroke="#e2e8f0" strokeWidth="2"/>
       {landscape(116,66,228,112,16)}
       <text x="140" y="96" fontSize="22" fontWeight="900" fill="#fff">2027</text>
       <text x="230" y="214" textAnchor="middle" fontSize="25" fontWeight="900" letterSpacing="4" fill={dark}>JANUARY</text>
       <g>{Array.from({length:4}).map((_,r)=>Array.from({length:7}).map((_,col)=><text key={r+'-'+col} x={150+col*27} y={244+r*20} textAnchor="middle" fontSize="13" fontWeight="700" fill={col===0?'#dc2626':'#64748b'}>{r*7+col+1}</text>))}</g>
     </g>
     {Array.from({length:11}).map((_,i)=><g key={i}><rect x={132+i*19} y="48" width="8" height="30" rx="4" fill="none" stroke="#94a3b8" strokeWidth="3"/></g>)}
   </g>;
 }else if(kind==='sticker'){
   scene=<g>{floor}{sheetStack(104,52,252,288,-2)}
     <g transform="rotate(-2 230 200)">
       <circle cx="174" cy="126" r="48" fill={g('main')}/><circle cx="174" cy="126" r="38" fill="none" stroke="#fff" strokeDasharray="4 5" strokeWidth="3"/><text x="174" y="122" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">LOGO</text><text x="174" y="145" textAnchor="middle" fontSize="11" fontWeight="800" fill={c}>CUSTOM</text>
       <rect x="238" y="82" width="92" height="72" rx="18" fill={g('accent')}/><path d="M254 132 l18-24 16 15 12-10 18 19Z" fill="#fff" opacity=".9"/>
       <rect x="132" y="198" width="112" height="58" rx="29" fill={dark}/><text x="188" y="234" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff">LABEL</text>
       <path d="M268 198 h58 v58 h-58z" fill={b}/><path d="M326 198 l-24 24 h24Z" fill="#fff" opacity=".85"/><path d="M282 238 l14-18 12 11 9-7 12 14Z" fill="#fff"/>
       <circle cx="164" cy="300" r="25" fill={c}/><path d="M150 300 l10 10 20-22" stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round"/>
       {lines(212,290,[92,68],'#cbd5e1',16,7)}
     </g>
   </g>;
 }else if(kind==='mug'){
   scene=<g>{floor}
     <path d="M316 142 q78 8 70 76 q-7 64-82 58" fill="none" stroke="#e2e8f0" strokeWidth="34"/>
     <path d="M316 142 q78 8 70 76 q-7 64-82 58" fill="none" stroke="#ffffff" strokeWidth="24"/>
     <path d="M118 92 L330 92 L316 326 Q314 346 292 346 L154 346 Q132 346 130 326Z" fill={g('ceramic')}/>
     <ellipse cx="224" cy="92" rx="106" ry="24" fill="#fff"/><ellipse cx="224" cy="92" rx="88" ry="17" fill="#5b3427"/><ellipse cx="196" cy="88" rx="34" ry="6" fill="#8a5a44" opacity=".75"/>
     <path d="M132 150 Q224 128 318 150 L312 272 Q224 296 138 272Z" fill={g('main')}/>
     {landscape(168,166,112,70,14)}
     <text x="224" y="264" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff">MUG CUSTOM</text>
     <path d="M150 112 Q142 220 150 322" stroke="#fff" strokeOpacity=".75" strokeWidth="13" fill="none" strokeLinecap="round"/>
     <path d="M188 58 q14-18 0-34 M232 58 q14-18 0-34 M276 58 q14-18 0-34" stroke="#cbd5e1" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8"/>
   </g>;
 }else if(kind==='tumbler'){
   scene=<g>{floor}
     <rect x="178" y="42" width="104" height="38" rx="16" fill="#1e293b"/><rect x="196" y="24" width="68" height="28" rx="13" fill="#334155"/>
     <path d="M164 82 L296 82 L282 326 Q280 348 256 348 L204 348 Q180 348 178 326Z" fill={g('main')}/>
     <path d="M164 82 L296 82 L282 326 Q280 348 256 348 L204 348 Q180 348 178 326Z" fill={g('shine')}/>
     <path d="M168 150 Q230 128 292 150 L286 282 Q230 304 174 282Z" fill="#ffffff" opacity=".16"/>
     {landscape(188,164,84,72,14)}
     <text x="230" y="270" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">TUMBLER</text>
     <text x="230" y="292" textAnchor="middle" fontSize="11" fontWeight="800" fill={c}>UV PRINT</text>
     <path d="M190 96 Q184 220 192 332" stroke="#fff" strokeOpacity=".72" strokeWidth="12" fill="none" strokeLinecap="round"/>
     {Array.from({length:7}).map((_,i)=><circle key={i} cx={196+i*12} cy={318-(i%2)*8} r="3" fill="#fff" opacity=".55"/>)}
   </g>;
 }else if(kind==='plaque'){
   scene=<g>{floor}
     <path d="M154 54 L306 54 L330 310 L130 310Z" fill="#bae6fd" opacity=".38" stroke="#e0f2fe" strokeWidth="4"/>
     <path d="M154 54 L230 54 L196 310 L130 310Z" fill="#fff" opacity=".34"/>
     <path d="M176 78 L284 78 L300 286 L160 286Z" fill={g('main')} opacity=".94"/>
     <circle cx="230" cy="138" r="42" fill={g('accent')}/><path d="M230 108 l9 20 22 3-16 15 4 22-19-11-19 11 4-22-16-15 22-3Z" fill="#fff"/>
     <text x="230" y="214" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff">PLAKAT</text>
     <text x="230" y="240" textAnchor="middle" fontSize="13" fontWeight="800" fill={c}>AKRILIK CUSTOM</text>
     {lines(194,258,[72,50],'#ffffff',15,6,.75)}
     <rect x="112" y="310" width="236" height="30" rx="10" fill="#1e293b"/><rect x="132" y="318" width="196" height="7" rx="4" fill="#475569"/>
   </g>;
 }else if(kind==='box'||kind==='bag'){
   scene=<g>{floor}
     {kind==='box'?<g>
       <path d="M230 70 L360 132 L230 196 L100 132Z" fill={b}/>
       <path d="M100 132 L230 196 L230 344 L100 278Z" fill={g('main')}/>
       <path d="M360 132 L230 196 L230 344 L360 278Z" fill={dark}/>
       <path d="M230 70 L230 196 L360 132 M230 196 L100 132" stroke="#fff" strokeOpacity=".45" strokeWidth="3"/>
       <circle cx="164" cy="238" r="31" fill="#fff"/><path d="M148 238 l11 11 22-25" stroke={a} strokeWidth="7" fill="none" strokeLinecap="round"/>
       <text x="164" y="292" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff">PACKAGING</text>
       {lines(262,238,[62,46],'#ffffff',17,7,.72)}
     </g>:<g>
       <path d="M176 116 q54-76 108 0" fill="none" stroke={dark} strokeWidth="13"/>
       <path d="M126 116 L334 116 L356 344 L104 344Z" fill={g('main')}/>
       <path d="M126 116 L178 116 L166 344 L104 344Z" fill="#fff" opacity=".18"/>
       <circle cx="230" cy="205" r="48" fill="#fff"/><path d="M204 205 l18 18 36-42" stroke={a} strokeWidth="10" fill="none" strokeLinecap="round"/>
       <text x="230" y="292" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff">PAPER BAG</text>
     </g>}
   </g>;
 }else if(kind==='photo'){
   scene=<g>{floor}
     <rect x="72" y="62" width="316" height="252" rx="12" fill="#3f2d20"/><rect x="88" y="78" width="284" height="220" rx="7" fill="#fff"/>
     {landscape(104,94,252,188,5)}
     <path d="M104 94 L238 94 L150 282 L104 282Z" fill="#fff" opacity=".18"/>
     <path d="M176 314 L230 282 L284 314" stroke="#64748b" strokeWidth="10" fill="none"/>
   </g>;
 }else if(kind==='press'){
   scene=<g>{floor}
     <rect x="76" y="150" width="308" height="150" rx="24" fill="#334155"/>
     <rect x="96" y="102" width="268" height="82" rx="20" fill={g('main')}/>
     {[150,230,310].map((x,i)=><g key={x}><circle cx={x} cy="143" r="31" fill={i===1?c:'#e2e8f0'}/><circle cx={x} cy="143" r="13" fill="#64748b"/></g>)}
     <path d="M112 300 L348 300 L382 344 L78 344Z" fill="#f8fafc" stroke="#e2e8f0"/>
     {lines(142,314,[176,132],'#cbd5e1',14,6)}
     <rect x="104" y="210" width="92" height="54" rx="10" fill="#0f172a"/><path d="M118 248 l18-24 15 14 12-9 20 19Z" fill={b}/>
     {[228,268,308].map((x,i)=><circle key={x} cx={x} cy="226" r="13" fill={[a,b,c][i]}/>)}
     <text x="230" y="88" textAnchor="middle" fontSize="24" fontWeight="900" fill={dark}>OFFSET PRINT</text>
   </g>;
 }else if(kind==='lanyard'){
   scene=<g>{floor}
     <path d="M150 42 Q230 210 310 42" fill="none" stroke={a} strokeWidth="24"/>
     <path d="M150 42 Q230 210 310 42" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="10 12" opacity=".75"/>
     <rect x="206" y="174" width="48" height="34" rx="8" fill="#334155"/>
     <rect x="150" y="208" width="160" height="128" rx="16" fill={g('paper')} stroke="#e2e8f0"/>
     <circle cx="230" cy="252" r="25" fill={g('main')}/><circle cx="230" cy="244" r="10" fill="#fff"/><path d="M211 270 q19-18 38 0" fill="#fff"/>
     {lines(188,292,[84,58],'#cbd5e1',15,7)}
   </g>;
 }else if(kind==='envelope'){
   scene=<g>{floor}
     <rect x="70" y="104" width="320" height="218" rx="16" fill={g('paper')} stroke="#e2e8f0"/>
     <path d="M70 120 L230 238 L390 120 L390 104 L70 104Z" fill={g('main')}/>
     <path d="M70 322 L188 210 M390 322 L272 210" stroke="#cbd5e1" strokeWidth="3"/>
     <circle cx="230" cy="222" r="34" fill={g('accent')}/><path d="M214 222 l11 11 23-26" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round"/>
     {lines(104,282,[92,66],'#cbd5e1',16,7)}
   </g>;
 }else if(kind==='pin'||kind==='keychain'){
   scene=<g>{floor}
     {kind==='keychain'&&<><circle cx="230" cy="76" r="38" fill="none" stroke="#94a3b8" strokeWidth="12"/><rect x="218" y="104" width="24" height="42" rx="10" fill="#64748b"/></>}
     <circle cx="230" cy="218" r="104" fill={g('main')}/><circle cx="230" cy="218" r="86" fill="none" stroke="#fff" strokeDasharray="4 7" strokeWidth="4"/>
     <path d="M230 150 l20 43 47 6-34 32 8 47-41-23-41 23 8-47-34-32 47-6Z" fill={c}/>
     <path d="M164 158 Q196 126 248 132" stroke="#fff" strokeOpacity=".72" strokeWidth="14" fill="none" strokeLinecap="round"/>
   </g>;
 }else{
   scene=<g>{floor}{sheetStack()}
     <g transform="rotate(-3 230 200)">
       {landscape(142,82,176,112,13)}
       <text x="230" y="232" textAnchor="middle" fontSize="24" fontWeight="900" fill={dark}>{label.toUpperCase()}</text>
       {lines(168,254,[124,92,108],'#cbd5e1',17,8)}
       <rect x="176" y="306" width="108" height="24" rx="12" fill={a}/><text x="230" y="323" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">FULL COLOR</text>
     </g>
   </g>;
 }

 return <svg className="product-art" viewBox="0 0 460 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label={'Ilustrasi dummy '+product.name}>
  <defs>
   <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={light}/><stop offset=".55" stopColor="#ffffff"/><stop offset="1" stopColor={c} stopOpacity=".42"/></linearGradient>
   <linearGradient id={`${uid}-main`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={b}/><stop offset=".52" stopColor={a}/><stop offset="1" stopColor={dark}/></linearGradient>
   <linearGradient id={`${uid}-accent`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c}/><stop offset="1" stopColor={b}/></linearGradient>
   <linearGradient id={`${uid}-paper`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".72" stopColor={paper}/><stop offset="1" stopColor="#e8edf3"/></linearGradient>
   <linearGradient id={`${uid}-ceramic`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#dbe4ee"/><stop offset=".2" stopColor="#ffffff"/><stop offset=".72" stopColor="#f8fafc"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
   <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7dd3fc"/><stop offset=".62" stopColor="#e0f2fe"/><stop offset="1" stopColor="#fef3c7"/></linearGradient>
   <linearGradient id={`${uid}-shine`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".34"/><stop offset=".28" stopColor="#fff" stopOpacity=".04"/><stop offset=".72" stopColor="#000" stopOpacity=".05"/><stop offset="1" stopColor="#000" stopOpacity=".18"/></linearGradient>
   <pattern id={`${uid}-dots`} width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill={a} opacity=".2"/><circle cx="12" cy="12" r="1.2" fill={dark} opacity=".14"/></pattern>
   <pattern id={`${uid}-diagonal`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><rect width="8" height="22" fill="#fff" opacity=".2"/></pattern>
  </defs>
  <rect width="460" height="400" fill={g('bg')}/>
  <circle cx="410" cy="34" r="104" fill={b} opacity=".14"/><circle cx="28" cy="366" r="96" fill={a} opacity=".1"/>
  <rect width="460" height="400" fill={g('dots')} opacity=".32"/>
  <g transform={`translate(${slide===1?-5:slide===2?5:0} ${slide===1?3:0})`}>{scene}</g>
  <rect width="460" height="400" fill="none" stroke="#ffffff" strokeOpacity=".55"/>
 </svg>;
}
