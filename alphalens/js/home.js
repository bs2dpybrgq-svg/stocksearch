// The home page: every company as a circle, sized by revenue. Scrolling sorts the same circles in four ways.
// Below it: today's articles, a receipt for $100 of sales, and what large investors hold. Premium's band is in premium.js.
(() => {
const S=window.SS;if(!S)return;
const {L,$,$$,esc,DB,SEC,COUNT,by,B,bad,usd,pc,pcc,dt,lnk,ic,lookup,store,ext}=S;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nm=s=>`<span translate="no">${esc(s.n)}</span>`,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*t*(t*(t*6-15)+10);

/* ---------- packing circles: the front-chain method, after d3-hierarchy (Copyright 2010-2021 Mike Bostock, ISC licence) ---------- */
const place=(b,a,c)=>{const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(!d2){c.x=a.x+c.r;c.y=a.y;return}const a2=(a.r+c.r)**2,b2=(b.r+c.r)**2;let x,y;
 if(a2>b2){x=(d2+b2-a2)/(2*d2);y=Math.sqrt(Math.max(0,b2/d2-x*x));c.x=b.x-x*dx-y*dy;c.y=b.y-x*dy+y*dx}else{x=(d2+a2-b2)/(2*d2);y=Math.sqrt(Math.max(0,a2/d2-x*x));c.x=a.x+x*dx-y*dy;c.y=a.y+x*dy+y*dx}};
const hits=(a,b)=>{const r=a.r+b.r-1e-6,x=b.x-a.x,y=b.y-a.y;return r>0&&r*r>x*x+y*y};
const score=n=>{const a=n._,b=n.next._,s=a.r+b.r,x=(a.x*b.r+b.x*a.r)/s,y=(a.y*b.r+b.y*a.r)/s;return x*x+y*y};
/* sets x and y on every circle, centred on 0,0, and returns the radius around them all */
const pack=C=>{const n=C.length,node=c=>({_:c,next:null,previous:null});if(!n)return 0;let a=C[0],b,c;a.x=a.y=0;
 if(n>1){b=C[1];a.x=-b.r;b.x=a.r;b.y=0}
 if(n>2){place(b,a,c=C[2]);a=node(a);b=node(b);c=node(c);a.next=c.previous=b;b.next=a.previous=c;c.next=b.previous=a;
  each:for(let i=3;i<n;i++){place(a._,b._,c=C[i]);c=node(c);let j=b.next,k=a.previous,sj=b._.r,sk=a._.r;
   do{if(sj<=sk){if(hits(j._,c._)){b=j;a.next=b;b.previous=a;i--;continue each}sj+=j._.r;j=j.next}else{if(hits(k._,c._)){a=k;a.next=b;b.previous=a;i--;continue each}sk+=k._.r;k=k.previous}}while(j!==k.next);
   c.previous=a;c.next=b;a.next=b.previous=b=c;let aa=score(a),q=c;while((q=q.next)!==b){const s=score(q);if(s<aa){a=q;aa=s}}b=a.next}}
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of C){x0=Math.min(x0,p.x-p.r);x1=Math.max(x1,p.x+p.r);y0=Math.min(y0,p.y-p.r);y1=Math.max(y1,p.y+p.r)}
 const cx=(x0+x1)/2,cy=(y0+y1)/2;let R=0;for(const p of C){p.x-=cx;p.y-=cy;R=Math.max(R,Math.hypot(p.x,p.y)+p.r)}return R};

/* ---------- colour: how much of its sales a company keeps ---------- */
const TONE={d:['#ff9257','#c9592b','#7c3f28','#21405f','#2a5c93','#3987e5','#6cb0fa','#b4d7ff'],l:['#1d5654','#558d88','#a9c8bd','#dccaa6','#d2a07c','#bd7148','#8f431f','#54230d']};
const tone=v=>v==null||v!==v?3:v<-.25?0:v<-.05?1:v<0?2:v<.03?3:v<.08?4:v<.15?5:v<.25?6:7;
const INK={d:['#2b0f02','#fff','#fff','#fff','#fff','#fff','#04203f','#04203f'],l:['#fff','#0c2524','#14332f','#3a2d18','#3a1a08','#2b0f02','#fff','#fff']};

/* a colour is named as it looks in the dark and in the light mode; the style sheet shows the right one */
const TWO=(d,l)=>`<span class="in-d">${d}</span><span class="in-l">${l}</span>`;

/* ---------- facts for the four stops, worked out from the same figures ---------- */
const ALL=DB.filter(s=>s.T.rev>0).sort((a,b)=>b.T.rev-a.T.rev),SUM=ALL.reduce((t,s)=>t+s.T.rev,0);
const HALF=(()=>{let t=0;return ALL.findIndex(s=>(t+=s.T.rev)>=SUM/2)+1})();
const GROUPS=Object.keys(SEC).map(id=>{const R=ALL.filter(s=>s.sec===id),k=R.filter(s=>!bad(s.nm));return{id,R,rev:R.reduce((t,s)=>t+s.T.rev,0),loss:k.filter(s=>s.nm<0).length/(k.length||1)}}).filter(g=>g.R.length).sort((a,b)=>b.rev-a.rev);
const WORST=[...GROUPS].sort((a,b)=>b.loss-a.loss)[0],GOOD=ALL.filter(s=>s.gy>=.15&&s.nm>=.15),nice=n=>n.toLocaleString('en-US');

const STOPS=()=>[[L('הכול','All'),'',''],
 [L('גודל','Size'),L(`${HALF} חברות מוכרות כמו ${nice(ALL.length-HALF)} האחרות יחד.`,`${HALF} companies sell as much as the other ${nice(ALL.length-HALF)} combined.`),L(`בצד אחד ${esc(ALL[0].n)}, ${esc(ALL[1].n)}, ${esc(ALL[2].n)} ועוד ${HALF-3}. בצד השני כל השאר. לשני הצדדים אותו סכום: ${usd(SUM/2)} בשנה.`,`${esc(ALL[0].n)}, ${esc(ALL[1].n)}, ${esc(ALL[2].n)} and ${HALF-3} more on one side, everyone else on the other. Each side sells ${usd(SUM/2)} a year.`)],
 [L('תחום','Sector'),L(`${Math.round(WORST.loss*100)}% מהחברות בתחום ה${SEC[WORST.id][0]} מפסידות כסף.`,`${Math.round(WORST.loss*100)}% of ${SEC[WORST.id][1].toLowerCase()} companies lose money.`),L(`${TWO('כתום','טורקיז')} הוא הפסד. ${TWO('כחול','חום־אדום')} הוא רווח, וככל שהוא בולט יותר החברה שומרת יותר מכל דולר שהיא מוכרת.`,`${TWO('Orange','Teal')} means a loss. ${TWO('Blue','Brick red')} means a profit, and the more a company keeps of each dollar it sells, the stronger the colour.`)],
 [L('צמיחה<i> ורווח</i>','Growth<i> and profit</i>'),L(`${GOOD.length} חברות צומחות מהר וגם מרוויחות הרבה.`,`${GOOD.length} companies grow fast and keep a lot of what they sell.`),L('הן למעלה, בצד ימין: מכירות שעלו ב־15% לפחות בשנה, ורווח של 15% לפחות מהמכירות.','They sit at the top right: sales up 15% or more in a year, and at least 15% of sales kept as profit.')]];

/* ---------- the circles ---------- */
const universe=(box,cv,tip,tags)=>{const c=cv.getContext('2d'),st=box.querySelector('.uni-s'),caps=$$('.uni-c',box),btn=$$('.uni-n button',box),bar=$('.uni-n',box);
 const P=ALL.map((s,i)=>({s,i,k:tone(s.nm),h:(i*2654435761%4294967296)/4294967296,q:[]})),big=P[0].s.T.rev;
 let W=0,H=0,ext0=0,raf=0,p=-1,hot=null,find=null,born=0,seenAt=0,alive=true;
 /* one layout for each stop: [x, y, radius] of every circle */
 let capH=0;const layout=()=>{const top0=$('.top').offsetHeight,vw=box.clientWidth,wr=$('.top .wrap'),cs=getComputedStyle(wr),cx=wr.getBoundingClientRect().left+parseFloat(cs.paddingLeft),cw=clamp(vw*.32,300,520);box.style.setProperty('--hh',top0+'px');box.style.setProperty('--cx',cx+'px');box.style.setProperty('--cw',cw+'px');const d=Math.min(devicePixelRatio||1,2);W=st.clientWidth;H=st.clientHeight;stick=parseFloat(getComputedStyle(st).top)||0;ext0=W>900?0:110;capH=caps[0].offsetHeight;cv.width=W*d;cv.height=(H+ext0)*d;cv.style.height=H+ext0+'px';c.setTransform(d,0,0,d,0,0);
  const wide=W>900,rtl=document.dir==='rtl',nav=wide?76:bar.offsetHeight+6;
  /* the free part of the screen, beside the text on a wide screen and under it on a narrow one */
  const off=cx+cw+28,free=i=>{const y=caps[i].offsetHeight+14;return wide?{x:rtl?0:off,y:16,w:W-off,h:H-nav-24}:{x:0,y,w:W,h:H-nav-y}};let a=free(1);
  const pk=(R,rad)=>{const C=R.map(q=>({r:rad(q.s),p:q}));return{C,R:pack(C)}},put=(k,o,x,y,z)=>{for(const e of o.C)e.p.q[k]=[x+e.x*z,y+e.y*z,Math.max(.6,(e.r-e.g)*z)]};
  const rad=(m,g=0)=>s=>Math.max(1,m*Math.sqrt(s.T.rev/big))+g,gap=(o,g)=>{for(const e of o.C)e.g=g;return o};
  /* 0: everyone together, large enough to run past the edges */
  let o=gap(pk(P,rad(60,.45)),.45),D=wide?Math.min(H*1.2,a.w*1.16):Math.min(W*1.3,H*.95),y0=caps[0].offsetHeight+14;put(0,o,wide?(rtl?a.w-D*.5:a.x+D*.5):W/2,wide?H*.5:y0+D/2,D/2/o.R);
  /* 1: half of all sales against the other half, as two equal circles */
  const A=gap(pk(P.slice(0,HALF),rad(60,.6)),.6),Z=gap(pk(P.slice(HALF),rad(60,.35)),.35),r1=Math.min((a.w-(wide?136:28))/4,a.h/2-26),m=wide?24:6,mid=a.x+a.w/2,cy=a.y+a.h/2-(wide?0:10),dir=rtl?-1:1;put(1,A,mid-dir*(r1+m),cy,r1/A.R);put(1,Z,mid+dir*(r1+m),cy,r1/Z.R);
  tags.half=[[mid-dir*(r1+m),cy+r1+10],[mid+dir*(r1+m),cy+r1+10]];
  /* 2: one cluster for each sector, itself packed, with room for its name underneath */
  a=free(2);const G=GROUPS.map(g=>({g,o:gap(pk(P.filter(q=>q.s.sec===g.id),rad(60,.45)),.45),r:0}));let z=wide?.5:.3;
  for(let i=0;i<4;i++){for(const e of G)e.r=e.o.R+(wide?22:10)/z;pack(G);const X0=Math.min(...G.map(e=>e.x-e.r)),X1=Math.max(...G.map(e=>e.x+e.r)),Y0=Math.min(...G.map(e=>e.y-e.r)),Y1=Math.max(...G.map(e=>e.y+e.r));for(const e of G){e.x-=(X0+X1)/2;e.y-=(Y0+Y1)/2}z=Math.min(a.w/(X1-X0),a.h/(Y1-Y0))}
  tags.sec=G.map(e=>{const x=mid+e.x*z,y=a.y+a.h/2+e.y*z-(wide?14:6);put(2,e.o,x,y,z);return{g:e.g,x,y,r:e.o.R*z}});
  /* 3: growth across, profit up. Scales bend so that the crowd in the middle has room */
  a=free(3);const f=v=>Math.asinh(v/.12),X=[-.5,1.5],Y=[-.6,.7],N=(v,[l,u])=>(f(clamp(bad(v)?0:v,l,u))-f(l))/(f(u)-f(l)),pad=wide?34:20,top=wide?84:0,mx=a.x+pad,mw=a.w-2*pad,my=a.y+top*.2+pad*.6,mh=a.h-pad*1.2-top*.2,k=(wide?46:22)/60;
  for(const q of P)q.out=!(q.s.gy>=.15&&q.s.nm>=.15)&&(bad(q.s.gy)||bad(q.s.nm)||q.s.gy<X[0]||q.s.gy>X[1]||q.s.nm<Y[0]||q.s.nm>Y[1]),q.q[3]=[mx+N(q.s.gy,X)*mw,my+(1-N(q.s.nm,Y))*mh,Math.max(1.1,60*k*Math.sqrt(q.s.T.rev/big))];
  tags.map={x0:mx,y0:my,x1:mx+mw,y1:my+mh,zx:mx+N(0,X)*mw,zy:my+(1-N(0,Y))*mh,gx:mx+N(.15,X)*mw,gy:my+(1-N(.15,Y))*mh};
  tags.draw()};
 let stick=0;const prog=()=>{const h=box.offsetHeight-st.offsetHeight;return h>0?clamp((stick-box.getBoundingClientRect().top)/h)*3:0};
 /* between two stops the circles rest first, then leave one after another */
 const pos=(q,p)=>{const i=Math.min(2,Math.floor(p)),t=smooth(clamp(((p-i)-.18-q.h*.14)/.5)),a=q.q[i],b=q.q[i+1];if(t<=0)return a;if(t>=1)return b;const bend=Math.sin(t*Math.PI)*(q.h-.5)*.22,dx=b[0]-a[0],dy=b[1]-a[1];return[a[0]+dx*t-dy*bend,a[1]+dy*t+dx*bend,a[2]+(b[2]-a[2])*t]};
 const draw=now=>{raf=0;if(!alive||!W)return;const lt=S.THEMED()==='l',th=lt?'l':'d',T=TONE[th],I=INK[th],age=born?(now-born)/1500:9,mapT=clamp((p-2.4)/.5),goodT=clamp((p-2.75)/.2);
  c.clearRect(0,0,W,H+ext0);
  if(mapT>0){const m=tags.map;c.globalAlpha=mapT;c.fillStyle=lt?'#f1e2c8':'#13233a';c.fillRect(m.gx,m.y0-12,W-m.gx,m.gy-m.y0+12);c.fillStyle=lt?'#c7b592':'#2c3948';c.fillRect(m.x0,Math.round(m.zy),m.x1-m.x0,1);c.fillRect(Math.round(m.zx),m.y0,1,m.y1-m.y0);c.globalAlpha=1}
  const L0=[];
  for(const q of P){const a=pos(q,p);let x=a[0],y=a[1],r=a[2],al=1;
   if(age<1.6){const e=clamp((age-q.i/P.length*.55-q.h*.12)/.62),u=1-(1-e)**4,an=q.h*6.283,far=(1-u)*(W*.45+q.h*W*.5);x+=Math.cos(an)*far;y+=Math.sin(an)*far;al=clamp(e*3)}
   if(mapT>0&&q.out)al*=1-mapT;if(al<.01){q.x=null;continue}
   if(x+r<0||x-r>W||y+r<0||y-r>H+ext0)continue;
   const on=find&&find.has(q.s),dim=find?!on:hot&&hot!==q;if(find)al*=on?1:.16;else if(dim)al*=.72;
   if(goodT>0&&!find)al*=1-goodT*(q.s.gy>=.15&&q.s.nm>=.15?0:.62);
   q.x=x;q.y=y;q.r=r;c.globalAlpha=mapT>0&&r>4?al*(1-mapT*.28):al;c.beginPath();c.arc(x,y,on?Math.max(r,5):r,0,6.2832);c.fillStyle=T[q.k];c.fill();if(on||hot===q){c.globalAlpha=1;c.lineWidth=2;c.strokeStyle=lt?'#2f281e':'#fff';c.stroke()}
   if(r>13&&al>.5||on){q.good=q.s.gy>=.15&&q.s.nm>=.15;L0.push(q)}}
  /* on the way to the map the names would pile up, so only the named companies there keep theirs */
  const lab=1-clamp((p-2.12)/.22);c.textAlign='center';c.textBaseline='middle';let out=0;
  for(const q of L0){const on=find?.has(q.s),z=clamp(q.r*.46,9,26);c.font=`600 ${z}px "Google Sans",sans-serif`;const w=c.measureText(q.s.t).width;if(w<q.r*1.8){const la=(find&&!on?.2:1)*(q.good||on?1:lab);if(la<.02)continue;c.globalAlpha=la;c.fillStyle=I[q.k];c.fillText(q.s.t,q.x,q.y+z*.04)}
   else if(on&&out<8){out++;c.globalAlpha=1;c.font='600 13px "Google Sans",sans-serif';c.lineWidth=5;c.lineJoin='round';c.strokeStyle=lt?'#e9dfcc':'#0b0f14';c.strokeText(q.s.t,q.x,q.y-q.r-13);c.fillStyle=lt?'#2f281e':'#fff';c.fillText(q.s.t,q.x,q.y-q.r-13)}}
  c.globalAlpha=1;if(age<1.6)ask()};
 const ask=()=>{if(raf)return;if(document.hidden){born=0;draw(0);return}raf=requestAnimationFrame(draw)};
 /* text and marks follow the same position as the circles */
 const show=()=>{bar.style.transform=`translateY(${-clamp(box.getBoundingClientRect().top-stick,0,60)}px)`;const n=calm()?Math.round(prog()):prog();if(n===p)return;p=n;const at=Math.round(p);caps.forEach((e,i)=>{const o=clamp(1-(Math.abs(p-i)-.16)/.2);e.style.opacity=o;e.style.visibility=o?'visible':'hidden';e.style.transform=calm()?'':`translateY(${(i-p)*56}px)`});
  btn.forEach((b,i)=>b.setAttribute('aria-pressed',i===at));tags.at(p);if(hot)over(null);ask()};
 const near=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=e.pointerType==='touch'?22:7;for(const q of P){if(q.x==null)continue;const d=Math.hypot(q.x-x,q.y-y)-q.r;if(d<0?(!b||bd>0||q.r<b.r):d<bd){b=q;bd=Math.min(d,bd)}}return b};
 const over=q=>{if(q===hot)return;hot=q;cv.style.cursor=q?'pointer':'';tip.hidden=!q;if(q){const s=q.s;tip.innerHTML=`<b translate="no">${esc(s.n)}</b><span>${L('הכנסות','Revenue')} ${usd(s.T.rev)}</span><span>${L('שולי רווח','Margin')} ${pc(s.nm)}</span><span>${L('צמיחה','Growth')} ${pcc(s.gy)}</span>`;const w=tip.offsetWidth,h=tip.offsetHeight,up=q.y-q.r-h-12;tip.style.left=clamp(q.x-w/2,8,W-w-8)+'px';tip.style.top=clamp(up<8?q.y+q.r+12:up,8,H-h-8)+'px'}ask()};
 cv.onpointermove=e=>{if(e.pointerType!=='touch')over(near(e))};cv.onpointerleave=e=>{if(e.pointerType!=='touch')over(null)};
 cv.onclick=e=>{const q=near(e),was=hot;if(e.pointerType==='touch'&&q!==was){over(q);return}if(q)location.hash=q.s.t;else over(null)};
 btn.forEach((b,i)=>b.onclick=()=>{const h=box.offsetHeight-st.offsetHeight;scrollTo({top:box.getBoundingClientRect().top+scrollY-stick+h*i/3,behavior:calm()?'auto':'smooth'})});
 const size=()=>{layout();p=-1;show();ask()},ro=new ResizeObserver(()=>{if(W<=900&&Math.abs(caps[0].offsetHeight-capH)>2||st.clientWidth!==W||Math.abs(st.clientHeight-H)>90||W>900&&st.clientHeight!==H)size()});
 let first=true;try{first=!sessionStorage.getItem('ss-uni');sessionStorage.setItem('ss-uni','1')}catch{}
 if(first&&!calm()&&!document.hidden)born=performance.now()+120;
 layout();show();ro.observe(st);ro.observe(caps[0]);addEventListener('scroll',show,{passive:true});addEventListener('ss-theme',ask);document.fonts?.ready.then(()=>alive&&ask());
 return{find:v=>{find=v?new Set(v):null;ask()},stop:()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('scroll',show);removeEventListener('ss-theme',ask)}}};

