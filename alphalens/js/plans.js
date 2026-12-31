// The plans page. It shows two weeks of real filings, lets the visitor pick companies, and explains both plans.
// Premium is not sold yet. When it is, the button and the line under it change in cta(); the prices are the two numbers below.
(() => {
const S=window.SS;if(!S||!S.prem)return;
const YEAR=59,MONTH=7.99,DAY=864e5;
const {L,esc,ic,usd,pcc,dt,B,by,bad}=S,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
let bill='year',feed=null,inv=null,picks=null,mineSet=false,ctx=null,lead=null;
const money=v=>B('$'+(v%1?v.toFixed(2):v)),MO=()=>L('לחודש','/month'),less=Math.floor((1-YEAR/(MONTH*12))*100);
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const nm=s=>`<span translate="no">${esc(s.n)}</span>`;
S.premYear=money(YEAR);S.premMo=money(+(YEAR/12).toFixed(2));
const iso=x=>new Date(x).toISOString().slice(0,10);
const main=x=>/^10-/.test(x[1])||/2\.02/.test(x[5]);
const big=(n,f=0)=>B(n.toLocaleString('en-US',{maximumFractionDigits:f}));
const plus='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

/* ---------- the companies on show: the visitor's own, or large ones that reported in these two weeks ---------- */
const known=()=>['AAPL','NVDA','MSFT','NKE','KO'].filter(by);
const fresh=()=>S.DB.filter(s=>feed.f.some(x=>x[0]===s.t&&main(x))).map(s=>s.t);
const start=()=>{const m=S.mineT();return new Set(m.length?m.slice(0,20):fresh().slice(0,4))};
const list=()=>[...picks].map(by).filter(Boolean);
const theirs=()=>feed.f.filter(x=>picks.has(x[0]));
/* the company the visitor came from is the example */
const co=()=>lead&&picks.has(lead)?by(lead):list().sort((a,b)=>b.rep[1].localeCompare(a.rep[1]))[0]||by('NVDA')||S.DB[0];
const span=()=>{const d=feed.f.map(x=>x[2]).sort(),n=Math.round((Date.parse(d.at(-1))-Date.parse(d[0]))/DAY)+1;return n>11&&n<17?L('בשבועיים','in two weeks'):L(`ב־${n} ימים`,`in ${n} days`)};

/* ---------- examples of what Premium sends, always with real figures ---------- */
const month=e=>{const[y,m]=e.split('-');return `<bdi>${L(`${+m}/${y}`,new Date(y,m-1,1).toLocaleDateString('en-US',{month:'short',year:'numeric'}))}</bdi>`};
const ago=e=>{const n=x=>{const[y,m]=x.split('-');return y*12+ +m},z=n(e.at(-1))-12;return e.findIndex(x=>Math.abs(n(x)-z)<=1)};
const mail=(subject,stamp,body)=>`<header><span class="av">${ic('logo',20)}</span><p><b translate="no">StockSearch</b><span>${subject}</span></p>${stamp?`<i class="stamp">${stamp}</i>`:''}</header>${body}`;
const table=rows=>`<dl class="pl">${rows.map(([a,b,c])=>`<div><dt>${a}</dt><dd>${b}</dd><dd>${c}</dd></div>`).join('')}</dl>`;
const V={
 report:async()=>{const s=co(),d=await S.detail(s.t),q=d.t.q,n=q.e.length-1,p=ago(q.e),f=d.f.find(x=>/^10-[KQ]$/.test(x[0]));
  const row=(k,a)=>{const v=q[k]?.[n],w=q[k]?.[p];return bad(v)?null:[a,usd(v),bad(w)?'':v>0&&w>0?pcc(v/w-1):`<span class="mut">${L('היה','was')} ${usd(w)}</span>`]};
  const from=Math.max(0,n-7),R=q.rev.slice(from),top=Math.max(...R.map(v=>v||0)),first=row('rev','');
  return mail(f?.[0]==='10-K'?L(`${nm(s)} הגישה דוח שנתי`,`${nm(s)} filed its annual report`):L(`${nm(s)} הגישה דוח רבעוני`,`${nm(s)} filed its quarterly report`),f?`${B(f[0])} ${L('הוגש','filed')}<br>${dt(f[1])}`:'',
   `${first?`<div class="big"><p>${L('הכנסות ברבעון שהסתיים ב־','Revenue in the quarter ended ')}${month(q.e[n])}</p><p><b>${first[1]}</b>${first[2]?` <span>${first[2]} ${L('מול אשתקד','on the year')}</span>`:''}</p></div>`:''}
   ${top>0?`<div class="qb" role="img" aria-label="${L('הכנסות בשמונת הרבעונים האחרונים','Revenue in the last eight quarters')}">${R.map((v,i)=>{const at=from+i;return `<div class="${at===n?'now':at===p?'then':''}"><i style="height:${Math.max(1,(v||0)/top*100).toFixed(1)}%"></i>${at===n||at===p?`<small>${month(q.e[at])}</small>`:''}</div>`}).join('')}</div>`:''}
   ${table([row('op',L('רווח תפעולי','Operating income')),row('ni',L('רווח נקי','Net income')),row('cfo',L('תזרים מפעילות','Operating cash flow'))].filter(Boolean))}
   ${f?`<p class="go"><a href="${S.safeU(S.docU(s.cik,f[2],f[3]))}" target="_blank" rel="noopener">${L('לדוח המקורי ב־SEC','Read the filing at the SEC')}</a></p>`:''}`)},
 investor:async()=>{const j=inv||(inv=await S.investors()),moved=i=>i.h.filter(h=>by(h[1])&&!h[5]&&(!h[4]||Math.abs(h[3]/h[4]-1)>=.005)).sort((a,b)=>Math.abs(b[3]-b[4])/b[3]*b[2]-Math.abs(a[3]-a[4])/a[3]*a[2]);
  const i=['1067983','2026053','1569205'].map(c=>j.i.find(x=>x.cik===c)).find(x=>x?.pq&&moved(x).length>2)||j.i.find(x=>x.pq&&moved(x).length>2);if(!i)throw 0;
  const gone=i.x.filter(x=>by(x[1])).slice(0,1),A=moved(i).slice(0,7-gone.length);
  return mail(L(`${esc(i.firm)} דיווחה על שינוי בהחזקות`,`${esc(i.firm)} reported changes in its holdings`),`${B('13F')} ${L('הוגש','filed')}<br>${dt(i.d)}`,
   `<p class="in">${L(`המניות שזזו הכי הרבה בתיק של ${esc(i.who)}, נכון ל־${dt(i.q)}.`,`The largest moves in ${esc(i.who)}’s portfolio, as of ${dt(i.q)}.`)}</p>${table([...A.map(h=>[nm(by(h[1])),usd(h[2]),h[4]?pcc(h[3]/h[4]-1):`<span class="up">${L('חדשה','New')}</span>`]),...gone.map(x=>[nm(by(x[1])),'',`<span class="dn">${L('נמכרה כולה','Sold')}</span>`])])}<p class="fine">${L('האחוזים הם השינוי בכמות המניות מול הרבעון הקודם. החזקה של משקיע אינה המלצה.','Percentages show the change in shares from the quarter before. A holding is not a recommendation.')}</p>`)},
 week:async()=>{const now=feed.f[0]?.[2]||iso(Date.now());let last=now;
  const pick=()=>{const seen=new Set,from=iso(Date.parse(last)-6*DAY);return feed.f.filter(x=>picks.has(x[0])&&x[2]>=from&&x[2]<=last).sort((a,b)=>main(b)-main(a)||b[2].localeCompare(a[2])).filter(x=>!seen.has(x[0])&&seen.add(x[0]))};
  /* the week of the two in which most of these companies filed */
  let N=[],at=now;for(let i=0;i<9;i++){last=iso(Date.parse(now)-i*DAY);const n=pick();if(n.length>N.length){N=n;at=last}}last=at;
  N=N.slice(0,3).sort((a,b)=>b[2].localeCompare(a[2]));
  const C=feed.c.filter(x=>picks.has(x[0])&&x[1]>=iso(Date.now())).sort((a,b)=>a[1].localeCompare(b[1])).slice(0,3);
  const li=(d,t,x)=>`<li><time>${dt(d)}</time><p><b>${nm(by(t))}</b>${x?`<span>${x}</span>`:''}</p></li>`;
  return mail(L('השבוע ברשימה שלך','This week on your list'),`${L('שבוע עד','Week to')}<br>${dt(last)}`,
   `<h4>${L('מה דווח','What was filed')}</h4>${N.length?`<ul class="eml">${N.map(x=>li(x[2],x[0],S.feedLine(x).h)).join('')}</ul>`:`<p class="in">${L('לא היו דיווחים השבוע.','Nothing was filed this week.')}</p>`}${C.length?`<h4>${L('דוחות צפויים, לפי הערכה','Reports expected, by our estimate')}</h4><ul class="eml">${C.map(x=>li(x[1],x[0])).join('')}</ul>`:''}`)},
 excel:async()=>{/* a company that reports every figure in the first columns, so that none of them stands empty */
  let s=co(),d=await S.detail(s.t);for(const x of [s,...list()]){const y=await S.detail(x.t);if(!bad(y.t.a.op?.at(-1))&&!bad(y.t.a.gp?.at(-1))){s=x;d=y;break}}
  const R=S.sheet(s,d).replace(/^\ufeff/,'').split('\r\n').map((r,i)=>[i+1,r.split(',').slice(0,5)]),end=4+d.t.a.e.length,A=[R[4],...R.slice(Math.max(5,end-8),end+1)];
  return `<header><span class="av">${ic('down',20)}</span><p><b translate="no" dir="ltr">StockSearch ${s.t}.csv</b><span>${L(`${nm(s)}, במיליוני דולר`,`${nm(s)}, US$ millions`)}</span></p></header><div class="xl" dir="ltr"><table><thead><tr><td></td>${['A','B','C','D','E'].map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${A.map(([i,r])=>`<tr><th scope="row">${i}</th>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">${L(`הקובץ של ${nm(s)} כולל ${d.t.a.e.length} שנים ו־${d.t.q.e.length} רבעונים.`,`The file for ${nm(s)} holds ${d.t.a.e.length} years and ${d.t.q.e.length} quarters.`)}</p>`}
};
const show=async id=>{const e=$('#ex-'+id);if(!e)return;let h;try{h=await V[id]()}catch{h=`<p class="in">${L('הדוגמה לא נטענה. נסה שוב מאוחר יותר.','The example did not load. Try again later.')}</p>`}if(e.isConnected)e.innerHTML=h};

/* ---------- the field: every filing is one sheet, piled on the day it was filed ---------- */
let items=null,dirty=true,seen=false;
const lay=(W,H)=>{const phone=W<700,days=[...new Set(items.map(o=>o.x[2]))].sort(),pad=phone?12:32,cw=(W-pad*2)/days.length,lw=phone?26:44,lh=phone?34:56,gap=phone?3:6,foot=26;
 const pile=days.map(d=>items.filter(o=>o.x[2]===d)),most=Math.max(...pile.map(p=>p.length)),lifted=Math.max(1,...pile.map(p=>Math.ceil(p.filter(o=>picks.has(o.x[0])).length/Math.max(1,Math.floor((cw-4)/(lw+gap))))));
 const room=H-foot-Math.min(2,lifted)*(lh+gap)-14;let w=16,per,h;for(;w>3;w-=.5){h=w*1.3;per=Math.max(1,Math.floor((cw*.88)/(w+(w>7?3:1.5))));if(Math.ceil(most/per)*(h+(w>7?3:1.5))<=room)break}
 const g=w>7?3:1.5;pile.forEach((p,i)=>{const x0=pad+i*cw+(cw-(per*(w+g)-g))/2,rows=Math.ceil(p.length/per),top=H-foot-rows*(h+g),mine=p.filter(o=>picks.has(o.x[0])),lp=Math.max(1,Math.floor((cw-4)/(lw+gap)));
  p.forEach((o,j)=>{o.a={x:x0+(j%per)*(w+g),y:H-foot-(Math.floor(j/per)+1)*(h+g)+g,w,h}});
  mine.forEach((o,j)=>{const r=Math.floor(j/lp),n=Math.min(lp,mine.length-r*lp);o.b={x:pad+i*cw+(cw-(n*(lw+gap)-gap))/2+(j%lp)*(lw+gap),y:Math.max(2,top-10-(r+1)*(lh+gap)+gap),w:lw,h:lh}})});
 return{days,cw,pad,phone}};
const sheet=(c,r,fill,line,rows)=>{const f=Math.min(r.w*.28,10);c.fillStyle=fill;c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x+r.w-f,r.y);c.lineTo(r.x+r.w,r.y+f);c.lineTo(r.x+r.w,r.y+r.h);c.lineTo(r.x,r.y+r.h);c.fill();
 if(!line||r.w<8)return;c.fillStyle=line;for(let i=0;i<rows;i++)c.fillRect(r.x+r.w*.18,r.y+r.h*(.46+i*.17),r.w*(i===rows-1?.4:.64),Math.max(1,r.h*.045))};
const draw=()=>{const cv=$('#fld');if(!cv||!items)return;const W=cv.clientWidth,H=cv.clientHeight,k=Math.min(2,devicePixelRatio||1);if(!W)return;if(cv.width!==Math.round(W*k)||cv.height!==Math.round(H*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k)}
 const m=lay(W,H),c=cv.getContext('2d'),lt=document.documentElement.dataset.th==='l',tx=getComputedStyle(document.documentElement).getPropertyValue('--mu').trim();c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,H);
 const dim=lt?'#cdbb97':'#2a3f58',ln=lt?'#a8967a':'#48627f';
 for(const o of items){if(o.p<=0)continue;const a=o.a;c.globalAlpha=Math.min(1,o.p*1.6);if(o.k<1)sheet(c,{...a,y:a.y-(1-o.p)*(60+a.y*.35)},dim,ln,3)}
 c.globalAlpha=1;for(const o of items){if(o.k<=0||!o.b&&!o.c)continue;const a=o.a,b=o.b||o.c;o.c=b;const e=o.k,r={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,w:a.w+(b.w-a.w)*e,h:a.h+(b.h-a.h)*e};o.r=r;
  c.save();c.shadowColor=lt?'#2a1a0c40':'#0009';c.shadowBlur=12*e;c.shadowOffsetY=5*e;sheet(c,r,lt?'#8a3f1d':'#fdfdfb',null);c.restore();sheet(c,r,lt?'#8a3f1d':'#fdfdfb',lt?'#d9a486':'#a9b9cc',3);
  if(b.w>40&&e>.7){c.globalAlpha=(e-.7)/.3;c.fillStyle=lt?'#fff':'#1257b0';c.font='600 12px "Google Sans",system-ui,sans-serif';c.textAlign='left';c.fillText(o.x[0].slice(0,5),r.x+5,r.y+17);c.globalAlpha=1}}
 c.fillStyle=tx;c.font=`${m.phone?11:13}px "Google Sans",system-ui,sans-serif`;c.textAlign='center';m.days.forEach((d,i)=>{if(m.phone&&i%2&&m.days.length>6)return;const[y,mo,a]=d.split('-');c.fillText(L(`${+a}.${+mo}`,new Date(y,mo-1,a).toLocaleDateString('en-US',{month:'short',day:'numeric'})),m.pad+(i+.5)*m.cw,H-6)})};
const tick=()=>{if(dirty){dirty=false;draw()}};
const lift=()=>{if(!items)return;const up=[],down=[];items.forEach(o=>{const on=picks.has(o.x[0]);if(!on)o.b=null;(on&&o.k<1?up:!on&&o.k>0?down:[]).push(o)});const g=window.gsap;
 if(!g||calm()||!seen){up.forEach(o=>o.k=1);down.forEach(o=>o.k=0);draw();return}
 const f=()=>{dirty=true;tick()};if(up.length)g.to(up,{k:1,duration:.7,ease:'power3.out',stagger:.05,overwrite:true,onUpdate:f});if(down.length)g.to(down,{k:0,duration:.35,ease:'power2.out',overwrite:true,onUpdate:f})};
const intro=()=>{const g=window.gsap;if(seen){draw();return}seen=true;if(!g||calm()){items.forEach(o=>{o.p=1;o.k=picks.has(o.x[0])?1:0});draw();return}
 /* one entrance: the paper lands day by day, then the visitor's own sheets rise out of it */
 const f=()=>{dirty=true;tick()},A=[...items].sort((a,b)=>a.x[2].localeCompare(b.x[2])||a.j-b.j);
 g.to(A,{p:1,duration:.55,ease:'power2.out',stagger:{amount:1.1,ease:'power1.in'},onUpdate:f});g.to(A.filter(o=>picks.has(o.x[0])),{k:1,duration:.8,ease:'power3.out',stagger:.09,delay:1.35,onUpdate:f})};
const hit=e=>{const q=$('#fld').getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top,on=r=>r&&x>=r.x-1&&x<=r.x+r.w+2&&y>=r.y-1&&y<=r.y+r.h+2;return items.find(o=>o.k>.5&&on(o.r))||items.find(o=>o.k<.5&&on(o.a))};
const fieldOn=()=>{const cv=$('#fld'),tip=$('#ftip');let ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();return}if(seen)draw()});ro.observe(cv);document.fonts?.ready.then(()=>{if(cv.isConnected&&seen)draw()});
 cv.onpointermove=e=>{const o=hit(e);cv.style.cursor=o?'pointer':'';if(!o||e.pointerType==='touch'){tip.hidden=true;return}tip.innerHTML=`<b>${nm(by(o.x[0])||{n:o.x[0]})}</b>${S.filingText(o.x[1],o.x[5])}`;tip.hidden=false;const w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,e.clientX+14))+'px';tip.style.top=Math.max(8,e.clientY-tip.offsetHeight-12)+'px'};
 cv.onpointerleave=()=>tip.hidden=true;cv.onclick=e=>{const o=hit(e);if(o&&by(o.x[0]))toggle(o.x[0])}};
