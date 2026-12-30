// Three parts of the home page: ribbons of the ten largest companies that overtake each other as the page scrolls (race.json),
// a balance that weighs one share's price against its calculated value, and a shelf with the books of the library.
// Everything is drawn from the site's own figures. Nothing runs while it is off the screen, and people who asked for less motion see the finished picture.
(() => {
const S=window.SS;if(!S)return;
const {L,$,$$,esc,by,usd,px,ext,dt,BASE,logo}=S;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),light=()=>S.THEMED()==='l',rtl=()=>document.dir==='rtl';
/* the site's figures come wrapped in tags; a picture, a label and a count need the bare text */
const bare=h=>String(h).replace(/<[^>]+>/g,''),list=A=>A.length<2?A.join(''):A.slice(0,-1).join(', ')+L(' ו',' and ')+A.at(-1);
const nm=s=>`<span translate="no">${esc(s.n)}</span>`;
/* f(dt) runs on every frame while e is on the screen and returns false when it has come to rest; wake() starts it again */
const loop=(e,f)=>{let on=false,raf=0,was=0;const run=now=>{raf=0;if(!e.isConnected)return;const d=Math.min(.05,(now-was)/1000||.016);was=now;if(f(d)!==false&&on)raf=requestAnimationFrame(run)},wake=()=>{if(on&&!raf&&!document.hidden){was=performance.now();raf=requestAnimationFrame(run)}};
 const o=new IntersectionObserver(E=>{if(!e.isConnected)return o.disconnect();on=E.at(-1).isIntersecting;wake()});o.observe(e);const back=()=>e.isConnected?wake():document.removeEventListener('visibilitychange',back);document.addEventListener('visibilitychange',back);return wake};
const near=(e,f)=>{const o=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting)){o.disconnect();if(e.isConnected)f()}},{rootMargin:'900px 0px'});o.observe(e)};
/* a listener on the window that leaves together with the part it serves */
const listen=(e,t,f)=>{const g=()=>e.isConnected?f():removeEventListener(t,g);addEventListener(t,g,{passive:true})};

