// The guided tour, in English only. The site goes dark, one part of a real page is lit, a pencil marks the detail that matters, and the words stand on the dark. Six chapters; the short tour takes only the stops marked with a 1. Offered once, on the first visit to the home page, and always open from the gear and the footer. Through S.ext.touring, pages it opens do not count against the free look (account.js), the valuation does not ask for a price (app.js), and books do not remember a page (library.js). Styles are in css/tour.css.
(() => {
const S=window.SS;if(!S)return;
const {$,$$,store,ext,dlg,COUNT}=S,root=document.documentElement,KEY='ss-tour',CO='AAPL',BOOK='2';
const calm=()=>root.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches,phone=()=>innerWidth<760,wait=t=>new Promise(r=>setTimeout(r,t));
const press=(q,n=0)=>$$(q)[n]?.click();
/* what the tour does by itself on a page. Each one stops when the visitor moves on */
const typing=async on=>{const q=$('#q');if(!q)return;for(let n=calm()?5:1;n<=5;n++){if(!on()||!q.isConnected)return;q.value='Apple'.slice(0,n);q.dispatchEvent(new Event('input',{bubbles:true}));await wait(130)}};
const slide=async on=>{const r=$('.sim [data-s]');if(!r)return;const a=+r.min,b=+r.max,v=+r.value,w=calm()?1:40;for(let k=1;k<=w;k++){if(!on()||!r.isConnected)return;r.value=v+(a+(b-a)*.8-v)*(1-(1-k/w)**3);r.dispatchEvent(new Event('input',{bubbles:true}));await wait(35)}};
const answer=async on=>{await wait(1500);if(on())press('.chk [data-a="0"]')};
const quiz=async on=>{await wait(1500);if(!on())return;press('.qz input[value="0"]');await wait(900);if(on())press('#rx')};
/* c chapter, h address, q what is lit (+ together, | the first that exists), m what the pencil marks (~ in front: a line under it), t title, p text, e also in the short tour, at the side of the words on a wide screen, go what happens there */
const STOPS=()=>{const ph=phone(),pr=k=>ph?`#ex-${k}`:`#go-${k}+#ex-${k}`,pm=k=>ph?`#ex-${k} .stamp`:`~#go-${k} h3`,B=Object.keys(S.lib?.BK||{}).length||23,V=S.vid?.ids.length||35;return[
 {c:'Find',e:1,h:'',q:'.find.big+#hits',m:'#hits [role=option]|#hits a|#hits button',at:'r',go:typing,t:'Start with any company',p:`Type a name or a ticker. There are ${COUNT} US-listed companies here, and the figures come from the reports they file with the SEC.`},
 {c:'Find',h:'',q:'globe',at:'l',t:'Or turn the globe',p:`Every bubble is a company, and its size is its revenue. ${root.dataset.th==='l'?'Teal':'Orange'} means it lost money. Drag to turn it.`},
 {c:'Find',e:1,h:'finder',q:'.ask+.opts.big',m:'~#gh',t:'No company in mind?',p:'Answer five short questions, and get a list of companies that fit what you are looking for.'},
 {c:'Find',e:1,h:'screener',q:'.sc-f+.sct-w',m:'.sc-f label',t:'Or sort through all of them',p:'Filter by sector, size, growth and margin. Press the heading of a column to change the order.'},
 {c:'Find',h:'compare',q:'.cpt+.trp',m:'.trp li',t:'Put them side by side',p:'Up to five companies, with the same figures from the same source. Start with your own, or with a familiar pair.'},
 {c:'Understand',e:1,h:CO,q:'#cp-sky',m:'~#cp-sky h2',t:'The whole story, first',p:'Every company opens with its sales and profit over the years. You can tell in seconds where it has been.'},
 {c:'Understand',e:1,h:CO,q:'#strip',m:'~#strip>:first-child b|~#strip dd',t:'Four questions, answered',p:'Is it growing? Is it profitable? Does it bring in cash? Does it owe much? Most answers also show where it stands in its sector.'},
 {c:'Understand',e:1,h:CO+'-business',q:'.cp-f|#panel',m:'~.cp-f h3|~.cp-f h2',t:'Follow the money',p:'What the company sells, what each part costs, and what is left at the end as profit.'},
 {c:'Understand',h:CO+'-business',q:'.cp-mo',m:'.cp-mo .cp-sc',t:'What could go wrong?',p:'For the largest companies we list the main risks, and rate what protects them from competitors. This part is our own view, not a figure from the reports.'},
 {c:'Understand',h:CO+'-business',q:'.biz>section:nth-last-of-type(1)+.biz>.src:last-of-type',m:'.biz>.src:last-of-type a',t:'Go to the source',p:'The figures start in a report. The report is linked, so you can open the original at the SEC and check.'},
 {c:'Understand',h:CO+'-charts',q:'#panel .ctl+#panel .cg.cbig',m:'#panel .ctl',t:'Look at the years, not the day',p:'Every key figure as a chart, by year or by quarter. Look for a steady direction, not for one good quarter.'},
 {c:'Understand',h:CO+'-cash',q:'#panel .lead+#panel .kp',m:'#panel .kp>div:last-child',t:'Check that the profit is real',p:'Profit is an accounting figure, and cash is real money. This page shows how much of the one turned into the other.'},
 {c:'Understand',h:CO+'-metrics',q:'.cp-g',m:'~.cp-g section h3',t:'The main figures together',p:'How much of its sales the company keeps, how much cash comes in, and how much goes back to shareholders.'},
 {c:'Understand',h:CO+'-balance',q:'#panel .kp+#panel .cp-big',m:'#panel .kp>div:last-child',t:'Could it pay its debts?',p:'What the company owns, what it owes, and how much of that has to be paid within a year.'},
 {c:'Understand',h:CO+'-peers',q:'#panel .cg.vc',m:'~#panel .cg.vc>div>:first-child',t:'Good, compared with whom?',p:'The same figures for companies in the same line of business. A margin that is weak in software can be excellent in a supermarket.'},
 {c:'Value',e:1,h:CO+'-valuation',q:'.pxf+#panel',m:'.pxf .pxb|#panel .btn.main',t:'Work out what it is worth',p:'Enter today’s share price and your own assumptions. Two methods give two estimates. They are yours, not a recommendation.'},
 {c:'Value',h:CO+'-ratios',q:'#panel .cts|#panel .cgr',m:'#panel .cgr button|#panel .cgr>*',t:'Is it a good price?',p:'Return on equity and debt, against the year before. Once you enter the share price, six multiples join them. A question mark explains each term.'},
 {c:'Value',h:CO+'-thesis',q:'.cp-w+#tx+#pf',m:'#thg|#pf .btn.main',t:'Write down why',p:'Your reason, and the conditions that must stay true. A guide helps you begin, and after every new report the site reminds you to check it again.'},
 {c:'Keep up',e:1,h:'mine',q:'.mempty|.mhero|#main .page',m:'~.mempty h2|~.mhero h2',t:'Keep your stocks in one place',p:'Add what you hold, and see what you gained and which sectors your money is in. Nothing connects to your bank or broker.'},
 {c:'Keep up',h:'mine-lists',q:'.wlc',m:'.wlc.new .btn.main|.wlc',t:'Make lists of your own',p:'Companies worth following, arranged your way. Start from an empty list, or from a subject such as chip makers.'},
 {c:'Keep up',h:'mine-alerts',q:'.addx+.auto',m:'.auto li',t:'Let the bell tell you',p:'New reports from your companies appear here without any setup. You can also ask to be told when a figure passes a line.'},
 {c:'Keep up',h:'news',q:'#br',m:'~#br h2|~#br h3',t:'News, without the noise',p:'A daily or weekly brief about the companies you follow, with the economy, the filings and a calendar beside it.'},
 {c:'Keep up',e:1,h:'investors',q:'.ivc|#iv',m:'~.ivc h2|~.ivc h3',t:'See what well-known investors hold',p:'Their reported holdings, taken from the filings they must send to the SEC. The filings arrive weeks later, so read them as history.'},
 {c:'Keep up',h:'settings',q:'.st-g',m:'.st-t>:nth-child(2)|.st-t',t:'Make it yours',p:'Light or dark, with four colours for the dark one. With a free account, your lists and lessons follow you to every device.'},
 {c:'Learn',e:1,h:'learn',q:'.lhero|#main .page',m:'.lhero .btn.main',t:'New to this? Start here',p:'Ten short lessons, from what a stock is to your first thesis. There is also one question a day.'},
 {c:'Learn',h:'lesson-1',q:'.sim',m:'.sim [data-s]',go:slide,t:'Lessons that you move',p:'You learn by trying. Drag a figure, and see what it does to the result. Each lesson takes about two minutes.'},
 {c:'Learn',h:'lesson-1',q:'.chk',m:'.chk .yes',go:answer,t:'A question after each lesson',p:'Pick an answer and see right away whether it holds. There is no grade, and you can always try again.'},
 {c:'Learn',e:1,h:'learn-books',q:'#bs .lbs+#bs .lbs ul',m:'#bs .lbs li',t:'A book in fifteen minutes',p:`${B} books about investing, told briefly in our own words. Search by title or author, or begin with “Start here”.`},
 {c:'Learn',h:'book-'+BOOK,q:'#rp+#ra',m:'#rp',t:'Five chapters, one idea in each',p:'Every chapter ends with its idea in one line. The library remembers your page, and you choose the size of the text and the colour of the paper.'},
 {c:'Learn',e:1,h:'book-'+BOOK,quiz:1,q:'#ra',m:'.qz .yes',go:quiz,t:'Then test yourself',p:'Five questions at the end of every book. A wrong answer sends you to the chapter that explains it, and your best result is kept.'},
 {c:'Learn',h:'learn-videos',q:'.vhero',m:'.vhero .btn|.vhero a',t:'Rather watch?',p:`${V} chosen videos, sorted by subject. The site remembers where you stopped.`},
 {c:'Learn',h:'learn-terms',q:'.prac',m:'#fc2',t:'A word you do not know?',p:'The glossary explains every term in a sentence or two. Turn the cards to practise.'},
 {c:'Premium',e:1,h:'plans',q:ph?'.sh.fr':'.fr+.sh.pm|#both .sheets',m:'~.fr .amt b',t:'All of that is free',p:'Everything you have seen so far stays free. Free is for looking things up. Premium, when it opens, is for being told.'},
 {c:'Premium',e:1,h:'plans',q:pr('report'),m:'~#ex-report .big b',t:'An email when a company reports',p:'You choose the companies. When one of them files, you get the figures beside the same quarter a year earlier, with a link to the original.'},
 {c:'Premium',h:'plans',q:pr('investor'),m:pm('investor'),t:'An email when an investor moves',p:'Follow the investors you care about, and hear what they bought and sold when their filing comes out.'},
 {c:'Premium',h:'plans',q:pr('week'),m:pm('week'),t:'Or one email a week',p:'If every filing is too much, one summary shows what your companies filed and which reports are coming.'},
 {c:'Premium',h:'plans',q:pr('excel'),m:pm('excel'),t:'The figures in your own file',p:'The history of any company in one file, by year and by quarter, for Excel, Google Sheets or Numbers.'},
 {c:'Premium',e:1,h:'plans',q:'.sh.pm',m:'.sh.pm .stamp',at:'l',t:'Not on sale yet',p:'The price you see is the planned one, and there is nothing to pay today. Join the list, and we will write to you when it opens.'}]};
let el=null,A=[],T=[],i=-1,cur=null,run=0,back=null,moving=false,tick=0,shape='',drawn='',short=false;
const E={};
const seen=()=>{try{return !!localStorage.getItem(KEY)}catch{return true}},mark=()=>{try{localStorage.setItem(KEY,'1')}catch{}};
const REST=['#skip','#app','#fab','#music','#mnu','#cons'],rest=on=>REST.forEach(q=>{const e=$(q);if(e)e.inert=on});
/* the first of the alternatives that can be seen, as one box */
const find=(q,first)=>{if(!q)return null;if(q==='globe'){const s=$('#sky'),g=s?.dataset.g?.split(',').map(Number);if(!g)return null;const r=s.getBoundingClientRect(),[x,y,R]=g;return{l:r.left+x-R,t:r.top+y-R,r:r.left+x+R,b:r.top+y+R}}
 for(const alt of q.split('|')){const line=alt[0]==='~',N=(line?alt.slice(1):alt).split('+').map(s=>{try{return $$(s).find(e=>!e.hidden&&e.getClientRects().length)}catch{return null}}).filter(Boolean);if(!N.length)continue;let R=N.map(e=>e.getBoundingClientRect());
  if(first&&line){const g=document.createRange();g.selectNodeContents(N[0]);const L=[...g.getClientRects()].filter(r=>r.width>4);if(L.length){const y=L.at(-1).bottom;R=L.filter(r=>Math.abs(r.bottom-y)<8)}}else if(first&&/^(H\d|B|DD|P|SPAN)$/.test(N[0].tagName)&&N[0].textContent.trim()){const g=document.createRange();g.selectNodeContents(N[0]);R=[g.getBoundingClientRect()]}
  return{l:Math.min(...R.map(r=>r.left)),t:Math.min(...R.map(r=>r.top)),r:Math.max(...R.map(r=>r.right)),b:Math.max(...R.map(r=>r.bottom)),line}}return null};
const head=()=>Math.max(E.top?.offsetHeight||0,$('.top')?.getBoundingClientRect().bottom||0);
/* the free part of the screen: under the chapters, above the words or beside them */
const stage=()=>{const W=root.clientWidth,H=innerHeight,c=E.cap.getBoundingClientRect(),m=el.dataset.m,top=cur.q==='globe'?E.top.offsetHeight+6:head()+10;return m==='l'?{l:c.right+20,t:top,r:W-14,b:H-14}:m==='r'?{l:14,t:top,r:c.left-20,b:H-14}:m==='t'?{l:0,t:E.words.getBoundingClientRect().bottom,r:W,b:H}:{l:8,t:top,r:W-8,b:c.top-2}};
const lay=()=>{const g=cur.q==='globe';el.dataset.m=cur.at&&innerWidth>(g?900:999)&&innerHeight>=(g?0:560)?(document.dir==='rtl'&&cur.h===''?{l:'r',r:'l'}[cur.at]:cur.at):g?'t':'b';el.classList.toggle('round',cur.q==='globe')};
const place=()=>{if(!el||!cur)return false;const b=find(cur.q);if(!b)return false;const s=stage(),p=phone()?9:22,v=phone()?8:14;let l=Math.max(s.l,b.l-p),t=Math.max(s.t,b.t-v),r=Math.min(s.r,b.r+p),z=Math.min(s.b,b.b+v);
 if(cur.q==='globe'){const R=el.dataset.m==='t'?(b.r-b.l)/2+6:Math.min((b.r-b.l)/2+10,(s.b-s.t)/2),x=(b.l+b.r)/2,y=(b.t+b.b)/2;l=x-R;r=x+R;t=y-R;z=y+R}
 const key=[l,t,r,z].map(Math.round).join();if(key!==shape){shape=key;Object.assign(E.lit.style,{left:l+'px',top:t+'px',width:Math.max(0,r-l)+'px',height:Math.max(0,z-t)+'px'})}
 E.lit.classList.toggle('cut',b.b>s.b+4&&cur.q!=='globe');return z-t>40&&r-l>40?{l,t,r,b:z}:false};
/* brings the lit part under the chapters, in the middle of the free space when it is small */
const scroll=()=>{if(cur.h==='')return scrollTo(0,0);const b=find(cur.q);if(!b)return;const s=stage(),free=s.b-s.t-(b.b-b.t);scrollTo(0,Math.max(0,scrollY+b.t-s.t-Math.max(20,free/2)))};
/* the pencil: a loop around a detail, or a line under words. The hand is steady for the same stop, and different for every stop */
const pencil=(quick)=>{const g=find(cur.m,1),lit=E.lit.getBoundingClientRect(),P=E.pen;if(!g||g.b>lit.bottom+4||g.t<lit.top-4||g.r-g.l<8||g.l>lit.right-20){drawn='';P.innerHTML='';return}
 const r={...g,r:Math.min(g.r,lit.right-10)},key=[r.l,r.t,r.r,r.b].map(Math.round).join();if(key===drawn)return;const again=drawn;drawn=key;
 let n=i*7+3;const j=k=>{n=(n*16807+11)%2147483647;return((n%1000)/1000-.5)*k},w=r.r-r.l,h=r.b-r.t;let d='';
 if(g.line){const y=r.b+3;d=`M${r.l-4+j(5)} ${y+j(3)}C${r.l+w*.3} ${y-3+j(3)} ${r.l+w*.65} ${y+3+j(3)} ${r.r+5} ${y-2+j(3)}`;if(w<620)d+=`C${r.r-w*.2} ${y+4} ${r.l+w*.55} ${y+5+j(2)} ${r.l+w*.28} ${y+7+j(2)}`}
 else{const x=(r.l+r.r)/2,y=(r.t+r.b)/2,a=w/2+Math.min(24,9+w*.035),b=h/2+Math.min(16,8+h*.05),e=w/h>3?.42:.62,pt=(t,q)=>{const c=Math.cos(t),s=Math.sin(t);return[x+Math.sign(c)*Math.abs(c)**e*a*q+j(2.2),y+Math.sign(s)*Math.abs(s)**(e+.12)*b*q+j(2.2)]},K=30,pts=[];for(let k=0;k<=K+3;k++)pts.push(pt(-2.5+k/K*Math.PI*2,1.045-.075*k/K));d=`M${pts[0]}`;for(let k=1;k<pts.length-1;k++){const m=[(pts[k][0]+pts[k+1][0])/2,(pts[k][1]+pts[k+1][1])/2];d+=`Q${pts[k]} ${m}`}}
 P.innerHTML=`<path pathLength="1" d="${d}"/><path pathLength="1" class="b" d="${d}"/>`;P.classList.toggle('draw',!quick&&!again&&!calm())};
/* opens an address the way a click on a link does */
const open=h=>{const a=document.createElement('a');a.href='#'+h;a.hidden=true;document.body.append(a);moving=true;a.click();a.remove();setTimeout(()=>{moving=false},400)};
const wipe=()=>{const q=$('#q');if(q?.value){q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))}const h=$('#hits');if(h)h.hidden=true};
const build=()=>{if(el)return;back=document.activeElement;el=document.createElement('div');el.id='tour';el.dir='ltr';el.lang='en';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','tu-t');
 el.innerHTML=`<div class="tu-o" aria-hidden="true"></div><svg class="tu-p" aria-hidden="true"></svg><div class="tu-k" aria-hidden="true"></div><header class="tu-h"><nav aria-label="Chapters of the tour"></nav><button type="button" class="tu-x" data-t="x">Leave the tour</button></header><section class="tu-c"><div class="tu-w" aria-live="polite"><h2 id="tu-t"></h2><p id="tu-p"></p></div><div class="tu-a"></div></section>`;document.body.append(el);
 Object.assign(E,{lit:$('.tu-o',el),pen:$('.tu-p',el),top:$('.tu-h',el),nav:$('.tu-h nav',el),cap:$('.tu-c',el),words:$('.tu-w',el),act:$('.tu-a',el)});root.classList.add('touring');rest(true);
 el.addEventListener('click',e=>{const b=el&&e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;if(a==='x')end();else if(a==='all')begin(false);else if(a==='few')begin(true);else if(a==='n')go(i+1);else if(a==='b')go(i-1);else if(a==='c')go(+b.dataset.i);else if(a==='find')end(true)});
 /* the page behind stays where the tour put it */
 ['wheel','touchmove'].forEach(t=>el.addEventListener(t,e=>{if(!e.target.closest('.tu-c')||E.cap.scrollHeight<=E.cap.clientHeight)e.preventDefault()},{passive:false}))};
