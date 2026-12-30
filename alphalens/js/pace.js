// The home page: money that comes in while the page is open. Each jar fills at the real pace of one company, worked out from its last twelve months.
// The coins are small balls that fall, bounce and rest on each other. They can be stirred with the pointer, and a press on a jar shakes it.
// Nothing runs while the jars are off the screen. People who asked for less motion see full jars that stand still, with the amounts still counting.
(()=>{const S=window.SS;if(!S)return;
const {L,$,$$,esc,by,ext,DB,logo,bad}=S;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),nm=s=>`<span translate="no">${esc(s.n)}</span>`;
const YEAR=365.25*86400,per=(s,k)=>s.T[k]*1e6/YEAR,money=v=>(v<0?'−':'')+'$'+Math.round(Math.abs(v)).toLocaleString('en-US');
/* the time since the page was opened, in seconds */
const since=()=>performance.now()/1000;
const spell=t=>{const m=Math.floor(t/60),s=Math.floor(t%60);return m?L(m===1?`דקה ו־${s} שניות`:`${m} דקות ו־${s} שניות`,`${m} ${m===1?'minute':'minutes'} and ${s} ${s===1?'second':'seconds'}`):L(`${s} שניות`,`${s} ${s===1?'second':'seconds'}`)};
const MODE=()=>({ni:{n:L('רווח','Profit'),coin:2000},rev:{n:L('מכירות','Sales'),coin:10000}});
const pace=e=>{const lose=DB.filter(s=>s.T.ni<0&&s.T.rev>2e4).sort((a,b)=>a.T.ni-b.T.ni)[0];
 const C=[...['NVDA','AAPL','AMZN','WMT','KO'].map(by).filter(s=>s&&s.T.ni>0&&s.T.rev>0),lose].filter(Boolean);if(C.length<4)return e.remove();
 let k='ni';const M=MODE();
 e.innerHTML=`<div class="wrap"><div class="pc-h"><div><h2>${L('הכסף נכנס גם בזמן שאתה קורא.','Money comes in while you read this.')}</h2><p id="pct"></p></div><div class="pc-b" role="group" aria-label="${L('מה למדוד','What to measure')}">${Object.keys(M).map(x=>`<button type="button" data-k="${x}" aria-pressed="${x===k}">${M[x].n}</button>`).join('')}</div></div>
<div class="pc-r"><canvas aria-hidden="true"></canvas>${C.map((s,i)=>`<div class="pc-j"><button type="button" class="pc-g" data-j="${i}" aria-label="${L('נער את הצנצנת של','Shake the jar of')} ${esc(s.n)}"><i></i></button><a href="#${s.t}">${logo(s.t,s.n)}<b translate="no">${esc(s.n)}</b></a><output aria-hidden="true"></output><small></small></div>`).join('')}</div>
<p class="src"></p></div>`;
 const row=$('.pc-r',e),cv=$('canvas',e),x=cv.getContext('2d'),G=$$('.pc-g',e),O=$$('output',e),R=$$('.pc-j small',e),say=$('#pct'),src=$('.src',e);
 let W=0,H=0,dpr=1,J=[],on=false,raf=0,was=0,next=0,ptr=null,col={};
 const paint=()=>{const c=getComputedStyle(e),v=n=>c.getPropertyValue(n).trim();col={c:v('--coin'),r:v('--coin2'),l:v('--lose'),lr:v('--lose2')}};
 const rate=j=>per(C[j],k);
 /* how many coins a jar should have been given by now */
 const due=j=>Math.floor(Math.abs(rate(j))*since()/M[k].coin);
 const add=(j,q,y)=>{const a=J[j],r=a.r;q.push({x:a.x+a.w/2+(Math.random()-.5)*(a.w-r*2.6),y:y??-r-Math.random()*20,px:0,py:0,r,a:Math.random()*6.28,s:(Math.random()-.5)*9,still:0,v:9});const p=q.at(-1);p.px=p.x+(Math.random()-.5);p.py=p.y-1.500};
 const size=()=>{const b=row.getBoundingClientRect();W=b.width;const T0=G[0].getBoundingClientRect().top-b.top;H=G[0].offsetHeight+T0;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=(H+70)*dpr;cv.style.height=H+70+'px';
  J=G.map((g,j)=>{const q=g.getBoundingClientRect(),w=q.width-14,r=clamp(w/13,5.500,10.500),h=q.height-8,cap=Math.max(1,Math.floor(w*(h-r*3)/(4*r*r)*.8));return{hid:q.width<30,x:q.left-b.left+7,w,y:T0,h,b:T0+h,r,cap,q:J[j]?.q&&Math.abs(J[j].w-w)<1?J[j].q:[],given:0,open:0,full:0}});start()};
 /* the coins of the time that has already passed lie in the jar at once; full jars are counted */
 const start=()=>{J.forEach((a,j)=>{const n=due(j);a.q=[];a.given=n;a.full=0;a.open=0;if(rate(j)<0||a.hid)return;a.full=Math.floor(n/a.cap);const m=n%a.cap,cols=Math.max(1,Math.floor(a.w/(a.r*2)));for(let i=0;i<m;i++){const t=Math.floor(i/cols),o=t%2?a.r*.5:0;add(j,a.q,a.b-a.r-t*a.r*1.800);const p=a.q.at(-1);p.x=p.px=a.x+a.r+(i%cols)*(a.w-a.r*2)/Math.max(1,cols-1)*.96+o;p.py=p.y;p.still=30;p.s=0}});if(calm())for(let i=0;i<90;i++)J.forEach((a,j)=>solve(a,j,1/60));mark()};
 const mark=()=>J.forEach((a,j)=>{const i=G[j].firstElementChild,n=a.full;i.textContent=n?L(n===1?'צנצנת מלאה אחת':`${n} צנצנות מלאות`,`${n} full ${n===1?'jar':'jars'}`):'';G[j].classList.toggle('leak',rate(j)<0)});
 const solve=(a,j,d)=>{const q=a.q,floor=rate(j)<0||a.open>0?1e9:a.b,g=2300*d*d;
  for(const p of q){if(p.still>24&&floor<1e9&&!a.hit)continue;const vx=(p.x-p.px)*.995,vy=(p.y-p.py)*.998;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=Math.min(vy+g,a.r*1.700);p.a+=p.s*d;
   if(ptr&&Math.hypot(p.x-ptr.x,p.y-ptr.y)<34){const dx=p.x-ptr.x||.1,dy=p.y-ptr.y,l=Math.hypot(dx,dy);p.x+=dx/l*(34-l)*.3;p.y+=dy/l*(34-l)*.3;p.still=0}}
  /* neighbours are found on a grid, so that a full jar costs little */
  const cell=a.r*2,nx=Math.ceil(a.w/cell)+2;for(let n=0;n<3;n++){const m=new Map;for(let i=0;i<q.length;i++){const p=q[i],key=Math.floor((p.x-a.x)/cell)+1+nx*Math.floor((p.y+200)/cell);(m.get(key)||m.set(key,[]).get(key)).push(i)}
   for(const [key,A] of m)for(const o of [0,1,nx-1,nx,nx+1]){const Z=m.get(key+o);if(!Z)continue;for(const i of A)for(const l of Z){if(o===0&&l<=i)continue;const p=q[i],t=q[l],dx=t.x-p.x,dy=t.y-p.y,s=dx*dx+dy*dy,D=a.r*2;if(s>=D*D||!s)continue;const c=Math.sqrt(s),f=(D-c)/c*.5;const ps=p.still>24&&!a.hit&&!(floor>=1e9),ts=t.still>24&&!a.hit&&!(floor>=1e9);if(ps&&ts)continue;const wp=ps?0:ts?2:1,wt=ts?0:ps?2:1;p.x-=dx*f*wp;p.y-=dy*f*wp;t.x+=dx*f*wt;t.y+=dy*f*wt;if(!ps&&!ts&&c<D*.86){p.still=t.still=0}}}
   for(const p of q){if(p.y>a.y-6||p.y<-a.r){if(p.x<a.x+a.r)p.x=a.x+a.r;else if(p.x>a.x+a.w-a.r)p.x=a.x+a.w-a.r}if(p.y>floor-a.r){p.y=floor-a.r;p.px+=(p.x-p.px)*.35;if(p.y-p.py>1.500)p.py=p.y+(p.y-p.py)*.22}}}
  for(const p of q){const v=Math.abs(p.x-p.px)+Math.abs(p.y-p.py);p.v=v;if(v<.7)p.still++;else p.still=0;if(v<1)p.s*=.8;if(p.still===25){p.px=p.x;p.py=p.y}}
  if(a.hit)a.hit--;a.q=q.filter(p=>p.y<H+66)};
 const coin=(p,bad2)=>{const f=bad2?col.l:col.c,r=bad2?col.lr:col.r;x.save();x.translate(p.x,p.y);x.rotate(p.a);p.f=(p.f??0)+((p.still>4?0:1)-(p.f??0))*.2;const sq=1-p.f*.65*(1-Math.abs(Math.cos(p.a*1.300)));x.scale(1,sq);x.beginPath();x.arc(0,0,p.r-.4,0,6.284);x.fillStyle=f;x.fill();x.lineWidth=p.r*.18;x.strokeStyle=r;x.stroke();x.beginPath();x.arc(0,0,p.r*.58,0,6.284);x.lineWidth=p.r*.1;x.stroke();x.restore()};
 const draw=()=>{x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H+70);J.forEach((a,j)=>{const l=rate(j)<0;for(const p of a.q){x.globalAlpha=p.y>a.b+4?clamp(1-(p.y-a.b)/70):clamp((p.y-p.r*.4)/26);coin(p,l)}});x.globalAlpha=1};
 const tell=now=>{const t=since();O.forEach((o,j)=>{o.textContent=money(rate(j)*t);o.classList.toggle('neg',rate(j)<0)});if(now-next<0)return;next=now+1000;
  const A=C.map((s,j)=>[s,rate(j)]).filter((q,j)=>!J[j]?.hid).sort((a,b)=>b[1]-a[1]),hi=A[0],lo=A.filter(q=>q[1]>0).at(-1),n=Math.round(hi[1]/lo[1]);
  say.innerHTML=L(`פתחת את הדף לפני <span class="nb">${spell(t)}</span>. ${k==='ni'?`מה ש־${nm(hi[0])} מרוויחה בשנייה אחת, ${nm(lo[0])} מרוויחה ב־${n} שניות.`:`מה ש־${nm(hi[0])} מוכרת בשנייה אחת, ${nm(lo[0])} מוכרת ב־${n} שניות.`}`,`You opened this page <span class="nb">${spell(t)}</span> ago. ${k==='ni'?`What ${nm(hi[0])} earns in one second takes ${nm(lo[0])} ${n} seconds.`:`What ${nm(hi[0])} sells in one second takes ${nm(lo[0])} ${n} seconds.`}`)};
 const names=()=>{R.forEach((r,j)=>{const v=rate(j);r.innerHTML=v<0?L(`מפסידה <bdi>${money(-v)}</bdi> בשנייה`,`loses ${money(-v)} a second`):L(`<bdi>${money(v)}</bdi> בשנייה`,`${money(v)} a second`)});src.innerHTML=L(`כל מטבע הוא ${S.B(money(M[k].coin))}. הקצב הוא הממוצע של 12 החודשים האחרונים בדוחות, מחולק שווה בשווה בין כל השניות בשנה. בפועל המכירות לא נכנסות בקצב אחיד.`,`One coin is ${money(M[k].coin)}. The pace is the average of the last 12 reported months, spread evenly over every second of a year. Real sales do not come in evenly.`)};
 const step=d=>{J.forEach((a,j)=>{if(a.hid)return;const n=due(j),l=rate(j)<0;if(a.open>0){a.open-=d;if(a.open<=0)a.q=[]}
   else if(n>a.given){let m=Math.min(n-a.given,3);if(n-a.given>40)a.given=n-3;while(m-->0){a.given++;add(j,a.q);if(!l&&a.q.length>=a.cap){a.full++;a.open=.9;a.q.forEach(p=>p.still=0);mark();break}}}
   if(l&&a.q.length>60)a.q.splice(0,a.q.length-60);solve(a,j,d)})};
 const run=now=>{raf=0;if(!e.isConnected)return;const d=Math.min(.034,(now-was)/1000||.016);was=now;if(!calm()){step(Math.min(d,1/60));if(d>.02)step(d-1/60)}draw();tell(now);if(on)raf=requestAnimationFrame(run)};
 const wake=()=>{if(on&&!raf&&!document.hidden){was=performance.now();if(J.some((a,j)=>!a.hid&&due(j)-a.given>8))start();raf=requestAnimationFrame(run)}};
 new IntersectionObserver((E,o)=>{if(!e.isConnected)return o.disconnect();on=E.at(-1).isIntersecting;wake()}).observe(row);
 const back=()=>e.isConnected?wake():document.removeEventListener('visibilitychange',back);document.addEventListener('visibilitychange',back);
 row.onpointermove=v=>{const b=row.getBoundingClientRect();ptr={x:v.clientX-b.left,y:v.clientY-b.top}};row.onpointerleave=row.onpointerup=row.onpointercancel=()=>ptr=null;
 G.forEach((g,j)=>g.onclick=()=>{const a=J[j];a.hit=40;a.q.forEach(p=>{p.still=0;p.px=p.x+(Math.random()-.5)*9;p.py=p.y+Math.random()*9});if(!calm())g.animate([{rotate:'0deg'},{rotate:'-3deg'},{rotate:'2.500deg'},{rotate:'-1.200deg'},{rotate:'0deg'}],{duration:380,easing:'ease-out'})});
 $$('[data-k]',e).forEach(b=>b.onclick=()=>{if(b.dataset.k===k)return;k=b.dataset.k;$$('[data-k]',e).forEach(q=>q.setAttribute('aria-pressed',q===b));names();next=0;if(calm())start();else{/* the jars empty, and the new measure pours in */J.forEach((a,j)=>{const n=due(j);a.open=rate(j)<0?0:.7;a.q.forEach(p=>p.still=0);a.full=rate(j)<0?0:Math.floor(n/a.cap);a.given=rate(j)<0?n:Math.max(0,n-Math.min(n%a.cap,39))});mark()}wake()});
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-th','data-hue','class']});
 let w0=0;new ResizeObserver(()=>{if(!e.isConnected||Math.abs(row.clientWidth-w0)<2)return;w0=row.clientWidth;size();draw()}).observe(row);paint();names();tell(performance.now())};
ext.pace={html:'<section class="pce" id="pace"></section>',start:()=>{const e=$('#pace');if(e)pace(e)}};
})();