/* ---------- the ribbons ---------- */
const NTH=()=>L(['ראשונה','שנייה','שלישית','רביעית','חמישית','שישית','שביעית','שמינית','תשיעית','עשירית'],['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','last']);
const INK={l:{hero:'#a8431a',lead:'#2f281e',edge:'#e9dfcc',rest:['#d2a07c','#b9a37c','#8fada1','#dcbf95','#c58a66','#a9b99f','#cbb48f','#d9aa8a']},d:{hero:'#76b0f6',lead:'#eef3fb',edge:'#0a1430',rest:['#2f5796','#24708a','#45608f','#1f4a86','#3b7a8c','#51699c','#2a4676','#356a9f']}};
const race=e=>fetch(BASE+'race.json').then(r=>r.ok?r.json():Promise.reject()).then(D=>{if(!e.isConnected)return;
 const C=D.c.map(([t,v])=>({t,s:by(t),v,y:[],h:[],r:[],ly:null})).filter(c=>c.s),N=C[0].v.length,Y0=D.from,LAST=N-1;
 for(let i=0;i<N;i++)[...C].sort((a,b)=>b.v[i]-a.v[i]).forEach((c,r)=>c.r[i]=r);
 const hero=C.find(c=>!c.r[LAST]),lead=[...C].filter(c=>c!==hero).sort((a,b)=>b.r.filter(r=>!r).length-a.r.filter(r=>!r).length)[0],rest=C.filter(c=>c!==hero&&c!==lead),order=[...rest,lead,hero];
 /* what the leader of today passed, year by year */
 const news=[];let said='';for(let i=0;i<N;i++){const P=i?C.filter(c=>c!==hero&&c.r[i-1]<hero.r[i-1]&&c.r[i]>hero.r[i]):[];if(P.length)said=`<b>${Y0+i}</b> ${L(`${nm(hero.s)} עוברת את `,`${nm(hero.s)} passes `)}${list(P.map(c=>nm(c.s)))}`;news.push(said)}
 const up=hero.r[0]>0;
 e.innerHTML=`<div class="rce-s"><div class="wrap rce-h"><div><h2>${up?L(`ב־${Y0} ${nm(hero.s)} הייתה ${NTH()[hero.r[0]]} מבין עשר אלה. ב־${Y0+LAST} היא ראשונה.`,`In ${Y0}, ${nm(hero.s)} was ${NTH()[hero.r[0]]} of these ten. In ${Y0+LAST}, it came first.`):L('עשר החברות הגדולות, שנה אחר שנה','The ten largest companies, year by year')}</h2><p class="rce-p"></p></div><div class="rce-y" dir="ltr" aria-hidden="true"><span>20</span><span class="rce-w"><i>${C[0].v.map((_,i)=>`<span>${String(Y0+i).slice(2)}</span>`).join('')}</i></span></div></div>
<div class="rce-f" dir="ltr"><canvas role="img" aria-label="${L(`הכנסות של עשר חברות, ${Y0} עד ${Y0+LAST}. בשנה האחרונה, מהגדולה לקטנה: `,`Revenue of ten companies, ${Y0} to ${Y0+LAST}. In the last year, from the largest: `)}${C.map(c=>`${esc(c.s.n)} ${bare(usd(c.v[LAST]))}`).join(', ')}"></canvas>${C.map(c=>`<a class="rcl" href="#${c.t}" ${c===hero?'data-on':''}>${logo(c.t,c.s.n)}<span><b translate="no">${esc(c.s.n)}</b><small></small></span></a>`).join('')}<div class="rce-t" hidden></div></div>
<div class="wrap"><p class="src">${L('עשר החברות הגדולות באתר היום, לפי הכנסות. עובי הסרט הוא ההכנסות בשנה. מתוך דוחות ל־SEC.','Today’s ten largest companies on the site, by revenue. The width of a ribbon is one year of revenue. From SEC filings.')}</p></div></div>`;
 const box=$('.rce-f',e),cv=$('canvas',box),c2=cv.getContext('2d'),tip=$('.rce-t',box),yr=$('.rce-w i',e),say=$('.rce-p',e),A=$$('.rcl',box);C.forEach((c,i)=>{c.a=A[i];c.w=$('small',A[i]);c.dots=Array.from({length:c===hero?26:c===lead?20:9},(_,j)=>({u:(j*.618034)%1,k:((j*.41421)%1-.5)*.7,z:.6+(j*.7321)%1*.8}))});
 let W=0,H=0,x0=0,x1=0,step=1,head=0,T=calm()?LAST:0,goal=T,hot=null,told=-1,roll=0,first=true;
 const size=()=>{e.style.setProperty('--tb',$('.top').offsetHeight+'px');const r=box.getBoundingClientRect(),w=$('.wrap',e).getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1),small=r.width<760,pad=small?16:24;W=r.width;H=r.height;cv.width=W*q;cv.height=H*q;c2.setTransform(q,0,0,q,0,0);x0=0;x1=w.right-r.left-pad-(small?104:206);
  const gap=small?7:10,top=6,sum=i=>C.reduce((a,c)=>a+c.v[i],0),max=Math.max(...C[0].v.map((_,i)=>sum(i))),k=(H-top-8-gap*(C.length-1))/max;
  for(let i=0;i<N;i++){let y=H-8-sum(i)*k-gap*(C.length-1);[...C].sort((a,b)=>a.r[i]-b.r[i]).forEach(c=>{c.h[i]=c.v[i]*k;c.y[i]=y+c.h[i]/2;y+=c.h[i]+gap})}step=small?Math.max(58,x1/4.4):(x1-x0)/(LAST+.35);first=true;scroll();wake()};
 /* a phone is too narrow for all the years at once, so there the ribbons slide past and the newest year stays at the end */
 const X=t=>head-(T-t)*step,when=x=>T-(head-x)/step,at=(c,t)=>{if(t<=0)return[c.y[0],c.h[0]];const i=Math.min(LAST-1,Math.floor(t)),f=clamp((t-i-.1)/.8),s=f*f*(3-2*f);return[c.y[i]+(c.y[i+1]-c.y[i])*s,c.h[i]+(c.h[i+1]-c.h[i])*s]};
 const scroll=()=>{{const r=e.getBoundingClientRect();$('#hmi')?.classList.toggle('off',r.top<innerHeight*.25&&r.bottom>innerHeight*.8)}/* on a phone the part buttons would cover the names */if(calm())goal=LAST;else{const r=e.getBoundingClientRect(),stick=$('.rce-s',e).offsetHeight,run=r.height-stick;goal=run>40?clamp(((-r.top+$('.top').offsetHeight)/run-.02)/.84)*LAST:LAST}wake()};
 const shape=(c,to)=>{const a=Math.max(-.35,when(-20)),n=Math.max(2,Math.ceil((X(to)-x0)/7));c2.beginPath();for(let j=0;j<=n;j++){const t=a+(to-a)*j/n,[y,h]=at(c,t);j?c2.lineTo(X(t),y-h/2):c2.moveTo(X(t),y-h/2)}const [y,h]=at(c,to),x=X(to);c2.quadraticCurveTo(x+Math.min(h/2,14),y,x,y+h/2);for(let j=n;j>=0;j--){const t=a+(to-a)*j/n,[y,h]=at(c,t);c2.lineTo(X(t),y+h/2)}c2.closePath()};
 const draw=d=>{const q=calm()?1:1-Math.exp(-d*9);T+=(goal-T)*q;if(Math.abs(goal-T)<.002)T=goal;head=Math.min(x1,x0+(T+.35)*step);const P=INK[light()?'l':'d'];c2.clearRect(0,0,W,H);
  /* the years as thin upright lines */
  c2.font='500 13px "Google Sans",sans-serif';c2.textAlign='center';c2.fillStyle=c2.strokeStyle=light()?'#62554126':'#a9b7d226';for(let i=0;i<N;i++)if(i<=T+.01){c2.fillRect(X(i),0,1,H)}
  order.forEach((c,i)=>{shape(c,T);c2.globalAlpha=hot&&hot!==c?.28:1;c2.lineWidth=5;c2.strokeStyle=P.edge;c2.stroke();c2.fillStyle=c===hero?P.hero:c===lead?P.lead:P.rest[i];c2.fill();
   /* money on its way along the ribbon */
   if(!calm()){c2.save();c2.clip();c2.fillStyle=c===lead?(light()?'#ffffff':'#2f5796'):'#ffffff';for(const p of c.dots){p.u=(p.u+d*.045*p.z)%1;const t=-.35+(T+.35)*p.u,[y,h]=at(c,t),fade=Math.min(1,p.u*8,(1-p.u)*14);c2.globalAlpha=(hot&&hot!==c?.1:.42)*fade;c2.beginPath();c2.ellipse(X(t),y+h*p.k,Math.min(9,3+h*.12),Math.min(2.2,.7+h*.03),0,0,6.2832);c2.fill()}c2.restore()}c2.globalAlpha=1});
  /* names ride at the head of their ribbons and never cover each other */
  const small=W<760,sp=Math.min(small?27:36,(H-2)/C.length),Q=C.map(c=>[c,at(c,T)[0]]).sort((a,b)=>a[1]-b[1]);let y=-1e9;for(const o of Q){o[1]=y=Math.max(o[1],y+sp)}for(let i=Q.length-1,end=H-sp/2;i>=0;i--){Q[i][1]=Math.min(Q[i][1],end);end=Q[i][1]-sp}
  let still=T===goal;const f=calm()||first?1:1-Math.exp(-d*14),i=Math.round(T);for(const [c,ty] of Q){c.ly=c.ly==null?ty:c.ly+(ty-c.ly)*f;if(Math.abs(ty-c.ly)>.3)still=false;c.a.style.transform=`translate(${X(T)+(small?12:18)}px,${c.ly}px) translateY(-50%)`;c.a.classList.toggle('dim',!!hot&&hot!==c)}
  if(told!==i){told=i;C.forEach(c=>c.w.textContent=bare(usd(c.v[i])));if(say.innerHTML!==news[i]){say.innerHTML=news[i];if(!calm()&&news[i])say.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'})}}
  /* the year always comes to rest on a whole number */
  roll=first||calm()?i:roll+(i-roll)*(1-Math.exp(-d*11));yr.style.transform=`translateY(${-roll/N*100}%)`;first=false;return !(calm()&&still)};
 const wake=loop(box,draw);
 const over=ev=>{const r=box.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,t=Math.round(when(x));let b=null;if(t>=0&&t<=T+.01)b=[...order].reverse().find(c=>{const [cy,h]=at(c,when(x));return Math.abs(y-cy)<=h/2+4});hot=b;cv.style.cursor=b?'pointer':'';tip.hidden=!b;if(b){tip.innerHTML=`<b translate="no">${esc(b.s.n)}</b><span>${Y0+t}</span><span>${usd(b.v[t])}</span>`;const w=tip.offsetWidth;tip.style.transform=`translate(${clamp(x-w/2,8,W-w-8)}px,${Math.max(0,y-tip.offsetHeight-18)}px)`}wake()};
 cv.onpointermove=over;cv.onpointerleave=()=>{hot=null;tip.hidden=true;wake()};cv.onclick=ev=>{over(ev);if(hot)location.hash=hot.t};A.forEach((a,i)=>{a.onpointerenter=a.onfocus=()=>{hot=C[i];wake()};a.onpointerleave=a.onblur=()=>{hot=null;wake()}});
 listen(e,'scroll',scroll);new ResizeObserver(()=>{if(box.isConnected)size()}).observe(box);size();draw(0)/* the first picture does not wait for a frame */}).catch(()=>e.remove());

/* ---------- the balance ---------- */
const WEIGH=['AAPL','PEP','MSFT','HD','GOOGL','PG','JNJ','COST'];
const scale=e=>S.iexOn().then(()=>{if(!e.isConnected)return;
 const at=(s,g)=>S.dcf({...S.asm(s),g,gv:{}}).v,C=WEIGH.map(by).filter(s=>s&&S.iex(s)&&at(s,5)>0);if(!C.length)return e.remove();
 e.innerHTML=`<div class="wrap"><div class="scl-t"><h2></h2><div class="scl-b" role="group" aria-label="${L('חברה','Company')}">${C.map(s=>`<button type="button" data-t="${s.t}">${nm(s)}</button>`).join('')}</div><div class="scl-r"><label for="sclg">${L('צמיחת התזרים החופשי בשנה הראשונה','Growth of its free cash flow in the first year')}</label><output for="sclg" dir="ltr"></output><input type="range" id="sclg" min="0" max="40" step="0.5"></div><p class="scl-o" aria-live="polite"></p><a class="btn main"></a><p class="src">${L('תוצאה של נוסחה לפי ההנחות שלך, לא המלצה.','The result of a formula on your assumptions, not a recommendation.')} ${S.iexBy()}</p></div>
<svg class="scl-v" viewBox="0 0 600 470" aria-hidden="true"><path class="s0" d="M212 452h176l-18-22H230z"/><path class="s0" d="M293 78h14l7 354h-28z"/><g class="bm"><path class="s1" d="M90 82Q300 62 510 82v7Q300 80 90 89z"/><circle class="s1" cx="96" cy="86" r="8"/><circle class="s1" cx="504" cy="86" r="8"/></g><circle class="s2" cx="300" cy="78" r="17"/><path class="s1" d="M297 60h6l-3-34z"/>
<g class="pn"><path class="s3" d="M0 0-78 190M0 0 78 190"/><g class="ld"><path class="wt" d="M-46 188l9-68h74l9 68z"/><path class="wh" d="M-16 121v-8a16 16 0 0 1 32 0v8"/><text y="164"></text></g><path class="s1" d="M-92 188H92q-14 26-92 26T-92 188z"/><text class="cp" y="242">${L('המחיר','The price')}</text></g>
<g class="pn"><path class="s3" d="M0 0-78 190M0 0 78 190"/><g class="ld">${Array.from({length:18},(_,i)=>`<g class="nt" style="--y:${-i*8}px;--r:${[-1.2,.8,-.4,1.4,-.9,.5][i%6]}deg"><path d="M-46 179h92v8h-92z"/><path class="nl" d="M-46 183h92"/></g>`).join('')}</g><path class="s1" d="M-92 188H92q-14 26-92 26T-92 188z"/><text class="cp" y="242">${L('השווי המחושב','The calculated value')}</text><text class="vl"></text></g></svg></div>`;
 const h=$('h2',e),R=$('input',e),out=$('output',e),say=$('.scl-o',e),go=$('.btn.main',e),beam=$('.bm',e),P=$$('.pn',e),NT=$$('.nt',e),wt=$('.ld text',P[0]),vl=$('.vl',e),B=$$('[data-t]',e);
 let s=null,a=0,v=0,aim=0,sw=[0,0],sv=[0,0],num=null,want=0;
 const pose=()=>{const r=a*Math.PI/180;beam.setAttribute('transform',`rotate(${a} 300 78)`);P.forEach((p,i)=>{const d=i?204:-204,x=300+d*Math.cos(r)-8*Math.sin(r),y=78+d*Math.sin(r)+8*Math.cos(r);p.setAttribute('transform',`translate(${x} ${y}) rotate(${sw[i]})`)});vl.textContent=bare(px(num))};
 const wake=loop($('svg',e),d=>{if(calm()){a=aim;sw=[0,0];num=want;pose();return false}
  const acc=(aim-a)*26-v*3.6;v+=acc*d;a+=v*d;for(const i of [0,1]){sv[i]+=(-sw[i]*30-sv[i]*2.2+(i?-1:1)*acc*.16)*d;sw[i]+=sv[i]*d}num+=(want-num)*(1-Math.exp(-d*8));if(Math.abs(want-num)<.005)num=want;pose();
  return Math.abs(aim-a)+Math.abs(v)+Math.abs(sw[0])+Math.abs(sv[0])>.02||num!==want});
 const work=()=>{const g=+R.value,val=at(s,g),q=S.iex(s),k=val/q.p;want=val;num??=val;aim=clamp(Math.log(k)*24,-17,17);out.textContent=g+'%';R.style.setProperty('--v',g/40*100+'%');
  const n=clamp(Math.round(k*8),1,NT.length);NT.forEach((x,i)=>{x.classList.toggle('on',i<n);x.style.transitionDelay=i<n?Math.min(i,8)*18+'ms':'0ms'});vl.setAttribute('y',188-n*8-16);
  const off=Math.abs(k-1);say.innerHTML=L(`לפי ההנחות האלה מניה אחת שווה <b dir="ltr">${px(val)}</b>. ב־${dt(q.d)} היא עלתה <b dir="ltr">${px(q.p)}</b>${off<.03?', כמעט אותו דבר':''}.`,`On these assumptions, one share is worth <b>${px(val)}</b>. On ${dt(q.d)} it cost <b>${px(q.p)}</b>${off<.03?', almost the same':''}.`);wake()};
 const pick=t=>{s=by(t);B.forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));const n=nm(s).replace(/(\w)-(\w)/g,'$1\u2011$2');h.innerHTML=L(`כמה שווה מניה אחת של ${n}?`,`What is one ${n} share worth?`);R.value=clamp(S.asm(s).g,0,40);wt.textContent=bare(px(S.iex(s).p));go.href=`#${t}-valuation`;go.textContent=L('להערכת השווי המלאה','Open the full valuation');work()};
 B.forEach(b=>b.onclick=()=>pick(b.dataset.t));R.oninput=work;pick(C[0].t);a=aim*-.4;pose()}).catch(()=>e.remove());

