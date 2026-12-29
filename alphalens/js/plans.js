// The plans page: what Premium will send, shown with real figures, a comparison, and the list to join.
// Premium is not sold yet. When it is, the button and the line under the price change here; the prices are the two numbers below.
(() => {
const S=window.SS;if(!S||!S.prem)return;
const YEAR=59,MONTH=7.99;
const {L,esc,ic,usd,pcc,dt,B,by,bad}=S,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
let bill='year',tab='report';
const money=v=>B('$'+(v%1?v.toFixed(2):v)),less=Math.floor((1-YEAR/(MONTH*12))*100);
const P=()=>bill==='year'?{v:YEAR,u:L('לשנה','a year'),n:L(`יוצא ${money(YEAR/12)} לחודש, ${B(less+'%')} פחות מתשלום חודשי`,`${money(YEAR/12)} a month, ${B(less+'%')} less than paying monthly`)}:{v:MONTH,u:L('לחודש','a month'),n:L(`יוצא ${money(MONTH*12)} לשנה`,`${money(MONTH*12)} over a year`)};

/* ---------- the examples: the visitor's own company when there is one, always with real figures ---------- */
const mine=()=>S.mineT().map(by).sort((a,b)=>b.rep[1].localeCompare(a.rep[1]));
const co=()=>mine()[0]||by('NVDA')||S.DB[0];
const month=e=>{const[y,m]=e.split('-');return `<bdi>${L(`${+m}/${y}`,new Date(y,m-1,1).toLocaleDateString('en-US',{month:'short',year:'numeric'}))}</bdi>`};
const ago=e=>{const n=x=>{const[y,m]=x.split('-');return y*12+ +m},z=n(e.at(-1))-12;return e.findIndex(x=>Math.abs(n(x)-z)<=1)};
const mail=(subject,stamp,body)=>`<header><span class="av">${ic('logo',20)}</span><p><b translate="no">StockSearch</b><span>${subject}</span></p>${stamp?`<i class="stamp">${stamp}</i>`:''}</header>${body}`;
const table=rows=>`<dl class="pl">${rows.map(([a,b,c])=>`<div><dt>${a}</dt><dd>${b}</dd><dd>${c}</dd></div>`).join('')}</dl>`;
const nm=s=>`<span translate="no">${esc(s.n)}</span>`;
const V={
 report:async()=>{const s=co(),d=await S.detail(s.t),q=d.t.q,n=q.e.length-1,p=ago(q.e),f=d.f.find(x=>/^10-[KQ]$/.test(x[0]));
  const row=(k,a)=>{const v=q[k]?.[n],w=q[k]?.[p];return bad(v)?null:[a,usd(v),bad(w)?'':v>0&&w>0?pcc(v/w-1):`<span class="mut">${L('היה','was')} ${usd(w)}</span>`]};
  const from=Math.max(0,n-7),R=q.rev.slice(from),top=Math.max(...R.map(v=>v||0)),first=row('rev','');
  return mail(f?.[0]==='10-K'?L(`${nm(s)} הגישה דוח שנתי`,`${nm(s)} filed its annual report`):L(`${nm(s)} הגישה דוח רבעוני`,`${nm(s)} filed its quarterly report`),f?`${B(f[0])} ${L('הוגש','filed')}<br>${dt(f[1])}`:'',
   `${first?`<div class="big"><p>${L('הכנסות ברבעון שהסתיים ב־','Revenue in the quarter ended ')}${month(q.e[n])}</p><p><b>${first[1]}</b>${first[2]?` <span>${first[2]} ${L('מול אשתקד','on the year')}</span>`:''}</p></div>`:''}
   ${top>0?`<div class="qb" role="img" aria-label="${L('הכנסות בשמונת הרבעונים האחרונים','Revenue in the last eight quarters')}">${R.map((v,i)=>{const at=from+i;return `<div class="${at===n?'now':at===p?'then':''}"><i style="height:${Math.max(1,(v||0)/top*100).toFixed(1)}%"></i>${at===n||at===p?`<small>${month(q.e[at])}</small>`:''}</div>`}).join('')}</div>`:''}
   ${table([row('op',L('רווח תפעולי','Operating income')),row('ni',L('רווח נקי','Net income')),row('cfo',L('תזרים מפעילות','Operating cash flow'))].filter(Boolean))}
   ${f?`<p class="go"><a href="${S.docU(s.cik,f[2],f[3])}" target="_blank" rel="noopener">${L('לדוח המקורי ב־SEC','Read the filing at the SEC')}</a></p>`:''}`)},
 investor:async()=>{const j=await S.investors(),moved=i=>i.h.filter(h=>by(h[1])&&!h[5]&&(!h[4]||Math.abs(h[3]/h[4]-1)>=.005)).sort((a,b)=>Math.abs(b[3]-b[4])/b[3]*b[2]-Math.abs(a[3]-a[4])/a[3]*a[2]);
  const i=['1067983','2026053','1569205'].map(c=>j.i.find(x=>x.cik===c)).find(x=>x?.pq&&moved(x).length>2)||j.i.find(x=>x.pq&&moved(x).length>2);if(!i)throw 0;
  const gone=i.x.filter(x=>by(x[1])).slice(0,1),A=moved(i).slice(0,7-gone.length);
  return mail(L(`${esc(i.firm)} דיווחה על שינוי בהחזקות`,`${esc(i.firm)} reported changes in its holdings`),`${B('13F')} ${L('הוגש','filed')}<br>${dt(i.d)}`,
   `<p class="in">${L(`המניות שזזו הכי הרבה בתיק של ${esc(i.who)}, נכון ל־${dt(i.q)}.`,`The largest moves in ${esc(i.who)}’s portfolio, as of ${dt(i.q)}.`)}</p>${table([...A.map(h=>[nm(by(h[1])),usd(h[2]),h[4]?pcc(h[3]/h[4]-1):`<span class="up">${L('חדשה','New')}</span>`]),...gone.map(x=>[nm(by(x[1])),'',`<span class="dn">${L('נמכרה כולה','Sold')}</span>`])])}<p class="fine">${L('האחוזים הם השינוי בכמות המניות מול הרבעון הקודם. החזקה של משקיע אינה המלצה.','Percentages show the change in shares from the quarter before. A holding is not a recommendation.')}</p>`)},
 week:async()=>{const F=await S.feed(),m=mine(),set=a=>new Set(a.map(s=>s.t)),T=set(m.length?m:S.DB.slice(0,60)),day=864e5,iso=x=>new Date(x).toISOString().slice(0,10),now=F.f[0]?.[2]||iso(Date.now());let last=now;
  const main=x=>/^10-/.test(x[1])||/2\.02/.test(x[5])?1:0,pick=(T,only)=>{const seen=new Set,from=iso(Date.parse(last)-6*day);return F.f.filter(x=>T.has(x[0])&&x[2]>=from&&x[2]<=last&&/^(10-[KQ]|8-K)$/.test(x[1])&&(!only||main(x))).sort((a,b)=>main(b)-main(a)||b[2].localeCompare(a[2])).filter(x=>!seen.has(x[0])&&seen.add(x[0]))};
  /* without a list of their own, a visitor sees larger companies, in the latest week when three of them reported */
  let N;if(m.length)N=pick(T);else{const big=set(S.DB.slice(0,900));for(let i=0;i<14&&!(N?.length>2);i++){last=iso(Date.parse(now)-i*day);N=pick(big,1)}if(N.length<3){last=now;N=pick(big)}}
  N=N.slice(0,3).sort((a,b)=>b[2].localeCompare(a[2]));
  const C=F.c.filter(x=>T.has(x[0])&&x[1]>=iso(Date.now())&&x[1]<=iso(Date.now()+30*day)).sort((a,b)=>a[1].localeCompare(b[1])).slice(0,3);
  const li=(d,t,x)=>`<li><time>${dt(d)}</time><p><b>${nm(by(t))}</b>${x?`<span>${x}</span>`:''}</p></li>`;
  return mail(L('השבוע ברשימה שלך','This week on your list'),`${L('שבוע עד','Week to')}<br>${dt(last)}`,
   `<h3>${L('מה דווח','What was filed')}</h3>${N.length?`<ul class="wk">${N.map(x=>li(x[2],x[0],S.feedLine(x).h)).join('')}</ul>`:`<p class="in">${L('לא היו דיווחים השבוע.','Nothing was filed this week.')}</p>`}${C.length?`<h3>${L('דוחות צפויים, לפי הערכה','Reports expected, by our estimate')}</h3><ul class="wk">${C.map(x=>li(x[1],x[0])).join('')}</ul>`:''}`)},
 excel:async()=>{const s=co(),d=await S.detail(s.t),R=S.sheet(s,d).replace(/^\ufeff/,'').split('\r\n').map((r,i)=>[i+1,r.split(',').slice(0,5)]),end=4+d.t.a.e.length,A=[R[4],...R.slice(Math.max(5,end-8),end+1)];
  return `<header><span class="av">${ic('down',20)}</span><p><b translate="no" dir="ltr">StockSearch ${s.t}.csv</b><span>${L(`${nm(s)}, במיליוני דולר`,`${nm(s)}, US$ millions`)}</span></p></header><div class="xl" dir="ltr"><table><thead><tr><td></td>${['A','B','C','D','E'].map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${A.map(([i,r])=>`<tr><th scope="row">${i}</th>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">${L('כל השנים וכל הרבעונים, 12 נתונים לכל תקופה.','Every year and quarter we have, with 12 figures for each.')}</p>`}
};
const TABS=()=>[['report',L('דוח חדש','New report')],['investor',L('משקיע','Investor')],['week',L('שבועי','Weekly')],['excel',L('אקסל','Excel')]];
const ABOUT=()=>({report:L('מייל כשחברה מהרשימה שלך מגישה דוח, עם המספרים שהשתנו.','An email when a company on your list files a report, with the figures that changed.'),investor:L('מייל כשמשקיע שאתה עוקב אחריו מדווח על שינוי בהחזקות.','An email when an investor you follow reports a change in holdings.'),week:L('מייל אחד בשבוע: מה דווח ומה צפוי ברשימה שלך.','One email a week: what was filed on your list and what is expected.'),excel:L('הנתונים של כל חברה בקובץ שנפתח באקסל.','The figures of any company in a file that opens in Excel.')});
const show=async(id,move)=>{tab=id;$$('.pv [role=tab]').forEach(b=>{const on=b.dataset.v===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
 const e=$('#pv');if(!e)return;e.setAttribute('aria-labelledby','pv-'+id);$('#pvn').textContent=ABOUT()[id];let h;try{h=await V[id]()}catch{h=`<p class="in">${L('הדוגמה לא נטענה. נסה שוב.','The example did not load. Try again.')}</p>`}
 if(tab!==id||!e.isConnected)return;e.innerHTML=h;e.classList.remove('turn');if(move){void e.offsetWidth;e.classList.add('turn')}};

/* ---------- the button, in its three states ---------- */
const cta=()=>{const s=S.prem.state();return s.plan==='premium'?`<p class="ok">${ic('check',20)}<b>${L('זו התוכנית שלך','This is your plan')}</b></p>`
 :s.user&&s.want?`<p class="ok">${ic('check',20)}<span><b>${L('אתה ברשימה','You are on the list')}</b> ${L('נשלח לך מייל כשפרימיום ייפתח.','We will email you when Premium opens.')}</span></p><button type="button" class="lk" data-leave>${L('צא מהרשימה','Leave the list')}</button>`
 :s.user&&s.asked&&!s.ok?`<p class="mut">${L('הרשימה לא זמינה כרגע. נסה שוב מאוחר יותר.','The list is unavailable right now. Try again later.')}</p>`
 :`<button type="button" class="btn main" data-join>${L('הצטרף לרשימה','Join the list')}</button><p class="sm mut">${s.user?L('פרימיום עוד לא נמכר, ולכן אין תשלום עכשיו. אפשר לצאת מהרשימה בכל רגע.','Premium is not on sale yet, so there is no payment now. Leave the list whenever you like.'):L('פרימיום עוד לא נמכר, ולכן אין תשלום עכשיו. נרשמים עם חשבון חינם.','Premium is not on sale yet, so there is no payment now. You join with a free account.')}</p>`};
const draw=from=>{$$('.wait').forEach((e,i)=>{e.innerHTML=cta()+'<p role="status" class="sm dn"></p>';if(i===from)(e.querySelector('button')||e).focus({preventScroll:true})});
 const run=(b,q)=>{const e=b.closest('.wait'),i=$$('.wait').indexOf(e);b.disabled=true;q().then(({error})=>{if(error){b.disabled=false;$('[role=status]',e).textContent=S.prem.msg(error);return}return S.prem.load().then(()=>draw(i))})};
 $$('[data-join]').forEach(b=>b.onclick=()=>{if(S.prem.state().user)return run(b,()=>S.prem.join(bill));S.prem.start(bill);location.hash='account'});
 $$('[data-leave]').forEach(b=>b.onclick=()=>run(b,S.prem.leave))};
const price=()=>{const p=P();$$('[data-amt]').forEach(e=>e.innerHTML=`<b>${money(p.v)}</b> <span>${p.u}</span>`);const n=$('#pn');if(n)n.innerHTML=p.n};

S.pages.plans=()=>{const yes=`<span class="y">${ic('check',20)}<span class="vh">${L('כלול','Included')}</span></span>`,no=`<span class="mut" aria-hidden="true">–</span><span class="vh">${L('לא כלול','Not included')}</span>`,want=S.prem.state().want;if(want)bill=want;
 const row=(a,f)=>`<tr><th scope="row">${a}</th><td>${f?yes:no}</td><td>${yes}</td></tr>`,A=ABOUT();
 const more=[L('מייל כשחברה מהרשימה שלך מגישה דוח','Email when a company on your list files a report'),L('מייל כשמשקיע שאתה עוקב אחריו משנה החזקות','Email when an investor you follow changes holdings'),L('סיכום שבועי של הרשימה שלך','Weekly summary of your list'),L('נתוני החברות בקובץ אקסל','Company figures as an Excel file')];
 const now=[L(`נתונים והיסטוריה של ${B(S.COUNT)} חברות`,`Figures and history for ${B(S.COUNT)} companies`),L('סורק, חיפוש והשוואה','Screener, search and comparison'),L('שתי שיטות להערכת שווי','Two valuation methods'),L('תיק, רשימות מעקב ותזות','Portfolio, watchlists and theses'),L('התראות בתוך האתר','Alerts on the site'),L('חדשות, תיקי משקיעים ולימוד','News, investor portfolios and lessons')];
 const ask=[[L('האם משהו שחינם היום יהפוך לבתשלום?','Will anything that is free today become paid?'),L('לא. כל מה שיש היום באתר נשאר חינם ובלי הגבלה.','No. Everything on the site today stays free, without limits.')],[L('מתי פרימיום נפתח?','When does Premium open?'),L('עוד אין תאריך. כשזה ייפתח נשלח מייל לכל מי שברשימה. המחיר ומה שכלול עשויים להשתנות, ויופיעו כאן לפני כל תשלום.','There is no date yet. When it opens, we will email everyone on the list. The price and what is included may change, and will appear here before any payment.')],[L('מה קורה כשמצטרפים לרשימה?','What happens when I join the list?'),L('נשמור את החשבון שלך, את התאריך ואת אפשרות התשלום שבחרת, ונשלח לך מייל כשפרימיום ייפתח. לא צריך כרטיס אשראי, ואפשר לצאת בכל רגע.','We keep your account, the date and the payment option you chose, and email you when Premium opens. No card is needed and you can leave at any time.')],[L('האם פרימיום אומר לי מה לקנות?','Does Premium tell me what to buy?'),L('לא. הוא ישלח נתונים מדיווחי SEC. הוא לא ימליץ על מניות ולא ייתן ייעוץ השקעות.','No. It will send figures from SEC filings. It will not recommend stocks or give investment advice.')]];
 S.setCur();S.frame('plans',`<div class="wrap pr"><section class="pr-top"><div class="pr-say"><h1 data-t="${L('תוכניות','Plans')}">${L('החברות שלך מדווחות.<br>אתה מקבל מייל.','Your companies report.<br>You get an email.')}</h1><p class="lead">${L('פרימיום יעקוב אחרי הדיווחים ל־SEC של החברות שברשימה שלך, וישלח לך את המספרים שהשתנו.','Premium will follow the SEC filings of the companies on your list and send you the figures that changed.')}</p>
 <div class="buy"><fieldset class="sw"><legend class="vh">${L('איך היית משלם?','How would you pay?')}</legend>${[['year',L('שנתי','Yearly')],['month',L('חודשי','Monthly')]].map(([v,n])=>`<label><input type="radio" name="wb" value="${v}" ${v===bill?'checked':''}><span>${n}</span></label>`).join('')}</fieldset><p class="amt" data-amt aria-live="polite"></p><p class="mut"><span id="pn"></span>. ${L('זה המחיר המתוכנן.','This is the planned price.')}</p><div class="wait" tabindex="-1"></div></div></div>
 <div class="pv"><div class="tabs2" role="tablist" aria-label="${L('מה מקבלים בפרימיום','What Premium sends')}">${TABS().map(([v,n])=>`<button type="button" role="tab" id="pv-${v}" data-v="${v}" aria-controls="pv">${n}</button>`).join('')}</div><div class="desk"><article class="paper" id="pv" role="tabpanel" tabindex="0"></article></div><p class="pvn"><span id="pvn"></span> <span class="mut">${mine().length?L('דוגמה עם נתונים אמיתיים, מהרשימה שלך כשאפשר.','An example with real figures, from your own list where possible.'):L('דוגמה עם נתונים אמיתיים.','An example with real figures.')}</span></p></div></section>
 <section class="pr-cmp"><h2>${L('מה חינם ומה פרימיום מוסיף','What is free and what Premium adds')}</h2><table class="cmp"><thead><tr><td></td><th scope="col">${L('חינם','Free')}<span>${money(0)}</span></th><th scope="col">${L('פרימיום','Premium')}<span data-amt></span></th></tr></thead><tbody><tr class="gp"><th scope="rowgroup" colspan="2">${L('פרימיום מוסיף','Premium adds')}</th><td></td></tr>${more.map(a=>row(a)).join('')}<tr class="gp"><th scope="rowgroup" colspan="2">${L('נשאר חינם לכולם','Stays free for everyone')}</th><td></td></tr>${now.map(a=>row(a,1)).join('')}</tbody></table></section>
 <section class="pr-ask"><h2>${L('שאלות','Questions')}</h2><div>${ask.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="pr-end"><h2>${L('הדוח הבא כבר בדרך','The next report is on its way')}</h2><div class="wait" tabindex="-1"></div></section></div>`);
 price();draw();show(tab);
 $$('input[name=wb]').forEach(e=>e.onchange=()=>{bill=e.value;price()});
 const T=$$('.pv [role=tab]');T.forEach((b,i)=>{b.onclick=()=>show(b.dataset.v,1);b.onkeydown=e=>{const rtl=document.documentElement.dir==='rtl'?-1:1,to=e.key==='Home'?0:e.key==='End'?T.length-1:e.key==='ArrowRight'?i+rtl:e.key==='ArrowLeft'?i-rtl:null;if(to==null)return;e.preventDefault();const t=T[(to+T.length)%T.length];t.focus();show(t.dataset.v,1)}});
 if(S.prem.state().user)S.prem.load().then(()=>draw())};
})();
