// The investment thesis of a company page: a see-through guide to writing one, and a check of what was written, shown in the site helper.
// The check follows fixed rules and the figures of this site. It is not AI: it can count, compare and look for words, but it does not understand an argument, and it says so.
(() => {
const S=window.SS;if(!S)return;
const {L,$,$$,esc,store,by,B,bad,usd,px,pc,pcc,price,DB,MET,ic,dlg,ext}=S;
const key=s=>'th_'+s.t,saved=s=>({x:'',p:[],...store.get(key(s),{})});

/* ---------- the guide ---------- */
/* id, name, what to write */
const PARTS=()=>[
 ['co',L('החברה','The company'),L('מה היא מוכרת, למי, ועל מה בדיוק משלמים לה? אם קשה להסביר בשני משפטים, כדאי לחזור למודל העסקי.','What does it sell, to whom, and what exactly do they pay for? If two sentences are not enough, go back to the business model.')],
 ['in',L('הענף והשוק','The industry and market'),L('כמה גדול השוק, באיזה קצב הוא גדל, ומי עוד מתחרה עליו?','How large is the market, how fast does it grow, and who else competes for it?')],
 ['mo',L('היתרון התחרותי','The competitive advantage'),L('מה מונע ממתחרה לעשות אותו דבר בזול יותר? חפש הוכחה במספרים, כמו שולי רווח שנשארים גבוהים לאורך שנים.','What stops a rival from doing the same for less? Look for proof in the figures, such as margins that stay high for years.')],
 ['mg',L('ההנהלה','The management'),L('מה עשתה עם הכסף עד היום: השקיעה בעסק, רכשה חברות, הקטינה חוב או החזירה לבעלי המניות? האם זה השתלם?','What has it done with the money so far: invested in the business, bought companies, cut debt or paid shareholders? Did it pay off?')],
 ['fi',L('הביצועים הכספיים','The financial results'),L('הכנסות, רווח, תזרים חופשי, תשואה על ההון וחוב. הסתכל על חמש שנים לפחות, לא על רבעון אחד.','Revenue, profit, free cash flow, return on equity and debt. Look at five years at least, not at one quarter.')],
 ['gr',L('מנועי הצמיחה','The growth drivers'),L('מאיפה תבוא הצמיחה: יותר לקוחות, מחיר גבוה יותר, מוצר חדש או שוק חדש? כתוב כמה כל מנוע יכול לתרום.','Where will growth come from: more customers, higher prices, a new product or a new market? Write how much each could add.')],
 ['ri',L('הסיכונים','The risks'),L('שלושה או ארבעה דברים שיכולים לפגוע בעסק עצמו, לא רק במחיר המניה.','Three or four things that could hurt the business itself, not only the share price.')],
 ['va',L('הערכת השווי','The valuation'),L('כמה החברה שווה לדעתך, על אילו הנחות זה נשען, ומה קורה לשווי אם הצמיחה נמוכה בחצי?','What is it worth in your view, which assumptions is that built on, and what happens if growth is half as fast?')],
 ['re',L('התשואה הצפויה','The expected return'),L('איזו תשואה שנתית אתה מצפה לקבל ב־5 עד 10 שנים, ומאיפה היא מגיעה: צמיחה, דיבידנד או שינוי במכפיל?','What yearly return do you expect over 5 to 10 years, and where does it come from: growth, dividends or a change in the multiple?')],
 ['di',L('מה יפריך את התזה','What would prove it wrong'),L('תנאים שאפשר למדוד, עם מספר ותאריך. לדוגמה: שולי הרווח התפעולי יורדים מתחת ל־20% במשך שנתיים.','Conditions you can measure, with a number and a date. For example: operating margin stays below 20% for two years.')],
 ['en',L('המסקנה','The conclusion'),L('למה להשקיע, עד איזה מחיר ולכמה זמן.','Why invest, up to what price, and for how long.')]];
const LAST=()=>[L('זו חברה איכותית כי…','This is a quality company because…'),L('היא צפויה לצמוח לאורך זמן כי…','It should keep growing over time because…'),L('המחיר הנוכחי מצדיק השקעה כי…','Today’s price justifies an investment because…')];
/* a see-through window over the page; the X stands at the top right in both languages */
const glass=(html,cls='')=>{dlg.className='glass '+cls;dlg.innerHTML=`<button type="button" class="x gx" id="dx" aria-label="${L('סגור','Close')}">${ic('x',22)}</button><div class="g-in">${html}</div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#dx').onclick=()=>dlg.close()};S.glass=glass;
/* a press outside the text closes it as well */
dlg.addEventListener('click',e=>{if(e.target===dlg&&dlg.classList.contains('glass'))dlg.close()});
const guide=s=>{glass(`<h2 id="dt">${L('איך כותבים תזת השקעה','How to write an investment thesis')}</h2>
<p class="g-l">${L('תזה טובה מסבירה למה לקנות, באיזה מחיר, ומה יגרום לך לשנות את דעתך. זו הצעה למבנה. אפשר לדלג על חלק שלא מתאים לחברה.','A good thesis says why to buy, at what price, and what would change your mind. This is a suggested structure. Skip a part that does not fit the company.')}</p>
<ol class="g-o">${PARTS().map(([,n,t])=>`<li><b>${n}</b><p>${t}</p></li>`).join('')}</ol>
<section class="g-s"><h3>${L('סיכום בשלושה משפטים','Sum it up in three sentences')}</h3><ul>${LAST().map(x=>`<li>${x}</li>`).join('')}</ul></section>
<div class="g-a"><button type="button" class="btn main" id="gadd">${L('הוסף את המבנה לתזה שלי','Add this structure to my thesis')}</button><button type="button" class="btn" id="gno">${L('אכתוב לבד','I will write my own')}</button></div>
<p class="src">${L('המבנה נוסף בסוף הטקסט, ומה שכבר כתבת נשאר. זה מדריך לכתיבה ולא ייעוץ השקעות.','The structure is added at the end, and what you have written stays. This is a writing guide, not investment advice.')}</p>`,'g-t');
 $('#gno').onclick=()=>dlg.close();
 $('#gadd').onclick=()=>{const t=$('#tx');dlg.close();if(!t)return;const add=PARTS().map(([,n],i)=>`${i+1}. ${n}:\n`).join('\n')+`\n${L('סיכום','Summary')}:\n${LAST().join('\n')}\n`;t.value=(t.value.trim()?t.value.trimEnd()+'\n\n':'')+add;t.dispatchEvent(new Event('input',{bubbles:true}));setTimeout(()=>{t.focus();const at=t.value.length-add.length+add.indexOf('\n')+1;t.setSelectionRange(at,at);t.scrollTop=0},30)}};

/* ---------- the check ---------- */
/* how each part is recognised when it has no heading of its own */
const HINT={
 co:/מוכר|מייצר|מספק|משווק|מוצר|שירות|לקוחות|\b(sells?|makes?|provides?|products?|services?|customers?)\b/i,
 in:/ענף|תעשיי|גודל השוק|השוק (ה|צומח|גדל|יגדל)|נתח שוק|מתחר|תחרות|\b(industry|market size|market share|competitors?|rivals?|competition)\b/i,
 mo:/יתרון|חפיר|מותג|פטנט|קשה לעבור|עלויות מעבר|אפקט הרשת|אפקט רשת|\b(moat|advantage|brand|patents?|switching costs?|network effects?)\b/i,
 mg:/הנהל|מנכ|מייסד|דירקטוריון|הקצאת הון|\b(ceo|management|founders?|capital allocation|board)\b/i,
 fi:/הכנסות|רווח|תזרים|שולי|תשואה על ההון|\b(revenue|profits?|margins?|cash flow|earnings|return on equity|roe)\b/i,
 gr:/צמיח|לצמוח|תצמח|יצמח|להתרחב|התרחבות|מנוע|\b(growth|grow|grows|growing|expand|expansion)\b/i,
 ri:/סיכון|סיכונים|עלול|איום|\b(risks?|threats?|could hurt|might hurt)\b/i,
 va:/שווי|מכפיל|היוון|\b(valuation|worth|intrinsic|fair value|multiple|dcf|p\/e)\b/i,
 re:/תשואה(?! על ההון)|\b(expected return|yearly return|annual return|return of \d)/i,
 di:/יפריך|תופרך|טעיתי|אשנה את דעתי|אמכור|\b(prove (me |it |this )?wrong|i am wrong|i would sell|i will sell|change my mind|disprove)\b/i,
 en:/מסקנה|לסיכום|בשורה התחתונה|לכן (אני|כדאי|המניה)|\b(conclusion|in short|to sum up|therefore)\b/i};
const HEAD={he:null};
const names=()=>HEAD.he||(HEAD.he=(()=>{const M=new Map;const add=(i,n)=>M.set(n.toLowerCase(),i);
 [['co','החברה','The company'],['in','הענף והשוק','The industry and market'],['mo','היתרון התחרותי','The competitive advantage'],['mg','ההנהלה','The management'],['fi','הביצועים הכספיים','The financial results'],['gr','מנועי הצמיחה','The growth drivers'],['ri','הסיכונים','The risks'],['va','הערכת השווי','The valuation'],['re','התשואה הצפויה','The expected return'],['di','מה יפריך את התזה','What would prove it wrong'],['en','המסקנה','The conclusion'],['zz','סיכום','Summary']].forEach(([i,h,e])=>{add(i,h);add(i,e);add(i,h.replace(/^ה/,''));add(i,e.replace(/^The /,''))});
 [['co','מודל עסקי','business'],['co','המודל העסקי','business model'],['in','שוק','market'],['in','הענף','industry'],['mo','יתרון תחרותי','moat'],['fi','ביצועים כספיים','financials'],['gr','צמיחה','growth'],['gr','מנועי צמיחה','drivers'],['ri','סיכון','risk'],['va','שווי','value'],['re','תשואה','return'],['di','תנאי יציאה','exit'],['en','לסיכום','in short']].forEach(([i,h,e])=>{add(i,h);add(i,e)});return M})());
/* the text by headings of the guide. Empty headings and unfinished closing sentences do not count as writing */
const parse=x=>{const sec={},free=[];let at=null;const had=new Set;
 for(const raw of x.split('\n')){let l=raw.trim();if(!l)continue;const m=l.match(/^(?:\d+[.)]\s*)?([^:]{2,40}):\s*(.*)$/),i=m&&names().get(m[1].trim().toLowerCase());if(i){at=i;had.add(i);l=m[2].trim();if(!l)continue}
  if(/(…|\.\.\.)$/.test(l)&&/(כי|because)\s*(…|\.\.\.)$/.test(l))continue;
  if(at)(sec[at]||(sec[at]=[])).push(l);else free.push(l)}
 const all=[...free,...Object.values(sec).flat()];return{sec,had,free:free.join('\n'),body:all.join('\n'),lines:all}};
const sentences=t=>t.split(/\n+|(?<=[.!?;])\s+/).map(x=>x.trim()).filter(x=>x.length>3);
const NUM='(-?\\d+(?:,\\d{3})*(?:\\.\\d+)?)',num=x=>+x.replace(/,/g,'');
const AHEAD=/(^|[\s,(])(אם|יהיו?|תהיה|צפוי|צפויה|צפויים|תצמח|יצמח|תגיע|יגיעו?|אני מצפה|תחזית|יעד|אמכור|לפחות|עד סוף|בעתיד|הערכה שלי|לדעתי שוו)|(^|[^\w])(if|will|would|should|expect|expected|forecast|target|could|by 20\d\d|at least|assume|assuming)([^\w]|$)/i;
const LONG=/ב(חמש|עשר|שלוש|ארבע|שבע)|עשור|\d+ (ה)?שנים|(five|ten|three|four|seven|\d+)[- ]years?|decade|over the last/i,QUAR=/רבעון|רבעוני|quarter/i;
/* the figures a sentence can be compared with: name, words, unit, values on the site */
const FACT=s=>{const T=s.T,p=price(s),last=a=>a?.[a.length-1],y=s.yr[s.yr.length-1].slice(0,4);return [
 {n:L('שולי רווח תפעולי','operating margin'),r:/שולי (?:ה)?רווח (?:ה)?תפעולי(?:ים)?|operating margins?/i,u:'%',v:[s.om]},
 {n:L('שולי תזרים חופשי','free cash flow margin'),r:/שולי (?:ה)?תזרים(?: (?:ה)?חופשי)?|(?:free )?cash flow margins?/i,u:'%',v:[s.fm]},
 {n:L('שולי רווח נקי','net margin'),r:/שולי (?:ה)?רווח(?: (?:ה)?נקי)?(?! ?(?:ה)?(?:תפעולי|גולמי))|net margins?|profit margins?/i,u:'%',v:[s.nm,last(s.rev)?last(s.ni)/last(s.rev):null]},
 {n:L('תשואה על ההון','return on equity'),r:/תשואה על (?:ה)?הון(?: (?:ה)?עצמי)?|return on equity|\broe\b/i,u:'%',w:.2,v:[s.eq>0?T.ni/s.eq:null]},
 {n:L('צמיחת הכנסות ברבעון','quarterly revenue growth'),q:1,r:/(?:צמיחת (?:ה)?(?:הכנסות|מכירות)|(?:ה)?(?:הכנסות|מכירות)[^.%]{0,18}(?:צמחו|גדלו|עלו|צומחות))|revenue (?:growth|grew|rose|increased)|sales (?:growth|grew|rose)/i,u:'%',v:[s.gq]},
 {n:L('צמיחת הכנסות שנתית','yearly revenue growth'),r:/(?:צמיחת (?:ה)?(?:הכנסות|מכירות)|(?:ה)?(?:הכנסות|מכירות)[^.%]{0,18}(?:צמחו|גדלו|עלו|צומחות)|צמיחה שנתית|צומחת ב)|revenue (?:growth|grew|rose|increased|grows)|sales (?:growth|grew|rose)|annual growth/i,u:'%',v:[s.gy,s.g3]},
 {n:L('חוב להון','debt to equity'),r:/חוב להון|debt[- ]to[- ]equity/i,u:'x',v:[s.de]},
 {n:L('מכפיל רווח','P/E'),r:/מכפיל(?: (?:ה)?רווח)?(?: (?:של|הוא|נוכחי))?(?! ?(?:מכירות|תזרים|הון|עתידי|הוגן))|\bp\/?e\b(?: ratio)?|earnings multiple/i,u:'x',v:[p&&s.eps>0?p/s.eps:null],no:/עתידי|הוגן|forward|fair/i},
 {n:L('הכנסות','revenue'),r:/(?:ה)?(?:הכנסות|מכירות)|\b(?:revenue|sales)\b/i,u:'$',v:[T.rev,last(s.rev)]},
 {n:L('רווח נקי','net income'),r:/(?:ה)?רווח (?:ה)?נקי|net (?:income|profit)/i,u:'$',v:[T.ni,last(s.ni)]},
 {n:L('תזרים חופשי','free cash flow'),r:/(?:ה)?תזרים (?:ה)?חופשי|free cash flow/i,u:'$',v:[s.f,last(s.fcf)]},
 {n:L('חוב','debt'),r:/(?:^|[\s,(])(?:ה|ב|ו)?חוב(?:ות)?(?! ?(?:להון|נטו))|\bdebt\b(?![- ]to)/i,u:'$',v:[s.debt]},
 {n:L('מזומן והשקעות קצרות','cash and short-term investments'),r:/(?:^|[\s,(])(?:ה|ב|ו)?מזומנ?(?:ן|ים)|\bcash\b(?! flow)/i,u:'$',v:[s.liq]},
 {n:L('רווח למניה','EPS'),r:/רווח למניה|\beps\b|earnings per share/i,u:'e',v:[s.eps]}].map(f=>({...f,y}))};
const UNIT={'%':new RegExp(NUM+'\\s?(?:%|אחוז|percent)','gi'),'x':new RegExp(NUM+'(?!\\s?(?:%|\\d|אחוז|מיליארד|מיליון|שנ|years?|B\\b|M\\b))','gi'),'$':new RegExp('\\$?\\s?'+NUM+'\\s?(טריליון|מיליארד|מיליון|trillion|billion|million|T\\b|B\\b|M\\b)','gi'),'e':new RegExp('\\$\\s?'+NUM,'gi')};
const SCALE={'טריליון':1e6,trillion:1e6,t:1e6,'מיליארד':1e3,billion:1e3,b:1e3,'מיליון':1,million:1,m:1};
const show=(f,v)=>f.u==='%'?pc(v):f.u==='$'?usd(v):f.u==='e'?px(v):B(v.toFixed(f.n===L('חוב להון','debt to equity')?2:1));
const clip=t=>`<q dir="auto">${esc(t.length>110?t.slice(0,107).trimEnd()+'…':t)}</q>`;
/* every number that stands beside a known figure. Forecasts, conditions and other years are left alone */
const numbers=(s,text)=>{const out=[];for(const t of sentences(text)){if(AHEAD.test(t))continue;const yr=t.match(/\b(19|20)\d\d\b/g),used=new Set;
  for(const f of FACT(s)){if(f.no?.test(t)||QUAR.test(t)!==!!f.q&&f.u!=='x')continue;if(yr&&yr.some(y=>y!==f.y))continue;if(/growth|צמיחת/.test(f.n)&&LONG.test(t))continue;
   const m=t.match(f.r);if(!m)continue;const a=m.index,z=a+m[0].length;let best=null;
   for(const u of t.matchAll(UNIT[f.u])){if(used.has(u.index))continue;const st=u.index,en=st+u[0].length,gap=st>=z?st-z:a>=en?(a-en)*1.6:0;if(gap>34||/\d$/.test(t.slice(0,st)))continue;/* another figure between the two owns the number */const mid=st>=z?t.slice(z,st):t.slice(en,a);if(/[,;](?!\d)|\bו?(הכנסות|רווח|חוב|מזומן|תזרים)\b|\b(and|with|but)\b/.test(mid)&&gap>8)continue;if(!best||gap<best.gap)best={gap,x:num(u[1])*(f.u==='$'?SCALE[u[2].toLowerCase()]:1),at:st}}
   if(!best)continue;const V=f.v.filter(v=>!bad(v)&&isFinite(v));if(!V.length)continue;used.add(best.at);
   let x=f.u==='%'?best.x/100:best.x;if(f.u==='%'&&/ירד|ירידה|fell|declin|drop/i.test(t)&&x>0&&/צמיח|growth/.test(f.n))x=-x;
   const tol=v=>f.u==='%'?Math.max(.015,Math.abs(v)*(f.w||.08)):Math.abs(v)*(f.u==='$'?.06:.08)+(f.u==='$'?0:.05),near=V.reduce((p,v)=>Math.abs(v-x)<Math.abs(p-x)?v:p),pre=t.slice(Math.max(0,best.at-14),best.at),up=/מעל|יותר מ|above|over|more than/i.test(pre),dn=/מתחת|פחות מ|below|under|less than/i.test(pre);
   const ok=up?V.some(v=>v>=x-tol(v)):dn?V.some(v=>v<=x+tol(v)):V.some(v=>Math.abs(v-x)<=tol(v));out.push({t,f,ok,near})}}return out};
const mid=(s,f)=>{const A=DB.filter(x=>x.sec===s.sec).map(f).filter(x=>!bad(x)).sort((a,b)=>a-b);return A.length<8?null:A[Math.floor(A.length/2)]};
/* statements in words that the figures can support or contradict. Returns [good or bad, text], or null */
const WORDS=s=>{const p=price(s),pe=p&&s.eps>0?p/s.eps:null,nmM=mid(s,x=>x.nm),R=s.rev.filter(x=>!bad(x)),M=typeof MOAT!=='undefined'?MOAT[s.t]:null,mo=M&&M.s.reduce((a,b)=>a+b,0);return [
 [/צומחת? (מהר|במהירות|בקצב גבוה)|צמיחה (מהירה|גבוהה|חזקה|מרשימה)|fast[- ]growing|(rapid|strong|high|fast) (revenue )?growth|grow(s|ing) (fast|quickly|rapidly)/i,()=>bad(s.gy)?null:s.gy<0?['x',L(`ההכנסות ירדו ב־${pc(-s.gy)} בשנה האחרונה.`,`Revenue fell ${pc(-s.gy)} last year.`)]:s.gy<.05?['x',L(`ההכנסות עלו רק ב־${pc(s.gy)} בשנה האחרונה.`,`Revenue rose only ${pc(s.gy)} last year.`)]:s.gy>=.1?['v',L(`ההכנסות עלו ב־${pc(s.gy)} בשנה האחרונה.`,`Revenue rose ${pc(s.gy)} last year.`)]:null],
 [/בלי חוב|ללא חוב|אין (לה |לחברה )?חוב(?!ות אבוד)|\b(no debt|debt[- ]free|without debt)\b/i,()=>bad(s.debt)?null:s.debt>0?['x',L(`לפי הדוחות יש לה חוב של ${usd(s.debt)}${s.net<0?`, אבל יש לה יותר מזומן מזה`:''}.`,`The reports show debt of ${usd(s.debt)}${s.net<0?', although it holds more cash than that':''}.`)]:['v',L('לא מופיע חוב בדוחות.','The reports show no debt.')]],
 [/יותר מזומן מחוב|מזומן נטו|net cash|more cash than debt/i,()=>bad(s.net)?null:s.net<0?['v',L(`המזומן גדול מהחוב ב־${usd(-s.net)}.`,`Cash is ${usd(-s.net)} more than debt.`)]:['x',L(`החוב גדול מהמזומן ב־${usd(s.net)}.`,`Debt is ${usd(s.net)} more than cash.`)]],
 [/(^|[^א-ת])(?<!לא )(רווחית|מרוויחה)(?![א-ת])|(?<!not |un)\bprofitable\b/i,()=>bad(s.T.ni)?null:s.T.ni<0?['x',L(`היא הפסידה ${usd(-s.T.ni)} ב־12 החודשים האחרונים.`,`It lost ${usd(-s.T.ni)} in the last 12 months.`)]:s.nm>=.15?['v',L(`נשארים לה ${pc(s.nm)} מההכנסות כרווח נקי.`,`It keeps ${pc(s.nm)} of revenue as net profit.`)]:null],
 [/שולי (ה)?רווח (מאוד )?(גבוהים|חזקים|מרשימים)|(high|strong|wide|excellent) (profit |net |operating )?margins?/i,()=>bad(s.nm)||nmM==null?null:s.nm<nmM?['x',L(`שולי הרווח הנקי שלה, ${pc(s.nm)}, נמוכים מהאמצע בסקטור (${pc(nmM)}).`,`Its net margin of ${pc(s.nm)} is below the middle of its sector (${pc(nmM)}).`)]:s.nm>nmM*1.4&&s.nm>.08?['v',L(`שולי הרווח הנקי שלה הם ${pc(s.nm)}, מול ${pc(nmM)} באמצע הסקטור.`,`Its net margin is ${pc(s.nm)}, against ${pc(nmM)} in the middle of its sector.`)]:null],
 [/תזרים (ה?מזומנים |ה?חופשי )?(שלה )?(הוא )?(חזק|גבוה|יציב|מצוין)|(strong|healthy|solid|steady) (free )?cash flow|cash flow is (strong|healthy|solid|steady)/i,()=>bad(s.f)?null:s.f<0?['x',L(`התזרים החופשי שלילי: ${usd(s.f)} ב־12 חודשים.`,`Free cash flow is negative: ${usd(s.f)} in 12 months.`)]:s.fm>=.1?['v',L(`התזרים החופשי הוא ${usd(s.f)}, ${pc(s.fm)} מההכנסות.`,`Free cash flow is ${usd(s.f)}, ${pc(s.fm)} of revenue.`)]:null],
 [/(המניה|החברה|היא|המחיר)[^.]{0,14}(זולה?|מתומחרת בחסר|במחיר מציאה)|\b(cheap|undervalued|a bargain)\b/i,()=>pe==null?['w',L('כתבת שהמחיר נמוך, אבל אין כאן מכפיל שמראה את זה. אפשר להזין מחיר בחלק "יחסים".','You say the price is low, but no multiple shows it. You can enter a price under Ratios.')]:pe>30?['x',L(`לפי המחיר ששמרת מכפיל הרווח הוא ${B(pe.toFixed(1))}. זה לא מחיר נמוך ביחס לרווח של היום.`,`At the price you saved, the P/E is ${B(pe.toFixed(1))}. That is not a low price for today’s profit.`)]:pe<15?['v',L(`לפי המחיר ששמרת מכפיל הרווח הוא ${B(pe.toFixed(1))}.`,`At the price you saved, the P/E is ${B(pe.toFixed(1))}.`)]:null],
 [/רוכשת (בחזרה )?מניות|רכישה עצמית|רכישות עצמיות|מספר המניות יורד|\b(buybacks?|buys? back|share count (is )?fall)/i,()=>bad(s.shc)?null:s.shc>.01?['x',L(`מספר המניות עלה ב־${pc(s.shc)} בשנה האחרונה, כך שהרכישות לא הקטינו אותו.`,`The share count rose ${pc(s.shc)} last year, so buybacks did not reduce it.`)]:s.shc<-.01?['v',L(`מספר המניות ירד ב־${pc(-s.shc)} בשנה האחרונה.`,`The share count fell ${pc(-s.shc)} last year.`)]:null],
 [/(משלמת|מחלקת|מגדילה)[^.]{0,12}דיבידנד|\b(pays?|paying|raises?|growing) (a |its |the )?(\w+ )?dividends?/i,()=>s.T.div>0?['v',L(`היא שילמה ${usd(s.T.div)} בדיבידנדים ב־12 חודשים.`,`It paid ${usd(s.T.div)} in dividends over 12 months.`)]:s.T.div===0?['x',L('לא מופיע תשלום דיבידנד ב־12 החודשים האחרונים.','No dividend payment appears in the last 12 months.')]:null],
 [/(גדל|צמח|עול|צומח)[א-ת]{0,3} (ב?כל שנה|מדי שנה|משנה לשנה)|(grows?|grew|rise|rose|risen|grown) (every|each) year/i,()=>{if(R.length<3)return null;const i=R.findIndex((x,j)=>j&&x<R[j-1]);return i<0?['v',L(`ההכנסות עלו בכל אחת מ־${B(R.length-1)} השנים האחרונות.`,`Revenue rose in each of the last ${B(R.length-1)} years.`)]:['x',L(`ההכנסות ירדו לפחות בשנה אחת: ${B(s.yr[s.rev.indexOf(R[i])].slice(0,4))}.`,`Revenue fell in at least one year: ${B(s.yr[s.rev.indexOf(R[i])].slice(0,4))}.`)]}],
 [/יתרון (תחרותי )?(חזק|ברור|משמעותי|עצום)|חפיר (רחב|עמוק)|(strong|wide|deep|clear) (competitive advantage|moat)/i,()=>mo==null?null:mo<=4?['w',L(`כתבת שיש לה יתרון תחרותי חזק, אבל בדירוג שלנו הוא ${B(mo)} מתוך 10. כדאי להוסיף הוכחה.`,`You call its competitive advantage strong, but our rating is ${B(mo)} out of 10. Add proof.`)]:mo>=8?['v',L(`גם בדירוג שלנו היתרון התחרותי גבוה: ${B(mo)} מתוך 10.`,`Our own rating of its advantage is high too: ${B(mo)} out of 10.`)]:null]]};
const check=s=>{const h=saved(s),D=parse(h.x||''),text=D.body,n=(text.match(/[\p{L}\d][\p{L}\d'"׳״.,%$-]*/gu)||[]).length,C=h.p||[];if(n<5&&!C.length)return null;
 const wrong=[],contra=[],weak=[],good=[],miss=[],P=PARTS(),has=i=>{const own=(D.sec[i]||[]).join(' ');if(own.length>=15)return true;return HINT[i].test(D.had.has(i)?D.lines.filter(l=>!(D.sec[i]||[]).includes(l)).join('\n'):text)||i==='di'&&C.length>0||i==='en'&&(D.sec.zz||[]).join('').length>20};
 P.forEach(([i,l])=>{if(!has(i))miss.push(l)});
 numbers(s,text).forEach(r=>r.ok?good.push(`${clip(r.t)} ${L(`המספר של ${r.f.n} מתאים לדוחות: ${show(r.f,r.near)}.`,`The figure for ${r.f.n} matches the reports: ${show(r.f,r.near)}.`)}`):wrong.push(`${clip(r.t)} ${L(`לפי הנתונים באתר, ${r.f.n}: ${show(r.f,r.near)}.`,`On this site, ${r.f.n} is ${show(r.f,r.near)}.`)}`));
 for(const [re,f] of WORDS(s)){const t=sentences(text).find(x=>re.test(x)&&!AHEAD.test(x));if(!t)continue;const r=f();if(r)(r[0]==='x'?contra:r[0]==='w'?weak:good).push(`${clip(t)} ${r[1]}`)}
 /* the thesis against itself */
 const q=re=>sentences(text).find(x=>re.test(x)),two=(a,b,m)=>{const x=q(a),y=q(b);if(x&&y)contra.push(x===y?`${clip(x)} ${m}`:`${clip(x)} ${L('ומצד שני','but also')} ${clip(y)} ${m}`)};
 two(/אין (לה |לחברה )?(מתחרים|תחרות)|\b(no competit(ion|ors)|no rivals)\b/i,/תחרות (גוברת|קשה|חזקה|מצד)|המתחרות? |מתחרים (גדולים|חזקים)|(growing|fierce|strong|intense) competition|competition (from|is)|competitors (like|such)/i,L('שתי הטענות לא מסתדרות יחד.','The two claims do not fit together.'));
 two(/טווח ארוך|לשנים ארוכות|\blong[- ]term\b/i,/תוך (חודש|חודשיים|שבוע|כמה חודשים|כמה שבועות)|רווח מהיר|\b(within (a few |\d )?(weeks|months)|quick (profit|gain))\b/i,L('השקעה ארוכה ורווח מהיר הם שתי תזות שונות.','A long investment and a quick gain are two different theses.'));
 C.forEach((a,i)=>{const m=MET[a.m],v=m?.[1](s);if(!m)return;if(!bad(v)&&(v-a.v)*a.d<0)contra.push(L(`התנאי שלך "${m[0](L)} ${a.d>0?'לפחות':'לכל היותר'} ${a.v+m[2]}" לא מתקיים כבר היום: ${B(v.toFixed(m[2]?1:2)+m[2])}.`,`Your condition “${m[0](L)} ${a.d>0?'at least':'at most'} ${a.v+m[2]}” is already broken today: ${B(v.toFixed(m[2]?1:2)+m[2])}.`));if(C.some((b,j)=>j>i&&b.m===a.m&&b.d!==a.d&&(a.d>0?a.v>b.v:b.v>a.v)))contra.push(L(`שני התנאים על ${m[0](L)} לא יכולים להתקיים יחד.`,`Your two conditions on ${m[0](L)} cannot both hold.`))});
 /* weak spots */
 if(n<40)weak.push(L(`התזה קצרה מאוד: ${B(n)} מילים. קשה לבדוק החלטה שלא הוסברה.`,`The thesis is very short: ${B(n)} words. A decision that is not explained is hard to test.`));
 const sure=q(/(^|[^א-ת])(בטוח ש|בוודאות|אין סיכוי|חייבת? לעלות|מובטח|בלי סיכון|ללא סיכון|אין (בה |בזה )?סיכון)|\b(guaranteed|certain to|can(no|')?t lose|cannot lose|sure thing|always goes up|no risk|risk[- ]free)\b/i);if(sure)weak.push(`${clip(sure)} ${L('ניסוח מוחלט. בהשקעה אין ודאות, ועדיף לכתוב מה הסיכוי ומה יקרה אם תטעה.','That is absolute wording. Nothing is certain in investing; write how likely it is and what happens if you are wrong.')}`);
 const hype=q(/המניה (עלתה|תעלה|טסה|תמשיך לעלות)|כולם קונים|\b(the stock (went up|will go up|keeps rising)|everyone is buying)\b/i);if(hype)weak.push(`${clip(hype)} ${L('עליית המחיר לבדה אינה סיבה. מה בעסק עצמו מצדיק אותה?','A rising price is not a reason by itself. What in the business justifies it?')}`);
 if(n>=5&&!/\d/.test(text))weak.push(L('אין בתזה אף מספר. טענה בלי מספר קשה לבדוק אחר כך.','There is not one number in the thesis. A claim without a number is hard to check later.'));
 if(has('ri')){const r=D.sec.ri;if(r&&r.length<2&&r.join(' ').split(/[,;]|\sו/).length<3)weak.push(L('מופיע רק סיכון אחד. נסה למצוא שלושה או ארבעה.','Only one risk appears. Try to find three or four.'))}
 if(has('va')&&!/(עד|ב|מתחת ל)[־ -]?\$\s?\d|\$\s?\d|\d\s?דולר/.test(text))weak.push(L('יש הערכת שווי, אבל לא כתוב עד איזה מחיר היית קונה.','There is a valuation, but no price up to which you would buy.'));
 const dis=(D.sec.di||[]).join(' ')||q(HINT.di)||'';if(C.length)good.push(L(`הגדרת ${C.length===1?'תנאי אחד שאפשר':`${B(C.length)} תנאים שאפשר`} למדוד, והאתר יבדוק ${C.length===1?'אותו':'אותם'} אחרי כל דוח.`,`You set ${C.length===1?'one measurable condition':`${B(C.length)} measurable conditions`}, and the site checks ${C.length===1?'it':'them'} after each report.`));else if(dis&&/\d/.test(dis))good.push(`${clip(dis)} ${L('זה תנאי שאפשר למדוד, ולכן תדע מתי טעית.','That can be measured, so you will know when you are wrong.')}`);else if(dis)weak.push(`${clip(dis)} ${L('כדאי להוסיף מספר ותאריך, כדי שתדע בוודאות מתי זה קרה.','Add a number and a date, so you know for certain when it has happened.')}`);
 if(!miss.length)good.push(L('כל 11 החלקים של התזה מופיעים.','All 11 parts of a thesis are there.'));
 /* risks from our own list that no word of the thesis touches */
 const M=typeof MOAT!=='undefined'?MOAT[s.t]:null,low=((D.sec.ri||[]).join(' ')||sentences(text).filter(x=>HINT.ri.test(x)).join(' ')).toLowerCase(),think=M?M.r.map(x=>L(...x).split('|')).filter(([a,b])=>!(a+' '+b).toLowerCase().split(/[^\p{L}\d]+/u).filter(w=>w.length>4).slice(0,40).some(w=>a.toLowerCase().includes(w)&&low.includes(w.replace(/^[הובלמש](?=.{4})/,'')))).slice(0,3):[];
 return{wrong,contra,weak,good,miss,think,n}};
const report=s=>{const r=check(s),nm=`<bdi translate="no">${esc(s.n)}</bdi>`;if(!r)return `<p>${L(`עוד אין תזה על ${nm}. כתוב אותה בחלק`,`There is no thesis on ${nm} yet. Write one under`)} <a href="#${s.t}-thesis">${L('תזת השקעה','Thesis')}</a>${L(', ואז אפשר לבדוק אותה כאן.',', and then it can be checked here.')}</p>`;
 const G=(c,h,A)=>A.length?`<section class="tc tc-${c}"><h3>${h}<span>${B(A.length)}</span></h3><ul>${A.map(x=>`<li>${x}</li>`).join('')}</ul></section>`:'';
 return `<p>${L(`בדקתי את התזה שלך על ${nm} מול הנתונים באתר.`,`I checked your thesis on ${nm} against the figures on this site.`)}</p>${G('x',L('מספרים שלא מתאימים לדוחות','Numbers that do not match the reports'),r.wrong)}${G('x',L('סתירות','Contradictions'),r.contra)}${G('w',L('נקודות חלשות','Weak points'),r.weak)}${G('m',L('מה חסר','What is missing'),r.miss)}${G('m',L('סיכונים שלא הזכרת','Risks you did not mention'),r.think.map(([a,b])=>`<b>${a}.</b> ${b}`))}${G('v',L('נקודות חזקות','Strong points'),r.good)}${r.wrong.length+r.contra.length?'':`<p>${L('לא מצאתי טעות במספרים או סתירה מול הנתונים.','I found no wrong number and no contradiction with the figures.')}</p>`}<p class="src">${L('הבדיקה פועלת לפי כללים קבועים ולא לפי AI. היא משווה מספרים ומחפשת מילים, אבל לא מבינה טיעון, ולכן היא יכולה לפספס או לטעות. זה לא ייעוץ השקעות.','The check follows fixed rules, not AI. It compares numbers and looks for words but does not understand an argument, so it can miss things or be wrong. This is not investment advice.')}</p>`};
S.thesisCheck=check;
/* in the helper: "check my thesis", for the company named or the one on the page */
S.thesisAnswer=c=>{const h=S.here().match(/^(.+?)(?:-[a-z]+)?$/),s=c||by(S.here())||h&&by(h[1]);return s?report(s):''};

/* ---------- on the company page ---------- */
ext.thesisTop=()=>`<div class="row th-g"><button type="button" class="btn" id="thg">${ic('book',18)}${L('מדריך לכתיבת תזה','Guide to writing a thesis')}</button></div>`;
ext.thesisAsk=()=>`<div class="th-c"><div><b>${L('רוצה שעוזר האתר יבדוק את התזה?','Want the site helper to check your thesis?')}</b><p>${L('הוא מחפש מספרים שלא מתאימים לדוחות, סתירות, נקודות חלשות ונקודות חזקות.','It looks for numbers that do not match the reports, contradictions, weak points and strong points.')}</p></div><button type="button" class="btn main" id="thk">${ic('chat',18)}${L('בדוק את התזה שלי','Check my thesis')}</button></div>`;
/* the guide opens by itself once for each company, while nothing is written yet */
const shown=new Set;
ext.thesisOn=s=>{$('#thg').onclick=()=>guide(s);$('#thk').onclick=()=>S.chat(L(`בדוק את התזה שלי על ${s.t}`,`Check my thesis on ${s.t}`),report(s));if(!shown.has(s.t)&&!saved(s).x.trim()&&!dlg.open&&!ext.touring&&!document.documentElement.classList.contains('walled')){shown.add(s.t);guide(s)}};
})();