const lib=()=>window.gsap?Promise.resolve():lib.p||(lib.p=['gsap','ScrollTrigger'].reduce((p,n)=>p.then(()=>new Promise(y=>{const s=document.createElement('script');s.src=`${S.BASE}vendor/${n}.min.js`;s.onload=s.onerror=y;document.head.append(s)})),Promise.resolve()));

/* ---------- picking companies ---------- */
const toggle=t=>{mineSet=true;picks.has(t)?picks.delete(t):picks.size<20&&picks.add(t);picked()};
const chips=()=>{const on=list(),off=[...new Set([...fresh().slice(0,7),...known()])].filter(t=>!picks.has(t)).slice(0,Math.max(3,9-on.length)).map(by);
 $('#pk').innerHTML=[...on.map(s=>[s,1]),...off.map(s=>[s,0])].map(([s,o])=>`<button type="button" aria-pressed="${!!o}" data-pick="${s.t}">${nm(s)}${o?ic('x',14):plus}</button>`).join('');
 $$('#pk button').forEach(b=>b.onclick=()=>{const t=b.dataset.pick;toggle(t);$(`#pk [data-pick="${t}"]`)?.focus({preventScroll:true})})};
const inbox=()=>{const A=theirs(),n=picks.size,q=[...picks].filter(t=>!A.some(x=>x[0]===t)&&by(t)),all=feed.f.length;
 $('#cnt').innerHTML=!n?L('בחר חברה אחת לפחות, וראה מה היית מקבל.','Pick at least one company to see what you would have received.'):!A.length?L(`אף אחד מ־${big(all)} הדיווחים לא הגיע ${n===1?'מהחברה שבחרת':'מהחברות שבחרת'}. תיבת המייל שלך הייתה נשארת ריקה.`,`None of the ${big(all)} filings came from your ${n===1?'company':'companies'}. Your inbox would have stayed empty.`):L(`${A.length===1?'דיווח אחד':`${big(A.length)} דיווחים`} מתוך ${big(all)} ${A.length===1?'הגיע':'הגיעו'} ${n===1?'מהחברה שבחרת':`מ־${n} החברות שבחרת`}. את ${big(all-A.length)} האחרים אין צורך לפתוח.`,`${big(A.length)} of the ${big(all)} filings came from ${n===1?'your company':`your ${n} companies`}. The other ${big(all-A.length)} you can leave alone.`);
 const B1=[...A].sort((a,b)=>main(b)-main(a)||b[2].localeCompare(a[2])).slice(0,5).sort((a,b)=>b[2].localeCompare(a[2]));
 const next=q.map(t=>feed.c.find(x=>x[0]===t&&x[1]>=iso(Date.now()))).filter(Boolean).sort((a,b)=>a[1].localeCompare(b[1])).slice(0,2);
 $('#ib').innerHTML=`<header><span class="av">${ic('logo',20)}</span><p><b translate="no">StockSearch</b><span>${L('המיילים שהיית מקבל בשבועיים האלה','The emails you would have had in these two weeks')}</span></p></header>${B1.length?`<ul class="eml">${B1.map(x=>`<li><time>${dt(x[2])}</time><p><b>${nm(by(x[0]))}</b><span>${S.feedLine(x).h}</span></p></li>`).join('')}</ul>`:n?`<p class="in">${L('שום מייל. כשאחת מהן תדווח, המספרים יופיעו כאן.','No emails. When one of them files, the figures will appear here.')}</p>`:''}${A.length>5?`<p class="fine">${L(`ועוד ${A.length-5}.`,`And ${A.length-5} more.`)}</p>`:''}${next.length?`<h4>${L('הדוח הבא, לפי הערכה','Next report, by our estimate')}</h4><ul class="eml">${next.map(x=>`<li><time>${dt(x[1])}</time><p><b>${nm(by(x[0]))}</b></p></li>`).join('')}</ul>`:''}`};
