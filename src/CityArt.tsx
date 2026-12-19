// @ts-nocheck
// Diorama isometrik dari file user City_Selection_Cards.html:
// Semarang = Lawang Sewu + Tugu Muda + Kota Lama, Solo = Keraton + gapura.
// Generator SVG diporting apa adanya; tanpa library tambahan.

const S=7,f=n=>n.toFixed(1);
const P=(x,y,z)=>[(x-y)*.866*S,(x+y)*.5*S-z*S];
const pt=(x,y,z)=>P(x,y,z).map(f).join(',');
function sh(c,k){const n=parseInt(c.slice(1),16);return'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k))))+')'}
const pg=(a,fill,ex='')=>`<polygon points="${a.map(p=>pt(...p)).join(' ')}" fill="${fill}" ${ex}/>`;
const E='stroke="rgba(0,0,0,.11)" stroke-width=".5" stroke-linejoin="round"';
function shadow(x,y,w,d,h){const dx=h*.55,dy=h*.22;let o='';for(let i=0;i<=3;i++){const a=dx*i/3,b=dy*i/3;o+=pg([[x+a,y+b,1.4],[x+w+a,y+b,1.4],[x+w+a,y+d+b,1.4],[x+a,y+d+b,1.4]],'#000')}
 return`<g clip-path="url(#hc)"><g opacity=".2">${o}</g></g>`}
function box(x,y,z,w,d,h,c,ns){const a=x+w,b=y+d,t=z+h;
 return(ns?'':shadow(x,y,w,d,h+z-1.2))+pg([[x,b,z],[a,b,z],[a,b,t],[x,b,t]],sh(c,.9),E)+pg([[a,y,z],[a,b,z],[a,b,t],[a,y,t]],sh(c,.68),E)+pg([[x,y,t],[a,y,t],[a,b,t],[x,b,t]],sh(c,1.07),E)}
function hexp(R,z,h,side,top){let o='';const v=[...Array(6)].map((_,i)=>[R*Math.cos(i*Math.PI/3),R*Math.sin(i*Math.PI/3)]);
 for(let i=0;i<6;i++){const a=v[i],b=v[(i+1)%6],m=(i+.5)*Math.PI/3,nx=Math.cos(m),ny=Math.sin(m);if(nx+ny<.01)continue;
  o+=pg([[a[0],a[1],z],[b[0],b[1],z],[b[0],b[1],z+h],[a[0],a[1],z+h]],sh(side,.8+.14*(ny-nx)),E)}
 return o+pg(v.map(p=>[p[0],p[1],z+h]),top,E)}
function cyl(cx,cy,z,r,h,c,top){const rx=1.2247*r*S,ry=.7071*r*S,[X,Yb]=P(cx,cy,z),Yt=Yb-h*S;
 const d=`M${f(X-rx)},${f(Yt)}L${f(X-rx)},${f(Yb)}A${f(rx)},${f(ry)} 0 0 0 ${f(X+rx)},${f(Yb)}L${f(X+rx)},${f(Yt)}Z`;
 return`<path d="${d}" fill="${sh(c,.9)}" ${E}/><path d="${d}" fill="url(#cs)"/><ellipse cx="${f(X)}" cy="${f(Yt)}" rx="${f(rx)}" ry="${f(ry)}" fill="${top||sh(c,1.08)}" ${E}/>`}
function pyr(cx,cy,z,hw,h,c){const ap=[cx,cy,z+h];
 return pg([[cx-hw,cy+hw,z],[cx+hw,cy+hw,z],ap],sh(c,.95),E)+pg([[cx+hw,cy-hw,z],[cx+hw,cy+hw,z],ap],sh(c,.66),E)}
const winY=(x,y,z,w,h,c='#5b4a3c')=>pg([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],c);
const winX=(x,y,z,w,h,c='#4a3b30')=>pg([[x,y,z],[x,y+w,z],[x,y+w,z+h],[x,y,z+h]],c);
let tc=0;
function tree(x,y,z,s=1){const [X,Y]=P(x,y,z+2.2*s),r=s*12;const c=[[-7,5,.9,'g2'],[7,6,.88,'g1'],[0,-3,1.05,'g1'],[-5,-8,.8,'g3'],[6,-7,.82,'g2'],[0,-14,.7,'g3']];
 return`<ellipse cx="${f(P(x+.9,y+.3,z)[0])}" cy="${f(P(x+.9,y+.3,z)[1])}" rx="${f(11*s)}" ry="${f(4.5*s)}" fill="#000" opacity=".22"/>`+box(x-.22,y-.22,z,.44,.44,2.2*s,'#6b4a32',1)+
 `<g class="tree" style="animation-delay:-${(tc++*.9)%5}s">`+c.map(([a,b,k,g])=>`<circle cx="${f(X+a*s)}" cy="${f(Y+b*s+3)}" r="${f(r*k)}" fill="url(#${g})"/>`).join('')+'</g>'}
