// Small movements across the site: a page settles in, bars grow once, sheets land when they come into view.
// Figures never move while someone is changing them, and nothing moves for people who asked their device for less motion.
// The plans page has its own motion in plans.js.
(() => {
const S=window.SS;if(!S)return;
const calm=matchMedia('(prefers-reduced-motion:reduce)'),EASE='cubic-bezier(.22,1,.36,1)',$$=(q,e=document)=>[...e.querySelectorAll(q)];
const move=(e,from,o)=>e.animate([from,{opacity:1,transform:'none'}],{duration:500,easing:EASE,fill:'backwards',...o});
/* new colours open as a circle from the point that was pressed. The circle starts closed in the style sheet (.veil, css/account.css), so the new colours are never seen before it opens, and the opening waits for the lines behind the page to be drawn in their new colours */
S.ext.veil=(x,y,f)=>{const r=document.documentElement;if(calm.matches||!document.startViewTransition||r.classList.contains('veil'))return f();const R=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+2;r.style.setProperty('--vx',x+'px');r.style.setProperty('--vy',y+'px');r.classList.add('veil');
 const done=()=>{r.classList.remove('veil');dispatchEvent(new Event('ss-veiled'))};
 const t=document.startViewTransition(async()=>{f();await Promise.race([Promise.resolve(LOOK.ready?.()),new Promise(q=>setTimeout(q,260))])});
 t.ready.then(()=>r.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:Math.min(900,520+R*.22),easing:'cubic-bezier(.45,.05,.2,1)',fill:'forwards',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});t.finished.then(done,done)};
const seenIt=k=>{try{const v=sessionStorage.getItem(k);sessionStorage.setItem(k,'1');return !!v}catch{return true}};

/* bars grow from their zero line. Those further down wait until they are on the screen */
const BARS=[['.plot','.col i b',e=>['scaleY(0)',e.classList.contains('neg')?'50% 0':'50% 100%']],['.hb','.ht b',e=>['scaleX(0)',e.classList.contains('neg')?'100% 50%':'0 50%']],['.shr','.sb b',()=>['scaleX(0)',document.dir==='rtl'?'100% 50%':'0 50%']]];
let all=[];
const bars=root=>{if(calm.matches)return;const wait=new Map,io=new IntersectionObserver(E=>E.forEach(x=>{if(!x.isIntersecting)return;io.unobserve(x.target);wait.get(x.target)?.forEach(a=>a.play())}),{rootMargin:'0px 0px -12% 0px'});all.push(io);
 for(const [box,bar,from] of BARS)$$(box,root).forEach(p=>{const B=$$(bar,p),r=p.getBoundingClientRect(),now=r.height>0&&r.top<innerHeight*.88;
  const A=B.slice(0,box==='.plot'?240:40).map((e,i,L)=>{const [t,o]=from(e);e.style.transformOrigin=o;const a=e.animate([{transform:t},{transform:'none'}],{duration:480,delay:i/L.length*Math.min(260,L.length*24),easing:EASE,fill:'backwards'});if(!now)a.pause();return a});
  if(!now&&A.length){wait.set(p,A);io.observe(p)}})};

/* anything marked data-in gets the class "in" once it is on the screen; the styles do the rest */
const land=()=>$$('[data-in]:not(.in)').forEach(e=>{const o=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting)){o.disconnect();e.classList.add('in')}},{threshold:.3});o.observe(e)});

let was='';
const opened=()=>{if(calm.matches)return;const key=S.here(),co=key.split('-')[0],same=was&&co===was.split('-')[0]&&S.by(co);was=key||'home';
 const home=!!document.querySelector('.sky');
 if(home){if(!seenIt('ss-in'))$$('.sky h1,.sky .find,.sky-a').forEach((e,i)=>move(e,{opacity:0,transform:`translateY(${[22,14,10][i]}px)`},{duration:[700,560,480][i],delay:[0,110,190][i]}))}
 else if(key!=='plans'){const e=document.querySelector(same?'#panel':'#main');e?.animate([{opacity:.35},{opacity:1}],{duration:180,easing:'ease-out'})}
 if(!seenIt('ss-pgo')){const p=document.querySelector('.pgo');if(p)move(p,{opacity:0,transform:'translateY(-18px) rotate(-7deg)'},{duration:620,delay:650})}
 all.forEach(o=>o.disconnect());all=[];bars(document.querySelector('#main'))};