/* names of the groups, written over the circles */
const marks=el=>{const t={half:[],sec:[],map:null};
 t.draw=()=>{el.innerHTML=`<div class="uni-g" data-g="1">${t.half.map(([x,y],i)=>`<p style="left:${x}px;top:${y}px"><b>${i?nice(ALL.length-HALF):HALF}</b> ${L('חברות','companies')}</p>`).join('')}</div><div class="uni-g" data-g="2">${t.sec.map(({g,x,y,r})=>`<p style="left:${x}px;top:${y+r+4}px"><b>${L(...SEC[g.id])}</b><i> ${usd(g.rev)}</i></p>`).join('')}</div><div class="uni-g" data-g="3"><p class="lx" style="left:${t.map.zx}px;top:${t.map.y0-4}px">${L('רווח גבוה יותר ↑','More profit ↑')}</p><p class="ly" style="left:${t.map.x1}px;top:${t.map.zy+6}px">${L('צמיחה מהירה יותר','Faster growth')} →</p></div>`};
 t.at=p=>$$('.uni-g',el).forEach(e=>{e.style.opacity=clamp(1-(Math.abs(p-e.dataset.g)-.12)/.14)});return t};

/* ---------- today's articles: one large story and a short list, each opening at its publisher ---------- */
const shot=(p,big)=>{const u=w=>`https://thumb.wikimedia.org/wikipedia/commons/thumb/${p[0]}/${w}px-${p[0].split('/')[2]}`;return `<img src="${u(330)}" srcset="${u(330)} 330w, ${u(960)} 960w" sizes="${big}" alt="" loading="lazy" decoding="async">`};
const story=(o,big)=>`<article class="nw${big?' big':''}"><a class="ph" href="${o.u}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span class="nt">${o.t}</span>${o.p?shot(o.p,big?'(max-width:900px) 100vw, 760px':'160px'):''}</a><div><h3 dir="ltr" class="en"><a href="${o.u}" target="_blank" rel="noopener">${o.h}</a></h3><p class="nb"><span>${L('הכתבה ב־','Read at ')}<bdi>${o.src}</bdi></span> <time datetime="${o.d}">${dt(o.d)}</time> <a class="chip" href="#${o.t}" dir="ltr" translate="no">${o.t}</a></p></div></article>`;
const press=()=>S.arts().then(Z=>{const e=$('#hn');if(!e)return;const N=S.nw,my=new Set(S.mineT?.()||[]),all=Z.a.filter(N.known),own=all.filter(x=>x[4].some(t=>my.has(t))),C=N.some([...own.slice(0,5),...all.filter(x=>!own.includes(x))],1).slice(0,16),pic=x=>!!N.PH.co[x[4].find(by)],A=N.order([...C.filter(pic),...C.filter(x=>!pic(x))].slice(0,5));if(A.length<4){e.remove();return}
 N.pics();const I=A.map(N.artA);I.forEach(o=>N.seen(o.p));e.innerHTML=`<div class="wrap"><div class="hmh"><h2>${L('מה כותבים על החברות','What is being written about them')}</h2><a class="btn" href="#news">${L('לכל החדשות','All news')}</a></div><div class="hmf">${story(I[0],1)}<div>${I.slice(1,5).map(o=>story(o)).join('')}</div></div></div>`;credit()});