function lamp(x,y,z){return box(x-.12,y-.12,z,.24,.24,3.6,'#3c3c40')+box(x-.3,y-.3,z+3.6,.6,.6,.45,'#fff8dc',1)}
const frame=(k,i)=>i.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('');
function semarang(){const Z=1.45,it=[];let o=hexp(14,0,1.2,'#f4f2ee','#ebe8e1')+hexp(12.9,1.2,.25,'#3a7a3c','#3b7d3d');
 // Lawang Sewu
 let l=box(-6,-11,Z,12,3,3.2,'#f2ede3')+box(-6.3,-11.3,Z+3.2,12.6,3.6,.7,'#b5603a')+box(-1.5,-11.3,Z,3,3.6,5.4,'#f5f0e6');
 [-5.2,-3.8,-2.4,1.6,3,4.4].forEach(x=>{l+=winY(x,-8,Z+.8,.8,1.7)});
 l+=winY(-.6,-7.7,Z+.9,1.2,2.2,'#5b4a3c')+pyr(0,-9.5,Z+5.4,2.2,2.2,'#6c5a4c')+pyr(0,-9.5,Z+7.4,.5,1.1,'#d9a441');
 [-5.5,4.6].forEach(x=>{l+=box(x,-10.6,Z+3.9,.9,.9,.5,'#f5f0e6',1)});
 it.push([-9.5,l]);
 // Tugu Muda + plaza
 it.push([0,cyl(0,0,Z,6.4,.3,'#b9bbb8')+cyl(0,0,Z+.3,3.7,.5,'#f0efec')+cyl(0,0,Z+.7,3.1,.12,'#7fb0c4','url(#wt)')+
  box(-.7,-.7,Z+.8,1.4,1.4,.8,'#f4f2ee')+box(-.42,-.42,Z+1.6,.84,.84,3.4,'#f8f6f2')+box(-.58,-.58,Z+5,1.16,1.16,.3,'#e3e0d9')+pyr(0,0,Z+5.3,.5,1.2,'#d9a441')]);
 // Kota Lama
 let k=box(7.5,-3,Z,4,5,2.6,'#efe3cc')+box(7.2,-3.3,Z+2.6,4.6,5.6,.35,'#c9b48e')+cyl(9.5,-.5,Z+2.95,1.7,.9,'#74978c')+cyl(9.5,-.5,Z+3.85,.5,.5,'#e8e2d4');
 [-2,-.6,.8].forEach(y=>{k+=winX(11.5,y,Z+.8,.8,1.5)});[8.2,9.6].forEach(x=>{k+=winY(x,2,Z+.8,.8,1.5)});it.push([7,k]);
 let k2=box(-10.5,1.5,Z,3.4,3.2,2.2,'#e9d6b4')+pyr(-8.8,3.1,Z+2.2,2.6,1.6,'#a4472f');[-9.9,-8.5].forEach(x=>{k2+=winY(x,4.7,Z+.7,.8,1.3)});it.push([-6,k2]);
 it.push([-2,box(-9.2,-2,Z,2.2,5,.7,'#2f6b34')]);it.push([8,box(3.5,5,Z,5,1.6,.7,'#2f6b34')]);
 [[-5.8,5.8],[5.8,5.8],[5.8,-5.8],[-5.8,-5.8]].forEach(([x,y])=>it.push([x+y,lamp(x,y,Z)]));
 [[9,-6.5,1.05],[-9,-5,1],[3,9.5,1.1],[-4.5,9.5,.95],[-8.8,8,.9]].forEach(([x,y,s])=>it.push([x+y,tree(x,y,Z,s)]));
 return o+frame(0,it)}
