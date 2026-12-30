// The side menu of phones: an arrow in the top bar opens it, and the same arrow closes it. A section with parts opens them inside the menu, so phones need no second row of links. Wide screens keep the menu in the top bar. Styles are in css/menu.css.
(() => {
const S=window.SS;if(!S)return;
const {L,$,$$,ic,ext}=S,root=document.documentElement,app=$('#app');
const own={home:'<path d="m4 11 8-7 8 7"/><path d="M6 9.500V20h12V9.500"/><path d="M10 20v-5h4v5"/>',gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>',arrow:'<path d="m9 5 7 7-7 7"/>',more:'<path d="m6 9 6 6 6-6"/>'};
const pic=(n,z=21)=>own[n]?`<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${own[n]}</svg>`:ic(n,z);
/* address, name, icon and the name of the page in frame() */
const ITEMS=()=>[['',L('דף הבית','Home'),'home','home'],['finder',L('מציאת מניה','Find a stock'),'aim','finder'],['screener',L('סורק','Screener'),'bars','screener'],['news',L('חדשות','News'),'note','news'],['investors',L('משקיעים','Investors'),'group','investors'],['learn',L('לימוד','Learn'),'bulb','learn'],['mine',L('המניות שלי','My stocks'),'case','mine'],
 ...(S.accounts?[['plans',L('פרימיום','Premium'),'star','plans'],['settings',L('הגדרות','Settings'),'gear','account']]:[])];
const PARTS=()=>({screener:[['screener',L('סורק מניות','Stock screener')],['compare',L('השוואה','Compare')]],...Object.fromEntries(Object.entries(S.parts||{}).map(([i,f])=>[i,f()]))});
/* the parts of the company on the page, taken from its own list, which wide screens show at the side */
const firm=()=>{const b=$('#side'),h=$('.cp h1');return b&&h?[h.textContent.trim(),$$(':scope>div',b).map(d=>[$('p',d).textContent,$$('a',d).map(a=>[a.getAttribute('href').slice(1),a.textContent.trim(),0,!!a.ariaCurrent])])]:null};
const box=document.createElement('div');box.id='mnu';box.innerHTML='<div class="mn-b"></div><div class="mn-p"><nav id="mnn"></nav><button type="button" id="mnb" aria-controls="mnn" aria-expanded="false"></button></div>';
app.before(box);
const btn=$('#mnb'),nav=$('#mnn'),small=matchMedia('(max-width:900px)');let open=false;
const name=()=>btn.setAttribute('aria-label',open?L('סגירת התפריט','Close the menu'):L('פתיחת התפריט','Open the menu'));
/* while the menu is open, the page behind it can not be reached or scrolled */
const set=(on,back)=>{if(on===open)return;open=on;if(on)draw(view);box.classList.toggle('on',on);root.classList.toggle('mn-on',on);btn.setAttribute('aria-expanded',on);nav.inert=!on;['#skip','#app','#fab','#cons','#music'].forEach(q=>{const e=$(q);if(e)e.inert=on});name();
 if(on){const c=$('[aria-current]',nav)||$('a',nav);c.focus({preventScroll:true});c.scrollIntoView({block:'center'})}else if(back)btn.focus({preventScroll:true})};
let view='',N=0,jump=false;
/* a part of the company starts below its summary, so the page moves down to it */
const land=()=>{if(!jump)return;jump=false;$('#ph')?.scrollIntoView({block:'start'})};
const link=([h,n,c,on],now)=>`<li><a href="#${h}" ${on||h===now?'aria-current="page"':''}><span>${n}</span>${c?`<i>${c}</i>`:''}</a></li>`;
const group=(n,i,html,on,x='')=>{const id='mn'+N++;return `<li class="mn-g${on?' at':''}${x}"><button type="button" aria-expanded="${on}" aria-controls="${id}">${pic(i)}<span>${n}</span>${pic('more',18)}</button><div id="${id}" ${on?'':'hidden'}>${html}</div></li>`};
const draw=v=>{view=v;N=0;const P=PARTS(),F=v==='stock'&&firm(),now=$('main :is(.tabs,.seg) a[aria-current]')?.getAttribute('href').slice(1);
 nav.setAttribute('aria-label',L('תפריט','Menu'));nav.innerHTML=`<p class="mn-t" dir="ltr" translate="no">${ic('logo',22)}<b>StockSearch</b></p><ul>${F?group(`<bdi>${S.esc(F[0])}</bdi>`,'tag',F[1].map(([t,x])=>`<p>${t}</p><ul>${x.map(y=>link(y)).join('')}</ul>`).join(''),true,' mn-c'):''}${ITEMS().map(([h,n,i,w])=>P[h]?group(n,i,`<ul>${P[h].map(y=>link(y,v===w?now:'')).join('')}</ul>`,v===w):`<li><a href="#${h}" ${v===w?'aria-current="page"':''}>${pic(i)}<span>${n}</span></a></li>`).join('')}</ul><button type="button" id="mnl">${ic('globe',21)}<span translate="no">${$('#lang span')?.textContent||''}</span></button>`;
 btn.innerHTML=pic('arrow',20);name();nav.inert=!open;
 /* one section is open at a time */
 $$('.mn-g>button',nav).forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-expanded')!=='true';$$('.mn-g>button',nav).forEach(x=>{const y=on&&x===b;x.setAttribute('aria-expanded',y);x.nextElementSibling.hidden=!y});if(on)b.parentElement.scrollIntoView({block:'nearest'})});
 $$('a',nav).forEach(a=>a.onclick=()=>{set(false);if(a.closest('.mn-c')){jump=true;setTimeout(land,60)}});$('#mnl').onclick=()=>{set(false);$('#lang').click()}};
btn.onclick=()=>set(!open,true);$('.mn-b',box).onclick=()=>set(false,true);
document.addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();set(false,true)}});
small.addEventListener('change',()=>set(false));addEventListener('ss-page',()=>{set(false);land()});
const fr=ext.framed;ext.framed=v=>{fr?.(v);draw(v)};
})();
