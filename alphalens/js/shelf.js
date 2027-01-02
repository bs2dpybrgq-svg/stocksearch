/* Books: the shelf on the home page (rack), the bookcase on the Books page (kase), and the way into a book (dive).
   Only transforms move, so it stays smooth. */
(()=>{const S=window.SS;if(!S?.books)return;
const {L,$,$$,esc,ext,ic}=S,{BK,cover}=S.books;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const book1=i=>`<a class="bk c${BK[i][3]}" href="#book-${i}" draggable="false" aria-label="${esc(BK[i][0])}, ${esc(BK[i][1])}"><span class="sp" translate="no"><b>${esc(BK[i][0])}</b></span>${cover(i)}</a>`;
/* row holds .bk links; o: start = the first open book, pick(i) = a book was opened */
const rack=(row,I,o)=>{const B=$$('.bk',row).map((a,i)=>({a,i,sp:$('.sp',a),cv:$('.cv',a),w0:32+(I[i]*7)%5*3,k:.88+(I[i]*13)%7*.02,o:0,z:0,vz:0,p:0,in:calm()?1:0}));
 let cur=-1,W=0,H=0,sh=NaN,seen=calm(),at0=0,lean=0,px=null,on=false,raf=0,was=0;
 const size=()=>{W=row.clientWidth;H=row.clientHeight-28;B.forEach(b=>{b.w=b.w0;b.h=H*b.k;b.c=b.h*2/3;b.a.style.height=b.h+'px';b.sp.style.width=b.w+'px';b.cv.style.width=b.c+'px';b.cv.style.left=b.w+'px'});sh=NaN;wake()};
 const pick=i=>{i=clamp(i,0,B.length-1);if(i===cur)return;lean+=clamp(i-cur,-3,3)*(cur<0?0:1.6);cur=i;B.forEach((x,j)=>x.a.classList.toggle('on',j===i));o.pick(I[i]);wake()};
 const step=d=>{if(!W)return false;const c=calm(),now=performance.now();if(!seen){seen=true;at0=now}let busy=false,x=0;lean*=Math.exp(-d*7);
  for(const b of B){const go=b.i===cur?1:0,q=c?1:1-Math.exp(-d*9);b.o+=(go-b.o)*q;if(Math.abs(go-b.o)<.002)b.o=go;else busy=true;
   if(b.in<1){busy=true;b.in=clamp((now-at0-b.i*42)/520)}b.e=1-(1-b.in)**3;
   const want=c?0:clamp(lean*Math.exp(-Math.abs(b.i-cur)*.35),-7,7);b.vz+=((want-b.z)*120-b.vz*11)*d;b.z+=b.vz*d;if(c)b.z=0;if(Math.abs(b.z)+Math.abs(b.vz)>.03)busy=true;
   /* the books beside the pointer come forward a little, like under a passing hand */
   const near=px==null||c?0:Math.exp(-((((b.x||0)+b.w/2+(sh||0)-px)/70)**2));b.p+=(near-b.p)*(c?1:1-Math.exp(-d*12));if(Math.abs(near-b.p)>.01)busy=true;
   const th=b.o*64*Math.PI/180;b.x=x;b.pw=b.w*Math.cos(th)+b.c*Math.sin(th)*.93;x+=b.pw+1+b.o*14}
  const k=B[cur],need=x>W-48?clamp(W/2-(k.x+k.pw/2),W-x-24,24):(W-x)/2;sh=isNaN(sh)||c?need:sh+(need-sh)*(1-Math.exp(-d*8));if(Math.abs(need-sh)>.4)busy=true;
  for(const b of B){b.a.style.transform=`translate3d(${sh+b.x+b.o*7}px,${-(1-b.e)*70-b.o*10-b.p*6}px,${b.o*46+b.p*26}px) rotateZ(${b.z*(1-b.o)-(1-b.e)*14}deg) rotateY(${-b.o*64}deg)`;b.a.style.opacity=Math.min(1,b.e*2.4);b.cv.style.visibility=b.o>.01?'':'hidden';b.cv.style.filter=b.o===1?'':`brightness(${(.4+.6*b.o).toFixed(2)})`}
  return busy||Math.abs(lean)>.02};
 const run=now=>{raf=0;if(!row.isConnected)return;const d=Math.min(.05,(now-was)/1000||.016);was=now;if(step(d)&&on)raf=requestAnimationFrame(run)},wake=()=>{if(on&&!raf&&!document.hidden){was=performance.now();raf=requestAnimationFrame(run)}};
 new IntersectionObserver((E,ob)=>{if(!row.isConnected)return ob.disconnect();on=E.at(-1).isIntersecting;wake()}).observe(row);
 /* the book under the pointer turns to show its cover; a finger drawn along the shelf does the same */
 let hold=null,moved=false;const under=x=>{const q=x-row.getBoundingClientRect().left-sh;let b=B[0],bd=1e9;for(const o of B){const d=q<o.x?o.x-q:q>o.x+o.pw?q-o.x-o.pw:0;if(d<bd){bd=d;b=o}}return b.i};
 row.onpointermove=v=>{if(v.pointerType==='mouse'){px=v.clientX-row.getBoundingClientRect().left;pick(under(v.clientX));return wake()}if(hold){const d=hold.x-v.clientX;if(Math.abs(d)>6)moved=true;pick(hold.i+Math.round(d/26))}};
 row.onpointerleave=()=>{px=null;hold=null;wake()};row.onpointerdown=v=>{moved=false;if(v.pointerType!=='mouse')hold={x:v.clientX,i:cur}};row.onpointerup=row.onpointercancel=()=>hold=null;
 B.forEach(b=>{b.a.onfocus=()=>{if(b.a.matches(':focus-visible'))pick(b.i)};b.a.onclick=v=>{if(moved||cur!==b.i&&v.detail){v.preventDefault();v.stopPropagation();if(!moved)pick(b.i)}}});
 new ResizeObserver(()=>{if(row.isConnected)size()}).observe(row);pick(o.start(innerWidth));size();step(0);return{cover:()=>B[cur].cv}};

/* ---------- the home page ---------- */
const home=e=>{const I=Object.keys(BK).map(Number).sort((a,b)=>a*11%37-b*11%37||a-b);
 e.innerHTML=`<div class="wrap hmh"><h2>${L(`${I.length} ספרי השקעות, כל אחד בחמישה פרקים קצרים`,`${I.length} investing books, each in five short chapters`)}</h2><a class="btn" href="#learn-books">${L('לכל הספרים','All books')}</a></div><div class="shf-r" dir="ltr"><div class="shf-b">${I.map(i=>book1(i)).join('')}</div></div><div class="shf-p"></div><div class="wrap shf-i"><div><h3 dir="ltr" translate="no"></h3><p></p></div><a class="btn main">${L('התחל לקרוא','Start reading')}</a></div>`;
 const t=$('h3',e),p=$('.shf-i p',e),go=$('.shf-i .btn',e);const r=rack($('.shf-r',e),I,{start:w=>w<760?2:Math.floor(I.length/2)-1,pick:i=>{t.textContent=BK[i][0];p.textContent=L(BK[i][4],BK[i][5]);go.href='#book-'+i}});go.cover=r.cover};

/* ---------- the bookcase: one shelf for each subject. The covers face out, and the names are on the edge of the shelf ---------- */
const PROP=['<path class="p1" d="M44 118h32M60 118V74"/><path class="p2" d="M60 76C40 74 30 58 30 40c18 2 30 14 30 36zM60 70c2-20 14-32 32-34 0 18-12 32-32 34zM60 60C52 44 54 26 62 14c10 12 10 30-2 46z"/><path class="p3" d="M38 118h44l-6 34H44z"/>',
 '<path class="p1" d="M60 26v116M22 40h76M36 150h48M46 142h28"/><path class="p3" d="M8 84h32a16 14 0 0 1-32 0zM80 84h32a16 14 0 0 1-32 0z"/><path class="p1" d="M24 40 8 84M24 40l16 44M96 40 80 84M96 40l16 44"/><circle class="p3" cx="60" cy="24" r="6"/>',
 '<path class="p3" d="M28 20h64v9H28zM28 143h64v9H28z"/><path class="p1" d="M36 29c0 34 20 40 20 57s-20 23-20 57M84 29c0 34-20 40-20 57s20 23 20 57"/><path class="p2" d="M44 58h32c-4 12-12 18-14 28h-4c-2-10-10-16-14-28zM42 143c0-14 10-20 18-26 8 6 18 12 18 26z"/>',
 '<circle class="p2" cx="60" cy="70" r="38"/><path class="p1" d="M60 32c-22 22-22 54 0 76M60 32c22 22 22 54 0 76M60 32v76M23 62h74M28 88h64"/><path class="p1" d="M78 22a52 52 0 1 1-52 86M60 122v22"/><path class="p3" d="M36 144h48v8H36z"/>'];
const EZ='cubic-bezier(.22,1,.36,1)';let out=null;
/* the place of a book on the shelf is empty while the book is in the hand */
const gone=a=>{out?.classList.remove('gone');out=a;a?.classList.add('gone')};
const kase=(e,o)=>{const wide=new Set();let G=[],now={};
 const book=i=>{const x=o.at(i);return `<li><a class="bf" data-i="${i}" href="#book-${i}" aria-haspopup="dialog" draggable="false"><span class="bf-c">${cover(i)}${x?x[1]?`<i class="mk ok">${ic('check',13)}</i>`:`<i class="mk" style="--p:${(x[0]+1)/o.N}"></i>`:''}</span>${o.tag('b',i)}<small>${o.small(i)}</small></a></li>`};
 const fit=()=>$$('.bay',e).forEach(b=>{const u=$('ul',b),n=getComputedStyle(u).gridTemplateColumns.split(' ').length,k=u.children.length%n,p=$('.prop',b);b.classList.toggle('bare',!k||n-k<2||getComputedStyle(u).gridAutoFlow==='column');const w=$('.bay-w',b);if(w)w.hidden=!b.classList.contains('wide')&&u.children.length*u.children[0].offsetWidth<=u.clientWidth});
 const draw=(g,q={})=>{G=g;now=q;const was=q.soft&&!calm()?new Map($$('.bf',e).map(a=>[a.dataset.i,a.getBoundingClientRect()])):null;
  e.innerHTML=G.map(([n,I],j)=>`<section class="bay${q.found||wide.has(n)?' wide':''}" aria-label="${n}"><header><h2>${n} <small>${I.length}</small></h2>${q.found?'':`<button type="button" class="bay-w" aria-expanded="${wide.has(n)}">${wide.has(n)?L('פחות','Less'):L('הצג הכול','Show all')}</button>`}</header><div class="bay-s"><ul>${I.map(book).join('')}</ul><svg class="prop" viewBox="0 0 120 152" aria-hidden="true">${PROP[j%4]}</svg></div></section>`).join('')||`<div class="bay-0"><p>${q.none}</p><button type="button" class="btn">${L('הצג את כל הספרים','Show all the books')}</button></div>`;
  $$('.bay',e).forEach((b,j)=>{const w=$('.bay-w',b);if(w)w.onclick=()=>{const n=G[j][0];wide.has(n)?wide.delete(n):wide.add(n);draw(G,{...now,soft:true});$$('.bay-w',e)[j].focus({preventScroll:true})}});const z=$('.bay-0 .btn',e);if(z)z.onclick=q.all;fit();
  /* books that stay move to their new place, and the others appear where they stand */
  if(was)for(const a of $$('.bf',e)){const r=a.getBoundingClientRect(),w=was.get(a.dataset.i);if(r.bottom<0||r.top>innerHeight)continue;const dx=w?w.left-r.left:0,dy=w?w.top-r.top:0;
   if(!w)a.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'none'}],{duration:240,easing:EZ});else if(Math.abs(dx)+Math.abs(dy)>1)a.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:380,easing:EZ})}};
 e.onclick=v=>{const a=v.target.closest('.bf');if(!a||ext.touring||v.button||v.metaKey||v.ctrlKey||v.shiftKey||v.altKey)return;v.preventDefault();o.open(+a.dataset.i,G.flatMap(g=>g[1]),a)};
 new ResizeObserver((_,ob)=>{if(!e.isConnected)return ob.disconnect();fit()}).observe(e);
 /* a book that was read goes back to its place */
 const home=i=>{const a=$(`.bf[data-i="${i}"]`,e);if(!a)return;a.scrollIntoView({block:'center',inline:'center',behavior:'instant'});a.focus({preventScroll:true});if(!calm())$('.bf-c',a).animate([{transform:'translateY(-46px) scale(1.14)',opacity:0},{transform:'translateY(-30px) scale(1.1)',opacity:1,offset:.3},{transform:'none',opacity:1}],{duration:760,easing:EZ})};
 return{draw,home}};