function solo(){const Z=1.2,it=[];let o=hexp(14,0,1.2,'#f3f1ed','#2b2d32');
 for(let j=0;j<6;j++)o+=pg([[-4,.4+j*1.05,Z],[-1.8,.4+j*1.05,Z],[-1.8,.9+j*1.05,Z],[-4,.9+j*1.05,Z]],'#ececec');
 [-12,-9.5,-7,-4.8,-.4,1.8,4].forEach(x=>{o+=pg([[x,3.05,Z],[x+1.4,3.05,Z],[x+1.4,3.35,Z],[x,3.35,Z]],'#d9d9d9')});
 o+=box(-9,-10,Z,14,8,.4,'#ece8df');
 let p=box(-7.5,-8.7,Z+.4,8,5.4,.55,'#f3f0e9'),cs=[];
 [-7.3,-3.8,-.3].forEach(x=>[-8.5,-4.4].forEach(y=>cs.push([x+y,box(x,y,Z+.95,.55,.55,2.6,'#f6f3ec')])));
 p+=frame(0,cs)+winY(-5.5,-3.3,Z+.95,3.2,.0,'#000')+pyr(-3.5,-6,Z+3.5,4.9,1.7,'#6a4731')+pyr(-3.5,-6,Z+5.1,3,1.5,'#7b5439')+pyr(-3.5,-6,Z+6.5,1.1,.9,'#8a6040')+pyr(-3.5,-6,Z+7.3,.45,1.2,'#d4a944');
 it.push([-9.5,p]);
 it.push([-5,box(3.6,-9.6,Z+.4,2,2,4.6,'#f3f0e9')+box(3.3,-9.9,Z+5,2.6,2.6,.5,'#e0dcd2')+pyr(4.6,-8.6,Z+5.5,1.6,1.7,'#6a4731')]);
 let g=box(7,.6,Z,1.7,1.7,4,'#f7f5f0')+box(6.8,.4,Z+4,2.1,2.1,.45,'#e4e0d6')+pyr(7.85,1.45,Z+4.45,1.1,1.1,'#a4472f');
 g+=box(7.3,2.3,Z+3,1.1,2.7,.65,'#ece8de')+box(7,5,Z,1.7,1.7,4,'#f7f5f0')+box(6.8,4.8,Z+4,2.1,2.1,.45,'#e4e0d6')+pyr(7.85,5.85,Z+4.45,1.1,1.1,'#a4472f');
 it.push([9,g]);
 [[7.5,-6.5,2.4,8.7,-5.3],[5.3,7.3,2.4,6.5,8.5]].forEach(([x,y,w,tx,ty])=>it.push([tx+ty,box(x,y,Z,w,w,.45,'#dedad2')+tree(tx,ty,Z+.45,1.05)]));
 it.push([-10.8,tree(-8.2,-2.6,Z+.4,.95)]);it.push([-8,lamp(-2,8.2,Z)]);
 return o+frame(0,it)}

const DEFS = `<defs>
<radialGradient id="g1" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8fc05a"/><stop offset=".6" stop-color="#4f8a3a"/><stop offset="1" stop-color="#2f5f2a"/></radialGradient>
<radialGradient id="g2" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6fae52"/><stop offset=".6" stop-color="#3f7c36"/><stop offset="1" stop-color="#27552a"/></radialGradient>
<radialGradient id="g3" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#a6cf6c"/><stop offset=".6" stop-color="#5f9a43"/><stop offset="1" stop-color="#3a6e30"/></radialGradient>
<linearGradient id="cs" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
<linearGradient id="wt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9dbe8"/><stop offset="1" stop-color="#6e9fb5"/></linearGradient>
<clipPath id="hc"><polygon points="${[...Array(6)].map((_,i)=>pt(12.9*Math.cos(i*Math.PI/3),12.9*Math.sin(i*Math.PI/3),1.4)).join(' ')}"/></clipPath>
<filter id="gr" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 -.12" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gg"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge></filter>
<filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>`;
const wrap = (s:string)=>`<ellipse cx="8" cy="24" rx="100" ry="56" fill="#000" opacity=".2" filter="url(#bl)"/><g filter="url(#gr)">${s}</g>`;
const ART: Record<string,string> = { Semarang: wrap(semarang()), Surakarta: wrap(solo()) };

export default function CityArt({variant}:{variant:string}){
  const html = DEFS + (ART[variant] || ART.Semarang);
  return <svg className="city-art city-art-3d city-diorama" viewBox="-112 -118 224 200" role="img"
    aria-label={variant==='Surakarta' ? 'Diorama Keraton Solo' : 'Diorama Lawang Sewu dan Tugu Muda Semarang'}
    dangerouslySetInnerHTML={{__html: html}} />;
}
