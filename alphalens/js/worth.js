// The moving parts of Valuation (js/value.js): the drawing of cash that turns into a share, the fan of future prices, and the tape that sets a figure. Styles are in css/value.css.
// Everything drawn is a figure of the calculation. Time always runs from left to right, in Hebrew too, like the other charts.
(() => {
const S=window.SS;if(!S)return;
const {L,esc,ext}=S,NS='http://www.w3.org/2000/svg',calm=matchMedia('(prefers-reduced-motion:reduce)');
const still=()=>calm.matches||document.documentElement.classList.contains('still')||!!ext.touring;
const el=(n,c,p)=>{const e=document.createElementNS(NS,n);if(c)e.setAttribute('class',c);p?.append(e);return e},at=(e,o)=>{for(const k in o)e.setAttribute(k,o[k])};
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,out=t=>1-(1-cl(t,0,1))**3,io=t=>{t=cl(t,0,1);return t<.5?4*t**3:1-(-2*t+2)**3/2};
/* values that move to where they should be: V.x is drawn now, T.x is the figure itself */
const flow=draw=>{let V={},T={},raf=0,last=0;const run=now=>{const dt=Math.min(50,now-last||16);last=now;let on=false;const q=1-Math.exp(-dt/70);for(const k in T){const d=T[k]-V[k];if(Math.abs(d)>Math.max(1e-6,Math.abs(T[k])*4e-4)){V[k]+=d*q;on=true}else V[k]=T[k]}draw(V);raf=on?requestAnimationFrame(run):0};
 return{V,to(N,now){for(const k in V)if(!(k in N))delete V[k];T=N;for(const k in N)if(now||!isFinite(V[k]))V[k]=N[k];if(now||still()){for(const k in N)V[k]=N[k];cancelAnimationFrame(raf);raf=0;draw(V)}else if(!raf){last=performance.now();raf=requestAnimationFrame(run)}},stop(){cancelAnimationFrame(raf);raf=0}}};

/* ---------- from cash: each year's cash, what it is worth today, and the pile it makes ---------- */
/* D: {F, w, near, far, nd, sh, tg, y0, price, v, own:[years typed by hand]}. o.num(v) shows the value while it is being built, o.pull(i, cash) when a column is pulled up or down */
const cash=(box,o)=>{let D=null,W=0,H=0,G=null,play=0,dead=false;const svg=el('svg','ws');svg.setAttribute('role','img');box.replaceChildren(svg);
 const small=()=>W<560,geo=()=>{const TW=small()?74:104,lab=small()?0:128,cx1=W-TW-lab-(small()?34:70);return{TW,tx:W-TW-lab-(small()?10:0),cx1:cx1-(small()?10:0),base:H-30,top:26}};
 const build=()=>{svg.replaceChildren();const n=D.F.length,g=geo(),step=g.cx1/(n+3.2),bw=Math.max(2,step*(n>20?.8:.68));G={n,step,bw,...g,C:[],P:[]};
  const defs=el('defs','',svg);defs.innerHTML='<pattern id="wsh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" class="ws-h"/></pattern>';
  at(el('path','ws-b',svg),{d:`M0 ${g.base+.5}H${g.cx1}M${g.tx-10} ${g.base+.5}H${g.tx+g.TW+10}`});
  for(let i=0;i<n+3;i++){const x=i*step+(step-bw)/2,ghost=i>=n,c=el('g',ghost?'ws-c gh':'ws-c',svg);if(ghost)c.style.opacity=[.62,.38,.18][i-n];const a=el('rect','ws-f',c),b=el('rect','ws-p',c),r=Math.min(3,bw/3);at(a,{x,width:bw,rx:r});at(b,{x,width:bw,rx:r});let h=null,t=null;
   if(!ghost){if(o.pull){h=el('rect','ws-g',c);at(h,{x:x-(step-bw)/2,width:step,y:0,height:g.base});h.dataset.i=i}if(small()?i===0||i===n-1||n>5&&n<=12&&i%3===0&&i<n-2:n<=12||i===0||i===n-1){t=el('text','ws-y',c);at(t,{x:x+bw/2,y:g.base+20,'text-anchor':'middle'});t.textContent=String(D.y0+i+1)}}G.C.push({x,a,b,c})}
  const e=el('text','ws-y',svg);at(e,small()?{x:g.cx1+4,y:g.base+20,'text-anchor':'end'}:{x:n*step+4,y:g.base+20});e.textContent=n<=12||!small()?L('והלאה','and on'):'';
  G.far=el('rect','ws-r',svg);G.near=el('rect','ws-p',svg);G.debt=el('rect','ws-d',svg);at(G.debt,{fill:'url(#wsh)'});G.plus=el('rect','ws-q',svg);G.price=el('g','ws-l',svg);G.pl=el('path','',G.price);G.pt=el('text','',G.price);G.val=el('path','ws-v',svg);
  for(const r of [G.far,G.near,G.debt,G.plus])at(r,{x:g.tx,width:g.TW});
  G.T=[['n',L(`\u2067${n} השנים הבאות\u2069`,`the next ${n} years`)],['f',L('השנים שאחריהן','the years after')],['d',D.nd>0?L('פחות חוב נטו','less net debt'):L('ועוד מזומן נטו','plus net cash')]].map(([k,t])=>{const x=el('g','ws-t '+k,svg),a=el('text','',x),b=el('text','',x);b.textContent=t;return{k,x,a,b}});
  G.fly=el('g','',svg)};
 const scale=()=>{const g=1+D.tg/100,F=[...D.F],l=F.at(-1);for(let i=0;i<3;i++)F.push(l*g**(i+1));const q=1+D.w/100,near=D.near/D.sh,far=D.far/D.sh,debt=D.nd/D.sh;return{F,P:F.map((f,i)=>f/q**(i+1)),near,far,debt,mc:Math.max(...F.map(Math.abs),1e-9),mt:Math.max(near+far-Math.min(0,debt),D.price||0,D.v||0,1e-9)*1.06}};
 const goal=()=>{const s=scale(),h=G.base-G.top,N={};s.F.forEach((f,i)=>{N['f'+i]=Math.max(0,f)/s.mc*h;N['p'+i]=Math.max(0,s.P[i])/s.mc*h});const k=h/s.mt;N.near=Math.max(0,s.near)*k;N.far=Math.max(0,s.far)*k;N.debt=Math.max(0,s.debt)*k;N.plus=Math.max(0,-s.debt)*k;N.price=(D.price||0)*k;N.v=D.v;N.nn=s.near;N.ff=s.far;N.dd=s.debt;return N};
 /* f: how much of each part is there, 0 to 1, used only while the drawing builds itself */
 const put=(V,f)=>{const {base,tx,TW,C,cx1}=G,z=x=>f?f[x]:1;C.forEach((c,i)=>{const a=(V['f'+i]||0)*(f?f.a[i]:1),b=mix(a,(V['p'+i]||0),f?f.b[i]:1)*(f&&f.a[i]<1?1:1);at(c.a,{y:base-a,height:a});at(c.b,{y:base-Math.min(a||b,b),height:Math.max(0,Math.min(a||b,b))})});
  const n=V.near*z('n'),r=V.far*z('r'),cut=Math.min(n+r,V.debt*z('d')),pl=V.plus*z('d'),all=n+r;at(G.near,{y:base-n,height:n});at(G.far,{y:base-all,height:r});at(G.debt,{y:base-all,height:cut});at(G.plus,{y:base-all-pl,height:pl});
  const top=base-Math.max(0,all-cut+pl);at(G.val,{d:`M${tx-10} ${top}H${tx+TW+10}`});G.val.style.opacity=f?f.d:1;
  const py=base-V.price,x0=tx-(small()?22:46);G.price.style.display=D.price?'':'none';at(G.pl,{d:`M${x0} ${py}H${mix(x0,tx+TW+10,z('l'))}`});at(G.pt,small()?{x:tx+TW+10,y:py-8,'text-anchor':'end'}:{x:x0,y:py-8,'text-anchor':'start'});G.pt.textContent=L('המחיר','price');G.price.style.opacity=f?cl(f.l*3,0,1):1;
  const lx=tx+TW+18;let y=[base-n/2,base-n-r/2,V.debt>0?base-all+cut/2:base-all-pl/2];if(y[0]-y[1]<42)y[1]=y[0]-42;if(y[1]-y[2]<42)y[2]=y[1]-42;if(y[2]<14){y[2]=14;y[1]=Math.max(y[1],56);y[0]=Math.max(y[0],98)}
  G.T.forEach((t,i)=>{const v=[V.nn,V.ff,Math.abs(V.dd)][i],hide=small()||Math.abs(v)<.005*Math.max(1,Math.abs(V.v));t.x.style.display=hide?'none':'';if(hide)return;at(t.a,{x:lx,y:y[i]});at(t.b,{x:lx,y:y[i]+18});t.a.textContent=(i===2&&V.dd>0?'\u2212':'')+o.money(v);t.x.style.opacity=f?[f.n,f.r,f.d][i]:1});
  o.num(f?V.v*f.k:V.v,!!f&&f.k<1)};
 const F=flow(V=>{if(!play&&G)put(V)});
 /* the drawing builds itself once: cash rises, shrinks to what it is worth today, and flies to the pile */
 const intro=()=>{const N=goal(),n=G.n,C=n+3,gap=Math.min(46,420/n),t0=performance.now(),A=i=>i*gap,B0=A(C-1)+260,FL=B0+430,fd=Math.min(52,560/C),end=FL+fd*C+520;F.to(N,true);G.fly.replaceChildren();const X=G.C.map((c,i)=>{const e=el('rect',i<n?'ws-p':'ws-r',G.fly);at(e,{rx:3});e.style.opacity=0;return e});
  const id=++play,s=scale(),sum=s.P.slice(0,n).reduce((a,b)=>a+Math.max(0,b),0)||1;const step=now=>{if(id!==play||dead)return;const t=now-t0,f={a:[],b:[],n:0,r:0,d:0,l:0,k:out(t/1300)};
   for(let i=0;i<C;i++){f.a[i]=out((t-A(i))/460);f.b[i]=io((t-B0-i*18)/400);const u=(t-FL-i*fd)/500,k=io(u),near=i<n,part=near?Math.max(0,s.P[i])/sum:1/3;if(near)f.n+=part*cl((u-.72)/.28,0,1);else f.r+=part*cl((u-.72)/.28,0,1);
    const e=X[i];if(u<=0||u>=1){e.style.opacity=0;continue}const c=G.C[i],h0=N['p'+i],lay=near?N.near:N.far,h1=Math.max(2,lay*part),y1=G.base-(near?f.n*N.near:N.near+f.r*N.far)-h1,w=mix(G.bw,G.TW,k),h=mix(h0,h1,k);e.style.opacity=.92;at(e,{x:mix(c.x,G.tx,k),y:mix(G.base-h0,y1,k)-Math.sin(k*Math.PI)*46,width:w,height:h})}
   f.d=out((t-end)/420);f.l=out((t-end-200)/520);if(t<end+760){put(F.V,f);requestAnimationFrame(step)}else{play=0;G.fly.replaceChildren();put(F.V);o.done?.()}};requestAnimationFrame(step)};
 const cut=()=>{if(play){play=0;G.fly.replaceChildren()}};
 const size=()=>{const w=Math.round(box.clientWidth),h=w<560?270:330;if(!w||w===W&&h===H)return false;W=w;H=h;at(svg,{width:W,height:H,viewBox:`0 0 ${W} ${H}`});return true};
 const ro=new ResizeObserver(()=>{if(D&&size()){cut();build();F.to(goal(),true)}});ro.observe(box);
 let grab=null;if(o.pull){const val=e=>Math.max(0,(G.base-(e.clientY-svg.getBoundingClientRect().top))/(G.base-G.top))*grab.mc;
  svg.addEventListener('pointerdown',e=>{const i=e.target.dataset?.i;if(i==null||e.pointerType==='touch'||e.button)return;cut();grab={i:+i,mc:scale().mc};svg.setPointerCapture(e.pointerId);svg.classList.add('drag');e.preventDefault();o.pull(grab.i,val(e))});
  svg.addEventListener('pointermove',e=>{if(grab)o.pull(grab.i,val(e))});for(const n of ['pointerup','pointercancel'])svg.addEventListener(n,()=>{grab=null;svg.classList.remove('drag')})}
 return{set(d,first){const was=D?.F.length,sg=D&&D.nd>0;D=d;svg.setAttribute('aria-label',o.label(d));const re=size()||was!==d.F.length||sg!==d.nd>0||!G;if(re){cut();const keep={...F.V};build();if(first&&!still())return intro();F.to(goal(),!Object.keys(keep).length)}else{cut();F.to(goal())}G.C.forEach((c,i)=>c.c.classList.toggle('own',d.own?.includes(i)))},again(){if(G&&!still()){cut();intro()}},stop(){dead=true;play=0;F.stop();ro.disconnect()}}};

/* ---------- from earnings: earnings a share each year, and three prices at the end ---------- */
/* D: {R:[{i,e}], e0, price, P:[low, middle, high], y0} */
const fan=(box,o)=>{let D=null,W=0,H=0,G=null,t0=0,raf=0,dead=false;const svg=el('svg','ws fan');svg.setAttribute('role','img');box.replaceChildren(svg);
 const build=()=>{svg.replaceChildren();const n=D.R.length+1,pad=W<560?96:190,x0=W<560?18:34,x1=W-pad,base=H-30,step=(x1-x0)/(n-1),bw=Math.min(46,step*.52);G={n,x0,x1,base,step,bw,C:[],L:[]};at(el('path','ws-b',svg),{d:`M0 ${base+.5}H${x1+bw/2+8}`});
  for(let i=0;i<n;i++){const x=x0+i*step,c=el('rect','ws-f',svg);at(c,{x:Math.max(0,x-bw/2),width:bw,rx:3});G.C.push(c);if(n<=9||i%Math.ceil(n/7)===0||i===n-1){const t=el('text','ws-y',svg);at(t,{x:Math.max(18,x),y:base+20,'text-anchor':'middle'});t.textContent=i?String(D.y0+i):L('היום','today')}}
  G.area=el('path','fn-a',svg);['l','m','h'].forEach(k=>{const p=el('path','fn-p '+k,svg),d=el('circle','fn-d '+k,svg),a=el('text','fn-t '+k,svg),b=el('text','fn-s',svg);at(d,{r:k==='m'?7:5});G.L.push({p,d,a,b})});G.now=el('circle','fn-n',svg);at(G.now,{r:6});G.nt=el('text','fn-s',svg);G.nt.textContent=L('המחיר','price')};
 const goal=()=>{const N={},h=G.base-26,m=Math.max(...D.P,D.price||0,1e-9)*1.04,e=Math.max(...D.R.map(r=>r.e),D.e0||0,1e-9);[D.e0,...D.R.map(r=>r.e)].forEach((v,i)=>N['e'+i]=Math.max(0,v||0)/e*h*.34);D.P.forEach((v,i)=>{N['y'+i]=Math.max(0,v)/m*h;N['v'+i]=v});N.p=(D.price||0)/m*h;return N};
 const put=(V,q=1)=>{const {base,x0,x1,C,L:A}=G;C.forEach((c,i)=>{const h=(V['e'+i]||0)*out(q*2.4-i*.12);at(c,{y:base-h,height:h})});const has=D.price>0,sy=base-V.p,k=out((q-.3)/.7),line=y=>{const c=mix(x0,x1,.55);return `M${x0} ${sy}C${c} ${sy} ${c} ${y} ${x1} ${y}`};
  let Y=[0,1,2].map(i=>base-V['y'+i]),T=[...Y];if(T[0]-T[1]<44)T[0]=T[1]+44;if(T[1]-T[2]<44)T[2]=T[1]-44;if(T[0]>base-6){const d=T[0]-base+6;T=T.map(t=>t-d)}if(T[2]<14){const d=14-T[2];T=T.map(t=>t+d)}
  A.forEach((a,i)=>{a.p.style.display=has?'':'none';at(a.p,{d:line(Y[i]),pathLength:1,'stroke-dasharray':q<1?`${k} 1`:i===1?'none':'.012 .012'});const s=out((q-.82)/.18);at(a.d,{cx:x1,cy:Y[i]});a.d.style.opacity=a.a.style.opacity=a.b.style.opacity=s;at(a.a,{x:x1+16,y:T[i]+1});a.a.textContent=o.money(V['v'+i]);at(a.b,{x:x1+16,y:T[i]+19});a.b.textContent=o.rate(D.P[i])});
  G.area.style.display=has?'':'none';G.area.style.opacity=out((q-.7)/.3);const c=mix(x0,x1,.55);at(G.area,{d:`M${x0} ${sy}C${c} ${sy} ${c} ${Y[2]} ${x1} ${Y[2]}V${Y[0]}C${c} ${Y[0]} ${c} ${sy} ${x0} ${sy}Z`});G.now.style.display=G.nt.style.display=has?'':'none';at(G.now,{cx:x0,cy:sy});at(G.nt,{x:x0-8,y:sy-14});o.num(V.v1*(q<1?out((q-.25)/.75):1))};
 const F=flow(V=>{if(!raf&&G)put(V)});const size=()=>{const w=Math.round(box.clientWidth),h=w<560?290:330;if(!w||w===W&&h===H)return false;W=w;H=h;at(svg,{width:W,height:H,viewBox:`0 0 ${W} ${H}`});return true};
 const cut=()=>{cancelAnimationFrame(raf);raf=0},intro=()=>{F.to(goal(),true);t0=performance.now();const step=now=>{if(dead)return;const q=(now-t0)/1700;if(q<1){put(F.V,Math.max(.001,q));raf=requestAnimationFrame(step)}else{raf=0;put(F.V)}};raf=requestAnimationFrame(step)};
 const ro=new ResizeObserver(()=>{if(D&&size()){cut();build();F.to(goal(),true)}});ro.observe(box);
 return{set(d,first){const n=D?.R.length;D=d;svg.setAttribute('aria-label',o.label(d));const re=size()||n!==d.R.length||!G;cut();if(re)build();if(first&&!still())return intro();F.to(goal())},again(){if(G&&!still()){cut();intro()}},stop(){dead=true;cut();F.stop();ro.disconnect()}}};

/* ---------- the tape: a ruler that is pulled under a fixed mark ---------- */
/* o: {map:{to,from,r}, v, text(v), pins:[[value, name]], name, move(v)}. A finger that moves up or down still scrolls the page */
const tape=(box,o)=>{const LEN=2600,cv=document.createElement('canvas'),c=cv.getContext('2d');box.replaceChildren(cv);let W=0,H=78,u=0,v=o.v,raf=0,vel=0,css=null;
 at(box,{role:'slider',tabindex:0,'aria-label':o.name,'aria-valuemin':0,'aria-valuemax':1000});const U=x=>cl(o.map.from(x)||0,0,1),say=()=>{box.setAttribute('aria-valuenow',Math.round(u*1000));box.setAttribute('aria-valuetext',o.text(v))};
 const col=()=>{const s=getComputedStyle(box);css={tx:s.color,mu:s.getPropertyValue('--mu').trim(),ln:s.getPropertyValue('--ln2').trim(),ac:s.getPropertyValue('--ac').trim(),f:s.fontFamily}};
 const nice=x=>{const p=10**Math.floor(Math.log10(x)),m=x/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p};
 const draw=()=>{if(!W)return;if(!css)col();const d=Math.min(3,devicePixelRatio||1);if(cv.width!==W*d){cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px'}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.textAlign='center';const mid=W/2,x=q=>mid+(q-u)*LEN;let last=null;
  c.lineWidth=1;for(let px=-40;px<=W+40;px+=3){const q=u+(px-mid)/LEN;if(q<-.002||q>1.002)continue;const z=o.map.r(o.map.to(cl(q,0,1)));if(z===last)continue;last=z;const xx=x(U(z)),k=Math.abs(o.map.to(cl(U(z)+30/LEN,0,1))-o.map.to(cl(U(z)-30/LEN,0,1)))||1,n=nice(k),big=Math.abs(z/n-Math.round(z/n))<1e-6,al=cl(1-Math.abs(xx-mid)/(mid*1.02),0,1)**.7;c.globalAlpha=al;c.strokeStyle=big?css.mu:css.ln;c.beginPath();c.moveTo(xx,30);c.lineTo(xx,big?50:42);c.stroke();if(big){c.fillStyle=css.mu;c.font=`500 13px ${css.f}`;c.fillText(o.text(z),xx,68)}}
  const P=(o.pins||[]).filter(p=>p[0]!=null).map(p=>[x(U(p[0])),p[1]]).sort((a,b)=>a[0]-b[0]);P.forEach(([xx,t],i)=>{const near=P[i-1]&&xx-P[i-1][0]<c.measureText(t).width/2+c.measureText(P[i-1][1]).width/2+14;if(xx<-60||xx>W+60)return;c.globalAlpha=.95;c.fillStyle=css.ac;c.beginPath();c.moveTo(xx-5,21);c.lineTo(xx+5,21);c.lineTo(xx,28);c.fill();c.font=`500 13px ${css.f}`;if(near&&Math.abs(xx-P[i-1][0])<2)return;c.textAlign=near?'left':P[i+1]&&P[i+1][0]-xx<80?'right':'center';c.fillText(t,near?Math.max(xx-4,P[i-1][0]+8):P[i+1]&&P[i+1][0]-xx<80?xx+4:xx,14);c.textAlign='center'});c.globalAlpha=1};
 const val=(n,send)=>{n=+n.toFixed(6);if(n!==v){v=n;say();if(send)o.move(v)}};
 const glide=()=>{cancelAnimationFrame(raf);const f=()=>{if(Math.abs(vel)>.00012){u=cl(u+vel,0,1);vel*=.94;val(o.map.r(o.map.to(u)),true);if(u===0||u===1)vel=0}else{const g=U(v),d=g-u;if(Math.abs(d)<1e-5){u=g;draw();raf=0;return}u+=d*.22}draw();raf=requestAnimationFrame(f)};if(still()){vel=0;u=U(v);draw()}else raf=requestAnimationFrame(f)};
 let g=null;box.addEventListener('pointerdown',e=>{if(e.button)return;cancelAnimationFrame(raf);raf=0;vel=0;g={x:e.clientX,x0:e.clientX,t:e.timeStamp,u};box.setPointerCapture(e.pointerId);box.classList.add('drag')});
 box.addEventListener('pointermove',e=>{if(!g)return;const d=(e.clientX-g.x)/LEN,t=Math.max(1,e.timeStamp-g.t);u=cl(u-d,0,1);vel=mix(vel,-d*16/t,.5);g.x=e.clientX;g.t=e.timeStamp;val(o.map.r(o.map.to(u)),true);draw()});
 const up=e=>{if(!g)return;const tap=Math.abs(e.clientX-g.x0)<4&&e.type==='pointerup';if(tap){const r=box.getBoundingClientRect();val(o.map.r(o.map.to(cl(u+(e.clientX-r.left-W/2)/LEN,0,1))),true);vel=0}else if(e.timeStamp-g.t>70)vel=0;g=null;box.classList.remove('drag');glide()};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 box.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:8,PageDown:-8}[e.key];if(!d)return;e.preventDefault();let q=U(v),n=v;for(let i=0;i<Math.abs(d);i++){const was=n;for(let k=0;k<400&&n===was;k++){q=cl(q+Math.sign(d)/1500,0,1);n=o.map.r(o.map.to(q))}}val(n,true);glide()});
 const ro=new ResizeObserver(()=>{W=Math.round(box.clientWidth);draw()});ro.observe(box);const th=()=>{css=null;draw()};addEventListener('ss-theme',th);document.fonts?.ready.then(draw);
 u=still()?U(v):cl(U(v)-.05,0,1);W=Math.round(box.clientWidth);say();draw();glide();
 return{set(n){v=n;say();if(!g)glide()},stop(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('ss-theme',th)}}};
ext.worth={cash,fan,tape,still};
})();
