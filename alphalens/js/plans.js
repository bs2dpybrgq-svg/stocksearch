// The Premium page: one stage with the offer, its price and a pile of four real examples. The visitor picks companies, and the examples are written for them.
// Premium is not sold yet. When it is, the button and the line under it change in cta(); the prices are the two numbers below.
(() => {
const S=window.SS;if(!S||!S.prem)return;
const YEAR=59,MONTH=7.99,DAY=864e5;
const {L,esc,ic,usd,pcc,dt,B,by,bad}=S,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
let bill='year',feed=null,inv=null,picks=null,mineSet=false,lead=null,seen=false,demo=false;
const money=v=>B('$'+(v%1?v.toFixed(2):v)),MO=()=>L('לחודש','/month'),less=Math.floor((1-YEAR/(MONTH*12))*100);
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const nm=s=>`<span translate="no">${esc(s.n)}</span>`;
S.premYear=money(YEAR);S.premMo=money(+(YEAR/12).toFixed(2));
const iso=x=>new Date(x).toISOString().slice(0,10);
const main=x=>/^10-/.test(x[1])||/2\.02/.test(x[5]);
const big=(n,f=0)=>B(n.toLocaleString('en-US',{maximumFractionDigits:f}));
const few=()=>innerWidth<700;

/* ---------- the companies on show: the visitor's own, or large ones that reported in these two weeks ---------- */
const known=()=>['AAPL','NVDA','MSFT','NKE','KO'].filter(by);
const fresh=()=>S.DB.filter(s=>feed.f.some(x=>x[0]===s.t&&main(x))).map(s=>s.t);
/* with no companies of their own yet, the visitor gets four recent ones as an example (demo), and the text says so */
const start=()=>{const m=S.mineT();demo=!m.length;return new Set(m.length?m.slice(0,20):fresh().slice(0,4))};
const list=()=>[...picks].map(by).filter(Boolean);
const theirs=()=>feed.f.filter(x=>picks.has(x[0]));
/* the company the visitor came from is the example */
const co=()=>lead&&picks.has(lead)?by(lead):list().sort((a,b)=>b.rep[1].localeCompare(a.rep[1]))[0]||by('NVDA')||S.DB[0];
const span=()=>{const d=feed.f.map(x=>x[2]).sort(),n=Math.round((Date.parse(d.at(-1))-Date.parse(d[0]))/DAY)+1;return n>11&&n<17?L('בשבועיים','in two weeks'):L(`ב־${n} ימים`,`in ${n} days`)};

/* ---------- examples of what Premium sends, always with real figures ---------- */
const month=e=>{const[y,m]=e.split('-');return `<bdi>${L(`${+m}/${y}`,new Date(y,m-1,1).toLocaleDateString('en-US',{month:'short',year:'numeric'}))}</bdi>`};
const ago=e=>{const n=x=>{const[y,m]=x.split('-');return y*12+ +m},z=n(e.at(-1))-12;return e.findIndex(x=>Math.abs(n(x)-z)<=1)};
const mark=s=>S.logo?.(s.t,s.n)||'';
const mail=(subject,stamp,body,av)=>`<header><span class="av">${av||ic('logo',20)}</span><p><b translate="no">StockSearch</b><span>${subject}</span></p>${stamp?`<i class="stamp">${stamp}</i>`:''}</header>${body}`;
const table=rows=>`<dl class="pl">${rows.map(([a,b,c])=>`<div><dt>${a}</dt><dd>${b}</dd><dd>${c}</dd></div>`).join('')}</dl>`;
const V={
 report:async()=>{const s=co(),d=await S.detail(s.t),q=d.t.q,n=q.e.length-1,p=ago(q.e),f=d.f.find(x=>/^10-[KQ]$/.test(x[0]));
  const row=(k,a)=>{const v=q[k]?.[n],w=q[k]?.[p];return bad(v)?null:[a,usd(v),bad(w)?'':v>0&&w>0?pcc(v/w-1):`<span class="mut">${L('היה','was')} ${usd(w)}</span>`]};
  const from=Math.max(0,n-7),R=q.rev.slice(from),top=Math.max(...R.map(v=>v||0)),first=row('rev','');
  return mail(f?.[0]==='10-K'?L(`${nm(s)} הגישה דוח שנתי`,`${nm(s)} filed its annual report`):L(`${nm(s)} הגישה דוח רבעוני`,`${nm(s)} filed its quarterly report`),f?`${B(f[0])} ${L('הוגש','filed')}<br>${dt(f[1])}`:'',
   `${first?`<div class="big"><p>${L('הכנסות ברבעון שהסתיים ב־','Revenue in the quarter ended ')}${month(q.e[n])}</p><p><b>${first[1]}</b>${first[2]?` <span>${first[2]} ${L('מול אשתקד','on the year')}</span>`:''}</p></div>`:''}
   ${top>0?`<div class="qb" role="img" aria-label="${L('הכנסות בשמונת הרבעונים האחרונים','Revenue in the last eight quarters')}">${R.map((v,i)=>{const at=from+i;return `<div class="${at===n?'now':at===p?'then':''}"><i style="height:${Math.max(1,(v||0)/top*100).toFixed(1)}%"></i>${at===n||at===p?`<small>${month(q.e[at])}</small>`:''}</div>`}).join('')}</div>`:''}
   ${table([row('op',L('רווח תפעולי','Operating income')),row('ni',L('רווח נקי','Net income')),row('cfo',L('תזרים מפעילות','Operating cash flow'))].filter(Boolean))}
   ${f?`<p class="go"><a href="${S.safeU(S.docU(s.cik,f[2],f[3]))}" target="_blank" rel="noopener">${L('לדוח המקורי ב־SEC','Read the filing at the SEC')}</a></p>`:''}`,mark(s))},
 investor:async()=>{const j=inv||(inv=await S.investors()),moved=i=>i.h.filter(h=>by(h[1])&&!h[5]&&(!h[4]||Math.abs(h[3]/h[4]-1)>=.005)).sort((a,b)=>Math.abs(b[3]-b[4])/b[3]*b[2]-Math.abs(a[3]-a[4])/a[3]*a[2]);
  const i=['1067983','2026053','1569205'].map(c=>j.i.find(x=>x.cik===c)).find(x=>x?.pq&&moved(x).length>2)||j.i.find(x=>x.pq&&moved(x).length>2);if(!i)throw 0;
  const gone=i.x.filter(x=>by(x[1])).slice(0,1),A=moved(i).slice(0,(few()?6:7)-gone.length);
  return mail(L(`${esc(i.firm)} דיווחה על שינוי בהחזקות`,`${esc(i.firm)} reported changes in its holdings`),`${B('13F')} ${L('הוגש','filed')}<br>${dt(i.d)}`,
   `<p class="in">${L(`המניות שזזו הכי הרבה בתיק של ${esc(i.who)}, נכון ל־${dt(i.q)}.`,`The largest moves in ${esc(i.who)}’s portfolio, as of ${dt(i.q)}.`)}</p>${table([...A.map(h=>[mark(by(h[1]))+nm(by(h[1])),usd(h[2]),h[4]?pcc(h[3]/h[4]-1):`<span class="up">${L('חדשה','New')}</span>`]),...gone.map(x=>[mark(by(x[1]))+nm(by(x[1])),'',`<span class="dn">${L('נמכרה כולה','Sold')}</span>`])])}<p class="fine">${L('האחוזים הם השינוי בכמות המניות מול הרבעון הקודם. החזקה של משקיע אינה המלצה.','Percentages show the change in shares from the quarter before. A holding is not a recommendation.')}</p>`)},
 week:async()=>{const now=feed.f[0]?.[2]||iso(Date.now());let last=now;
  const pick=()=>{const seen=new Set,from=iso(Date.parse(last)-6*DAY);return feed.f.filter(x=>picks.has(x[0])&&x[2]>=from&&x[2]<=last).sort((a,b)=>main(b)-main(a)||b[2].localeCompare(a[2])).filter(x=>!seen.has(x[0])&&seen.add(x[0]))};
  /* the week of the two in which most of these companies filed */
  let N=[],at=now;for(let i=0;i<9;i++){last=iso(Date.parse(now)-i*DAY);const n=pick();if(n.length>N.length){N=n;at=last}}last=at;
  N=N.slice(0,few()?2:3).sort((a,b)=>b[2].localeCompare(a[2]));
  const C=feed.c.filter(x=>picks.has(x[0])&&x[1]>=iso(Date.now())).sort((a,b)=>a[1].localeCompare(b[1])).slice(0,2);
  const li=(d,t,x)=>`<li><time>${dt(d)}</time><p><b>${nm(by(t))}</b>${x?`<span>${x}</span>`:''}</p></li>`;
  return mail(L('השבוע ברשימה שלך','This week on your list'),`${L('שבוע עד','Week to')}<br>${dt(last)}`,
   `<h4>${L('מה דווח','What was filed')}</h4>${N.length?`<ul class="eml">${N.map(x=>li(x[2],x[0],S.feedLine(x).h)).join('')}</ul>`:`<p class="in">${L('לא היו דיווחים השבוע.','Nothing was filed this week.')}</p>`}${C.length?`<h4>${L('דוחות צפויים, לפי הערכה','Reports expected, by our estimate')}</h4><ul class="eml">${C.map(x=>li(x[1],x[0])).join('')}</ul>`:''}`)},
 excel:async()=>{/* a company that reports every figure in the first columns, so that none of them stands empty */
  let s=co(),d=await S.detail(s.t);for(const x of [s,...list()]){const y=await S.detail(x.t);if(!bad(y.t.a.op?.at(-1))&&!bad(y.t.a.gp?.at(-1))){s=x;d=y;break}}
  const R=S.sheet(s,d).replace(/^\ufeff/,'').split('\r\n').map((r,i)=>[i+1,r.split(',').slice(0,5)]),end=4+d.t.a.e.length,A=[R[4],...R.slice(Math.max(5,end-(few()?6:8)),end+1)];
  return `<header><span class="av">${ic('down',20)}</span><p><b translate="no" dir="ltr">StockSearch ${s.t}.csv</b><span>${L(`${nm(s)}, במיליוני דולר`,`${nm(s)}, US$ millions`)}</span></p></header><div class="xl" dir="ltr"><table><thead><tr><td></td>${['A','B','C','D','E'].map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${A.map(([i,r])=>`<tr><th scope="row">${i}</th>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">${L(`הקובץ של ${nm(s)} כולל ${d.t.a.e.length} שנים ו־${d.t.q.e.length} רבעונים.`,`The file for ${nm(s)} holds ${d.t.a.e.length} years and ${d.t.q.e.length} quarters.`)}</p>`}
};
const show=async id=>{const e=$('#ex-'+id);if(!e)return;let h;try{h=await V[id]()}catch{h=`<p class="in">${L('הדוגמה לא נטענה. נסה שוב מאוחר יותר.','The example did not load. Try again later.')}</p>`}if(e.isConnected)e.innerHTML=h};

/* ---------- the pile: the chosen sheet slides out from under the others, climbs up and lands on top ---------- */
const EX=['investor','report','week','excel'],OUT='cubic-bezier(.16,1,.3,1)';let order=[...EX],turn=0;
const el=k=>$('#ex-'+k),stack=()=>order.forEach((k,i)=>{const e=el(k);e.dataset.d=i;e.inert=i>0}),tabs=()=>$$('.ps-k button').forEach(b=>{const on=b.dataset.k===order[0];b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
/* what is written on a sheet comes in as it lands: the stamp hits it, the bars grow, the lines follow one another */
const land=(e,wait=0)=>{if(calm())return;$('.stamp',e)?.animate([{opacity:0,transform:'rotate(-16deg) scale(1.8)'},{opacity:1,transform:'rotate(-4deg) scale(1)'}],{duration:300,delay:wait+260,easing:'cubic-bezier(.3,0,.4,1)',fill:'backwards'});
 $$('.qb i',e).forEach((x,i)=>{x.style.transformOrigin='50% 100%';x.animate([{transform:'scaleY(0)'},{transform:'none'}],{duration:620,delay:wait+120+i*45,easing:OUT,fill:'backwards'})});$$('.pl>div,.eml li,.xl tbody tr',e).forEach((x,i)=>x.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,delay:wait+120+i*45,easing:OUT,fill:'backwards'}))};
const climb=async k=>{if(order[0]===k)return;const e=el(k),h=e.offsetHeight,me=++turn,from=getComputedStyle(e).transform,low=`translateY(${h*.86}px) rotate(${EX.indexOf(k)%2?-5:5}deg) scale(.97)`;order=[k,...order.filter(x=>x!==k)];tabs();
 $$('.ps-i .paper').forEach(x=>x.getAnimations().forEach(a=>a.cancel()));if(calm()){stack();return}
 const a=e.animate([{transform:from},{transform:low}],{duration:240,easing:'cubic-bezier(.45,0,.75,.6)',fill:'forwards'});await a.finished.catch(()=>{});if(me!==turn||!e.isConnected)return;
 stack();a.cancel();e.animate([{transform:low},{transform:'none'}],{duration:640,easing:OUT});land(e)};S.ext.deep=climb;
/* the sheet on top can also be thrown to the back by hand; the next one is waiting under it */
const next=()=>EX[(EX.indexOf(order[0])+1)%4],hand=()=>{const p=$('.ps-i');let x0=0,y0=0,t0=0,dx=0,on=null;
 p.onpointerdown=e=>{if(e.button||e.target.closest('a')||e.target.closest('.xl')&&e.pointerType!=='mouse')return;on=el(order[0]);x0=e.clientX;y0=e.clientY;t0=e.timeStamp;dx=0};
 p.onpointermove=e=>{if(!on)return;const d=e.clientX-x0;if(!dx){if(Math.abs(d)<6||Math.abs(d)<Math.abs(e.clientY-y0))return;const n=next();turn++;$$('.paper',p).forEach(x=>x.getAnimations().forEach(a=>a.cancel()));order=[order[0],n,...order.filter(k=>k!==n&&k!==order[0])];stack();p.setPointerCapture(e.pointerId);p.classList.add('drag');on.style.transition='none'}dx=d||1;on.style.transform=`translate(${dx}px,${Math.abs(dx)*.06}px) rotate(${dx*.035}deg)`};
 const up=e=>{if(!on)return;const s=on,v=Math.abs(dx)/Math.max(1,e.timeStamp-t0);on=null;p.classList.remove('drag');if(!dx){if(e.type==='pointerup'&&e.timeStamp-t0<500)climb(next());return}
  const was=s.style.transform;s.style.transform='';requestAnimationFrame(()=>s.style.transition='');if(e.type==='pointerup'&&(Math.abs(dx)>90||Math.abs(dx)>24&&v>.35)){const me=++turn,far=`translate(${Math.sign(dx)*s.offsetWidth*.92}px,20px) rotate(${Math.sign(dx)*13}deg)`;order=[...order.slice(1),order[0]];tabs();const a=s.animate([{transform:was},{transform:far}],{duration:calm()?1:230,easing:'cubic-bezier(.3,.2,.6,1)',fill:'forwards'});a.finished.then(()=>{if(me!==turn)return;s.style.transition='none';stack();a.cancel();if(!calm())s.animate([{transform:far},{transform:getComputedStyle(s).transform}],{duration:460,easing:OUT});requestAnimationFrame(()=>s.style.transition='');land(el(order[0]))}).catch(()=>{})}
  else s.animate([{transform:was},{transform:'none'}],{duration:calm()?1:420,easing:OUT})};p.onpointerup=up;p.onpointercancel=up;
 /* with a mouse the pile leans a little toward the pointer */
 if(!calm()&&matchMedia('(hover:hover) and (pointer:fine)').matches){const z=$('.ps');let a=0,b=0,A=0,B0=0,run=0;const go=()=>{a+=(A-a)*.09;b+=(B0-b)*.09;p.style.transform=`rotateY(${a.toFixed(3)}deg) rotateX(${b.toFixed(3)}deg)`;run=p.isConnected&&Math.abs(A-a)+Math.abs(B0-b)>.01?requestAnimationFrame(go):0};z.onpointermove=e=>{const r=p.getBoundingClientRect();A=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/r.width))*5;B0=-Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/r.height))*3.5;run||=requestAnimationFrame(go)};z.onpointerleave=()=>{A=B0=0;run||=requestAnimationFrame(go)}}};