const credit=()=>{const e=$('#hc');if(e)e.innerHTML=S.nw.creds()};

/* ---------- where $100 of sales goes, printed as a receipt ---------- */
const TILL=['COST','AAPL','NVDA','MCD','WMT','NFLX','TSLA','KO','MSFT'].filter(by);
const cents=v=>`${v<0?'−':''}$${Math.abs(v).toFixed(2)}`;
const split=a=>{const n=a.e.length-1,v=k=>a[k]?.[n],R=v('rev'),z=x=>Math.round(x/R*1e4)/100;if(!(R>0)||bad(v('ni')))return null;const gp=v('gp'),op=v('op'),ni=v('ni'),o=[];
 if(!bad(gp)&&gp>0&&gp<R)o.push([L('המוצרים והשירותים עצמם','Making or buying what it sells'),z(R-gp),'a']);
 if(!bad(op))o.push([L('ניהול, שיווק ופיתוח','Running, marketing, developing'),z((o.length?gp:R)-op),'b']);
 const left=100-o.reduce((t,x)=>t+x[1],0)-z(ni);o.push([left>=0?L('מסים, ריבית ואחר','Taxes, interest and other'):L('הכנסות אחרות, פחות מסים','Other income, less taxes'),Math.round(left*100)/100,'c']);return{o,ni:z(ni),e:a.e[n],R}};