const ahead=()=>{const C=feed.c.filter(x=>picks.has(x[0])&&by(x[0])&&x[1]>=iso(Date.now())).sort((a,b)=>a[1].localeCompare(b[1])).slice(0,5),e=$('#nx');e.hidden=!C.length;
 e.innerHTML=`<header><span class="av">${ic('bell',20)}</span><p><b translate="no">StockSearch</b><span>${L('הדוחות הבאים של החברות שבחרת, לפי הערכה','The next reports from the companies you picked, by our estimate')}</span></p></header><ul class="eml">${C.map(x=>`<li><time>${dt(x[1])}</time><p><b>${nm(by(x[0]))}</b></p></li>`).join('')}</ul>`};
const picked=()=>{chips();inbox();ahead();lift();Promise.all(['report','week','excel'].map(show)).then(level)};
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
 e.innerHTML=big?`<b>${now}</b><span>${MO()}</span>${y?`<span class="off"><s><span class="vh">${L('במקום ','instead of ')}</span>${money(MONTH)}</s><em>${B('−'+less+'%')}</em></span>`:''}<small>${y?L(`${money(YEAR)} לשנה, בתשלום אחד`,`${money(YEAR)} a year, paid once`):L(`תשלום בכל חודש, ${money(MONTH*12)} בשנה`,`Paid every month, ${money(MONTH*12)} a year`)}</small>`:`${now} ${MO()}${y?` <small>${L(`${money(YEAR)} לשנה`,`${money(YEAR)} a year`)}</small>`:''}`;
 if(big&&was&&!calm())[...e.children].forEach((c,i)=>c.animate([{opacity:0,transform:`translateY(${y?14:-14}px)`},{opacity:1,transform:'none'}],{duration:260,delay:i*35,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))})};