/* every sheet gets the height of the tallest */
const level=()=>{const p=$('.ps-i');if(!p)return;p.classList.add('free');const h=Math.max(...$$('.paper',p).map(e=>e.offsetHeight));p.classList.remove('free');p.style.setProperty('--h',Math.max(few()?0:540,h)+'px')};
let wd=0;addEventListener('resize',()=>{if(!$('.ps-i')||innerWidth===wd)return;wd=innerWidth;clearTimeout(level.t);level.t=setTimeout(()=>Promise.all(EX.map(show)).then(level),150)});

/* ---------- the opening, each time the page is entered: every filing of these two weeks is in the air. The visitor's own fly to the pile, and the sheets climb up one after another.
   The others fall and stay as the background: a heap of paper along the floor of the stage, and a few large faint sheets above it ---------- */
let air=null;const scene=()=>{const c=$('#psk'),p=$('.ps-i');if(!c||!p||!c.clientWidth)return null;
 const W=c.clientWidth,H=c.clientHeight,k=Math.min(2,devicePixelRatio||1),x=c.getContext('2d'),q=p.getBoundingClientRect(),z=c.getBoundingClientRect(),tx=q.left-z.left+q.width/2,ty=q.top-z.top+q.height*.55,cs=getComputedStyle($('.ps')),mu=cs.getPropertyValue('--mu').trim(),ac=cs.getPropertyValue('--ac').trim(),bg=cs.backgroundColor;c.width=W*k;c.height=H*k;x.scale(k,k);
 let n=7;const r=()=>(n=n*16807%2147483647)/2147483647,sm=W<700,far=sm?12:26,top=sm?64:104,wave=v=>top*(.62+.3*Math.sin(v/W*7.5+1)+.2*Math.sin(v/W*17));
 const A=feed.f.map((f,i)=>{const o={x:r()*W,y:r()*H,a:r()*6.3,s:.7+r()*.6,v:r(),m:picks.has(f[0])},u=r(),b=r(),d=r();
  /* where it comes to rest: rx, ry, its angle, its width and how light it is */
  if(i%Math.ceil(feed.f.length/far)===0)return{...o,rx:u*W,ry:b*(H-top*1.4),ra:(d-.5)*1.5,rw:(sm?44:62)+d*(sm?36:70),tone:.035+u*.03,big:1};
  const rx=u*(W+40)-20;return{...o,rx,ry:H+14-b*b*wave(rx),ra:(d-.5)*2.6,rw:(sm?20:27)+d*(sm?12:19),tone:.07+d*.1}}).sort((a,b)=>a.m-b.m||(b.big||0)-(a.big||0)||a.ry-b.ry);
 const ease=t=>t<0?0:t>1?1:t*t*(3-2*t),mix=(a,b,e)=>a+(b-a)*e;
 return{c,draw:t=>{x.clearRect(0,0,W,H);for(const o of A){const born=ease((t-o.v*260)/240);let X=o.x,Y=o.y,G=0,w=12*o.s,al=born,tone=1;const sway=Math.sin(Math.min(t,1e4)/500+o.a)*4;
   if(o.m){const e=ease((t-620-o.v*260)/620);w=17+e*10;X=mix(X,tx,e);Y=mix(Y+sway,ty,e)-Math.sin(e*3.14)*90;G=.3*Math.sin(o.a)*(1-e);al=born*(e>.96?0:1)}
   else{const e=Math.min(1,Math.max(0,(t-480-o.v*460)/(o.big?1100:820))),f=o.big?ease(e):e*e;X=mix(X,o.rx,o.big?f:e);Y=mix(Y+sway,o.ry,f);G=mix(Math.sin(o.a+Math.min(t,1e4)*.0006)*.6,o.ra,e);w=mix(w,o.rw,f);tone=mix(.75,o.tone,f)}
   if(al<=0)continue;const h=w*1.3,f=w*.26;x.save();x.translate(X,Y);x.rotate(G);x.beginPath();x.moveTo(-w/2,-h/2);x.lineTo(w/2-f,-h/2);x.lineTo(w/2,-h/2+f);x.lineTo(w/2,h/2);x.lineTo(-w/2,h/2);x.closePath();
   if(o.m){x.globalAlpha=al;x.fillStyle=ac;x.fill()}else{x.globalAlpha=al;x.fillStyle=bg;x.fill();x.globalAlpha=al*tone;x.fillStyle=mu;x.fill()}x.restore()}}}};