const slip=(s,x)=>{let n=0;const S0=x.o.filter(q=>q[1]>0).map(q=>{const k=Math.round(q[1]);n+=k;return q[2].repeat(k)}).join('').slice(0,100-Math.max(0,Math.round(x.ni))).padEnd(100-Math.max(0,Math.round(x.ni)),'c')+'p'.repeat(Math.max(0,Math.round(x.ni)));
 return `<header><b translate="no">${esc(s.n)}</b><span>${L('שנת הכספים שהסתיימה ב־','Fiscal year ended ')}${dt(x.e+'-15').replace(/ 15,| 15 ב?/,' ')}</span></header><dl><div><dt>${L('מכירות','Sales')}</dt><dd>$100.00</dd></div>${x.o.map(q=>`<div class="hmq-${q[2]}"><dt>${q[0]}</dt><dd>${q[1]>=0?cents(-q[1]):'+'+cents(-q[1])}</dd></div>`).join('')}<div class="hmtot${x.ni<0?' neg':''}"><dt>${x.ni<0?L('הפסד','Loss'):L('נשאר לחברה','Left for the company')}</dt><dd>${cents(x.ni)}</dd></div></dl><div class="hmb" aria-hidden="true">${[...S0].map(k=>`<i class="hmq-${k}"></i>`).join('')}</div><p>${L('כל קו הוא דולר אחד. הקווים הצבעוניים הם הרווח.','Each line is one dollar. The coloured ones are the profit.')}</p>`};