const chapters=()=>{const C=[...new Set(T.map(s=>s.c))],now=T[i]?.c;E.nav.innerHTML=C.map(c=>{const I=T.map((s,k)=>s.c===c?k:-1).filter(k=>k>=0);return `<button type="button" data-t="c" data-i="${I[0]}" ${c===now?'aria-current="step"':''}><span>${c}</span><i aria-hidden="true">${I.map(k=>`<u class="${k<=i?'on':''}"></u>`).join('')}</i></button>`}).join('')};
const say=(s,act)=>{$('h2',E.words).textContent=s.t;$('p',E.words).textContent=s.p;if(act!==undefined&&E.act.dataset.k!==act.k){E.act.dataset.k=act.k;E.act.innerHTML=act.html;$('[data-main]',E.act)?.focus({preventScroll:true})}const c=$('.tu-i',E.act);if(c){c.textContent=`${i+1} of ${T.length}`;$('.tu-n',E.act).textContent=i===T.length-1?'Finish':'Next';$('.tu-b',E.act).disabled=!i}if(!calm())[...E.words.children].forEach((e,k)=>e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,delay:60+k*70,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))};
/* lights out, the page changes in the dark, lights on, and then the pencil */
const show=async(s,act,after)=>{const me=++run,on=()=>el&&me===run;clearInterval(tick);const was=cur;cur=s;drawn='';E.pen.innerHTML='';el.classList.add('dark');if(was&&!calm())await wait(200);if(!on())return;
 lay();say(s,act);const from=S.here(),same=from===s.h&&!s.quiz&&!was?.quiz||s.h===CO&&from.startsWith(CO+'-')&&was?.c===s.c;if(s.quiz)S.lib?.quiz(BOOK);if(was?.h===''&&s.h!=='')wipe();
 if(!same){if(from===s.h){moving=true;S.route();setTimeout(()=>{moving=false},400)}else open(s.h)}rest(true);shape='';
 let last='',ok=0;for(let k=0;k<45&&ok<2;k++){await wait(k?70:40);if(!on())return;rest(true);if(find(s.q)){scroll();const b=find(s.q),key=b&&[b.l,b.t,b.r,b.b].map(Math.round).join();ok=key===last?ok+1:0;last=key}}
 if(dlg.open)dlg.close();place();el.classList.remove('dark');const y=scrollY;let k=0;
 tick=setInterval(()=>{if(!on())return clearInterval(tick);rest(true);const b=find(s.q),st=stage();if(k++<25&&b&&s.h!==''&&(scrollY!==y||b.t>st.b-60||b.b<st.t+60))scroll();if(place()&&k>(calm()?0:5))pencil()},90);
 after?.(on);s.go?.(on)};