/* the background as it is after the opening. It is drawn again when the size or the colours change */
const rest=()=>{if(!air)scene()?.draw(1e6)};
new MutationObserver(()=>requestAnimationFrame(rest)).observe(document.documentElement,{attributes:true,attributeFilter:['data-th','data-lk']});
/* the guided tour waits for the opening (tour.js) */
let played=()=>{};const film=()=>{S.ext.film=new Promise(r=>{played=r})};
const open=()=>{const p=$('.ps-i'),done=played;if(!p)return done();air=null;new ResizeObserver(rest).observe($('.ps'));if(seen||calm()||document.hidden){seen=true;p.classList.remove('off');rest();return done()}
 /* the page is drawn again when the account is read. An opening that was cut by it starts over */
 setTimeout(()=>{if(p.isConnected)seen=true},1500);
 const sc=scene();if(!sc){p.classList.remove('off');return done()}setTimeout(done,2300);air=sc;const t0=performance.now(),go=now=>{if(air!==sc)return;if(!sc.c.isConnected){air=null;return}const t=now-t0;if(t<1900){sc.draw(t);requestAnimationFrame(go)}else{air=null;rest()}};requestAnimationFrame(go);
 p.classList.remove('off');[...order].reverse().forEach((s,i)=>{const e=el(s),to=getComputedStyle(e).transform;e.animate([{opacity:0,transform:`translateY(${e.offsetHeight*.9}px) rotate(${i%2?-9:9}deg)`},{opacity:1,offset:.25},{opacity:1,transform:to==='none'?'translate(0,0)':to}],{duration:760,delay:760+i*170,easing:OUT,fill:'backwards'})});land(el(order[0]),760+3*170+180)};

