// The guided tour: ten stops on the real pages, in English only. Offered once, on the first visit to the home page, and always open from the gear and the footer. Pages it opens do not count against the free look (account.js) and the valuation does not ask for a price (app.js), through S.ext.touring. Styles are in css/tour.css.
(() => {
const S=window.SS;if(!S)return;
const {$,$$,store,ext,dlg,COUNT}=S,root=document.documentElement,KEY='ss-tour',CO='AAPL';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,phone=()=>innerWidth<760;
/* address, what is lit (the first that exists, or several together with +), title, text */
const STOPS=()=>[
 ['','.find.big+#hits','Start with any company',`Type a name or a ticker. There are ${COUNT} US-listed companies here, with figures read from their SEC filings.`],
 [CO,'#cp-sky','See the whole story first','Every company opens with its sales and profit over the years, so you can tell in seconds where it has been.','left'],
 [CO,'#strip','Four questions, answered','Is it growing? Is it profitable? Does it bring in cash? Does it owe much? Each answer is set against its own sector.'],
 [CO+'-business','.cp-f|#panel','Follow the money','What the company sells, what each part costs, and what is left at the end as profit.'],
 [CO+'-valuation','.pxf+#panel','Test what it is worth','Enter today’s share price and your own growth assumptions. The result is your estimate, not a recommendation.'],
 ['finder','.ask+.opts.big','No company in mind?','Answer five short questions and get a list of companies to look into.'],
 ['screener','.sc-f+.sct-w','Or sort through all of them','Filter by sector, size, growth and margin. Tick up to five companies to compare them side by side.'],
 ['investors','.ivs|.page>div:has(article)|.page>ul|#main .page','See what well-known investors hold','Their reported holdings, taken from the filings they must send to the SEC.'],
 ['learn','.lhero|#main .page','New to this? Learn here','Ten short lessons from zero, plus books and videos you can read and watch on the site.'],
 ['mine','.mempty|.mhero|#main .page','Keep what matters to you','Follow your companies, build a portfolio, and get an alert here when one of them files a new report.']];
let el=null,spot,card,i=-1,T=null,moving=false,back=null,tick=0,typing=0,shape='';
const seen=()=>{try{return !!localStorage.getItem(KEY)}catch{return true}},mark=()=>{try{localStorage.setItem(KEY,'1')}catch{}};
const REST=['#skip','#app','#fab','#music','#mnu','#cons'],rest=on=>REST.forEach(q=>{const e=$(q);if(e)e.inert=on});
const box=()=>{const now=T[i];if(!now)return null;for(const alt of now[1].split('|')){const E=alt.split('+').map(q=>$(q)).filter(e=>e&&!e.hidden&&e.getClientRects().length);if(!E.length)continue;const R=E.map(e=>e.getBoundingClientRect());return{l:Math.min(...R.map(r=>r.left)),t:Math.min(...R.map(r=>r.top)),r:Math.max(...R.map(r=>r.right)),b:Math.max(...R.map(r=>r.bottom)),first:E[0]}}return null};
const head=()=>$('.top')?.getBoundingClientRect().bottom||0;
/* the light follows its target, because pages fill in while they load */
const place=()=>{if(!el||i<0)return;const b=box(),W=root.clientWidth,H=innerHeight,p=phone()?6:10,cw=card.offsetWidth,ch=card.offsetHeight;if(!b)return;
 const low=phone()?H-ch-24:H-12,x=Math.max(6,b.l-p),y=Math.max(head()+6,b.t-p),r=Math.min(W-6,b.r+p),z=Math.min(low,b.b+p),key=[x,y,r,z,cw,ch,W,H].map(Math.round).join();if(key===shape)return;shape=key;
 Object.assign(spot.style,{left:x+'px',top:y+'px',width:Math.max(0,r-x)+'px',height:Math.max(0,z-y)+'px'});el.classList.add('lit');
 let cx,cy;if(phone()){cx=(W-cw)/2;cy=H-ch-12}else if(W-r>=cw+32){cx=r+18;cy=y}else if(x>=cw+32){cx=x-cw-18;cy=y}else if(H-z>=ch+30){cx=x;cy=z+18}else if(y-head()>=ch+30){cx=x;cy=y-ch-18}else{cx=T[i][4]?x+22:r-cw-22;cy=z-ch-22}
 card.style.transform=`translate(${Math.round(Math.min(Math.max(12,cx),W-cw-12))}px,${Math.round(Math.min(Math.max(12,cy),H-ch-12))}px)`};
/* the target starts under the top bar, with room below it for the card when both fit. The first screen of the home page stays where it is */
const scroll=()=>{const b=box();if(!b)return;if(!i)return scrollTo(0,0);const ch=card.offsetHeight,room=innerHeight-head()-(phone()?ch+30:0),h=b.b-b.t,wide=!phone()&&b.r-b.l>root.clientWidth-card.offsetWidth-60,free=wide?room-h-ch-52:(room-h)/2.6;scrollTo(0,Math.max(0,scrollY+b.t-head()-Math.min(110,Math.max(18,free))))};
/* opens an address the way a click on a link does */
const open=h=>{const a=document.createElement('a');a.href='#'+h;a.hidden=true;document.body.append(a);moving=true;a.click();a.remove();setTimeout(()=>{moving=false},400)};
const type=()=>{const q=$('#q');if(!q)return;clearInterval(typing);const w='Apple';let n=calm()?w.length-1:0;q.value='';typing=setInterval(()=>{if(!q.isConnected||i!==0)return clearInterval(typing);q.value=w.slice(0,++n);q.dispatchEvent(new Event('input',{bubbles:true}));if(n>=w.length)clearInterval(typing)},130)};
const wipe=()=>{clearInterval(typing);const q=$('#q');if(q?.value){q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))}const h=$('#hits');if(h)h.hidden=true};
/* the bars of the logo, one for every stop */
const steps=()=>`<ol class="tu-s" aria-hidden="true">${T.map((_,j)=>`<li class="${j<=i?'on':''}" style="height:${Math.round(6+16*((j+1)/T.length)**1.4)}px"></li>`).join('')}</ol>`;
const write=(h,p,act,x='')=>{card.innerHTML=`<div class="tu-h">${i>=0&&i<T.length?`${steps()}<span>${i+1} of ${T.length}</span>`:`<span class="tu-l" translate="no">${S.ic('logo',20)}StockSearch</span>`}<button type="button" class="ib" data-t="x" aria-label="Close the tour">${S.ic('x',18)}</button></div><div class="tu-b"><h2 id="tu-t">${h}</h2><p id="tu-p">${p}</p></div><div class="tu-a">${act}</div>${x}`;if(!calm())$('.tu-b',card).animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});$('[data-main]',card)?.focus({preventScroll:true})};
const build=()=>{if(el)return;back=document.activeElement;el=document.createElement('div');el.id='tour';el.dir='ltr';el.lang='en';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','tu-t');el.setAttribute('aria-describedby','tu-p');el.innerHTML='<div class="tu-o"></div><section class="tu-c"></section>';document.body.append(el);spot=$('.tu-o',el);card=$('.tu-c',el);root.classList.add('touring');rest(true);
 el.addEventListener('click',e=>{const a=e.target.closest('[data-t]')?.dataset.t;if(a==='x')end();else if(a==='go')go(0);else if(a==='n')go(i+1);else if(a==='b')go(i-1);else if(a==='find')end(true)})};