const till=()=>{const box=$('#rc');if(!box)return;let now=null,turn=0;const go=t=>{const s=by(t),my=++turn;$$('[data-rc]',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.rc===t));
  S.detail(t).then(d=>{if(my!==turn||!box.isConnected)return;const x=split(d.t.a);if(!x)return;const was=$('.hmp',box),el=document.createElement('div');el.className='hmp';el.innerHTML=slip(s,x);
   $('#rch').innerHTML=x.ni<0?L(`על כל $100 שהיא מוכרת, ${nm(s)} מפסידה ${B(cents(-x.ni))}.`,`For every $100 it sells, ${nm(s)} loses ${cents(-x.ni)}.`):L(`מכל $100 שהיא מוכרת, ל־${nm(s)} נשארים ${B(cents(x.ni))}.`,`Of every $100 it sells, ${nm(s)} keeps ${cents(x.ni)}.`);$('#rcl').href='#'+t;$('#rcl').innerHTML=L(`לעמוד של ${nm(s)}`,`Open ${nm(s)}`);
   $('.hmr-o',box).append(el);
   if(was){if(calm())was.remove();else{was.setAttribute('aria-hidden','true');was.animate([{transform:'none',opacity:1},{transform:'translate(26px,70%) rotate(7deg)',opacity:0}],{duration:420,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}).finished.then(()=>was.remove(),()=>was.remove())}}
   if(!calm()&&(now||box.dataset.seen))print(el);else if(!calm()){el.style.visibility='hidden';const o=new IntersectionObserver(E=>{if(E.some(q=>q.isIntersecting)){o.disconnect();el.style.visibility='';print(el);box.dataset.seen=1}},{threshold:.35});o.observe($('.hmr-p',box))}now=t}).catch(()=>{if(!now)box.remove()})};
  /* paper comes out of the slot line by line */
  const print=el=>{const n=el.querySelectorAll('dl>div').length+3,K=[];for(let i=0;i<=n;i++){const y=100-i/n*100;K.push({transform:`translateY(-${y}%)`,offset:clamp(i/n-.045)},{transform:`translateY(-${y}%)`,offset:i/n})}K[0].offset=0;el.animate(K,{duration:1250,easing:'linear'})};
  $$('[data-rc]',box).forEach(b=>b.onclick=()=>go(b.dataset.rc));go(TILL[0])};

/* ---------- what large investors hold: every stock takes the share of the wall it has of the portfolio ---------- */
const wall=(V,W,H)=>{const T=V.reduce((a,b)=>a+b,0),O=[];let x=0,y=0,w=W,h=H,i=0;const A=V.map(v=>v/T*W*H);
 while(i<A.length){const side=Math.min(w,h);let row=[A[i]],best=1e9,j=i+1;const bad=R=>{const s=R.reduce((a,b)=>a+b,0);return Math.max(...R.map(v=>Math.max(side*side*v/(s*s),s*s/(side*side*v))))};best=bad(row);while(j<A.length){const n=bad([...row,A[j]]);if(n>best)break;row.push(A[j++]);best=n}
  const s=row.reduce((a,b)=>a+b,0),t=s/side;let o=0;for(const v of row){const l=v/t;O.push(w>=h?[x,y+o,t,l]:[x+o,y,l,t]);o+=l}if(w>=h){x+=t;w-=t}else{y+=t;h-=t}i=j}return O};
