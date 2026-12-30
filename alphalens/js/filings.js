// The Updates section of a company page: every filing with a short summary, and More with the figures or the explanation behind it.
// The summary of a quarterly or annual report is written from the site's own figures for that period. What other filings say is quoted from the filing itself (f/, from tools/filings.py).
(()=>{const S=window.SS;if(!S)return;
const {L,$,$$,esc,usd,pc,dt,B,lnk,ic,ext,IT}=S,bad=v=>v==null||!isFinite(v);
/* what each kind of filing means for someone who owns the share */
const WHY={'1.01':['החברה חתמה על חוזה גדול מספיק כדי להשפיע עליה. בדוק עם מי, לכמה זמן ומה כל צד מתחייב לתת.','The company signed a contract large enough to matter. Check who it is with, how long it runs and what each side has to give.'],
'1.02':['חוזה חשוב נגמר לפני הזמן. בדוק אם זה היה לקוח, ספק או הלוואה, ומה מחליף אותו.','An important contract ended early. Check whether it was a customer, a supplier or a loan, and what replaces it.'],
'1.03':['החברה ביקשה הגנה מהנושים שלה. במצב כזה בעלי המניות הם האחרונים בתור.','The company asked for protection from the people it owes. In that case shareholders are the last in line.'],
'1.05':['מישהו חדר למערכות של החברה, והיא חושבת שזה מהותי. בדוק מה נפגע ומה זה יעלה.','Someone got into the company’s systems, and it considers this material. Check what was affected and what it will cost.'],
'2.01':['קנייה או מכירה גדולה הושלמה. היא יכולה לשנות את ההכנסות, את החוב ואת מספר המניות.','A large purchase or sale is complete. It can change sales, debt and the number of shares.'],
'2.02':['החברה פרסמה את התוצאות של התקופה, בדרך כלל כמה ימים לפני הדוח המלא.','The company released its results for the period, usually some days before the full report.'],
'2.03':['החברה לקחה הלוואה או הנפיקה אג"ח. בדוק את הסכום, את הריבית ואת מועד ההחזר.','The company borrowed money. Check the amount, the interest rate and when it has to be paid back.'],
'2.04':['קרה משהו שמחייב להחזיר חוב מוקדם מהצפוי. זה סימן שכדאי לבדוק כמה מזומן יש.','Something happened that makes a debt due earlier. It is a reason to check how much cash there is.'],
'2.05':['החברה סוגרת פעילות או מפטרת עובדים. בדוק כמה זה יעלה עכשיו וכמה אמור להיחסך אחר כך.','The company is closing operations or cutting jobs. Check what it costs now and what it should save later.'],
'2.06':['נכס שווה פחות ממה שנרשם בספרים. זה לא מזומן שיוצא עכשיו, אבל זה אומר שפעם שילמו יותר מדי.','Something it owns is worth less than the books said. No cash leaves now, but it means too much was once paid.'],
'3.01':['הבורסה הודיעה על בעיה, או שהמניה עוברת לבורסה אחרת. בדוק איזה מהשניים.','Either the exchange raised a problem, or the share is moving to another exchange. Check which of the two it is.'],
'3.02':['החברה מכרה מניות ישירות לקונה מסוים. יותר מניות אומר שכל מניה קיימת היא חלק קטן יותר מהעסק.','The company sold shares directly to a buyer. More shares mean that each existing one is a smaller part of the business.'],
'3.03':['הזכויות של מי שמחזיק בניירות הערך השתנו. בדוק אם זה נוגע למניה הרגילה.','The rights of the people who hold its securities changed. Check whether this touches the ordinary share.'],
'4.01':['רואה חשבון חדש יבדוק את הדוחות. בדרך כלל זה שגרתי. בדוק אם הייתה מחלוקת עם הקודם.','A new auditor will check the books. It is usually routine. Check whether there was a disagreement with the previous one.'],
'4.02':['החברה אומרת שבדוחות קודמים יש טעות ואי אפשר לסמוך עליהם. זה דיווח חמור.','The company says that earlier reports contain an error and cannot be relied on. This is a serious filing.'],
'5.01':['מי ששולט בחברה התחלף.','The people who control the company changed.'],
'5.02':['מנהל או דירקטור הגיע, עזב או קיבל תנאים חדשים. עזיבה פתאומית של מנכ"ל או של סמנכ"ל כספים חשובה יותר מרוב השאר.','A senior manager or director joined, left or got new terms. A sudden exit of the CEO or CFO matters more than most.'],
'5.03':['השתנו כללים פנימיים של החברה, או המועד שבו נגמרת שנת הכספים. לרוב זה טכני.','Internal rules of the company changed, or the date on which its fiscal year ends. It is mostly technical.'],
'5.07':['כך הצביעו בעלי המניות באסיפה. בדוק אם היו הרבה קולות נגד השכר של ההנהלה.','How shareholders voted at the meeting. Check whether many voted against the pay of the managers.'],
'7.01':['החברה מסרה מידע לכולם בבת אחת, לעתים קרובות מצגת או הודעה לעיתונות.','The company gave everyone the same information at once, often a presentation or a press release.'],
'8.01':['משהו שהחברה לא הייתה חייבת לדווח, אבל חשבה שכדאי שמשקיעים ידעו.','Something that the company did not have to report but thought investors should know.'],
'10-Q':['דוח של שלושה חודשים, בלי ביקורת מלאה של רואה חשבון.','A report on three months. An auditor reviews it but does not fully audit it.'],
'10-K':['הדוח המלא של השנה, אחרי ביקורת של רואה חשבון. כאן גם מוסבר העסק ומפורטים הסיכונים.','The full report on the year, checked by an auditor. It also explains the business and lists the risks.'],
'DEF 14A':['כאן כתוב כמה מרוויחים המנהלים ועל מה בעלי המניות מצביעים. בדוק אם הבונוס שלהם תלוי ברווח, בתזרים או רק במחיר המניה.','This tells how much the managers earn and what shareholders vote on. Check whether their bonus depends on profit, on cash flow or only on the share price.'],
'13G':['מי שמחזיק יותר מ־5% מהמניות חייב לדווח. בטופס הזה הוא מצהיר שאינו מנסה להשפיע על ניהול החברה. אלה בדרך כלל קרנות גדולות.','Anyone who holds more than 5% of the shares has to report it. With this form the holder states that it does not try to influence how the company is run. Most are large funds.'],
'13D':['מי שמחזיק יותר מ־5% ועשוי לנסות להשפיע על החברה מגיש את הטופס הזה. סעיף 4 בדיווח מסביר מה הוא רוצה.','A holder of more than 5% who may try to influence the company files this form. Item 4 of the filing says what they want.'],
'S-1':['החברה רושמת מניות למכירה. בדוק מי מוכר, החברה או בעלי מניות קיימים, וכמה.','The company registers shares for sale. Check who sells, the company or existing holders, and how many.'],
'424B4':['המסמך הסופי של ההנפקה, עם המחיר ועם מספר המניות.','The final document of an offering, with the price and the number of shares.']};
const NAME={'10-Q':['דוח רבעוני','Quarterly report'],'10-K':['דוח שנתי','Annual report'],'DEF 14A':['הזמנה לאסיפת בעלי המניות','Shareholder meeting notice'],'S-1':['רישום של מניות למכירה','Shares registered for sale'],'424B4':['תשקיף הנפקה','Offering prospectus'],'13G':['מחזיק גדול','A large holder'],'13D':['מחזיק גדול שעשוי להתערב','A large holder who may step in'],'8-K':['דיווח מיידי','Current report']};
const kind=f=>{const b=f.replace('/A','');return /13D/.test(b)?'13D':/13G/.test(b)?'13G':b};
const items=it=>String(it||'').split(',').filter(k=>IT[k]);
const mon=e=>new Date(e+'-15T00:00:00Z').toLocaleDateString(L('he-IL','en-US'),{month:'long',year:'numeric',timeZone:'UTC'}),ago=(e,d)=>(Date.parse(d)-Date.parse(e+'-28'))/864e5;
const back=(E,i)=>{const [y,m]=E[i].split('-').map(Number);for(let k=i-1;k>=0;k--){const [a,b]=E[k].split('-').map(Number),g=(y-a)*12+m-b;if(g>=11&&g<=13)return k;if(g>13)return -1}return -1};
/* the period that a report covers: the newest one that had ended by then, and only when it ended shortly before */
const period=(d,f,x,it)=>{const k=kind(f),yr=k==='10-K',T=yr?d.t?.a:d.t?.q,res=k==='8-K'&&items(it).includes('2.02');if(!T?.e||!(yr||k==='10-Q'||res))return null;
 let i=-1;T.e.forEach((e,n)=>{if(ago(e,x)>=-5)i=n});if(i<0||ago(T.e[i],x)>(yr?130:res?75:100))return null;
 const v=(n,j=i)=>j<0?null:T[n]?.[j]??null,p=back(T.e,i),fc=j=>bad(v('cfo',j))?null:v('cfo',j)-(v('cx',j)||0);if(bad(v('rev'))&&bad(v('ni')))return null;return{T,i,p,v,fc,yr,e:T.e[i]}};
const pct=v=>pc(Math.abs(v));
const than=(v,up=L('יותר','more'),dn=L('פחות','less'))=>Math.abs(v)<.0005?L('כמעט כמו שנה קודם','about the same as a year earlier'):L(`${pct(v)} ${v>0?up:dn} משנה קודם`,`${pct(v)} ${v>0?up:dn} than a year earlier`);
const brief=P=>{const R=P.v('rev'),R0=P.v('rev',P.p),N=P.v('ni'),o=[];
 const when=P.yr?L(`בשנה שהסתיימה ב${mon(P.e)}`,`in the year that ended in ${mon(P.e)}`):L(`ברבעון שהסתיים ב${mon(P.e)}`,`in the quarter that ended in ${mon(P.e)}`);
 if(R>0)o.push(L(`החברה מכרה ב־${usd(R)} ${when}${R0>0?`, ${than(R/R0-1)}`:''}.`,`Sales were ${usd(R)} ${when}${R0>0?`, ${than(R/R0-1)}`:''}.`));
 if(!bad(N))o.push(N<0?L(`היא הפסידה ${usd(-N)}.`,`It lost ${usd(-N)}.`):R>0&&N<=R?L(`הרווח הנקי היה ${usd(N)}, כלומר ${B((N/R*100).toFixed(1)+'¢')} מכל דולר של מכירות.`,`Net profit was ${usd(N)}, or ${B((N/R*100).toFixed(1)+'¢')} of every $1 of sales.`):L(`הרווח הנקי היה ${usd(N)}.`,`Net profit was ${usd(N)}.`));
 return o.join(' ')};
/* what is worth noticing in these figures, by fixed rules */
const notes=P=>{const o=[],{v,p,i,T,fc}=P,R=v('rev'),N=v('ni'),N0=v('ni',p),had=T.rev?.slice(0,i).filter(x=>!bad(x))||[],r=n=>!bad(v(n))&&R>0?v(n)/R:null,r0=n=>!bad(v(n,p))&&v('rev',p)>0?v(n,p)/v('rev',p):null;
 if(had.length>7&&R>Math.max(...had))o.push(L(`ההכנסות הגבוהות ביותר ${P.yr?'בשנה אחת':'ברבעון אחד'} מאז ${T.e[0].slice(0,4)}, שבה מתחילים הנתונים שלנו.`,`The highest sales in one ${P.yr?'year':'quarter'} since ${T.e[0].slice(0,4)}, where our data begins.`));
 if(!bad(N)&&!bad(N0)&&(N<0)!==(N0<0))o.push(N<0?L('שנה קודם היה כאן רווח, והפעם הפסד.','A year earlier there was a profit. This time there is a loss.'):L('שנה קודם היה כאן הפסד, והפעם רווח.','A year earlier there was a loss. This time there is a profit.'));
 const m=r('op'),m0=r0('op');if(!bad(m)&&!bad(m0)&&Math.abs(m)<1&&Math.abs(m0)<1&&Math.abs(m-m0)>.01)o.push(m>m0?L(`מכל $100 של מכירות נשארו ${B('$'+(m*100).toFixed(1))} ברווח התפעולי, לעומת ${B('$'+(m0*100).toFixed(1))} שנה קודם.`,`Of every $100 of sales, ${B((m<0?'−$':'$')+Math.abs(m*100).toFixed(1))} was left as operating profit, up from ${B((m0<0?'−$':'$')+Math.abs(m0*100).toFixed(1))} a year earlier.`):L(`מכל $100 של מכירות נשארו ${B((m<0?'−$':'$')+Math.abs(m*100).toFixed(1))} ברווח התפעולי, ירידה מ־${B((m0<0?'−$':'$')+Math.abs(m0*100).toFixed(1))} שנה קודם.`,`Of every $100 of sales, ${B((m<0?'−$':'$')+Math.abs(m*100).toFixed(1))} was left as operating profit, down from ${B((m0<0?'−$':'$')+Math.abs(m0*100).toFixed(1))} a year earlier.`));
 const f=fc(i);if(f<0)o.push(L(`אחרי ההשקעות יצאו מהחברה ${usd(-f)} במזומן.`,`After investments, ${usd(-f)} of cash left the company.`));
 const D=v('debt'),D0=v('debt',p);if(D>0&&D0>0&&Math.abs(D/D0-1)>.15)o.push(D>D0?L(`החוב גדל ב־${pct(D/D0-1)} בשנה.`,`Debt grew by ${pct(D/D0-1)} in a year.`):L(`החוב קטן ב־${pct(D/D0-1)} בשנה.`,`Debt fell by ${pct(D/D0-1)} in a year.`));
 return o.slice(0,3)};
/* the figures: this period against the same one a year before, and the road to it */
const table=P=>{const {v,p,fc,i,T}=P,row=(n,a,b,down)=>{if(bad(a))return '';const c=b>0&&!bad(b)&&a>0?a/b-1:null;return `<div><dt>${n}</dt><dd><b>${usd(a)}</b>${bad(c)||Math.abs(c)>9?'':`<small class="${Math.abs(c)<.0005||down?'':c>0?'up':'dn'}">${c>0?'+':'−'}${pct(c)}</small>`}</dd></div>`};
 const n=P.yr?6:9,from=Math.max(0,i-n+1),E=T.e.slice(from,i+1),R=(T.rev||[]).slice(from,i+1),N=(T.ni||[]).slice(from,i+1),mx=Math.max(...R.filter(x=>x>0),0);
 const bars=mx>0&&E.length>2?`<figure class="flg"><div class="flb" role="img" aria-label="${L('הכנסות ורווח, התקופה הזאת והקודמות','Sales and profit, this period and the ones before')}">${E.map((e,k)=>`<i class="${from+k===i?'now':from+k===p?'yr':''}"><u style="height:${Math.max(0,(R[k]||0)/mx*100).toFixed(1)}%"></u><s style="height:${Math.min(100,Math.max(0,(N[k]||0)/mx*100)).toFixed(1)}%"></s></i>`).join('')}</div><figcaption><span>${B(E[0].slice(5)+'/'+E[0].slice(0,4))}</span><span>${L('הכנסות, ובתוכן הרווח','Sales, with the profit inside')}</span><span>${B(P.e.slice(5)+'/'+P.e.slice(0,4))}</span></figcaption></figure>`:'';
 return `<div class="flf"><dl>${row(L('הכנסות','Sales'),v('rev'),v('rev',p))}${row(L('רווח תפעולי','Operating profit'),v('op'),v('op',p))}${row(L('רווח נקי','Net profit'),v('ni'),v('ni',p))}${row(L('תזרים חופשי','Free cash flow'),fc(i),fc(p))}${row(L('מזומן','Cash'),v('cash'),v('cash',p),1)}${row(L('חוב','Debt'),v('debt'),v('debt',p),1)}</dl>${bars}</div>${p>=0?`<p class="flq">${L('האחוז הוא השינוי מול אותה תקופה שנה קודם.','The percentage is the change from the same period a year earlier.')}</p>`:''}`};
/* the first sentence says what happened, the rest what to look for */
const cut=w=>{const t=w?L(...w):'',i=t.indexOf('. ');return i<0?[t,'']:[t.slice(0,i+1),t.slice(i+2)]};
/* X: what the filing itself says, when we have read it: {i:[[item, text]]}, {h:[holder, percent, shares]} or {o:[another company, percent]} */
const line=(d,r,X)=>{const [f,x,,,it]=r,k=kind(f),P=period(d,f,x,it),I=items(it);
 const main=P&&k!=='8-K'?null:k==='8-K'?I[0]:null,fix=f.endsWith('/A')?L(' (תיקון)',' (amended)'):'';
 let t=k==='8-K'?(I.length?L(...IT[I[0]]):L(...NAME['8-K'])):NAME[k]?L(...NAME[k]):esc(k),p='',u='';
 if(P&&(k!=='8-K'||main==='2.02'))p=brief(P);
 else if(X?.o){const [n,c]=X.o;p=L(`החברה עצמה דיווחה שהיא מחזיקה ב־${pc(c/100)} מהמניות של ${esc(n)}.`,`The company itself reported that it holds ${pc(c/100)} of ${esc(n)}.`)}
 else if(X?.h){const [n,c,q]=X.h;p=!(c>0)?L(`${esc(n)} דיווח שכבר אין לו מניות של החברה על שמו.`,`${esc(n)} reported that it no longer has shares of the company under its own name.`):L(`${esc(n)} מחזיק ב־${pc(c/100)} מהמניות${q?`, ${B(Number(q).toLocaleString('en-US'))} מניות`:''}.`,`${esc(n)} holds ${pc(c/100)} of the shares${q?`, ${Number(q).toLocaleString('en-US')} in all`:''}.`)}
 else if(X?.i?.length){const y=X.i.find(z=>z[0]===I[0])||X.i[0];u=y[0];p=`<span dir="ltr" lang="en" translate="no">${esc(y[1])}</span>`}
 else p=main==='2.02'?L('המספרים של התקופה יופיעו כאן כשהחברה תגיש את הדוח המלא.','The figures for the period appear here once the company files the full report.'):cut(WHY[k==='8-K'?I[0]:k])[0];
 return{t:t+fix,p,P,I,k,u}};
const detail=(s,r,X,o)=>{const [f,,a,c]=r,{P,I,k,u}=o,N=P?notes(P):[];
 const say=(h,p)=>p?`<h4>${h}</h4>${p}`:'';
 const rest=I.filter(i=>!(P&&i==='2.02')),quote=i=>{const y=i!==u&&X?.i?.find(z=>z[0]===i);return y?`<blockquote dir="ltr" lang="en" translate="no">${esc(y[1])}</blockquote>`:''};
 return `${P?table(P):''}${N.length?`<ul class="fln">${N.map(n=>`<li>${n}</li>`).join('')}</ul>`:''}${k==='8-K'?rest.map((i,n)=>{const [a,b]=cut(WHY[i]),q=quote(i),w=n||q||i===u?`${a} ${b}`:b;return say(n||rest.length>1||q?L(...IT[i]):i===u?L('מה זה הדיווח הזה','What this filing is'):L('מה כדאי לבדוק','What to look for'),w.trim()||q?`${w.trim()?`<p>${w}</p>`:''}${q}`:'')}).join(''):say(L('מה זה הטופס הזה','What this form is'),WHY[k]?`<p>${P||X?.h?L(...WHY[k]):cut(WHY[k])[1]||L(...WHY[k])}</p>`:'')}<p class="flo">${lnk(c?S.docU(s.cik,a,c):`https://www.sec.gov/Archives/edgar/data/${s.cik}/${a}/`,L(`לדיווח המקורי באתר ה־SEC (${B(f)})`,`Open the filing at the SEC (${B(f)})`))}</p>`};
const FIRST=8;
ext.filings=(s,d,e)=>{const F=d.f||[];if(!F.length){e.innerHTML=`<p class="mut">${L('לא נמצאו דיווחים אחרונים.','No recent filings found.')}</p>`;return}
 const draw=X=>{const O=F.map(r=>line(d,r,X?.[r[2]]));
  e.innerHTML=`<ol class="flx">${F.map((r,i)=>`<li${i>=FIRST?' hidden':''} class="k${O[i].k.replace(/\W/g,'')}"><time datetime="${r[1]}">${dt(r[1])}</time><div><h4 class="flh">${O[i].t} <small>${B(r[0].replace('SCHEDULE ',''))}</small></h4><p>${O[i].p}</p><button type="button" class="flm" aria-expanded="false" aria-controls="fd${i}" aria-label="${L('עוד על','More about')} ${esc(O[i].t.replace(/<[^>]+>/g,''))}, ${esc(dt(r[1]).replace(/<[^>]+>/g,''))}"><span>${L('עוד','More')}</span>${ic('next',15)}</button><div class="fld" id="fd${i}"><div></div></div></div></li>`).join('')}</ol>${F.length>FIRST?`<button type="button" class="btn" id="flall">${L(`כל ${F.length} הדיווחים`,`Show all ${F.length} filings`)}</button>`:''}`;
  $$('.flm',e).forEach((b,i)=>b.onclick=()=>{const li=b.closest('li'),o=li.classList.toggle('open'),box=$('.fld>div',li);if(o&&!box.innerHTML)box.innerHTML=detail(s,F[i],X?.[F[i][2]],O[i]);b.setAttribute('aria-expanded',o);$('span',b).textContent=o?L('פחות','Less'):L('עוד','More');box.inert=!o});
  const all=$('#flall',e);if(all)all.onclick=()=>{$$('.flx>li[hidden]',e).forEach(l=>l.hidden=false);all.remove();$$('.flm',e)[FIRST].focus({preventScroll:true})}};
 draw(null);
 /* the words of the filings come in a file of their own; without it the list is still whole */
 fetch(`${S.BASE||''}f/${S.coFile(s.t)}.json?v=${encodeURIComponent(d.u||'')}`).then(r=>r.ok?r.json():null).then(X=>{if(X&&e.isConnected&&!$('.flx .open',e))draw(X)}).catch(()=>{})};
})();