/* ---------- picking companies ---------- */
const toggle=t=>{mineSet=true;demo=false;picks.has(t)?picks.delete(t):picks.size<20&&picks.add(t);picked(t)};
const chips=()=>{const A=list().sort((a,b)=>(b.t===lead)-(a.t===lead)),most=2;$('#pk').innerHTML=A.slice(0,most).map(s=>`<button type="button" data-pick="${s.t}" aria-label="${L('הסר את ','Remove ')}${esc(s.n)}">${nm(s)}${ic('x',14)}</button>`).join('')+(A.length>most?`<span class="mut">${L(`ועוד ${A.length-most}`,`and ${A.length-most} more`)}</span>`:'');
 $$('#pk button').forEach(b=>b.onclick=()=>{toggle(b.dataset.pick);$('#padd').focus({preventScroll:true})})};
const count=()=>{const n=theirs().length,all=big(feed.f.length);$('#cnt').innerHTML=!picks.size?L(`${all} דיווחים הוגשו ${span()}. הוסף חברה, וראה מה היית מקבל.`,`${all} filings were made ${span()}. Add a company to see what you would have received.`):demo&&n?L(`${all} דיווחים הוגשו ${span()}. <b>${n===1?'אחד':big(n)}</b> מהם של חברות הדוגמה כאן. הוסף חברה שלך, וראה מה היית מקבל.`,`${all} filings were made ${span()}. <b>${big(n)}</b> came from the example companies here. Now try it with yours.`):!n?L(`${all} דיווחים הוגשו ${span()}. אף אחד מהם לא של החברות שבחרת, ולכן לא היית מקבל מייל.`,`${all} filings were made ${span()}. None came from your companies, so you would have had no email.`):L(`${all} דיווחים הוגשו ${span()}. <b>${n===1?'אחד':big(n)}</b> מהם של החברות שבחרת. רק אותם פרימיום ישלח לך.`,`${all} filings were made ${span()}. <b>${big(n)}</b> came from your companies. Those are the ones Premium will send you.`)};
/* a new company is written on the sheets, and the sheet that is on top shows it at once */
const picked=t=>{lead=t&&picks.has(t)?t:lead&&picks.has(lead)?lead:null;chips();count();Promise.all(['report','week','excel'].map(show)).then(()=>{level();if(t&&picks.has(t)&&order[0]==='investor')climb('report');else land(el(order[0]))})};
const adder=()=>{const q=$('#padd'),h=$('#phit');const add=t=>{q.value='';h.hidden=true;if(!picks.has(t))toggle(t);q.focus({preventScroll:true})};
 q.oninput=()=>{const v=q.value.trim(),R=v?S.lookup.full(v).slice(0,6):[];h.innerHTML=R.map(x=>`<button type="button" data-t="${x.s.t}"><b dir="ltr" translate="no">${x.s.t}</b>${nm(x.s)}</button>`).join('')||`<p>${L(`אין חברה כזאת בין ${S.COUNT} החברות באתר.`,`No match among the ${S.COUNT} companies here.`)}</p>`;h.hidden=!v};
 q.onkeydown=e=>{const f=$('button',h);if(e.key==='Enter'&&f&&!h.hidden){e.preventDefault();add(f.dataset.t)}if(e.key==='Escape')h.hidden=true;if(e.key==='ArrowDown'&&f){e.preventDefault();f.focus()}};
 h.onclick=e=>{const b=e.target.closest('[data-t]');if(b)add(b.dataset.t)};h.onkeydown=e=>{const b=e.target;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(e.key==='ArrowDown'?b.nextElementSibling:b.previousElementSibling||q)?.focus()}if(e.key==='Escape'){h.hidden=true;q.focus()}};
 $('.addc').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))h.hidden=true})};