const proper=n=>n.toLowerCase().replace(/\b(inc|corp|co|ltd|plc|new|del|cl [a-c]|com|class [a-c])\b\.?/g,'').replace(/\s+/g,' ').trim().replace(/(^|[\s\-&.])\w/g,c=>c.toUpperCase());
const wallet=()=>fetch(`${S.BASE}investors.json?v=${encodeURIComponent(typeof UPDATED!=='undefined'?UPDATED:'')}`).then(r=>r.ok?r.json():Promise.reject()).then(D=>{const e=$('#hw');if(!e)return;const F=D.i;let at=0,open=false;
 e.innerHTML=`<div class="wrap"><div class="hmh"><h2 id="hwh"></h2><a class="btn" href="#investors">${L('לכל המשקיעים','All investors')}</a></div><div class="hmw-b" role="group" aria-label="${L('משקיע','Investor')}">${F.map((f,i)=>`<button type="button" data-i="${i}">${esc(f.firm.replace(/ \(.*\)$/,''))}</button>`).join('')}</div><div class="hml" id="wl"></div><div class="hmo"><button type="button" class="btn" id="wm" aria-controls="wg"></button><a href="#investors" id="wf"></a></div><ol class="hmg" id="wg" hidden></ol><p class="src" id="hws"></p><div id="hc"></div></div>`;
 /* the whole portfolio, under the wall */
 const list=()=>{const f=F[at],g=$('#wg'),b=$('#wm');g.hidden=!open;b.setAttribute('aria-expanded',open);b.textContent=open?L('פחות','Show less'):L(`עוד · כל ${f.n} ההשקעות`,`More · all ${f.n} investments`);$('#wf').href='#investors-'+f.cik;$('#wf').textContent=L('מה נקנה ונמכר ברבעון','What was bought and sold in the quarter');
  g.innerHTML=open?f.h.map(h=>{const s=S.co(h[1]),n=s?s.n:S.held.name(h),k=S.held.kind(h[5]),r=`${S.logo(s?h[1]:'',n)}<span><b translate="no">${esc(n)}</b><small>${s?B(h[1]):''}${k?`${s?' · ':''}${k}`:''}</small></span><em>${pc(h[2]/f.v)}</em>`;return `<li>${s?`<a href="#${h[1]}">${r}</a>`:`<div>${r}</div>`}</li>`}).join(''):''};
 const draw=move=>{const f=F[at],m=new Map;for(const h of f.h){const k=(h[1]||h[0]).replace(/^GOOG$/,'GOOGL')+(h[5]||''),o=m.get(k)||{t:h[1].replace(/^GOOG$/,'GOOGL'),n:h[0],v:0,x:h[5]};o.v+=h[2];m.set(k,o)}const b=$('#wl'),W=b.clientWidth,H=b.clientHeight,all=[...m.values()].sort((p,q)=>q.v-p.v),n=W>700?12:8,T=all.slice(0,n),tot=+f.v,rest=tot-T.reduce((a,c)=>a+c.v,0);if(all.length>n&&rest>0)T.push({rest:all.length-n,v:rest});
  $$('[data-i]',e).forEach(q=>q.setAttribute('aria-pressed',+q.dataset.i===at));
  $('#hwh').innerHTML=L(`כך נראים ${usd(tot)} של <span translate="no">${esc(f.firm)}</span>`,`This is what ${usd(tot)} looks like at <span translate="no">${esc(f.firm)}</span>`);
  $('#hws').innerHTML=L(`${esc(f.who)}. החזקות במניות שנסחרות בארה"ב ב־${dt(f.q)}, לפי דיווח ל־SEC מ־${dt(f.d)}. מאז ייתכן שהן השתנו.`,`${esc(f.who)}. Holdings in US-listed stocks on ${dt(f.q)}, as filed with the SEC on ${dt(f.d)}. They may have changed since.`)+(f.o?' '+S.ownNote(f).replace(/<\/?p[^>]*>/g,''):'');
  b.innerHTML=wall(T.map(q=>q.v),W,H).map(([x,y,w,h],i)=>{const q=T[i],s=q.t&&S.co(q.t),p=s&&S.nw.PH.co[q.t],lg=w>=60&&h>=(w<92?92:104)&&!q.rest,sh=q.v/tot,big=Math.min(w/7,h/3.2,54);if(p)S.nw.seen(p);
   const tag=q.rest?'button':s?'a':'div',lab=q.rest?L(`עוד ${q.rest}`,`${q.rest} more`):esc(s?s.n:proper(q.n));
   return `<${tag} ${s?`href="#${s.t}"`:q.rest?'type="button" data-more':''} class="hmt${p?' hmpic':''}" data-k="${Math.min(3,Math.floor(sh*20))}" style="left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${h/H*100}%;--z:${clamp(big,13,54).toFixed(1)}px">${p?shot(p,Math.round(w)+'px'):''}${lg?S.logo(q.t,s?s.n:proper(q.n)):''}<span class="${w<92||h<58?'sm':''}"><b>${(sh*100).toFixed(sh<.1?1:0)}%</b><i translate="no">${lab}${q.x?` (${S.held.kind(q.x)||esc(q.x)})`:''}</i></span></${tag}>`}).join('');credit();
  const M=$('[data-more]',b);if(M)M.onclick=()=>{open=true;list();$('#wg').focus({preventScroll:true});$('#wg').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})};list();
  if(move&&!calm())$$('.hmt',b).forEach((q,i)=>q.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:420,delay:i*22,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))};
 $$('[data-i]',e).forEach(q=>q.onclick=()=>{at=+q.dataset.i;draw(1);q.scrollIntoView({inline:'nearest',block:'nearest',behavior:calm()?'auto':'smooth'})});$('#wg').tabIndex=-1;$('#wm').onclick=()=>{open=!open;list();if(!open)$('#wl').scrollIntoView({block:'nearest'})};draw();
 let w0=innerWidth;const ro=()=>{if(!e.isConnected)return removeEventListener('resize',ro);if(innerWidth!==w0){w0=innerWidth;draw()}};addEventListener('resize',ro)}).catch(()=>$('#hw')?.remove());