const HOME={h:'',q:'globe',at:'l'};
const mins=n=>Math.max(1,Math.round(n*9/60));
const invite=()=>{A=STOPS();T=[];i=-1;mark();build();el.classList.add('hall');E.nav.innerHTML=`<span class="tu-l" translate="no">${S.ic('logo',20)}StockSearch</span>`;const f=A.filter(s=>s.e).length;
 show({...HOME,t:'Let us show you around.',p:'We turn down the lights and show you the site one part at a time, from finding a company to the books, the quizzes and Premium.'},{k:'in',html:`<button type="button" class="tu-n" data-t="all" data-main>Take the full tour<small>${A.length} stops, about ${mins(A.length)} minutes</small></button><button type="button" class="tu-n tu-2" data-t="few">Only the essentials<small>${f} stops, about ${mins(f)} minutes</small></button><button type="button" class="tu-x" data-t="x">Not now</button>`})};
const begin=few=>{short=few;T=few?A.filter(s=>s.e):A;el.classList.remove('hall');ext.touring=true;go(0)};
const go=n=>{if(n<0||n>T.length)return;ext.touring=true;i=n;if(n===T.length){chapters();el.classList.add('hall');show({...HOME,t:'Now it is your turn.',p:'Look up a company you know, or one you have always wondered about. The tour stays under the gear, if you want it again.'},{k:'end',html:`<button type="button" class="tu-n" data-t="find" data-main>Search a company</button>${short?'<button type="button" class="tu-x" data-t="all">Take the full tour</button>':''}`});return}
 el.classList.remove('hall');chapters();show(T[n],{k:'go',html:'<button type="button" class="tu-n" data-t="n" data-main>Next</button><button type="button" class="tu-b" data-t="b">Back</button><span class="tu-i"></span>'})};