/* ---------- the button, in its states ---------- */
const cta=()=>{const s=S.prem.state();return s.plan==='premium'?`<p class="ok">${ic('check',20)}<b>${L('זו התוכנית שלך','This is your plan')}</b></p>`
 :s.user&&s.want?`<p class="ok">${ic('check',20)}<span><b>${L('אתה ברשימה','You are on the list')}</b> ${L('נשלח לך מייל כשפרימיום ייפתח.','We will email you when Premium opens.')}</span></p><button type="button" class="lk" data-leave>${L('צא מהרשימה','Leave the list')}</button>`
 :s.user&&s.asked&&!s.ok?`<p class="mut">${L('הרשימה לא זמינה כרגע. נסה שוב מאוחר יותר.','The list is unavailable right now. Try again later.')}</p>`
 :`<button type="button" class="btn main" data-join>${L('הצטרף לרשימה','Join the list')}</button><p class="sm mut">${s.user?L('פרימיום עוד לא נמכר, ולכן אין תשלום עכשיו. אפשר לצאת מהרשימה בכל רגע.','Premium is not on sale yet, so there is no payment now. Leave the list whenever you like.'):L('פרימיום עוד לא נמכר, ולכן אין תשלום עכשיו. נרשמים עם חשבון חינם.','Premium is not on sale yet, so there is no payment now. You join with a free account.')}</p>`};