/* ---------- the pile: each example climbs over the one before it, like sheets landing on a desk ---------- */
const wide=()=>matchMedia('(min-width:1001px)').matches,cards=()=>$$(wide()?'.dp .paper':'.dpi');
/* every sheet gets the height of the tallest, so that none looks out from under the next. A sheet taller than the screen is read to its end before the next one climbs */
const level=()=>{const d=$('.dp');if(!d)return;d.style.removeProperty('--h');const A=cards(),h=Math.max(...A.map(e=>e.offsetHeight)),bar=$('.top')?.offsetHeight||61,foot=wide()?20:$('#bar')?.classList.contains('done')?12:92;d.style.setProperty('--h',h+'px');
 A.forEach((e,i)=>e.style.top=Math.min(bar+(wide()?22+i*14:8+i*8),innerHeight-h-foot)+'px');window.ScrollTrigger?.refresh()};
const toEx=k=>{const A=cards(),i=EX.indexOf(k),d=$('.dp');if(i<0)return;const go=wide()?$('#go-'+k).getBoundingClientRect().top+scrollY-Math.max(70,(innerHeight-$('#go-'+k).offsetHeight)/2):d.getBoundingClientRect().top+scrollY+i*A[0].offsetHeight-parseFloat(A[i].style.top);scrollTo({top:go,behavior:calm()?'auto':'smooth'})};
/* the sheet below shrinks and turns a little as it is covered; a stamp lands, bars grow and lines come in when a sheet arrives */
const scroll=()=>{const g=window.gsap,T=window.ScrollTrigger;ctx?.revert();ctx=null;if(!g||!T||calm()||!$('.pr'))return;g.registerPlugin(T);
 ctx=g.context(()=>{const A=cards(),D=$$('.dpi');A.forEach((e,i)=>{T.create({trigger:e,start:'top 72%',once:true,onEnter:()=>{const s=$('.stamp',e),q=$$('.qb i',e),r=$$('.pl>div,.eml li,.xl tbody tr',e);if(s)g.from(s,{scale:1.7,opacity:0,rotation:-14,duration:.32,ease:'power3.in',delay:.2});if(q.length)g.from(q,{scaleY:0,transformOrigin:'50% 100%',duration:.6,ease:'power3.out',stagger:.04});if(r.length)g.from(r,{opacity:0,y:10,duration:.4,ease:'power3.out',stagger:.045,delay:.1})}});
  if(A[i+1])g.fromTo(e,{scale:1,rotation:0},{scale:.95,rotation:i%2?-1.1:1.1,transformOrigin:'50% 0%',ease:'none',scrollTrigger:{trigger:wide()?D[i+1].querySelector('.dt'):A[i+1],start:wide()?'top 75%':'top 85%',end:wide()?'top 15%':'top 12%',scrub:true}})})})};