/* ---------- the background: waves of fine engraved lines, as on banknotes and old share certificates. The surface is lit from one side: the lines swell and brighten where the light falls ---------- */
const FRAG=`#version 300 es
precision highp float;uniform vec2 R;uniform float T,Y,D,K,Q;uniform vec2 M;uniform vec4 C;out vec4 o;
float field(vec2 p){for(int i=0;i<3;i++){float k=float(i);p+=.42*vec2(sin(p.y*(1.35+k*.4)+T*.11+k*1.7),cos(p.x*(1.1+k*.35)-T*.09+k*2.3));}return .5+.25*sin(p.x*1.25+p.y*.7)+.25*sin(p.y*1.1-p.x*.45+1.3);}
void main(){vec2 f=gl_FragCoord.xy/D,p=(f-.5*R)/max(620.,min(R.x,R.y));p.y-=Y;p+=M*.05;p*=1.55;
float h=field(p),e=.004;vec2 g=vec2(field(p+vec2(e,0.))-h,field(p+vec2(0.,e))-h)/e;float lit=clamp(.5+.36*dot(normalize(vec3(-g*1.15,1.)),normalize(vec3(-.6,.75,.35)))*1.6-.18,0.,1.);
float v=h*66.,w=fwidth(v),d=abs(fract(v)-.5)/max(w,1e-4),fat=mix(.7,2.2,lit)*D*.5,line=(1.-smoothstep(fat-.55,fat+.65,d))*(1.-smoothstep(.32,.6,w));
vec2 u=(f-C.xy)/C.zw;float calm=mix(1.,.30,Q*(1.-smoothstep(.45,1.05,length(u))));
vec3 a,b,c;if(K<.5){a=vec3(.030,.047,.078);b=vec3(.05,.21,.50);c=vec3(.30,.60,.98);}else{a=vec3(.865,.805,.695);b=vec3(.965,.93,.86);c=vec3(.60,.38,.22);}
vec3 base=mix(a,b,smoothstep(.25,1.,lit));float s=K<.5?mix(.22,1.,lit*lit):mix(.75,.12,lit);
vec3 k=mix(K<.5?vec3(.043,.059,.078):vec3(.914,.875,.80),base,mix(.45,1.,calm));k=mix(k,c,line*s*calm);
float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(k+(n-.5)*.012,1.);}`;
const waves=()=>{const cv=$('#hmbg'),g=cv?.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return()=>{};
 const sh=(t,x)=>{const q=g.createShader(t);g.shaderSource(q,x);g.compileShader(q);return q},pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FRAG));g.linkProgram(pr);
 if(!g.getProgramParameter(pr,g.LINK_STATUS)){cv.remove();return()=>{}}g.useProgram(pr);const U=k=>g.getUniformLocation(pr,k),u=Object.fromEntries([...'RTYDKQMC'].map(k=>[k,U(k)]));
 let W=0,H=0,d=1,raf=0,last=0,time=210,alive=true,mx=0,my=0,tx=0,ty=0,slow=0;const still=calm();
 const size=()=>{d=Math.min(devicePixelRatio||1,innerWidth>900?1.5:2)*(slow?.66:1);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);g.viewport(0,0,cv.width,cv.height)};
 /* hidden behind the blue and navy sections there is nothing to draw */
 const seen=()=>[$('#uni'),$('#hn'),$('#hw')].some(e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});
 const paint=()=>{const box=$('#uni');if(!box)return;const wide=W>900,rtl=document.dir==='rtl',b=box.getBoundingClientRect(),cx=parseFloat(box.style.getPropertyValue('--cx'))||24,cw=parseFloat(box.style.getPropertyValue('--cw'))||440,x=wide?(rtl?W-cx-cw/2:cx+cw/2):W/2;
  g.uniform2f(u.R,W,H);g.uniform1f(u.T,time);g.uniform1f(u.Y,scrollY/H*.32);g.uniform1f(u.D,d);g.uniform1f(u.K,S.THEMED()==='l'?1:0);g.uniform1f(u.Q,1);g.uniform2f(u.M,mx,my);
  if(b.bottom>H*.3)g.uniform4f(u.C,x,wide?H*.5:H*.72,wide?cw*.78:W*.8,wide?H*.36:H*.24);else g.uniform4f(u.C,W/2,H/2,W*.62,H*.8);g.drawArrays(g.TRIANGLES,0,3)};
 let sum=0,cnt=0;const loop=now=>{raf=0;if(!alive)return;const dt=now-last;if(dt>=31){last=now;if(dt<200){time+=dt/1000;sum+=dt;if(++cnt===45){if(sum/cnt>52&&!slow){slow=1;size()}sum=cnt=0}}mx+=(tx-mx)*.06;my+=(ty-my)*.06;if(seen())paint()}raf=requestAnimationFrame(loop)};
 const wake=()=>{size();paint();if(!still&&!raf&&!document.hidden)raf=requestAnimationFrame(loop)},mv=e=>{if(e.pointerType==='mouse'){tx=e.clientX/W-.5;ty=.5-e.clientY/H}},sc=()=>{if(still||!raf)paint()},vis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;alive=false;cv.hidden=true});
 addEventListener('resize',wake);addEventListener('pointermove',mv,{passive:true});addEventListener('scroll',sc,{passive:true});addEventListener('ss-theme',paint);document.addEventListener('visibilitychange',vis);wake();cv.classList.add('on');
 return()=>{alive=false;cancelAnimationFrame(raf);removeEventListener('resize',wake);removeEventListener('pointermove',mv);removeEventListener('scroll',sc);removeEventListener('ss-theme',paint);document.removeEventListener('visibilitychange',vis);g.getExtension('WEBGL_lose_context')?.loseContext()}};