/* the cover flies from the shelf to the window that tells about the book. Returns what to do when the window closes */
const take=(a,to,box)=>{gone(a);const c=$('.cv',a),f=document.createElement('div');
 if(!calm()&&f.showPopover){const r=c.getBoundingClientRect(),b=box.getBoundingClientRect(),k=b.width/box.offsetWidth||1,t=to.getBoundingClientRect(),mx=b.left+b.width/2,my=b.top+b.height/2,x=mx+(t.left-mx)/k,y=my+(t.top-my)/k,w=t.width/k;
  f.className='fly';f.popover='manual';f.setAttribute('aria-hidden','true');f.style.cssText=`left:${x}px;top:${y}px;width:${w}px`;f.append(c.cloneNode(true));document.body.append(f);f.showPopover();to.style.visibility='hidden';
  f.animate([{transform:`translate(${r.left-x}px,${r.top-y}px) scale(${r.width/w})`},{transform:'none'}],{duration:420,easing:EZ}).finished.finally(()=>{to.style.visibility='';f.remove()})}
 return()=>{const x=out;f.remove();gone(null);if(!x?.isConnected)return;const r=x.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-80||r.right<0||r.left>innerWidth)x.scrollIntoView({block:'center',inline:'center',behavior:calm()?'instant':'smooth'});x.focus({preventScroll:true});if(!calm())$('.bf-c',x).animate([{transform:'translateY(-18px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:EZ})}};
const point=i=>{const a=$(`#kase .bf[data-i="${i}"]`);if(a)gone(a)};

/* ---------- into the book ---------- */
/* The cover opens and the camera moves through the paper inside, sheet after sheet, past the names of the five chapters, until the last sheet is the page itself. */
const ARCH='M-31 58V-22C-31 -44 -17 -58 0 -58S31 -44 31 -22V58Z',RING='M0 -40A34 40 0 0 1 34 0A34 40 0 0 1 0 40A34 40 0 0 1 -34 0A34 40 0 0 1 0 -40Z',GATE='M-30 50L-34 -14L0 -56L34 -14L30 50Z';
let diving=null;
const dive=(i,from,href='#book-'+i)=>{if(diving)return;const go=()=>{location.hash=href};if(calm()||!from)return go();
 const r0=from.getBoundingClientRect(),dlg=$('dialog[open]');if(dlg)dlg.close();if(r0.width<8||r0.bottom<0||r0.top>innerHeight)return go();
 const VW=innerWidth,VH=innerHeight,h=Math.min(VH*.74,VW*.72*1.5),w=h*2/3,P=1200,GAP=250,n=7,pp=S.paper?.()||'paper',k=BK[i][3];
 const e=document.createElement('div');e.className='dive c'+k;e.dataset.pp=pp;e.setAttribute('aria-hidden','true');
 /* each sheet has an opening, and the sheet in front of it throws its shadow on it */
 const cut=j=>[ARCH,RING,GATE][(j+i)%3];
 const sheet=j=>`<svg class="dv-s" data-z="${-j*GAP}" viewBox="-50 -75 100 150" style="--m:${Math.max(0,88-j*15)}%;--d:${Math.max(0,30-j*5)}%"><clipPath id="dv${j}"><path clip-rule="evenodd" d="M-50 -75H50V75H-50Z${cut(j)}"/></clipPath><path class="sh" fill-rule="evenodd" d="M-50 -75H50V75H-50Z${cut(j)}"/>${j?`<g clip-path="url(#dv${j})"><path class="sw" d="${cut(j-1)}" transform="translate(0 2.5)"/><path class="sw" d="${cut(j-1)}" transform="translate(0 2.5)" style="stroke-width:16"/><path class="sw" d="${cut(j-1)}" transform="translate(0 2.5)" style="stroke-width:26"/></g>`:''}<path class="ed" d="${cut(j)}"/></svg>`;
 e.innerHTML=`<div class="dv-b"></div><div class="dv-v"><div class="dv-c" style="width:${w}px;height:${h}px">${Array.from({length:n},(_,j)=>sheet(j)).join('')}<svg class="dv-a" data-z="${-.5*GAP}" viewBox="0 0 120 108">${BK[i][6]}</svg><div class="dv-e" data-z="${-n*GAP}"></div><div class="dv-k" data-z="4">${cover(i)}<i></i></div></div></div>`;
 document.body.append(e);const view=$('.dv-v',e),cam=$('.dv-c',e),lid=$('.dv-k',e),back=$('.dv-b',e),front=$('.cv',lid);
 /* the chapter names, when they have arrived in time */
 S.lib.load().then(T=>{if(!diving||diving.t>.42)return;T[i].forEach((c,j)=>{const a=document.createElement('p');a.className='dv-t';a.dataset.z=-(j+1.6)*GAP;a.dataset.y=(j%2?.12:-.12)*h;a.innerHTML=`<b>${j+1}</b>${esc(L(c[0],c[1]))}`;cam.append(a);list()})}).catch(()=>{});
 let A=[];const list=()=>{A=$$('[data-z]',cam).filter(x=>x!==lid).map(x=>({x,z:+x.dataset.z,dy:+x.dataset.y||0,in:x.matches('.dv-t')?[60,190,380,560]:x.matches('.dv-a')?[-999,-998,60,300]:[-9999,-9998,P*.55,P*.86],s:x.matches('.dv-s,.dv-e')?1+(-x.dataset.z/GAP)*.2:1}))};list();
 let mx=0,my=0,cx=0,cy=0,raf=0,t0=performance.now(),last=t0;const ME=diving={t:0},T=2500,hid=from.style.visibility;from.style.visibility='hidden';
 const mv=v=>{mx=v.clientX/VW-.5;my=v.clientY/VH-.5},ez=t=>1-(1-t)**3,io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,seg=(t,a,b)=>clamp((t-a)/(b-a));
 const end=()=>{if(ME.done)return;ME.done=1;cancelAnimationFrame(raf);removeEventListener('pointermove',mv);removeEventListener('keydown',key,true);from.style.visibility=hid;e.classList.add('full');go();
  const a=$('#ra');a?.animate([{transform:'scale(.9)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'});e.animate([{opacity:1},{opacity:0}],{duration:460,easing:'ease'}).finished.finally(()=>{e.remove();diving=null})};
 ME.end=end;const key=v=>{if(['Escape','Enter',' '].includes(v.key)){v.preventDefault();v.stopPropagation();end()}};
 const zEnd=n*GAP+P-P*Math.min(w*(1+n*.2)/VW,h*(1+n*.2)/VH)*.82;
 const frame=now=>{const t=ME.t=clamp((now-t0)/T),d=Math.min(.05,(now-last)/1000);last=now;cx+=(mx-cx)*(1-Math.exp(-d*6));cy+=(my-cy)*(1-Math.exp(-d*6));
  const f=ez(seg(t,0,.24)),op=io(seg(t,.2,.5)),z=(seg(t,.24,1)**2.1)*zEnd,x0=r0.left+r0.width/2-VW/2,y0=r0.top+r0.height/2-VH/2;
  back.style.opacity=f;const sc=r0.height/h;
  cam.style.transform=`translate3d(${x0*(1-f)}px,${y0*(1-f)}px,0) scale(${sc+(1-sc)*f}) rotateX(${-cy*9*f}deg) rotateY(${cx*13*f+(1-f)*-26}deg)`;
  lid.style.transform=`translateZ(${4+z}px) rotateY(${-op*150}deg)`;lid.style.opacity=1-seg(t,.44,.56);front.style.visibility=op*150>88?'hidden':'';
  for(const a of A){const q=a.z+z;a.x.style.visibility=q>P*.93||op<=0&&a.z<0?'hidden':'';const [f0,f1,f2,f3]=a.in;a.x.style.opacity=Math.min(clamp((q-f0)/(f1-f0)),clamp((f3-q)/(f3-f2)));a.x.style.transform=`translate(-50%,-50%) translate3d(0,${a.dy}px,${q}px) scale(${a.s})`}
  if(t<1)raf=requestAnimationFrame(frame);else end()};
 addEventListener('pointermove',mv);addEventListener('keydown',key,true);e.onclick=end;frame(t0)};
/* a press on any book goes in through its cover */
document.addEventListener('click',v=>{if(v.defaultPrevented||v.button||v.metaKey||v.ctrlKey||v.shiftKey||v.altKey)return;const a=v.target.closest?.('a[href^="#book-"]'),i=a?.getAttribute('href').slice(6);if(!a||!BK[i])return;const c=a.cover?.()||$('.cv',a)||$('.cv',a.closest('dialog.bki')||a);if(!c)return;v.preventDefault();if(a.matches('[data-again]'))S.lib.again(i);dive(+i,c)});
document.addEventListener('pointerover',v=>{if(v.target.closest?.('.bk,a[href^="#book-"]'))S.lib.load().catch(()=>{})},{passive:true});
ext.shelf={home,kase,take,point};S.dive=dive;/* the last step at once, for the tour */dive.end=()=>diving?.end?.()})();