/* in the middle of the screen: the invitation and the last word */
const centre=()=>{shape='';el.classList.remove('lit');el.classList.add('mid');card.style.transform=`translate(${Math.round((root.clientWidth-card.offsetWidth)/2)}px,${Math.round(phone()?innerHeight-card.offsetHeight-12:(innerHeight-card.offsetHeight)/2)}px)`};
const invite=()=>{T=STOPS();i=-1;mark();build();write('New here? Take a one-minute tour.','Ten short stops, from finding a company to working out what it might be worth. Leave whenever you like.','<button type="button" class="btn main" data-t="go" data-main>Show me around</button><button type="button" class="btn" data-t="x">Not now</button>','<p class="tu-f">You can always find the tour again under the gear.</p>');centre();el.classList.add('soft')};
const go=n=>{if(n<0)return;if(n===0)wipe();ext.touring=true;clearInterval(typing);clearInterval(tick);
 if(n>=T.length){i=n;open('');write('Now it is your turn.','Search for a company you know, or one you have always wondered about.','<button type="button" class="btn main" data-t="find" data-main>Search a company</button>');centre();rest(true);return}
 const was=i;i=n;el.classList.remove('mid','soft');const [h,,t,p]=T[n],from=S.here();
 write(t,p,`${n?'<button type="button" class="btn" data-t="b">Back</button>':''}<button type="button" class="btn main" data-t="n" data-main>${n===T.length-1?'Finish':'Next'}</button>`);
 const same=from===h||h===CO&&from.startsWith(CO+'-')&&was>=0;if(!same)open(h);rest(true);shape='';
 let k=0,done=false;const step=()=>{if(i!==n||!el)return;rest(true);const b=box();if(b&&(!done||k<14)&&k%3===0){scroll();done=true}if(b)place();k++};
 setTimeout(()=>{if(!el||i!==n)return;step();if(n===0)type();tick=setInterval(step,120)},same?0:60)};
const end=find=>{clearInterval(tick);wipe();const mid=i>=0&&i<T.length;i=-1;mark();rest(false);root.classList.remove('touring');const e=el;el=null;e.classList.add('out');setTimeout(()=>e.remove(),calm()?0:220);
 if(ext.touring){ext.touring=false;if(mid&&S.here()){const y=scrollY;S.route();scrollTo(0,y)}}
 if(find||!mid&&$('.find.big')){if(find){scrollTo(0,0);$('#q')?.focus()}else back?.isConnected&&back.focus?.({preventScroll:true})}};
S.tour={start:()=>{if(el)return;if(dlg.open)dlg.close();T=STOPS();build();go(0)},on:()=>!!el};
document.addEventListener('click',e=>{if(e.target.closest?.('[data-tour]'))S.tour.start()});
document.addEventListener('keydown',e=>{if(!el)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end()}else if(i>=0&&i<T.length&&e.key==='ArrowRight'){e.preventDefault();go(i+1)}else if(i>0&&i<T.length&&e.key==='ArrowLeft'){e.preventDefault();go(i-1)}},true);
/* the browser's own Back button leaves the tour on the page it opened */
addEventListener('ss-page',()=>{if(el&&!moving)end()});
addEventListener('resize',()=>{if(!el)return;shape='';if(i<0||i>=T.length)centre();else{scroll();place()}});
/* offered once, on the home page, and only to someone who has not started doing something else */
let busy=false;const doing=()=>{busy=true};['pointerdown','keydown'].forEach(t=>addEventListener(t,doing,{once:true}));addEventListener('ss-page',()=>{busy=false});
if(!seen()){const t=setInterval(()=>{if(seen()||el)return clearInterval(t);const s=ext.signed?.();if(S.here()||document.hidden||busy||dlg.open||scrollY>innerHeight*.5||root.matches('.walled,.reading,.watching,.mn-on')||s===null||s&&!store.get('pr',null))return;clearInterval(t);invite()},1000)}
})();