/* ---------- a map of this page at its side: every part by name, with arrows to the previous and the next one ---------- */
const guide=()=>{const nav=$('#hmi'),ul=$('ul',nav),[up,menu,down]=$$(':scope>button',nav),uni=$('#uni'),still=()=>calm()?'auto':'smooth';let cur=-1,end=-1,raf=0,on=true;
 const P=[[L('חיפוש חברה','Find a company'),'#uni'],[L('מה בכותרות','In the headlines'),'#hn'],[L('לאן הולך הכסף','Where the money goes'),'#rc'],[L('בתוך התיקים הגדולים','Inside famous portfolios'),'#hw'],[L('דוחות ישר למייל','Reports by email'),'.pmb']].filter(p=>$(p[1]));
 const el=p=>{const e=$(p[1]);return e?.offsetHeight?e:null},go=i=>{const p=P[i];if(!p)return;close();if(!i)scrollTo({top:0,behavior:still()});else{const e=el(p);if(e)scrollTo({top:Math.ceil(e.getBoundingClientRect().top+scrollY-$('.top').offsetHeight),behavior:still()})}};
 const close=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded',false)};
 ul.innerHTML=P.map((p,i)=>`<li><button type="button" data-p="${i}"><span>${p[0]}</span><i></i></button></li>`).join('');
 const B$=$$('[data-p]',ul),mark=()=>{raf=0;if(!on)return;
  P.forEach((p,i)=>B$[i].parentElement.hidden=!el(p));   /* a part that did not load, or is hidden for this visitor, is left out */
  const last=P.findLastIndex(el);let n=0;P.forEach((p,i)=>{const e=i&&el(p);if(e&&e.getBoundingClientRect().top<innerHeight*.5)n=i});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)n=last;if(n===cur&&last===end)return;cur=n;end=last;B$.forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));up.disabled=n===0;down.disabled=n===last};
 const step=d=>{let i=cur+d;while(P[i]&&!el(P[i]))i+=d;go(i)},sc=()=>{raf||=requestAnimationFrame(mark)},out=e=>{if(!nav.contains(e.target))close()},key=e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();menu.focus()}};
 B$.forEach((b,i)=>b.onclick=()=>go(i));up.onclick=()=>step(-1);down.onclick=()=>step(1);menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
 addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);document.addEventListener('pointerdown',out);nav.addEventListener('keydown',key);mark();
 return()=>{on=false;removeEventListener('scroll',sc);removeEventListener('resize',sc);document.removeEventListener('pointerdown',out)}};

/* ---------- the page ---------- */
const arrow=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
ext.start=()=>{const mine=store.get('rec',[]).map(by).filter(Boolean).slice(0,5),Q=STOPS();
 S.frame('home',`<canvas id="hmbg" aria-hidden="true"></canvas><div class="tape" id="tape" role="region" dir="ltr" translate="no"></div><section class="uni" id="uni"><div class="uni-s"><canvas id="sky" role="img" aria-label="${L('כל החברות באתר כעיגולים, לפי הכנסות. אותם נתונים נמצאים בסורק המניות.','Every company on the site as a circle, sized by revenue. The same figures are in the screener.')}"></canvas><div class="uni-m" id="um" aria-hidden="true"></div><div class="sky-tip" id="skt" hidden></div>
<div class="uni-c sky"><h1>${L(`${COUNT} <br class="w">חברות.<br>חיפוש אחד.`,`${COUNT} <br class="w">companies.<br>One search.`)}</h1><div class="find big" role="search">${ic('search',22)}<input id="q" autocomplete="off" spellcheck="false" aria-label="${L('חיפוש סימול או חברה','Search a ticker or company')}" placeholder="${L('סימול או שם חברה','Ticker or company name')}"><div class="hits" id="hits" hidden></div></div><div class="sky-a"><a class="btn main" href="#finder">${L('מצא מניות ששווה לבדוק','Find stocks worth a look')}</a>${mine.length?`<span class="rec">${mine.map(s=>`<a href="#${s.t}" title="${esc(s.n)}">${B(s.t)}</a>`).join('')}</span>`:`<a class="btn" href="#screener">${L('סורק מניות','Screener')}</a>`}</div></div>
${Q.slice(1).map((q,i)=>`<div class="uni-c"><h2>${q[1]}</h2><p>${q[2]}</p>${i===2?`<a class="btn main" href="#screener">${L('פתח בסורק','Open the screener')}</a>`:''}</div>`).join('')}
<div class="uni-n"><span>${L('מיין לפי','Sort by')}</span><div role="group" aria-label="${L('סידור העיגולים','Arrange the circles')}">${Q.map((q,i)=>`<button type="button" aria-pressed="${!i}">${q[0]}</button>`).join('')}</div><p>${L(`כל עיגול הוא חברה, בגודל ההכנסות שלה. ${TWO('כתום','טורקיז')} הוא הפסד.`,`Circles are sized by revenue. ${TWO('Orange','Teal')} means a loss.`)}</p></div></div></section>
<section class="hmn" id="hn"></section>
<section class="hmr" id="rc"><div class="wrap"><div class="hmr-t"><h2 id="rch">${L('לאן הולכים $100 של מכירות?','Where does $100 of sales go?')}</h2><div class="hmr-b" role="group" aria-label="${L('חברה','Company')}">${TILL.map(t=>`<button type="button" data-rc="${t}">${nm(by(t))}</button>`).join('')}</div><a class="hmr-l" id="rcl" href="#${TILL[0]}"></a></div><div class="hmr-p"><i class="hms" aria-hidden="true"></i><div class="hmr-o"></div></div></div></section>
<section class="hmw" id="hw"></section>${ext.home?.()||''}
<nav id="hmi" aria-label="${L('חלקי דף הבית','Parts of this page')}"><button type="button" aria-label="${L('לחלק הקודם','Previous part')}">${arrow('m6 15 6-6 6 6')}</button><button type="button" class="hmi-m" aria-expanded="false" aria-label="${L('כל חלקי דף הבית','All parts of this page')}">${arrow('M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01')}</button><ul></ul><button type="button" aria-label="${L('לחלק הבא','Next part')}">${arrow('m6 9 6 6 6-6')}</button></nav>`);
 const U=universe($('#uni'),$('#sky'),$('#skt'),marks($('#um')));const off=waves(),quit=guide();press();till();wallet();return{find:U.find,stop:()=>{U.stop();off();quit()}}};
})();