const end=look=>{clearInterval(tick);run++;wipe();const mid=i>=0&&i<T.length;i=-1;cur=null;mark();rest(false);root.classList.remove('touring');const e=el;el=null;e.classList.add('out');setTimeout(()=>e.remove(),calm()?0:420);
 if(ext.touring){ext.touring=false;if(mid&&S.here()){const y=scrollY;S.route();scrollTo(0,y)}}
 if(look){scrollTo(0,0);$('#q')?.focus()}else if(back?.isConnected)back.focus?.({preventScroll:true})};
S.tour={start:()=>{if(el)return;if(dlg.open)dlg.close();if(S.here())open('');invite()},at:n=>{if(!el)S.tour.start();if(!T.length)begin(false);go(n)},on:()=>!!el};
document.addEventListener('click',e=>{if(e.target.closest?.('[data-tour]'))S.tour.start()});
document.addEventListener('keydown',e=>{if(!el)return;const at=i>=0&&i<T.length;if(e.key==='Escape')end();else if(at&&e.key==='ArrowRight')go(i+1);else if(at&&i&&e.key==='ArrowLeft')go(i-1);else if(!/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown)$/.test(e.key)&&!(e.key===' '&&!e.target.closest?.('button')))return;e.preventDefault();e.stopPropagation()},true);
/* the browser's own Back button leaves the tour on the page it opened */
addEventListener('ss-page',()=>{if(el&&!moving)end()});
addEventListener('resize',()=>{if(!el||!cur)return;shape=drawn='';E.pen.innerHTML='';lay();scroll();place()});
/* offered once, on the home page, and only to someone who has not started doing something else */
let busy=false;const doing=()=>{busy=true};['pointerdown','keydown'].forEach(t=>addEventListener(t,doing,{once:true}));addEventListener('ss-page',()=>{busy=false});
if(!seen()){const t=setInterval(()=>{if(seen()||el)return clearInterval(t);const s=ext.signed?.();if(S.here()||document.hidden||busy||dlg.open||scrollY>innerHeight*.5||root.matches('.walled,.reading,.watching,.mn-on')||s===null||s&&!store.get('pr',null)||!$('#sky')?.dataset.g)return;clearInterval(t);invite()},1000)}
})();