let wd=0;addEventListener('resize',()=>{if(!$('.dp')||innerWidth===wd)return;wd=innerWidth;clearTimeout(level.t);level.t=setTimeout(()=>{$$('.dp .paper,.dpi').forEach(e=>e.style.top='');level();scroll()},150)});
addEventListener('hashchange',()=>{if(ctx&&!$('.pr')){ctx.revert();ctx=null}});addEventListener('ss-theme',()=>{if($('#fld'))draw()});

const EX=['investor','report','week','excel'];

/* ---------- the page ---------- */
const html=()=>{const n=S.COUNT,who=(inv?.i||[]).map(i=>i.who);
 const facts=a=>`<ul class="facts">${a.map(x=>`<li>${ic('check',18)}<span>${x}</span></li>`).join('')}</ul>`;
 /* the two plans in short, one line for each part. The lines of Premium lead back to the real examples above them */
 const free=[['bars',L(`${big(n)} חברות, עם היסטוריה`,`${big(n)} companies, with history`),'finder'],['search',L('סורק מניות','Stock screener'),'screener'],['bulb',L('הערכת שווי','Valuation')],['star',L('תיק ורשימות מעקב','Portfolio and watchlists'),'mine'],['cal',L('חדשות ויומן דוחות','News and calendar'),'news'],['user',L('תיקים של משקיעים ידועים','Portfolios of well-known investors'),'investors'],['book',L('שיעורים','Lessons'),'learn']].map(([i,t,h])=>`<li>${ic(i,20)}${h?`<a href="#${h}"><span>${t}</span></a>`:`<span>${t}</span>`}</li>`).join('');
 const prem=[['user','investor',L('מייל כשמשקיע גדול קונה או מוכר','An email when a big investor buys or sells')],['bell','report',L('מייל כשחברה שלך מדווחת','An email when your company reports')],['cal','week',L('סיכום אחד בשבוע','One summary a week')],['down','excel',L('כל חברה באקסל','Any company in Excel')]].map(([i,k,t])=>`<li>${ic(i,20)}<button type="button" data-to="${k}">${t}</button></li>`).join('');
 const opt=(v,a,b,c)=>`<label><input type="radio" name="wb" value="${v}" ${v===bill?'checked':''}><span><b>${a}</b><em>${b}</em><small>${c}</small></span></label>`;
 const deep=[['investor',L('מה המשקיעים הגדולים קנו ומכרו','What the big investors bought and sold'),L('מנהלי השקעות גדולים חייבים לדווח על התיק שלהם ארבע פעמים בשנה. פרימיום ישווה כל דיווח לקודם, וישלח לך רק את מה שהשתנה.','Large investment managers must report their portfolio four times a year. Premium will compare each report with the last one, and send you only what changed.'),[who.length>3?L(`${who.length} משקיעים לבחירה, בהם ${esc(who[0])}, ${esc(who[3])} ו־${B(who[1])}`,`${who.length} investors to choose from, among them ${esc(who[0])}, ${esc(who[3])} and ${esc(who[1])}`):L('כל המשקיעים שמופיעים באתר','Every investor shown on the site'),L('הדיווח מגיע עד 45 יום אחרי סוף הרבעון','The report arrives up to 45 days after the quarter ends')]],
  ['report',L('החברה שלך דיווחה. הנה המספרים.','Your company reported. Here are the figures.'),L('דוח רבעוני הוא מסמך של עשרות עמודים. המייל ייקח ממנו את המספרים החשובים, וישים כל אחד ליד אותו רבעון בשנה שעברה.','A quarterly report runs to dozens of pages. The email will take out the figures that matter, and set each one beside the same quarter a year earlier.'),[L('גם אירועים אחרים, במשפט אחד ברור','Other events too, in one plain sentence'),L('קישור לדוח המקורי ב־SEC בכל מייל','A link to the original at the SEC in every email')]],
  ['week',L('כל הרשימה שלך, פעם בשבוע','Your whole list, once a week'),L('לא רוצה מייל על כל דיווח? קרא סיכום אחד: מה החברות שלך דיווחו השבוע, ואילו דוחות צפויים.','Would you rather not hear about every filing? Read one summary: what your companies filed this week, and which reports are coming.'),[L('הדוחות החשובים ראשונים','The reports that matter come first'),L('מועדים צפויים, לפי הדיווחים הקודמים','Expected dates, based on past filings')]],
  ['excel',L('כל המספרים בקובץ שלך','All the figures, in your own file'),L('הורד את ההיסטוריה של כל חברה בקובץ אחד, ובנה ממנה מה שתרצה.','Download the history of any company in one file, and build what you like with it.'),[L('הכנסות, רווח, תזרים, חוב, מניות ועוד','Revenue, profit, cash flow, debt, shares and more'),L('נפתח באקסל, ב־Google Sheets וב־Numbers','Opens in Excel, Google Sheets and Numbers')]]];
 const ask=[[L('האם משהו שחינם היום יהפוך לבתשלום?','Will anything that is free today become paid?'),L('לא. כל מה שיש היום באתר נשאר חינם ובלי הגבלה.','No. Everything on the site today stays free, without limits.')],[L('מה ההבדל בין שנתי לחודשי?','What is the difference between yearly and monthly?'),L(`מקבלים בדיוק אותו דבר. בתוכנית השנתית משלמים ${money(YEAR)} פעם בשנה. בחודשית משלמים ${money(MONTH)} בכל חודש, ובסך הכול ${money(MONTH*12)} בשנה.`,`You get exactly the same. Yearly is one payment of ${money(YEAR)}. Monthly is ${money(MONTH)} each month, which adds up to ${money(MONTH*12)} over a year.`)],[L('מתי פרימיום נפתח?','When does Premium open?'),L('עוד אין תאריך. כשזה ייפתח נשלח מייל לכל מי שברשימה. המחיר ומה שכלול עשויים להשתנות, ויופיעו כאן לפני כל תשלום.','There is no date yet. When it opens, we will email everyone on the list. The price and what is included may change, and will appear here before any payment.')],[L('מה קורה כשמצטרפים לרשימה?','What happens when I join the list?'),L('נשמור את החשבון שלך, את התאריך ואת אפשרות התשלום שבחרת, ונשלח לך מייל כשפרימיום ייפתח. לא צריך כרטיס אשראי, ואפשר לצאת בכל רגע.','We keep your account, the date and the payment option you chose, and email you when Premium opens. No card is needed and you can leave at any time.')],[L('מאיפה המספרים?','Where do the figures come from?'),L('מהדוחות שהחברות מגישות ל־SEC, רשות ניירות הערך של ארצות הברית. בכל מייל יהיה קישור למסמך המקורי, כדי שתוכל לבדוק.','From the reports companies file with the SEC, the US securities regulator. Every email will link to the original document so you can check it.')],[L('האם פרימיום אומר לי מה לקנות?','Does Premium tell me what to buy?'),L('לא. הוא ישלח נתונים מדיווחים. הוא לא ימליץ על מניות ולא ייתן ייעוץ השקעות.','No. It will send figures from filings. It will not recommend stocks or give investment advice.')]];
 return `<div class="pr"><section class="fd"><div class="wrap"><h1 data-t="${L('תוכניות','Plans')}">${L('פרימיום יכתוב לך כשמשהו קורה במניות שלך.','Premium will write to you when something happens at your companies.')}</h1><div class="fd-b"><p class="lead">${L(`כל דף כאן הוא דיווח אמיתי. ${big(feed.f.length)} כאלה הוגשו ${span()}. הדפים המורמים הם של החברות שבחרת.`,`Every sheet here is a real filing. There were ${big(feed.f.length)} of them ${span()}. The raised ones come from the companies you picked.`)}</p><div class="fd-c"><div class="wait" tabindex="-1"></div><button type="button" class="lk" data-to="both">${L('ראה מחיר','See the price')}</button></div></div></div>
 <canvas id="fld" role="img" aria-label="${L('כל הדיווחים לפי יום. הדיווחים של החברות שבחרת מורמים מעל הערמה.','All filings by day. Those of the companies you picked are raised above the pile.')}"></canvas><div class="tip" id="ftip" hidden></div></section>
 <section class="wrap try"><div class="try-a"><h2>${L('נסה עם החברות שלך','Try it with your companies')}</h2><div class="pk" id="pk" role="group" aria-label="${L('חברות','Companies')}"></div><div class="addc"><label for="padd">${L('הוסף חברה','Add a company')}</label><input class="field" id="padd" autocomplete="off" spellcheck="false" placeholder="${L('סימול או שם','Ticker or name')}"><div class="hits" id="phit" hidden></div></div><p class="cnt" id="cnt" aria-live="polite"></p></div><article class="paper" id="ib"></article></section>
 <section class="deep"><div class="wrap"><h2>${L('ארבעה דברים שיגיעו אליך','Four things that will come to you')}</h2><p class="lead">${L('כל הדוגמאות כאן עם מספרים אמיתיים.','Every example here uses real figures.')}</p><div class="dp">${deep.map(([id,h,p,f],i)=>`<div class="dpi" style="--r:${i+1}"><div class="dt" id="go-${id}"><h3>${h}</h3><p>${p}</p>${facts(f)}</div><article class="paper" id="ex-${id}" aria-label="${L('דוגמה עם נתונים אמיתיים','Example with real figures')}"></article></div>`).join('')}</div></div></section>
 <section class="both" id="both"><div class="wrap"><h2>${L('בתוכנית החינמית אתה מחפש. בפרימיום העדכון מגיע אליך.','Free is for looking things up. Premium is for being told.')}</h2><div class="sheets">
 <article class="sh fr"><h3>${L('חינם','Free')}</h3><p class="amt"><b>${money(0)}</b></p><p>${L('נכנסים לאתר, מחפשים וקוראים כמה שרוצים.','Open the site, look things up and read as much as you like.')} ${typeof SIGN_IN_FIRST!=='undefined'&&/^(site|tour)$/.test(SIGN_IN_FIRST)?L('צריך רק חשבון חינמי.','All you need is a free account.'):L('פתוח עכשיו, גם בלי חשבון.','Open now, even without an account.')}</p><a class="btn" href="#finder">${L('מצא מניה','Find a stock')}</a><ul class="frl">${free}</ul></article>
 <article class="sh pm"><i class="stamp">${L('מחיר מתוכנן<br>עוד לא נמכר','Planned price<br>Not on sale yet')}</i><h3>${L('פרימיום','Premium')}</h3><p class="amt" data-amt aria-live="polite"></p><p>${L('האתר עוקב אחרי החברות שלך, וכותב לך כשקורה משהו.','The site watches your companies, and writes to you when something happens.')}</p><fieldset class="pay2"><legend class="vh">${L('איך היית משלם?','How would you pay?')}</legend>${opt('year',`${L('שנתי','Yearly')} <mark>${B('−'+less+'%')}</mark>`,`${S.premMo} <i>${MO()}</i>`,L(`${money(YEAR)} לשנה, בתשלום אחד`,`${money(YEAR)} a year, paid once`))}${opt('month',L('חודשי','Monthly'),`${money(MONTH)} <i>${MO()}</i>`,L('תשלום בכל חודש','Paid every month'))}</fieldset><div class="wait" tabindex="-1"></div><ul class="frl">${prem}</ul><p class="inc">${ic('plus',20)}${L('וכל מה שבתוכנית החינמית','And everything in Free')}</p></article></div></div></section>
 <section class="wrap pr-ask"><h2>${L('שאלות','Questions')}</h2><div>${ask.map(([q,a],i)=>`<details${i?'':' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="pr-end"><div class="wrap"><h2>${L('החברות שלך ימשיכו לדווח. תן לפרימיום לעקוב אחריהן.','Your companies will keep filing. Let Premium do the watching.')}</h2><div class="wait" tabindex="-1"></div><article class="paper" id="nx"></article></div></section>
 <div class="paybar" id="bar"><p><b>${L('פרימיום','Premium')}</b> <span data-amt></span></p><button type="button" class="btn main" data-join>${L('הצטרף לרשימה','Join the list')}</button></div></div>`};
const ready=()=>{S.setCur();S.frame('plans',html());price();buttons();adder();fieldOn();chips();inbox();ahead();
 $$('input[name=wb]').forEach(e=>e.onchange=()=>{bill=e.value;price()});
 $$('[data-to]').forEach(b=>b.onclick=()=>b.dataset.to==='both'?$('#both').scrollIntoView({behavior:calm()?'auto':'smooth'}):toEx(b.dataset.to));
 /* a link on a covered sheet brings its sheet up when the keyboard reaches it */
 $$('.dpi').forEach((e,i)=>e.addEventListener('focusin',x=>{if(x.target.matches(':focus-visible'))toEx(EX[i])}));
 /* on a phone, a bar with the price stays at the bottom while no other button is on screen */
 const near=new Set,io=new IntersectionObserver(E=>{E.forEach(x=>x.isIntersecting?near.add(x.target):near.delete(x.target));const b=$('#bar');if(!b){io.disconnect();return}b.classList.toggle('on',!near.size&&scrollY>200);document.body.classList.toggle('barred',b.classList.contains('on')&&!b.classList.contains('done'))});$$('.wait').forEach(e=>io.observe(e));
 wd=innerWidth;const p=Promise.all(EX.map(show)).then(level);Promise.race([lib(),new Promise(y=>setTimeout(y,1500))]).then(()=>{if(!$('#fld'))return;intro();return p.then(()=>lib()).then(scroll)});
 if(S.prem.state().user)S.prem.load().then(()=>{const w=S.prem.state().want;if(w&&w!==bill){bill=w;const r=$(`input[name=wb][value=${w}]`);if(r)r.checked=true;price()}buttons()})};
addEventListener('hashchange',()=>{if(!/^#plans/.test(location.hash))document.body.classList.remove('barred')});
S.pages.plans=()=>{const go=()=>{items||=feed.f.map((x,j)=>({x,j,p:0,k:0}));const t=S.planFor;S.planFor=null;if(t&&by(t)){lead=t;picks=new Set([t,...(mineSet?picks:start())].slice(0,mineSet?20:4));mineSet=true;if(seen)items.forEach(o=>o.k=picks.has(o.x[0])?1:0)}else if(!mineSet){picks=start();if(seen)items.forEach(o=>o.k=picks.has(o.x[0])?1:0)}ready()};if(feed)return go();
 S.page('plans',L('תוכניות','Plans'),`<p class="mut" role="status">${L('טוען…','Loading…')}</p>`);
 Promise.all([S.feed(),S.investors().catch(()=>null)]).then(([f,i])=>{feed=f;inv=i;if(location.hash==='#plans')go()}).catch(()=>{const e=$('.page [role=status]');if(e)e.textContent=L('העמוד לא נטען. רענן ונסה שוב.','The page did not load. Refresh and try again.')})};
})();
