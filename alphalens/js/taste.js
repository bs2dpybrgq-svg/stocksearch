// What this visitor tends to look at: the companies they opened or searched for, their lists, their portfolio and the interests they chose. It decides the companies under the search on the home page, and the order inside a group of search results that match the typed words equally well.
// It is worked out in the browser, from what is already kept there (and in the visitor's own account). Nothing is sent anywhere.
(() => {
const S=window.SS;if(!S)return;
const {L,$,esc,store,by,DB,sec,usd,ext}=S,KEY='ts';
/* [ticker, how much, day]: the newest first, and at most 40 */
const seen=()=>store.get(KEY,[]).filter(x=>Array.isArray(x)&&by(x[0]));
const add=(t,w)=>{if(ext.touring||!by(t))return;const A=seen(),old=A.find(x=>x[0]===t);store.set(KEY,[[t,Math.min(6,(old?.[1]||0)*.9+w),new Date().toISOString().slice(0,10)],...A.filter(x=>x[0]!==t)].slice(0,40))};
ext.saw=t=>add(t,1);
/* a company chosen from the search says more than one opened from a list */
document.addEventListener('click',e=>{const a=e.target.closest?.('#hits a');if(a)add(a.hash.slice(1),1.5)},true);
const size=s=>Math.min(1,Math.max(0,(Math.log10(Math.max(1,s.T.rev))-1)/5));
/* the closeness of two companies, 0 to 1: the industry code of the SEC, then the size */
const like=(a,b)=>{if(a===b)return 1;const x=a.sic||'',y=b.sic||'',k=x&&x===y?.9:x&&x.slice(0,3)===y.slice(0,3)?.62:x&&x.slice(0,2)===y.slice(0,2)?.36:a.sec===b.sec?.2:0;return k&&k*(.55+.45*Math.exp(-Math.abs(Math.log(a.T.rev/b.T.rev))/3))};
let memo='',T=new Map,own=new Set,any=false;
const learn=()=>{const pr=store.get('pr',null)||{},A=seen(),rec=store.get('rec',[]),wl=store.get('wl',[]).flatMap(l=>l.t||[]),has=S.holds?.()||[],key=JSON.stringify([A,rec,wl,has,pr.s,pr.g]);if(key===memo)return;memo=key;
 const W=new Map,put=(t,w)=>{const s=by(t);if(s)W.set(s,(W.get(s)||0)+w)};A.forEach(([t,n],i)=>put(t,n*.94**i));rec.forEach((t,i)=>put(t,.6-.08*i));wl.forEach(t=>put(t,1.1));has.forEach(t=>put(t,1.4));
 own=new Set([...W.keys()].map(s=>s.t));const secs=[].concat(pr.s||[]).filter(Boolean),want=[].concat(pr.g||[]),seeds=[...W].sort((a,b)=>b[1]-a[1]).slice(0,24);any=seeds.length>0||secs.length>0;
 T=new Map;if(!any)return;let hi=0;const cut=(v,m)=>v==null||!isFinite(v)?0:Math.min(1,Math.max(0,v/m));
 for(const s of DB){let v=0;for(const[x,w]of seeds)v+=w*like(x,s);if(secs.includes(s.sec))v+=1.6;if(v)v*=1+(want.includes('growth')?.25*cut(s.gy,.4):0)+(want.includes('profit')?.25*cut(s.nm,.35):0)+(want.includes('cash')?.25*cut(s.fm,.35):0)+(want.includes('size')?.25*size(s):0);if(v){T.set(s.t,v);if(v>hi)hi=v}}
 for(const[t,v]of T)T.set(t,v/hi)};
/* 0 to 1: how close a company is to what this visitor looks at */
ext.taste=s=>{learn();return T.get(s.t)||0};
ext.order=s=>size(s)+.4*ext.taste(s);
const KNOWN=['AAPL','NVDA','MSFT','AMZN','GOOGL','TSLA','META','COST'];
/* the companies to offer: not the ones already opened, and no more than two of one industry */
const picks=n=>{learn();if(!any)return KNOWN.map(by).filter(Boolean).slice(0,n);const N={},O=[];for(const s of [...DB].filter(s=>T.get(s.t)&&!own.has(s.t)).sort((a,b)=>T.get(b.t)+.45*size(b)-T.get(a.t)-.45*size(a))){const k=s.sic||s.sec;if((N[k]=(N[k]||0)+1)>2)continue;O.push(s);if(O.length===n)break}return O};
ext.picks=picks;
const chip=s=>`<a href="#${s.t}" title="${esc(s.n)}">${S.logo(s.t,s.n)}<span dir="ltr" translate="no">${s.t}</span></a>`;
/* under the search on the home page */
ext.under=()=>{learn();return `<span class="rec-l">${any?L('לפי מה שמעניין אותך','Picked for you'):L('מחפשים הרבה','Often looked up')}</span>${picks(6).map(chip).join('')}`};
const redo=()=>{const e=$('#hpk');if(e&&!$('#q')?.value)e.innerHTML=ext.under()};
addEventListener('ss-mine',redo);
/* an empty search box that is pressed offers what was opened last, and companies like it */
ext.empty=()=>{learn();const row=s=>`<a href="#${s.t}">${S.logo(s.t,s.n)}<b dir="ltr" translate="no">${s.t}</b><span translate="no">${esc(s.n)}</span><small>${usd(s.T.rev)}</small></a>`,R=store.get('rec',[]).map(by).filter(Boolean).slice(0,3);return `${R.length?`<p class="hits-h">${L('פתחת לאחרונה','Opened lately')}</p>${R.map(row).join('')}`:''}<p class="hits-h">${any?L('דומות למה שחיפשת','Like the ones you look at'):L('מחפשים הרבה','Often looked up')}</p>${picks(R.length?4:6).map(row).join('')}`};
})();