const joined=()=>{const s=S.prem.state();return s.plan==='premium'||!!(s.user&&s.want)};
const buttons=from=>{$$('.wait').forEach((e,i)=>{e.innerHTML=cta()+'<p role="status" class="sm dn"></p>';if(i===from)(e.querySelector('button')||e).focus({preventScroll:true})});const bar=$('#bar');if(bar)bar.classList.toggle('done',joined());
 const run=(b,q)=>{const e=b.closest('.wait')||$('.wait'),i=$$('.wait').indexOf(e);b.disabled=true;q().then(({error})=>{b.disabled=false;if(error){$('[role=status]',e).textContent=S.prem.msg(error);return}return S.prem.load().then(()=>buttons(i))})};
 $$('[data-join]').forEach(b=>b.onclick=()=>{if(S.prem.state().user)return run(b,()=>S.prem.join(bill));S.prem.start(bill);location.hash='account'});
 $$('[data-leave]').forEach(b=>b.onclick=()=>run(b,S.prem.leave))};
/* both plans are shown by the month, so that they can be compared; what is really charged stands under it */
const price=()=>{const y=bill==='year',now=money(y?+(YEAR/12).toFixed(2):MONTH);$$('[data-amt]').forEach(e=>{const big=e.classList.contains('amt'),was=e.dataset.bill&&e.dataset.bill!==bill;e.dataset.bill=bill;
 e.innerHTML=big?`<b>${now}</b><span>${MO()}</span><small>${y?L(`${money(YEAR)} לשנה, בתשלום אחד`,`${money(YEAR)} a year, paid once`):L(`תשלום בכל חודש, ${money(MONTH*12)} בשנה`,`Paid every month, ${money(MONTH*12)} a year`)}</small>`:`${now} ${MO()}${y?` <small>${L(`${money(YEAR)} לשנה`,`${money(YEAR)} a year`)}</small>`:''}`;
 if(big&&was&&!calm())[...e.children].forEach((c,i)=>c.animate([{opacity:0,transform:`translateY(${y?14:-14}px)`},{opacity:1,transform:'none'}],{duration:260,delay:i*35,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))})};

/* ---------- the page ---------- */
const html=()=>{const n=S.COUNT,N=inv?.i?.length||27;
 const parts=[['investor',L('משקיע גדול קנה או מכר','A big investor bought or sold'),L('משקיעים','Investors'),L(`מייל עם מה שהשתנה, מתוך ${N} תיקים.`,`An email with what changed, from ${N} portfolios.`)],['report',L('החברה שלך דיווחה','Your company reported'),L('דוחות','Reports'),L('המספרים במייל, ליד השנה שעברה.','The figures by email, beside last year’s.')],['week',L('הרשימה שלך, פעם בשבוע','Your list, once a week'),L('שבועי','Weekly'),L('מה דווח, ומה צפוי בהמשך.','What was filed, and what comes next.')],['excel',L('כל המספרים באקסל','All the figures in Excel'),L('אקסל','Excel'),L('כל השנים והרבעונים בקובץ אחד.','Every year and quarter in one file.')]];
 /* the whole difference in one table: first what only Premium does, said in words on both sides, then everything that is free */
 const yes=`<span class="cmy">${ic('check',20)}<span class="vh">${L('כלול','Included')}</span></span>`;
 const adds=[[L('חברה מהרשימה שלך דיווחה','A company on your list reported'),L('רואים כשנכנסים לאתר','You see it when you visit'),L('מייל עם המספרים, ליד השנה שעברה','An email with the figures, beside last year’s')],[L('משקיע גדול קנה או מכר','A big investor bought or sold'),L('רואים בעמוד המשקיעים','You see it on the Investors page'),L('מייל על המשקיעים שבחרת','An email about the investors you chose')],[L('סיכום של השבוע','A summary of the week'),L('קוראים באתר','You read it on the site'),L('מייל אחד בשבוע על הרשימה שלך','One email a week about your list')],[L('המספרים של כל חברה','The figures of every company'),L('טבלאות וגרפים באתר','Tables and charts on the site'),L('גם קובץ לאקסל, עם כל השנים','A file for Excel too, with every year')]].map(([a,f,m])=>`<tr><th scope="row">${a}</th><td>${f}</td><td>${m}</td></tr>`).join('');
 const free=[[L(`${big(n)} חברות, עם היסטוריה`,`${big(n)} companies, with history`),'finder'],[L('סורק מניות והשוואה בין חברות','Stock screener and company comparison'),'screener'],[L('הערכת שווי בשתי שיטות','Valuation with two methods')],[L('תיק, רשימות מעקב ותזות','Portfolio, watchlists and theses'),'mine'],[L('חדשות ויומן דוחות','News and calendar'),'news'],[L('תיקים של משקיעים ידועים','Portfolios of well-known investors'),'investors'],[L('שיעורים, ספרים וסרטונים','Lessons, books and videos'),'learn'],[L('התראות בתוך האתר','Alerts on the site'),'alerts']].map(([t,h])=>`<tr><th scope="row">${h?`<a href="#${h}"><span>${t}</span></a>`:t}</th><td>${yes}</td><td>${yes}</td></tr>`).join('');
 const ask=[[L('האם משהו שחינם היום יהפוך לבתשלום?','Will anything that is free today become paid?'),L('לא. כל מה שיש היום באתר נשאר חינם ובלי הגבלה.','No. Everything on the site today stays free, without limits.')],[L('מה ההבדל בין שנתי לחודשי?','What is the difference between yearly and monthly?'),L(`מקבלים בדיוק אותו דבר. בתוכנית השנתית משלמים ${money(YEAR)} פעם בשנה. בחודשית משלמים ${money(MONTH)} בכל חודש, ובסך הכול ${money(MONTH*12)} בשנה.`,`You get exactly the same. Yearly is one payment of ${money(YEAR)}. Monthly is ${money(MONTH)} each month, which adds up to ${money(MONTH*12)} over a year.`)],[L('מתי פרימיום נפתח?','When does Premium open?'),L('עוד אין תאריך. כשזה ייפתח נשלח מייל לכל מי שברשימה. המחיר ומה שכלול עשויים להשתנות, ויופיעו כאן לפני כל תשלום.','There is no date yet. When it opens, we will email everyone on the list. The price and what is included may change, and will appear here before any payment.')],[L('מה קורה כשמצטרפים לרשימה?','What happens when I join the list?'),L('נשמור את החשבון שלך, את התאריך ואת אפשרות התשלום שבחרת, ונשלח לך מייל כשפרימיום ייפתח. לא צריך כרטיס אשראי, ואפשר לצאת בכל רגע.','We keep your account, the date and the payment option you chose, and email you when Premium opens. No card is needed and you can leave at any time.')],[L('מאיפה המספרים?','Where do the figures come from?'),L('מהדוחות שהחברות מגישות ל־SEC, רשות ניירות הערך של ארצות הברית. בכל מייל יהיה קישור למסמך המקורי, כדי שתוכל לבדוק.','From the reports companies file with the SEC, the US securities regulator. Every email will link to the original document so you can check it.')],[L('האם פרימיום אומר לי מה לקנות?','Does Premium tell me what to buy?'),L('לא. הוא ישלח נתונים מדיווחים. הוא לא ימליץ על מניות ולא ייתן ייעוץ השקעות.','No. It will send figures from filings. It will not recommend stocks or give investment advice.')]];
 return `<div class="pr"><section class="ps"><canvas id="psk" aria-hidden="true"></canvas><div class="wrap ps-g">
 <div class="ps-h"><h1 data-t="${L('פרימיום','Premium')}">${L('לא תפספס יותר דוח של החברות שלך.','Never miss a report from your companies again.')}</h1><p class="lead" id="cnt" aria-live="polite"></p>
 <div class="ps-k" role="tablist" aria-label="${L('מה מקבלים','What you get')}">${parts.map(([k,t,s,d],i)=>`<button type="button" role="tab" id="go-${k}" data-k="${k}" aria-controls="ex-${k}" aria-selected="${!i}" tabindex="${i?-1:0}"><b class="w">${t}</b><b class="n">${s}</b><span>${d}</span></button>`).join('')}</div></div>
 <div class="ps-b"><p class="amt" data-amt aria-live="polite"></p><i class="stamp">${L('מחיר מתוכנן<br>עוד לא נמכר','Planned price<br>Not on sale yet')}</i><fieldset class="pay2"><legend class="vh">${L('איך היית משלם?','How would you pay?')}</legend>${[['year',`${L('שנתי','Yearly')} <mark>${B('−'+less+'%')}</mark>`],['month',L('חודשי','Monthly')]].map(([v,t])=>`<label><input type="radio" name="wb" value="${v}" ${v===bill?'checked':''}><span>${t}</span></label>`).join('')}</fieldset><div class="wait" tabindex="-1"></div></div>
 <div class="ps-p"><div class="ps-i off">${EX.map(k=>`<article class="paper" role="tabpanel" id="ex-${k}" aria-labelledby="go-${k}"></article>`).join('')}</div>
 <div class="ps-c" role="group" aria-label="${L('החברות שבדוגמאות','Companies in the examples')}"><div class="pk" id="pk"></div><div class="addc"><label class="vh" for="padd">${L('הוסף חברה','Add a company')}</label><input class="field" id="padd" autocomplete="off" spellcheck="false" placeholder="${L('נסה עם החברה שלך','Try your company')}"><div class="hits" id="phit" hidden></div></div></div></div>
 </div></section>
 <section class="wrap ps-f"><h2>${L('כל ההבדלים, זה מול זה','Every difference, side by side')}</h2><table class="cmp"><thead><tr><td></td><th scope="col"><b>${L('חינם','Free')}</b><span>${money(0)}</span></th><th scope="col"><b>${L('פרימיום','Premium')}</b><span data-amt></span></th></tr></thead>
 <tbody><tr class="gh"><th scope="colgroup"><b>${L('מה פרימיום מוסיף','What Premium adds')}</b></th><td></td><td></td></tr>${adds}</tbody>
 <tbody class="fr"><tr class="gh"><th scope="colgroup"><b>${L('חינם, ונשאר חינם','Free, and it stays free')}</b></th><td></td><td></td></tr>${free}</tbody>
 <tfoot><tr><td></td><td></td><td><div class="wait" tabindex="-1"></div></td></tr></tfoot></table></section>
 <section class="wrap pr-ask"><h2>${L('שאלות','Questions')}</h2><div>${ask.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <div class="paybar" id="bar"><p><b>${L('פרימיום','Premium')}</b> <span data-amt></span></p><button type="button" class="btn main" data-join>${L('הצטרף לרשימה','Join the list')}</button></div></div>`};
const ready=()=>{film();S.setCur();S.frame('plans',html());stack();tabs();price();buttons();adder();chips();count();hand();
 $$('input[name=wb]').forEach(e=>e.onchange=()=>{bill=e.value;price()});
 $$('.ps-k button').forEach((b,i,A)=>{b.onclick=()=>climb(b.dataset.k);b.onkeydown=e=>{const s=document.dir==='rtl'?-1:1,d={ArrowDown:1,ArrowUp:-1,ArrowRight:s,ArrowLeft:-s}[e.key];if(d){e.preventDefault();const n=A[(i+d+A.length)%A.length];climb(n.dataset.k);n.focus()}}});
 /* on a phone, a bar with the price stays at the bottom while no other button is on screen */
 const near=new Set,io=new IntersectionObserver(E=>{E.forEach(x=>x.isIntersecting?near.add(x.target):near.delete(x.target));const b=$('#bar');if(!b){io.disconnect();return}b.classList.toggle('on',!near.size&&scrollY>200);document.body.classList.toggle('barred',b.classList.contains('on')&&!b.classList.contains('done'))});$$('.wait').forEach(e=>io.observe(e));
 wd=innerWidth;Promise.all(EX.map(show)).then(()=>{level();open()});
 if(S.prem.state().user)S.prem.load().then(()=>{const w=S.prem.state().want;if(w&&w!==bill){bill=w;const r=$(`input[name=wb][value=${w}]`);if(r)r.checked=true;price()}buttons()})};
addEventListener('hashchange',()=>{if(!/^#plans/.test(location.hash)){document.body.classList.remove('barred');seen=false}});
S.pages.plans=()=>{const go=()=>{const t=S.planFor;S.planFor=null;order=[...EX];if(t&&by(t)){lead=t;picks=new Set([t,...(mineSet?picks:start())].slice(0,mineSet?20:4));mineSet=true;order=['report','investor','week','excel']}else if(!mineSet)picks=start();ready()};if(feed)return go();
 S.page('plans',L('תוכניות','Plans'),`<p class="mut" role="status">${L('טוען…','Loading…')}</p>`);
 Promise.all([S.feed(),S.investors().catch(()=>null)]).then(([f,i])=>{feed=f;inv=i;if(location.hash==='#plans')go()}).catch(()=>{const e=$('.page [role=status]');if(e)e.textContent=L('העמוד לא נטען. רענן ונסה שוב.','The page did not load. Refresh and try again.')})};
})();