/* the same sections drawn again, or filled in after their figures have loaded */
/* a row that slides sideways, so long lists do not make a long page: <section class="rail"><h2>…</h2><ul>…</ul></section>. Two arrows for a mouse, a finger on a phone */
S.rails=()=>document.querySelectorAll('.rail:not(.set)').forEach(r=>{const u=r.querySelector('ul');if(!u?.children.length)return;r.classList.add('set');const he=document.dir==='rtl',s=document.createElement('span');s.className='ra';s.innerHTML=[[-1,S.L('הקודמים','Back'),'prev','next'],[1,S.L('הבאים','More'),'next','prev']].map(([d,t,a,b])=>`<button type="button" data-g="${d}" aria-label="${t}">${S.ic(he?b:a,19)}</button>`).join('');r.append(s);
 const [a,b]=s.children,see=()=>{const x=Math.abs(u.scrollLeft),m=u.scrollWidth-u.clientWidth;r.classList.toggle('more',m>8);a.disabled=x<4;b.disabled=x>m-4;r.classList.toggle('at0',x<4);r.classList.toggle('at1',x>m-4)};
 s.onclick=e=>{const g=e.target.closest('button');if(g)u.scrollBy({left:+g.dataset.g*(he?-1:1)*u.clientWidth*.85,behavior:document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};u.addEventListener('scroll',see,{passive:true});new ResizeObserver(see).observe(u);see()});
S.grow=bars;document.documentElement.classList.add('mo');const fr=S.ext.framed;S.ext.framed=v=>{fr?.(v);S.rails();land()};
/* the line under a tab, and the mark beside a section, slide from the one that was open before to the one that is open now */
const were=new Map,NAVS=[['.tabs','[aria-current]','::after'],['.seg','[aria-current],[aria-pressed=true]','::after'],['.vx-vm','[aria-pressed=true]','::after'],['.cp .side','[aria-current]','::before']];
const slide=()=>{for(const [q,on,mark] of NAVS)for(const n of $$(q)){const a=n.querySelector(on);if(!a)continue;const key=q+(n.getAttribute('aria-label')||''),b=n.getBoundingClientRect(),r=a.getBoundingClientRect(),x=r.left-b.left+n.scrollLeft,y=r.top-b.top+n.scrollTop,w=were.get(key);were.set(key,{x,y,w:r.width});if(!w||calm.matches||!r.width||w.x===x&&w.y===y)continue;const up=mark==='::before',far=Math.abs(up?y-w.y:x-w.x),o=up?'50% 0':'0 50%';
 a.animate([{transform:up?`translateY(${w.y-y}px)`:`translateX(${w.x-x}px) scaleX(${w.w/r.width})`,transformOrigin:o},{transform:'none',transformOrigin:o}],{duration:Math.min(300,190+far*.4),easing:'cubic-bezier(.77,0,.175,1)',pseudoElement:mark})}};
addEventListener('ss-page',slide);document.addEventListener('DOMContentLoaded',slide);document.addEventListener('click',e=>{if(e.target.closest?.('.seg button,.vx-vm button'))requestAnimationFrame(slide)});
/* a company that was just opened: the marks run to their place in the sector */
let ranked='';const rank=()=>{const p=S.here().split('-')[0],was=ranked;ranked=p;if(calm.matches||was===p)return;$$('#strip .cp-r u').forEach((u,i)=>{const t=u.parentElement,d=document.dir==='rtl'?t.clientWidth-u.offsetLeft-6:-u.offsetLeft-6;u.animate([{transform:`translateX(${d}px)`},{transform:'none'}],{duration:820,delay:160+i*110,easing:EASE,fill:'backwards'})})};
addEventListener('ss-page',rank);document.addEventListener('DOMContentLoaded',rank);
/* the picture of the next lesson is drawn line by line */
const sketch=()=>{const g=document.querySelector('.lgo2 .lpic');if(!g||calm.matches)return;[...g.children].forEach((e,i)=>{const f=e.classList.contains('f'),d={strokeDasharray:'1 1'};e.setAttribute('pathLength','1');const a=e.animate(f?[{...d,strokeDashoffset:1,fillOpacity:0},{...d,strokeDashoffset:0,fillOpacity:0,offset:.7},{...d,strokeDashoffset:0,fillOpacity:.85}]:[{...d,strokeDashoffset:1},{...d,strokeDashoffset:0}],{duration:900,delay:120+i*200,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'});a.onfinish=()=>e.removeAttribute('pathLength')})};
addEventListener('ss-page',sketch);document.addEventListener('DOMContentLoaded',sketch);
addEventListener('ss-page',opened);document.addEventListener('DOMContentLoaded',opened);
/* confirmation that a company was added to a list */
S.pop=e=>{if(e&&!calm.matches)e.animate([{transform:'scale(.7)'},{transform:'scale(1.22)',offset:.55},{transform:'none'}],{duration:380,easing:'ease-out'})};
})();
