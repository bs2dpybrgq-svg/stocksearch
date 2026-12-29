// The ways to the plans page: the sheet in the top bar, the band on the home page, the button on a company page and a line on pages about filings.
// People who already have Premium, or are on its list, do not see them (styles for .is-prem and .on-list). The plans page itself is in plans.js.
(() => {
const S=window.SS;if(!S||!S.prem)return;
const {L,esc,ic,usd,pcc,dt,B,by,bad,ext}=S;
const nm=s=>`<span translate="no">${esc(s.n)}</span>`;
const day=d=>new Date(d+'T12:00').toLocaleDateString(L('he-IL','en-US'),{day:'numeric',month:'long'}).replace(' ','\u00a0');
const go=(t,c='btn main')=>`<a class="${c}" href="#plans">${t}</a>`;

/* ---------- the top bar, on every page and every screen size ---------- */
ext.prem=v=>`<a class="pgo" href="#plans" ${v==='plans'?'aria-current="page"':''}>${L('פרימיום','Premium')}</a>`;

/* ---------- the home page: the latest real reports, as the emails Premium will send ---------- */
const recent=()=>{const at=x=>Date.parse(x.rep[1]),ok=x=>/^10-[QK]/.test(x.rep[0])&&x.qr.at(-1)>0&&!bad(x.gq),top=(R,d)=>{const last=Math.max(...R.map(at));return R.filter(x=>at(x)>last-d*864e5)};
 const own=(S.mineT?.()||[]).map(by).filter(ok).sort((a,b)=>at(b)-at(a)).slice(0,3);if(own.length===3&&Date.now()-at(own[0])<45*864e5)return own;
 return top(S.DB.filter(ok),14).sort((a,b)=>b.T.rev-a.T.rev).slice(0,3).sort((a,b)=>at(b)-at(a))};
const sheet=(s,i)=>`<article class="paper" style="--i:${i}"><header><span class="av">${ic('logo',20)}</span><p><b translate="no">StockSearch</b><span>${/K/.test(s.rep[0])?L(`${nm(s)} הגישה דוח שנתי`,`${nm(s)} filed its annual report`):L(`${nm(s)} הגישה דוח רבעוני`,`${nm(s)} filed its quarterly report`)}</span></p><i class="stamp">${B(s.rep[0])} ${L('הוגש','filed')}<br>${dt(s.rep[1])}</i></header>
 <div class="big"><p>${L('הכנסות ברבעון','Revenue in the quarter')}</p><p><b>${usd(s.qr.at(-1))}</b> <span>${pcc(s.gq)} ${L('מול אשתקד','on the year')}</span></p></div><dl class="pl"><div><dt>${L('רווח נקי','Net income')}</dt><dd>${usd(s.qn.at(-1))}</dd></div></dl></article>`;
ext.home=()=>{const R=recent();if(!R.length)return '';const s=R[0];
 return `<section class="pmb"><div class="wrap"><div class="pmb-t"><h2>${L(`${nm(s)} דיווחה ב־${day(s.rep[1])}. ראית את זה?`,`${nm(s)} reported on ${day(s.rep[1])}. Did you see it?`)}</h2>
 <p>${L('פרימיום ישלח לך מייל עם המספרים בכל פעם שחברה מהרשימה שלך מדווחת. כל מה שיש היום באתר נשאר חינם.','Premium will email you the figures each time a company on your list reports. Everything on the site today stays free.')}</p>
 ${go(L('לתוכנית פרימיום','See Premium'))}<p class="sm">${L(`המחיר המתוכנן הוא ${S.premMo} לחודש, ${S.premYear} לשנה בתשלום אחד. פרימיום עוד לא נמכר, וההצטרפות לרשימה בחינם.`,`The planned price is ${S.premMo}/month, paid once as ${S.premYear} a year. It is not on sale yet, and joining the list is free.`)}</p></div>
 <div class="pmp" data-in>${R.map(sheet).reverse().join('')}</div></div></section>`};

/* ---------- a company page: the plans page opens with this company picked ---------- */
ext.mail=s=>`<a class="btn sb1 pgm" href="#plans" data-for="${s.t}">${ic('bell',17)}${L('מייל כשהיא מדווחת','Email when it reports')}<span>${L('פרימיום','Premium')}</span></a>`;
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-for]');if(a)S.planFor=a.dataset.for});

/* ---------- one line where filings are the subject ---------- */
const line=(t,co)=>`<aside class="pmt"><p>${t}</p><a class="btn" href="#plans" ${co?`data-for="${co}"`:''}>${L('לתוכנית פרימיום','See Premium')}</a></aside>`;
for(const id of ['earnings','updates']){const h=S.P[id].h;S.P[id].h=s=>h(s)+line(L(`פרימיום ישלח לך את המספרים במייל כש־${nm(s)} תדווח.`,`Premium will email you the figures when ${nm(s)} reports.`),s.t)}
const T={
 mine:()=>{const M=(S.mineT?.()||[]).map(by),n=M.filter(s=>Date.now()-Date.parse(s.rep[1])<30*864e5).length;return n?L(`${n===1?'חברה אחת':`${n} חברות`} מתוך ${M.length} החברות שלך ${n===1?'דיווחה':'דיווחו'} ב־30 הימים האחרונים. פרימיום ישלח לך מייל בכל דיווח.`,`${n} of your ${M.length} ${M.length===1?'company':'companies'} reported in the last 30 days. Premium will email you each time.`):L('פרימיום ישלח לך מייל בכל פעם שחברה מהרשימה שלך מדווחת.','Premium will email you each time a company on your list reports.')},
 reports:()=>L('פרימיום ישלח לך מייל כשהחברות שלך יופיעו כאן.','Premium will email you when your own companies appear here.'),
 investors:()=>L('פרימיום ישלח לך מייל כשמשקיע שבחרת ידווח על שינוי בהחזקות.','Premium will email you when an investor you choose reports a change.')};
const fr=ext.framed;ext.framed=v=>{fr?.(v);if(T[v])document.querySelector('#main .page')?.insertAdjacentHTML('beforeend',line(T[v]()))};
S.premLine=line;
})();
