// Valuation: what one share may be worth. Two methods: the cash the company may produce (DCF), and its future earnings with a multiple (P/E). The price window opens first, and then the answer is there at once.
// The page holds one answer, the share price, and the few figures of each method that matter most. The P/E method has three cases, each with a multiple, a price and a yearly return of its own; the one that was touched last is drawn. The other figures are closed under "More numbers". The discount rate of the DCF is not asked for: it is the industry's, and the text under the page says which. LIMIT holds how far a typed figure may go: wide enough for the most extreme company, and no further than a figure can still mean something.
// The figures start by one rule for every company and without looking at the share price, so the result is not bent towards the market: what analysts forecast for the company's industry and the discount rate of that industry (ind.json, made once a year by tools/industries.py), joined with the company's own pace. Without that file, only the company's own reports.
// The drawing is in js/worth.js, the styles in css/value.css.
(() => {
const S=window.SS;if(!S)return;
const {L,$,$$,esc,store,B,NA,usd,px,pc,price,P,cl,ext}=S;
const med=A=>{A=A.filter(x=>x!=null&&isFinite(x)).sort((a,b)=>a-b);const n=A.length;return n?(A[n-1>>1]+A[n>>1])/2:null},r1=v=>Math.round(v*10)/10,half=v=>Math.round(v*2)/2;

/* ---------- where each assumption starts ---------- */
const memo=new WeakMap;
const OWN=s=>{if(memo.has(s))return memo.get(s);const T=s.T,rev=T.rev,why={},ok=v=>v!=null&&isFinite(v);
 /* growth: the last year, three years and the latest quarter against a year before, drawn a fifth of the way to 4%. The larger the company, the lower the ceiling */
 const G=[[.4,s.gy],[.35,s.g3],[.25,s.gq]].filter(x=>ok(x[1])).map(([w,v])=>[w,cl(v,-.15,.6)]),past=G.length?G.reduce((a,[w,v])=>a+w*v,0)/G.reduce((a,[w])=>a+w,0):.03,g=half(cl(.8*past+.008,.01,cl(.3-.04*Math.log10(Math.max(rev,1)/1000),.16,.34))*100);
 /* cash: the middle year of the last five and the last 12 months, as a share of revenue. A year of unusually heavy investment, or an unusually good one, does not decide it */
 const M=s.fcf.slice(-5).map((f,i,A)=>{const R=s.rev.slice(-A.length)[i];return f==null||!R?null:f/R});if(s.f!=null)M.push(s.f/rev);const fm=med(M),tax=T.op==null?null:T.op*.79;let f0=fm==null?null:fm*rev;why.f0='mid';
 if(f0!=null&&tax!=null&&tax>0){if(f0<.7*tax){f0=.7*tax;why.f0='inv'}else if(f0>1.25*tax){f0=(f0+1.25*tax)/2;why.f0='hi'}}
 if(!(f0>0)){f0=s.f>0?s.f:null;why.f0=f0?'mid':'none'}if(s.sec==='finance'){f0=null;why.f0='bank'}
 /* net debt: when a company reports its cash and no debt at all, the debt is taken as nothing, and the page says so */
 let nd=s.net;if(nd==null&&s.liq!=null&&s.debt==null){nd=-s.liq;why.nd=1}
 /* the discount rate: 8.5%, lower for large and steady companies, higher for small ones and those that lost money lately */
 const N=s.ni.filter(ok).slice(-5),steady=N.length>3&&N.every(x=>x>0)&&s.rev.slice(-5).every((x,i,A)=>!i||x/A[i-1]>.95);let w=8.5-(rev>1e4?.5:0)-(rev>5e4?.5:0)-(steady?.5:0)+(rev<2e3?.5:0)+(rev<300?.5:0)+(N.some(x=>x<0)?.5:0);
 const y=10,tg=3,ge=half(g+(tg-g)*.2);
 /* margin: the last 12 months, unless the net profit was above the operating profit, which is usually a one-time gain */
 let m=s.nm*100;why.m='now';if(s.om!=null&&s.nm>s.om&&s.sec!=='finance'){m=s.om*82;why.m='one'}if(m<=0){const z=med(s.ni.slice(-5).map((v,i,A)=>v/s.rev.slice(-A.length)[i]*100));m=z>0?z:5;why.m=z>0?'mid':'none'}m=r1(cl(m,.5,90));
 /* the multiple at the end: higher for a company that grows faster and keeps more of its sales */
 const pm=Math.round(s.sec==='finance'?cl(11+.3*g,9,16):cl(14+.65*ge+.15*Math.min(m,40),10,38));
 const o={g,y,w,tg,f0:f0==null?null:+f0.toPrecision(3),nd:nd==null?null:+(+nd).toPrecision(4),sh:s.shr||null,sc:cl(r1((s.shc||0)*100),-4,4),ge,rv:rev,m,ye:5,pb:Math.max(3,Math.round(pm*.7)),pm,pu:Math.round(pm*1.4),why};memo.set(s,o);return o};
/* the industry: [name in English, in Hebrew, growth a year, cost of capital, price to earnings, companies]. A company that is not in the list takes the one most common in its sector */
let IN=null,ready=false,asking=null;const indOf=s=>{const r=IN.i[IN.t[s.t]??IN.s[s.sec]];return{en:r[0],he:r[1],g:r[2],w:r[3],pe:r[4]}},memoA=new WeakMap;
/* wait: with the prices too, and never longer than two seconds and a half */
ext.ind=wait=>{asking??=fetch(S.BASE+'ind.json').then(r=>r.ok?r.json():null).then(j=>{if(j?.i&&j.t)IN=j}).catch(()=>{});return wait?Promise.race([Promise.all([asking,S.iexOn()]),new Promise(r=>setTimeout(r,2500))]).then(()=>{ready=true}):asking};
/* Ratios uses the same assumptions for its forward multiple, so the industries are read on every company page */
const early=()=>{if(IN||!$('#side'))return;ext.ind().then(()=>{if(IN&&$('#side [aria-current]')?.dataset.i==='ratios')S.route()})};addEventListener('ss-page',early);document.addEventListener('DOMContentLoaded',early);
const AN=s=>{if(memoA.has(s))return memoA.get(s);const o=OWN(s),i=indOf(s),why={...o.why},cap=cl(22-5*Math.log10(Math.max(s.T.rev,1)/1000),8,20);
 /* the averages count every company alike, and small companies grow faster than large ones, so the forecast is held to a pace that a company of this size can keep, and then meets the company's own pace halfway */
 let ge=o.ge;if(i.g!=null){ge=half((cl(i.g,1,cap)+cl(o.ge,1,cap+4))/2);why.g=i.g>cap?'cap':'an';why.cap=r1(cap)}const w=i.w==null?o.w:r1(cl(i.w,7,11));if(i.w!=null)why.w=i.w<7?'lo':'an';let pm=o.pm;if(i.pe!=null){pm=Math.round((cl(i.pe,8,40)+o.pm)/2);why.p='an'}
 const a={...o,ge,g:half((ge-.2*o.tg)/.8),w,pm,pb:Math.max(3,Math.round(pm*.7)),pu:Math.round(pm*1.4),why};memoA.set(s,a);return a};
const START=s=>IN?AN(s):OWN(s);
ext.defs=START;
const KEYS=['g','y','tg','f0','nd','sh','sc','ge','rv','m','ye','pb','pm','pu'];
/* a typed figure stays inside these. Money is in millions of dollars, shares in millions */
const LIMIT={g:[-95,1000],ge:[-95,1000],y:[1,60],ye:[1,60],tg:[-50,60],sc:[-60,200],m:[-500,100],pb:[.1,3000],pm:[.1,3000],pu:[.1,3000],f0:[-1e7,1e7],nd:[-1e7,1e7],rv:[.01,1e8],sh:[.001,1e7]};
const ends=m=>m<8?[r1(m*.7),r1(m*1.4)]:[Math.round(m*.7),Math.round(m*1.4)],mineOf=s=>store.get('as_'+s.t,{})||{};
const with_=(d,u)=>{const o={...d};for(const i of KEYS)if(u[i]!=null&&isFinite(u[i]))o[i]=cl(+u[i],...LIMIT[i]);o.y=Math.round(o.y);o.ye=Math.round(o.ye);
 /* the low and the high multiple follow the middle one until they are typed */
 if(u.pm!=null){const [lo,hi]=ends(o.pm);if(u.pb==null)o.pb=lo;if(u.pu==null)o.pu=hi}return o};ext.asm=s=>with_(START(s),mineOf(s));
const keep=(s,i,v)=>{const u=mineOf(s);if(v==null)delete u[i];else u[i]=v;store.set('as_'+s.t,u)};

/* ---------- the two calculations ---------- */
/* growth in each year ahead: it moves in equal steps from the first year to the pace after the period */
const pace=a=>Array.from({length:a.y},(_,i)=>a.g+(a.tg-a.g)*i/a.y);
const flow=a=>{let f=a.f0;return pace(a).map(x=>f*=1+x/100)};
const dcf=a=>{if(a.f0==null||a.nd==null||!a.sh)return{no:a.sh?'cash':'sh'};if(a.w<=a.tg)return{no:'rate'};const w=a.w/100,t=a.tg/100,F=flow(a),tv=F.at(-1)*(1+t)/(w-t),at=n=>{let v=0;for(let i=n;i<a.y;i++)v+=F[i]/(1+w)**(i-n+1);return{near:v,far:tv/(1+w)**(a.y-n)}},one=n=>{const x=at(n);return(x.near+x.far-a.nd)/(a.sh*(1+a.sc/100)**n)},x=at(0);return{v:one(0),F,near:x.near,far:x.far,by:Array.from({length:a.y+1},(_,n)=>one(n))}};
const eps=a=>{if(!a.sh)return null;const R=[];for(let i=1;i<=a.ye;i++){const r=a.rv*(1+a.ge/100)**i,n=r*a.m/100,h=a.sh*(1+a.sc/100)**i;R.push({i,r,n,h,e:n/h})}return R};
S.fut=(s,a)=>{const R=eps(a);return R&&{R,y1:R[0].e,end:R.at(-1)}};S.dcf=dcf;S.asm=ext.asm;S.defs=START;

/* ---------- typing a figure ---------- */
const MINUS=/[\u2212\u2013]/g,trim=(v,d)=>String(+v.toFixed(d));
/* 98.9B, 1.2T, 540M. Without a letter: millions, as in the reports */
const big=v=>{const a=Math.abs(v),q=(x,u)=>trim(v/x,a/x>=100?1:a/x>=10?2:3)+u;return a>=1e6?q(1e6,'T'):a>=1e3?q(1e3,'B'):a>=1||!a?q(1,'M'):q(1e-3,'K')};
const shown=(i,v)=>v==null?'':/^(f0|nd|rv|sh)$/.test(i)?big(v):trim(v,/^(y|ye)$/.test(i)?0:/^p[bmu]$/.test(i)?1:2);
const read=(i,t)=>{t=t.trim().replace(MINUS,'-').replace(/[$%×x\s\u200e\u200f]/gi,'').replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.');const m=t.match(/^([+-]?(?:\d+\.?\d*|\.\d+))([kmbt]?)$/i);if(!m)return null;let v=+m[1];const u=m[2].toLowerCase();if(/^(f0|nd|rv|sh)$/.test(i))v*={k:1e-3,m:1,b:1e3,t:1e6,'':1}[u];else if(u)return null;const [a,b]=LIMIT[i];return v<a||v>b?{bad:1,a,b}:/^(y|ye)$/.test(i)?Math.round(v):v};
/* the slider: fine steps where most figures are, large ones towards the ends. to: 0..1 to a figure, from: back */
const sym=(lo,hi,q)=>({to:u=>u<.4?-lo*-1*((.4-u)/.4)**q:hi*((u-.4)/.6)**q,from:v=>v<0?.4-.4*(v/lo)**(1/q):.4+.6*(v/hi)**(1/q)}),lin=(lo,hi)=>({to:u=>lo+(hi-lo)*u,from:v=>(v-lo)/(hi-lo)}),pw=(lo,hi,q)=>({to:u=>lo+(hi-lo)*u**q,from:v=>((v-lo)/(hi-lo))**(1/q)}),lg=(lo,hi)=>({to:u=>lo*(hi/lo)**u,from:v=>Math.log(v/lo)/Math.log(hi/lo)});
const step=(v,q)=>Math.round(v/q)*q,PE=v=>v<20?step(v,.5):v<100?step(v,1):v<500?step(v,5):step(v,25),GR=v=>Math.abs(v)<30?step(v,.5):Math.abs(v)<100?step(v,1):step(v,5);
const MAP=(s,d)=>{const m=d.f0>0?d.f0:Math.max(1,Math.abs(s.T.rev)*.1),D=Math.max(1,Math.abs(d.nd||0),s.T.rev*.1),cash=(x,z)=>({...x,r:v=>+v.toPrecision(3)});return{
 g:{...sym(-60,300,1.9),r:GR},ge:{...sym(-60,300,1.9),r:GR},y:{...lin(1,40),r:Math.round},ye:{...lin(1,30),r:Math.round},tg:{...lin(-5,12),r:v=>step(v,.25)},sc:{...sym(-30,60,1.9),r:v=>step(v,.1)},m:{...lin(-40,90),r:v=>step(v,.5)},pb:{...lg(1,3000),r:PE},pm:{...lg(1,3000),r:PE},pu:{...lg(1,3000),r:PE},
 f0:cash(sym(-2*m,8*m,1.75)),nd:cash(sym(-6*D,8*D,1.9)),rv:cash(pw(0.01,s.T.rev*6,1.75)),sh:cash(pw(.001,(s.shr||1)*4,1.4))}};
const UNIT={g:'%',ge:'%',tg:'%',sc:'%',m:'%',pb:'×',pm:'×',pu:'×'};
/* what each figure is called and what to type in it, in words that need no background */
const CASES=['pb','pm','pu'],CASE=()=>({pb:L('פסימי','Pessimistic'),pm:L('בסיס','Base'),pu:L('אופטימי','Optimistic')});
const FIELD=()=>({g:[L('צמיחת המזומן','Cash growth'),L('בשנה הקרובה. אחר כך הקצב יורד.','In the coming year. Then it slows.')],y:[L('שנים קדימה','Years ahead'),L('כמה שנים לחשב.','How many years to count.')],
 ge:[L('צמיחת ההכנסות','Revenue growth'),L('בכמה המכירות יגדלו בכל שנה.','How much sales grow every year.')],ye:[L('שנים קדימה','Years ahead'),L('כמה שנים לחשב.','How many years to count.')],...Object.fromEntries(CASES.map(i=>[i,[L('מכפיל','P/E'),'']])),
 f0:[L('תזרים חופשי בשנה','Free cash flow a year'),L('המזומן שנשאר אחרי כל ההוצאות וההשקעות.','The cash left after all costs and investment.')],tg:[L('צמיחה אחרי כן, לתמיד','Growth after that, for good'),L('הקצב הקבוע אחרי השנים האלה.','The steady pace after those years.')],nd:[L('חוב נטו','Net debt'),L('החוב פחות המזומן. מינוס: יש יותר מזומן.','Debt less cash. Minus: more cash than debt.')],
 rv:[L('הכנסות בשנה','Revenue a year'),L('כמה החברה מכרה ב־12 החודשים האחרונים.','What it sold in the last 12 months.')],m:[L('שולי רווח נקי','Net margin'),L('כמה נשאר כרווח מכל 100 דולר של מכירות.','What stays as profit of every $100 of sales.')],sh:[L('מספר מניות','Shares'),L('בין כמה מניות הסכום מתחלק.','How many shares the sum is divided by.')],sc:[L('שינוי שנתי במספר המניות','Yearly change in shares'),L('מינוס: רכישה עצמית. פלוס: הנפקה.','Minus: buybacks. Plus: new shares.')]});
const SETS={dcf:[['g','y'],['f0','tg','nd','sh','sc']],eps:[['ge','ye'],['rv','m','sh','sc']]};

/* ---------- the page ---------- */
const way=s=>{const v=store.get('vm',null);return v==='eps'||v==='dcf'?v:START(s).f0==null&&START(s).m>0?'eps':'dcf'};
const bare=h=>String(h).replace(/<[^>]+>/g,''),PANEL=q=>$('#panel '+q),ALL=q=>$$('#panel '+q),IND=/^(f0|nd|rv|sh)$/;
const edited=s=>Object.keys(mineOf(s)).some(i=>KEYS.includes(i));
const field=(i,a,F,main)=>`<div class="vx-f"><label for="vf-${i}">${F[i][0]}</label><span class="vx-vt" dir="ltr">${/^(f0|nd|rv)$/.test(i)?'<u>$</u>':''}<input id="vf-${i}" type="text" inputmode="${/^(y|ye|p[bmu])$/.test(i)?'decimal':'text'}" autocomplete="off" spellcheck="false" placeholder="?" data-n="${i}" value="${shown(i,a[i])}" ${F[i][1]?`aria-describedby="vh-${i}"`:`aria-label="${F[i][0]}, ${CASE()[i]}"`}>${UNIT[i]?`<u>${UNIT[i]}</u>`:''}</span>${main?`<input type="range" class="vx-r" dir="ltr" min="0" max="1000" data-r="${i}" aria-label="${F[i][0]}${CASE()[i]?`, ${CASE()[i]}`:''}">`:''}${F[i][1]?`<small id="vh-${i}">${F[i][1]}</small>`:''}</div>`;
/* one case: its price and yearly return, which can be pressed to draw it, and the multiple they come from */
const card=(i,a,F)=>`<div class="vx-tc" data-c="${i}"><button type="button" class="vx-tb" data-p="${i}" aria-pressed="${i===pick}"><span>${CASE()[i]}</span><b dir="ltr"></b><em></em></button>${field(i,a,F,1)}</div>`;
const yearly=(v,p,n)=>v>0&&p?(v/p)**(1/n)-1:null;let pick='pm';
const gap=(v,p)=>v<=0?L('לפי המספרים האלה החוב גדול משווי העסק.','On these numbers the debt is larger than the business is worth.'):Math.abs(v/p-1)<.005?L('כמו מחיר המניה','The same as the share price'):`<b>${v<p?pc(1-v/p):v/p>=10?B((v/p).toFixed(0)+'×'):pc(v/p-1)}</b> ${v<p?L('מתחת למחיר המניה','below the share price'):v/p>=10?L('ממחיר המניה','the share price'):L('מעל מחיר המניה','above the share price')}`;
const NOT={cash:()=>L('חסרים תזרים חופשי וחוב נטו. כתוב אותם למטה, תחת "עוד מספרים".','Free cash flow and net debt are missing. Type them below, under “More numbers”.'),sh:()=>L('חסר מספר המניות. כתוב אותו למטה, תחת "עוד מספרים".','The share count is missing. Type it below, under “More numbers”.'),rate:a=>L(`הצמיחה לתמיד צריכה להיות נמוכה מ־${a.w}%. שנה אותה למטה, תחת "עוד מספרים".`,`The growth for good has to be below ${a.w}%. Change it below, under “More numbers”.`),eps:()=>L('חסרים הכנסות או מספר מניות. כתוב אותם למטה, תחת "עוד מספרים".','Revenue or the share count is missing. Type them below, under “More numbers”.')};
const title=(a,m)=>m==='dcf'?L('מניה אחת שווה היום בערך','One share is worth about'):L(`מחיר אפשרי בעוד ${a.ye} שנים, ${{pb:'בתרחיש הפסימי',pm:'בתרחיש הבסיס',pu:'בתרחיש האופטימי'}[pick]}`,`Possible price in ${a.ye} years, ${CASE()[pick].toLowerCase()} case`);
/* the layers of the drawing: a year of cash each, with all the later years as one block, or a year of profit each */
const layers=(a,m,X)=>{if(m==='dcf'){const A=X.F.map((f,i)=>Math.max(0,f)/(1+a.w/100)**(i+1)),far=Math.max(0,X.far),t=A.reduce((x,y)=>x+y,far)||1;return[...A.map(v=>({q:v/t})),{q:far/t,far:1}]}
 const n=Math.min(a[pick],MANY);return Array.from({length:Math.ceil(n)},(_,i)=>({q:Math.min(1,n-i)/n}))},MANY=40;
const says=(a,m)=>m==='dcf'?L(`כל שכבה היא המזומן של שנה אחת. הגוש הבהיר הוא כל השנים שאחרי ${a.y} השנים האלה.`,`Each layer is one year’s cash. The pale block is every year after those ${a.y}.`):a[pick]<=MANY?L('כל שכבה היא הרווח של שנה אחת.','Each layer is one year’s profit.'):L('הערימה היא הרווח למניה כפול המכפיל.','The stack is the profit per share times the P/E.');
let on=null,last='';const played=new Set,quit=()=>{on?.scene?.stop();on=null};
addEventListener('ss-page',()=>{if(on&&!on.box.isConnected)quit()});
/* everything that follows from the figures. A field that is being typed in is never replaced */
const show=(s,first)=>{const a=ext.asm(s),m=way(s),p=price(s),v=PANEL('.vx-va-v');if(!v||!on)return;const X=m==='dcf'?dcf(a):null,R=m==='eps'?eps(a):null,no=X?X.no:R?null:'eps',val=no?null:X?X.v:R.at(-1).e*a[pick];
 PANEL('.vx').classList.toggle('none',!!no);const n=PANEL('#vno');n.hidden=!no;n.textContent=no?NOT[no](a):'';if(no)PANEL('#vmo').open=true;PANEL('.vx-va-l').textContent=title(a,m);PANEL('.vx-cap').textContent=no?'':says(a,m);
 const y=m==='eps'?yearly(val,p,a.ye):null;PANEL('.vx-va-g').innerHTML=no?'':!p?L('הוסף את מחיר המניה כדי להשוות','Add the share price to compare'):m==='dcf'?gap(val,p):y==null?L('אין רווח לפי המספרים האלה','No profit on these numbers'):`<b>${pc(y,1)}</b> ${L('בשנה בממוצע','a year on average')}`;PANEL('.vx-va-s').textContent=no?'':bare(px(val));
 v.style.setProperty('--l',Math.max(6,no?1:bare(px(val)).length));const none=!!no&&!p;PANEL('.vx-tw').hidden=none;
 if(on.scene&&!none)on.scene.set({v:val||0,price:p||0,layers:no?[]:layers(a,m,X),words:[L('המחיר','price'),m==='dcf'?L('השווי','value'):L(CASE()[pick],{pb:'low',pm:'base',pu:'high'}[pick])],label:no?L('מחיר המניה','The share price'):L(`${title(a,m)}: ${bare(px(val))}${p?`, לעומת מחיר של ${bare(px(p))}`:''}.`,`${title(a,m)}: ${bare(px(val))}${p?`, against a price of ${bare(px(p))}`:''}.`)},first&&!no);
 if(no)v.textContent='\u2013';else if(!on.scene)v.textContent=bare(px(val));
 /* the three cases side by side */
 ALL('.vx-tc').forEach(e=>{const i=e.dataset.c,x=no?null:R.at(-1).e*a[i],r=yearly(x,p,a.ye),b=$('.vx-tb',e);b.setAttribute('aria-pressed',i===pick);$('b',b).textContent=no?'\u2013':bare(px(x));$('b',b).style.setProperty('--l',Math.max(6,$('b',b).textContent.length));const g=$('em',b);g.classList.toggle('dn',r!=null&&r<0);g.innerHTML=no?'':r!=null?`<i>${pc(r,1)}</i> ${L('בשנה בממוצע','a year on average')}`:p?L('אין רווח','No profit'):L('חסר מחיר מניה','No share price yet')});
 const od=PANEL('#vod');if(od){const w=a.pb>a.pm?L('המכפיל הפסימי גבוה מהבסיס.','The pessimistic P/E is above the base.'):a.pu<a.pm?L('המכפיל האופטימי נמוך מהבסיס.','The optimistic P/E is below the base.'):'';od.hidden=!w;od.textContent=w}
 PANEL('#vrs').hidden=!edited(s);const M=MAP(s,START(s));
 ALL('[data-n]').forEach(e=>{if(e!==document.activeElement)e.value=shown(e.dataset.n,a[e.dataset.n])});ALL('[data-r]').forEach(e=>{const i=e.dataset.r,u=cl(M[i].from(a[i])||0,0,1);if(on.held!==e)e.value=Math.round(u*1000);e.style.setProperty('--p',e.value/10+'%');e.setAttribute('aria-valuetext',shown(i,a[i])+(UNIT[i]||''))})};
const err=t=>{const e=PANEL('.vx-e');if(e){e.hidden=!t;e.textContent=t||''}};
const from=(s,m,a)=>{const i=IN&&indOf(s),t=S.tvSym(s),h=/^[A-Za-z0-9]/.test(s.n)?'־':'';return `${L('זה חישוב לפי המספרים שכאן, ולא המלצה או מחיר יעד.','This is a calculation from the numbers here, not a recommendation or a price target.')}${m==='dcf'?` ${L(`כסף שיגיע בעתיד שווה פחות היום, ולכן הוא מופחת ב־${a.w}% לשנה${a.why.w?', לפי עלות ההון הממוצעת בענף':''}.`,`Money that arrives later is worth less today, so it is discounted by ${a.w}% a year${a.why.w?', based on the average cost of capital in the industry':''}.`)}`:''}${i?` ${L(`הוא מתחיל מהקצב של החברה ומממוצע תחזיות האנליסטים לענף, ${i.he}, שמפרסם ${S.lnk('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/data.html','פרופ׳ אסוואת׳ דמודרן, אוניברסיטת ניו יורק')} (${S.dt(IN.d)}).`,`It starts from the company’s own pace and the average analyst forecast for its industry, ${i.en}, published by ${S.lnk('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/data.html','Professor Aswath Damodaran, New York University')} (${S.dt(IN.d)}).`)}`:''}${t?` ${S.lnk(`https://www.tradingview.com/symbols/${t.replace(':','-')}/forecast/`,L(`מחירי היעד של האנליסטים ל${h}${esc(s.n)}, באתר TradingView`,`Analysts’ price targets for ${esc(s.n)}, on TradingView`))}.`:''}`};
const page=s=>{const a=ext.asm(s),m=way(s),F=FIELD(),[A,Z]=SETS[m],p=price(s),opt=(k,n)=>`<button type="button" data-m="${k}" aria-pressed="${m===k}">${n}</button>`;
 return `<section class="vx"><div class="vx-vm" role="group" aria-label="${L('שיטת חישוב','Method')}">${opt('dcf',L('לפי המזומן (DCF)','From cash (DCF)'))}${opt('eps',L('לפי מכפיל רווח (P/E)','From earnings (P/E)'))}</div>
<div class="vx-va-m"><p class="vx-va-l"></p><p class="vx-va-v" dir="ltr" aria-hidden="true">\u2013</p><p class="vx-va-s sr" aria-live="polite"></p><p class="vx-va-g"></p><p id="vno" hidden></p></div>
<div class="vx-tw"><div class="vx-tw-d"></div><p class="vx-cap"></p></div>
${s.shr?`<div class="vx-pr"><label for="vpi">${L('מחיר המניה','The share price')}</label><span class="vx-vt" dir="ltr"><u>$</u><input id="vpi" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${p?p.toFixed(p<1?4:2):''}"></span><button type="button" class="lk vpl" id="vpl">${L('ראה את המחיר עכשיו','See the price now')}</button></div>`:''}
<div class="vx-in"><div class="vx-in-h"><h3 tabindex="-1">${L('שנה מספר, והשווי ישתנה','Change a number, and the value changes')}</h3><button type="button" class="lk" id="vrs" hidden>${L('חזרה למספרים ההתחלתיים','Back to the first numbers')}</button></div><p class="vx-e" role="alert" hidden></p>${m==='eps'?`<div class="vx-tr" role="group" aria-label="${L('שלושה תרחישים','Three cases')}">${CASES.map(i=>card(i,a,F)).join('')}</div><p class="vx-th"><span id="vod" hidden></span> ${L('המכפיל הוא מה שישלמו על כל דולר של רווח בסוף התקופה.','The P/E is what buyers pay for each dollar of profit at the end.')}</p>`:''}<div class="vx-fs two">${A.map(i=>field(i,a,F,1)).join('')}</div>
<details class="vd" id="vmo"><summary>${L('עוד מספרים','More numbers')}</summary><div class="vx-fs more">${Z.map(i=>field(i,a,F)).join('')}</div></details></div></section>
<p class="src vx-src">${s.shr?`<span class="vpn" id="vpn">${ext.money.note(s)}</span> `:''}${from(s,m,a)}</p>`};
P.valuation={k:s=>{const X=dcf(ext.asm(s));return[X.no?NA():px(X.v),L('שווי מחושב למניה','Calculated value per share')]},c:'cy',t:()=>L('הערכת שווי','Valuation'),
h:s=>ready?page(s):`<div class="v-wait" role="status">${L('מחשב…','Working it out…')}</div>`,
/* the price field changed, or a newer price arrived */
px:s=>{const i=$('#vpi');if(!i)return;const p=price(s);if(i!==document.activeElement)i.value=p?p.toFixed(p<1?4:2):'';$('#vpn').innerHTML=ext.money.note(s);show(s)},
on:s=>{quit();if(last!==s.t){last=s.t;pick='pm'}if(!ready){ext.ind(true).then(()=>{if($('#panel .v-wait'))S.openP(s,'valuation')});return}
 ext.money.fresh(s);const m=way(s),box=PANEL('.vx-tw-d');if(!box)return;const v=PANEL('.vx-va-v'),key=s.t+m,set=(i,x)=>{err();if(CASES.includes(i))pick=i;keep(s,i,x);show(s)};
 on={box,held:null,scene:ext.worth?.tower(box,{num:x=>{if(on&&!PANEL('.vx').classList.contains('none'))v.textContent=bare(px(x))}})};show(s,!played.has(key));played.add(key);
 $('#vrs').onclick=()=>{store.set('as_'+s.t,{});document.activeElement?.blur();err();show(s);PANEL('.vx-in h3').focus({preventScroll:true})};
 ALL('[data-m]').forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-pressed')==='true')return;store.set('vm',b.dataset.m);S.openP(s,'valuation');PANEL(`[data-m="${b.dataset.m}"]`).focus({preventScroll:true})});
 ALL('[data-p]').forEach(b=>b.onclick=()=>{if(pick===b.dataset.p)return;pick=b.dataset.p;show(s)});
 ALL('.vx-vt').forEach(e=>e.onpointerdown=x=>{const i=e.querySelector('input');if(x.target!==i){x.preventDefault();i.focus()}});
 ALL('[data-n]').forEach(e=>{const i=e.dataset.n;e.onfocus=()=>e.select();e.oninput=()=>{const v=read(i,e.value);if(v==null){err(/[^\d\s.,+$%×xkmbt\-\u2212\u2013]/i.test(e.value)?L('כתוב כאן מספר, למשל 12 או 3.5.','Type a number here, such as 12 or 3.5.'):'');return}if(v.bad){err(L(`אפשר מ־${shown(i,v.a)} עד ${shown(i,v.b)}.`,`From ${shown(i,v.a)} to ${shown(i,v.b)}.`));return}set(i,v)};e.onblur=()=>{err();e.value=shown(i,ext.asm(s)[i])};
  e.onkeydown=k=>{if(k.key==='Enter')e.blur();if(k.key!=='ArrowUp'&&k.key!=='ArrowDown'||IND.test(i))return;k.preventDefault();const v=cl(+((ext.asm(s)[i]??0)+(k.key==='ArrowUp'?1:-1)*(k.shiftKey?10:/^(tg|sc)$/.test(i)?.1:1)).toFixed(4),...LIMIT[i]);e.value=shown(i,v);e.oninput()}});
 /* the slider moves over steps that are fine where most figures are; a key always reaches the next figure */
 ALL('[data-r]').forEach(e=>{const i=e.dataset.r,M=MAP(s,START(s))[i],at=u=>cl(+(+M.r(M.to(u))).toFixed(4),...LIMIT[i]);e.oninput=()=>{on.held=e;set(i,at(e.value/1000))};e.onchange=()=>{on.held=null;show(s)};
  e.onkeydown=k=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:8,PageDown:-8}[k.key];if(!d)return;k.preventDefault();let n=ext.asm(s)[i],u=cl(M.from(n)||0,0,1);for(let j=0;j<Math.abs(d);j++){const was=n;for(let q=0;q<900&&n===was;q++){u=cl(u+Math.sign(d)/1500,0,1);n=at(u)}}set(i,n)}});
 const q=$('#vpi');if(q){let t=0;const save=()=>{clearTimeout(t);const v=+q.value.replace(/[$\s\u200e\u200f]/g,'').replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.');if(q.value.trim()&&!(v>0))return document.activeElement===q||P.valuation.px(s);if(v!==price(s))ext.money.save(s,v||0)};q.onfocus=()=>q.select();q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{if(q.isConnected)save()},500)};q.onkeydown=k=>{if(k.key==='Enter')q.blur()};q.onchange=save;$('#vpl').onclick=()=>S.askD(s,true);$('#vpn').onclick=k=>{if(k.target.closest('button'))ext.money.key(s)}}}};
})();
