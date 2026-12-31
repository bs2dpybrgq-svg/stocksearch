// "Since your last visit", at the top of the home page, for someone who has saved companies: new results, filings with the SEC, and what the investors of this site bought or sold in those companies.
// Every line comes from the same files as the rest of the site, and says why it is there. When nothing happened it says so. Dates of coming reports are left out: the site only has estimates of them.
// The time of the last visit stays in this browser (ss-vis): s when this visit began, l its last page, h whether something was saved before it, k the filings that were already there, p the same l and k of the visit before.
(()=>{
const S=window.SS;if(!S)return;
const {L,$,B,by,dt,esc,usd,pcc,pc,bad,store,ext,logo}=S,REST=typeof PROMPTS!=='undefined'?PROMPTS.rest:30,DAY=864e5,iso=t=>{const d=new Date(t);return new Date(t-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
/* ---------- visits: a new one begins after half an hour without a page ---------- */
const read=()=>{try{return JSON.parse(localStorage.getItem('ss-vis'))||{}}catch{return {}}},write=v=>{try{localStorage.setItem('ss-vis',JSON.stringify(v))}catch{}};
const now=Date.now();let V=read();if(!V.s||now-(V.l||0)>=REST*6e4)V={s:now,h:S.mineT().length>0,...(V.s?{p:{l:V.l||V.s,k:V.k}}:{})};
/* with two tabs open, the later visit is the one that counts in both */
const touch=()=>{const v=read();if(v.s>V.s||v.s===V.s&&!V.k&&v.k)V=v;V.l=Date.now();write(V)};touch();
document.addEventListener('visibilitychange',()=>{if(document.hidden)touch()});S.visit={get v(){return V},touch};
/* ---------- what is new ---------- */
/* why a company is here: the portfolio, a list by its name, or a page that was opened */
const why=t=>{if(S.holds().includes(t))return L('בתיק שלך','In your portfolio');const l=store.get('wl',[]).find(l=>(l.t||[]).includes(t));return l?L(`ברשימה "${esc(l.n)}"`,`On your list “${esc(l.n)}”`):L('פתחת את העמוד שלה','You opened its page')};
const change=v=>bad(v)?'':` (${pcc(v)})`;
/* the results of the last quarter: what was sold and what was left, against the same quarter a year before */
const results=s=>{const q=s.qn.at(-1);return `${L('תוצאות חדשות, לעומת אותו רבעון אשתקד.','New results, against the same quarter a year ago.')} ${L('הכנסות','Revenue')} ${usd(s.qr.at(-1))}${change(s.gq)}, ${q<0?L('הפסד','a loss of'):L('רווח נקי','net profit')} ${usd(Math.abs(q))}${q<0?'':change(s.gqn)}.`};
/* one investor and one company, all kinds of shares together. Options are left out: they are not a purchase of the stock */
const moved=(i,t)=>{const H=i.h.filter(h=>h[1]===t&&!h[5]),n=H.reduce((a,h)=>a+(h[3]||0),0),w=H.reduce((a,h)=>a+(h[4]||0),0),nm=`<a href="#investors-${i.cik}">${esc(i.who)}</a>`;
 if(!H.length)return i.x?.some(x=>x[1]===t)?L(`${nm}: מכירה של כל המניות.`,`${nm} sold all of the shares.`):null;if(!i.pq)return null;if(!w)return L(`${nm}: קנייה חדשה, ${usd(H.reduce((a,h)=>a+h[2],0))}.`,`${nm} bought it for the first time, ${usd(H.reduce((a,h)=>a+h[2],0))}.`);
 const c=n/w-1;return Math.abs(c)<.005?null:c>0?L(`${nm}: ההחזקה גדלה ב־${pc(c)}.`,`${nm} bought more. The holding grew by ${pc(c)}.`):L(`${nm}: ההחזקה קטנה ב־${pc(-c)}.`,`${nm} sold ${pc(-c)} of the holding.`)};
/* F: the filings of two weeks, I: the investors. from: the day of the last visit; what came on that same day counts when it was not there yet */
const news=(F,I,from,old)=>{const mine=S.mineT(),seen=store.get('rec',[]).filter(t=>by(t)&&!mine.includes(t)),is=(d,id)=>d>from||d===from&&!!old&&!old.includes(id);
 const one=(t,all)=>{const s=by(t),O=[];if(is(s.rep[1],'r'+t+s.rep[1]))O.push({d:s.rep[1],h:results(s),u:`#${t}-updates`,big:1});if(!all)return O;const near=O.length?iso(Date.parse(s.rep[1]+'T12:00')-45*DAY):'';
  F.f.filter(x=>x[0]===t&&is(x[2],x[3])&&!(/^10-[QK]/.test(x[1])&&x[2]===s.rep[1])&&/* the notice that comes with the same results */!(near&&x[2]>=near&&x[2]<=s.rep[1]&&/^2\.02(,9\.01)?$/.test(String(x[5])))).forEach(x=>{const y=S.feedLine(x);O.push({d:y.d,h:y.h,x:y.u})});
  (I?.i||[]).filter(i=>i.d>from).forEach(i=>{const h=moved(i,t);if(h)O.push({d:i.d,h})});return O.sort((a,b)=>(b.big||0)-(a.big||0)||b.d.localeCompare(a.d))};
 return[...mine.map(t=>({t,O:one(t,true)})),...seen.map(t=>({t,O:one(t,false),v:1})).filter(x=>x.O.length).slice(0,2)].filter(x=>x.O.length).sort((a,b)=>(a.v||0)-(b.v||0)||(b.O[0].big||0)-(a.O[0].big||0)||b.O[0].d.localeCompare(a.O[0].d))};
/* ---------- on the page ---------- */
const MAX=6,EACH=3,fits=()=>S.mineT().length>0&&(V.p||V.h);
/* the day of the last visit. Without one on record, the last seven days */
const since=()=>V.p?iso(V.p.l):iso(Date.now()-7*DAY),title=()=>V.p?L('מאז הביקור האחרון שלך','Since your last visit'):L('השבוע בחברות שלך','This week in your companies');
ext.since=()=>fits()?`<section id="slv" aria-labelledby="slv-t"><div class="wrap"><div class="slv-h"><h2 id="slv-t">${title()}</h2><p id="slv-s" role="status">${L('בודק את החברות שלך…','Checking your companies…')}</p></div><div id="slv-b"></div><div class="slv-n"></div></div></section>`:'';
const card=({t,O})=>{const s=by(t);return `<li><header>${logo(t,s.n)}<div><a href="#${t}" translate="no"><b>${esc(s.n)}</b></a><small>${why(t)}</small></div></header><ul>${O.slice(0,EACH).map(o=>`<li><time datetime="${o.d}">${dt(o.d)}</time><p>${o.h}${o.x?` ${S.lnk(o.x,L('לדיווח','Open filing'))}`:o.u?` <a href="${o.u}">${L('לפרטים','Details')}</a>`:''}</p></li>`).join('')}</ul>${O.length>EACH?`<a class="slv-m" href="#${t}-updates">${L(`עוד ${O.length-EACH}`,`${O.length-EACH} more`)}</a>`:''}</li>`};
const fill=(F,I)=>{const b=$('#slv-b'),say=$('#slv-s');if(!b)return;const from=since(),R=news(F,I,from,V.p?.k),n=R.reduce((a,x)=>a+x.O.length,0),m=S.mineT().length,day=dt(from),far=V.p&&Date.now()-V.p.l>14*DAY,view=R.some(x=>x.v);
 say.innerHTML=!n?(V.p?L(`אין חדש ב${m===1?'חברה ששמרת':`־${m} החברות ששמרת`} מאז ${day}.`,`Nothing new in ${m===1?'the company':`the ${m} companies`} you saved since ${day}.`):L('אין חדש בחברות ששמרת בשבעת הימים האחרונים.','Nothing new in the companies you saved in the last seven days.')):`${V.p?L(`מאז ${day}: `,`Since ${day}: `):''}${n===1?L('עדכון אחד','1 update'):L(`${n} עדכונים`,`${n} updates`)} ${R.length===1?L('בחברה אחת','in 1 company'):L(`ב־${R.length} חברות`,`in ${R.length} companies`)}.`;
 b.innerHTML=n?`<div class="slv-r"><ul class="slv-l n${Math.min(R.length,4)}" tabindex="0" aria-label="${title()}">${R.slice(0,MAX).map(card).join('')}</ul><span class="slv-a" hidden>${[[-1,L('הקודמות','Back'),L('next','prev')],[1,L('הבאות','More'),L('prev','next')]].map(([d,t,i])=>`<button type="button" class="hmar" data-sl="${d}" aria-label="${t}">${S.ic(i,19)}</button>`).join('')}</span></div><p class="slv-f">${L('לפי החברות ששמרת','From the companies you saved')}${view?L(' ושפתחת',' and opened'):''}. ${L('מדיווחים ל־SEC.','Source: SEC filings.')}${far?` ${L('דיווחים מוצגים משבועיים אחורה.','Filings go back two weeks.')}`:''}${R.length>MAX?` <a href="#news">${R.length-MAX===1?L('עוד חברה אחת בחדשות','1 more company in News'):L(`עוד ${R.length-MAX} חברות בחדשות`,`${R.length-MAX} more companies in News`)}</a>`:''}${view?` <button type="button" class="lk" id="slv-c">${L('נקה את החברות שפתחתי','Clear the companies I opened')}</button>`:''}</p>`:'';
 /* one row. Arrows for a mouse when there is more than fits, a finger on a phone */
 const u=$('.slv-l'),ar=$('.slv-a');if(u){const see=()=>{const x=Math.abs(u.scrollLeft),m=u.scrollWidth-u.clientWidth;ar.hidden=m<8;ar.children[0].disabled=x<4;ar.children[1].disabled=x>m-4};ar.onclick=e=>{const k=e.target.closest('button');if(k)u.scrollBy({left:+k.dataset.sl*(document.dir==='rtl'?-1:1)*u.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};u.addEventListener('scroll',see,{passive:true});new ResizeObserver(see).observe(u);see()}
 const c=$('#slv-c');if(c)c.onclick=()=>{store.set('rec',[]);store.set('ts',[]);fill(F,I);say.tabIndex=-1;say.focus({preventScroll:true})};
 /* what is there today, for the next visit */
 const my=new Set([...S.mineT(),...store.get('rec',[])]);V.k=[...F.f.filter(x=>my.has(x[0])).map(x=>x[3]),...[...my].filter(by).map(t=>'r'+t+by(t).rep[1])].slice(0,400);touch()};
let data=null;const go=()=>{if(!$('#slv'))return;(data??=Promise.all([S.feed(),S.investors().catch(()=>null)])).then(([F,I])=>fill(F,I)).catch(()=>{data=null;const e=$('#slv-s');if(e)e.textContent=L('לא הצלחנו לבדוק כרגע. נסה שוב מאוחר יותר.','We could not check just now. Try again later.')})};
const fr=ext.framed;ext.framed=v=>{fr?.(v);touch();if(v==='home')go()};
S.since={news};
})();