/* ---------- the shelf ---------- */
const shelf=e=>{const K=S.books;if(!K)return e.remove();const I=Object.keys(K.BK).map(Number).sort((a,b)=>a*11%37-b*11%37||a-b);
 e.innerHTML=`<div class="wrap hmh"><h2>${L(`${I.length} ספרי השקעות, כל אחד בחמישה פרקים קצרים`,`${I.length} investing books, each in five short chapters`)}</h2><a class="btn" href="#learn-books">${L('לכל הספרים','All books')}</a></div><div class="shf-r" dir="ltr"><div class="shf-b">${I.map((i,n)=>`<a class="bk c${K.BK[i][3]}" href="#book-${i}" draggable="false" aria-label="${esc(K.BK[i][0])}, ${esc(K.BK[i][1])}"><span class="sp" translate="no"><b>${esc(K.BK[i][0])}</b></span>${K.cover(i)}</a>`).join('')}</div></div><div class="shf-p"></div><div class="wrap shf-i"><div><h3 dir="ltr" translate="no"></h3><p></p></div><a class="btn main">${L('התחל לקרוא','Start reading')}</a></div>`;
 const row=$('.shf-r',e),B=$$('.bk',e).map((a,i)=>({a,i,sp:$('.sp',a),cv:$('.cv',a),w:32+(I[i]*7)%5*3,k:.88+(I[i]*13)%7*.02,o:0,z:0,vz:0,dy:0,in:calm()?1:0})),t3=$('h3',e),p3=$('.shf-i p',e),go=$('.shf-i .btn',e);
 let cur=-1,W=0,H=0,sh=0,seen=calm(),at0=0,lean=0;
 const size=()=>{W=row.clientWidth;H=row.clientHeight-28;B.forEach(b=>{b.h=H*b.k;b.c=b.h*2/3;b.a.style.height=b.h+'px';b.sp.style.width=b.w+'px';b.cv.style.width=b.c+'px';b.cv.style.left=b.w+'px'});sh=NaN;wake()};
 const pick=i=>{i=clamp(i,0,B.length-1);if(i===cur)return;lean+=clamp(i-cur,-3,3)*(cur<0?0:1.6);cur=i;const b=K.BK[I[i]];t3.textContent=b[0];p3.textContent=L(b[4],b[5]);go.href='#book-'+I[i];B.forEach((x,j)=>x.a.classList.toggle('on',j===i));wake()};
 const wake=loop(row,d=>{if(!W)return false;const c=calm(),now=performance.now();if(!seen){seen=true;at0=now}let busy=false,x=0;lean*=Math.exp(-d*7);
  for(const b of B){const go=b.i===cur?1:0,q=c?1:1-Math.exp(-d*9);b.o+=(go-b.o)*q;if(Math.abs(go-b.o)<.002)b.o=go;else busy=true;
   if(b.in<1){busy=true;const t=(now-at0-b.i*42)/520;b.in=clamp(t)}const e1=1-(1-b.in)**3;
   const want=c?0:clamp(lean*Math.exp(-Math.abs(b.i-cur)*.35),-7,7);b.vz+=((want-b.z)*120-b.vz*11)*d;b.z+=b.vz*d;if(c)b.z=0;if(Math.abs(b.z)+Math.abs(b.vz)>.03)busy=true;
   const th=b.o*64*Math.PI/180;b.x=x;b.pw=b.w*Math.cos(th)+b.c*Math.sin(th)*.93;x+=b.pw+1+b.o*14;b.th=th;b.e=e1}
  const on=B[cur],need=x>W-48?clamp(W/2-(on.x+on.pw/2),W-x-24,24):(W-x)/2;sh=isNaN(sh)||c?need:sh+(need-sh)*(1-Math.exp(-d*8));if(Math.abs(need-sh)>.4)busy=true;
  for(const b of B)b.a.style.transform=`translate3d(${sh+b.x+b.o*7}px,${-(1-b.e)*70-b.o*10}px,${b.o*46}px) rotateZ(${b.z*(1-b.o)-(1-b.e)*14}deg) rotateY(${-b.o*64}deg)`,b.a.style.opacity=Math.min(1,b.e*2.4),b.cv.style.filter=b.o===1?'':`brightness(${(.4+.6*b.o).toFixed(2)})`;
  return busy||Math.abs(lean)>.02});
 /* the book under the pointer turns to show its cover; a finger drawn along the shelf does the same */
 let hold=null,moved=false;const under=x=>{const q=x-row.getBoundingClientRect().left-sh;let b=B[0],bd=1e9;for(const o of B){const d=q<o.x?o.x-q:q>o.x+o.pw?q-o.x-o.pw:0;if(d<bd){bd=d;b=o}}return b.i};
 row.onpointermove=v=>{if(v.pointerType==='mouse')return pick(under(v.clientX));if(hold){const d=hold.x-v.clientX;if(Math.abs(d)>6)moved=true;pick(hold.i+Math.round(d/26))}};row.onpointerdown=v=>{moved=false;if(v.pointerType!=='mouse')hold={x:v.clientX,i:cur}};addEventListener('pointerup',function up(){if(!row.isConnected)return removeEventListener('pointerup',up);hold=null});
 B.forEach(b=>{b.a.onfocus=()=>{if(b.a.matches(':focus-visible'))pick(b.i)};b.a.onclick=v=>{if(moved||cur!==b.i&&v.detail){v.preventDefault();if(!moved)pick(b.i)}}});
 new ResizeObserver(()=>{if(row.isConnected)size()}).observe(row);pick(innerWidth<760?2:Math.floor(B.length/2)-1);size()};

ext.show={race:'<section class="rce" id="race"></section>',scale:'<section class="scl" id="scale"></section>',shelf:'<section class="shf" id="shelf"></section>',start:()=>{const r=$('#race'),s=$('#scale'),b=$('#shelf');if(r)near(r,()=>race(r));if(s)near(s,()=>scale(s));if(b)near(b,()=>shelf(b))}};
})();
