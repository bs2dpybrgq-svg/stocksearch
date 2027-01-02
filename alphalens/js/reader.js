// The reader: an open book. Two pages lie side by side (one on a phone), and turning a page bends a real sheet of paper that can be caught and pulled by hand.
// The drawing of the book is inked a fifth at a time, one part for each chapter. The quiz is five more pages, and the result is a library card. Styles in css/reader.css.
(() => {
const S=window.SS;if(!S?.books?.save)return;
const {L,esc,store,ic,dlg,pages,ext,$,$$}=S,{BK,cover,N,at,save,load,wanted}=S.books;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,one=()=>innerWidth<=760,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),way=()=>document.dir==='rtl'?-1:1;

/* ---------- how the page looks: text size and paper, kept in this browser. Warm papers are the default because plain black and white tires the eyes ---------- */
const PAPER=()=>[['paper',L('נייר','Paper')],['grey',L('אפור','Grey')],['night',L('לילה','Night')]],SZ=[17,19,21,24];
const look=()=>{const v=store.get('bkv',{})||{},p=PAPER().some(x=>x[0]===v.p)?v.p:document.documentElement.dataset.th==='l'?'paper':'night';return {p,s:SZ[v.s]?v.s:1}};
S.paper=()=>look().p;
const dress=()=>{const r=$('.rdr');if(!r)return;const v=look();document.documentElement.dataset.pp=v.p;r.style.setProperty('--fs',SZ[v.s]+'px');$$('[data-pp]',r).forEach(b=>b.setAttribute('aria-pressed',b.dataset.pp===v.p));$('#sm').disabled=!v.s;$('#sp').disabled=v.s===SZ.length-1};

/* ---------- small drawings made with a pencil ---------- */
const pen=(d,c)=>`<svg class="pn ${c}" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="100" d="${d}"/></svg>`;
const LOOP='M31 9C22 2 6 6 5 20s14 18 24 12 9-22-4-26C17 4 10 7 8 11',TICK='M9 22c4 3 6 7 7 10C19 22 25 13 34 7',CROSS='M10 10c7 6 13 13 20 21M30 9C23 16 16 23 9 31';

let B=null,shown=null;   /* the book that is open now */
const book=()=>{const i=(S.here().match(/^book-(\d+)$/)||[])[1];if(!BK[i]){history.replaceState(null,'','#learn-books');return pages['learn-books']()}
 const [t,by,,col,,,art]=BK[i],x=at(i),again=shown===i,QZ=N,RES=N+5;let p=x?x[0]:0,done=x?x[1]:0,D=null,Z=null,Q=null;
 S.books.back=+i;S.setCur();S.frame('book',`<div class="rdr c${col}"><header><h1 data-t="${esc(t)}" dir="ltr" translate="no">${esc(t)}</h1><span id="rn"></span><button type="button" class="x" id="ro" aria-expanded="false" aria-controls="rs" aria-label="${L('גודל הטקסט וצבע הדף','Text size and page colour')}"><b aria-hidden="true">${L('אא','Aa')}</b></button><a class="x" id="bkx" href="#learn-books" aria-label="${L('סגור את הספר','Close the book')}">${ic('x',24)}</a><div id="rs" inert><div role="group" aria-label="${L('גודל הטקסט','Text size')}"><button type="button" class="btn" id="sm" aria-label="${L('הקטן','Smaller')}">${L('א','A')}−</button><button type="button" class="btn" id="sp" aria-label="${L('הגדל','Larger')}">${L('א','A')}+</button></div><div role="group" aria-label="${L('צבע הדף','Page colour')}">${PAPER().map(([k,n])=>`<button type="button" class="pc-${k}" data-pp="${k}"><i aria-hidden="true"></i>${n}</button>`).join('')}</div></div></header><div class="bko"><nav id="rp" aria-label="${L('פרקים','Chapters')}"></nav><article id="ra"><span class="bd s"></span><span class="bd e"></span><span class="ed s"></span><span class="ed e"></span><div class="sp"><p class="ld" role="status">${L('טוען…','Loading…')}</p></div><span class="shd s"></span><span class="shd e"></span><svg class="rbn" viewBox="0 0 14 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h14v100l-7-4-7 4z"/></svg><div class="lvs" aria-hidden="true" inert></div></article></div><footer class="rf"><button type="button" class="btn" id="rb">${L('הקודם','Previous')}</button><p id="rm" role="status"></p><button type="button" class="btn main" id="rx">${L('הבא','Next')}</button></footer></div>`);
 const R=$('.rdr'),bko=$('.bko'),ra=$('#ra'),sp=$('.sp'),lvs=$('.lvs'),rp=$('#rp'),nx=$('#rx'),bk=$('#rb'),rbn=$('.rbn'),sh=$$('.shd'),ed=$$('.ed');
 const me=B={turn:d=>turn(d),close:()=>close(),busy:()=>p>=QZ&&p<RES,resize:()=>{snap();fit();base()}};

 /* ---------- what is printed on the pages. k: 0–4 chapters, 5–9 questions, 10 the result, -1 the closed book ---------- */
 const P=new Map(),el=h=>{const e=document.createElement('div');e.innerHTML=h;return e.firstElementChild};
 const plate=(k,small,title,more='')=>{const e=el(`<div class="pg pa"><div class="art"><svg class="gh" viewBox="0 0 120 108" aria-hidden="true">${art}</svg><svg class="in" viewBox="0 0 120 108" aria-hidden="true">${art}</svg></div><div class="tt"><p class="ch">${small}</p><h2 tabindex="-1">${title}</h2>${more}</div><span class="fo" aria-hidden="true">${2*k+2}</span></div>`);ink(e,Math.min(k,N)/N);return e};
 const chapter=k=>{const [ht,et,H,E,hk,ek]=D[k];return {a:plate(k,`${L('פרק','Chapter')} ${k+1}`,esc(L(ht,et))),b:el(`<div class="pg pb"><div class="tx">${L(H,E).map(q=>`<p>${esc(q)}</p>`).join('')}</div><p class="ky"><span>${L('הרעיון במשפט אחד','The idea in one line')}</span><mark>${esc(L(hk,ek))}</mark></p>${k===N-1?`<p class="src">${L('זה הרעיון בקצרה, במילים שלנו. מידע כללי, לא ייעוץ השקעות.','The idea in short, in our own words. General information, not investment advice.')}</p>`:''}<span class="fo" aria-hidden="true">${2*k+3}</span></div>`)}};
 const marks=()=>`<p class="mks" role="img" aria-label="${L(`${Q.ok} תשובות נכונות עד עכשיו`,`${Q.ok} correct so far`)}">${Q.ans.map(a=>`<i>${a==null?'':pen(a?TICK:CROSS,a?'':'bad')}</i>`).join('')}</p>`;
 const LET=()=>L('אבגד','ABCD');
 const question=k=>{const n=k-QZ,[,hq,eq,H,E]=Z[n],A=L(H,E);
  const b=el(`<div class="pg pb"><form class="qz"><fieldset><legend>${esc(L(hq,eq))}</legend>${Q.order[n].map((o,j)=>`<label><input type="radio" name="qz${n}" value="${o}"><b class="lt" aria-hidden="true">${LET()[j]}${pen(LOOP,'lp')}</b><span>${esc(A[o])}</span></label>`).join('')}</fieldset><p class="qr" role="status"></p></form><span class="fo" aria-hidden="true">${2*k+3}</span></div>`);
  $$('input',b).forEach(r=>r.onchange=()=>{Q.sel=+r.value;chrome()});$('form',b).onsubmit=e=>{e.preventDefault();if(!nx.disabled)nx.click()};
  return {a:plate(k,L('מבחן קצר','Short quiz'),L(`שאלה ${n+1} מתוך ${Z.length}`,`Question ${n+1} of ${Z.length}`),marks()),b}};
 /* the result: a library card with a line for each question, and the stamp of the library */
 const result=k=>{const {ok,ans,old}=Q,all=Z.length,day=new Intl.DateTimeFormat(L('he-IL','en-GB'),{day:'numeric',month:'short',year:'numeric'}).format(new Date());
  const b=el(`<div class="pg pb qe"><div class="crd" role="group" aria-label="${L(`${ok} תשובות נכונות מתוך ${all}`,`${ok} correct answers out of ${all}`)}"><p class="crt" dir="ltr" translate="no"><b>${esc(t)}</b><span>${esc(by)}</span></p><ol>${ans.map((a,n)=>{const c=Z[n][0],h=esc(L(D[c-1][0],D[c-1][1]));return `<li>${a?`<span>${h}</span>`:`<button type="button" class="lk" data-c="${c}" aria-label="${L('חזרה לפרק','Back to chapter')} ${c}: ${h}">${h}</button>`}${pen(a?TICK:CROSS,a?'':'bad')}</li>`}).join('')}</ol><div class="stp" aria-hidden="true"><span>${L('נקרא עד הסוף','Read to the end')}</span><b dir="ltr">${ok}/${all}</b><span>${day}</span></div></div><h3>${ok===all?L('הבנת את כל הרעיונות.','You understood every idea.'):ok>2?L('הבנת את רוב הרעיונות.','You understood most of the ideas.'):L('כדאי לחזור על כמה פרקים.','A few chapters are worth another look.')}</h3>${ok<all?`<p>${L('לחיצה על פרק שסומן ב־X פותחת אותו.','Press a chapter marked with a cross to open it.')}</p>`:''}${old!=null&&old>ok?`<p>${L(`התוצאה הטובה ביותר שלך היא ${old} מתוך ${all}.`,`Your best result is ${old} out of ${all}.`)}</p>`:''}</div>`);
  $$('[data-c]',b).forEach(x=>x.onclick=()=>to(+x.dataset.c-1));return {a:plate(k,L('סיימת את הספר','You finished the book'),L('התוצאה שלך','Your result')),b}};
 const front=()=>({a:el('<div class="pg nil"></div>'),b:el(`<div class="pg cvp">${cover(i)}</div>`)});
 const page=k=>{if(!P.has(k))P.set(k,k<0?front():k<QZ?chapter(k):k<RES?question(k):result(k));return P.get(k)};

 /* ---------- ink: f is how much of the drawing is done. Lines are drawn along their length, filled shapes come up ---------- */
 const ink=(e,f)=>{const s=$('.in',e);if(!s)return;if(!e.ink){let sum=0;e.ink=$$('path,rect,circle',s).map(n=>{let l=100;try{l=n.getTotalLength()||100}catch{}const fill=n.matches('.f,.af,.i circle')||n.hasAttribute('stroke-dasharray');if(fill)l*=.5;else n.setAttribute('pathLength',100);const o={n,fill,a:sum,l};sum+=l;return o});e.ink.sum=sum}
  e.f=f;for(const o of e.ink){const q=clamp((f*e.ink.sum-o.a)/o.l);o.n.style.visibility=q>0?'':'hidden';if(o.fill)o.n.style.opacity=q;else o.n.style.strokeDasharray=q<1?`${q*100} 200`:''}};
 let wet=null;const write=()=>{const e=page(p).a,to=Math.min(1,(p+1)/N);if(e.f==null||e.f>=to)return;if(calm())return ink(e,to);wet={e,a:e.f,b:to,t0:performance.now()+120};wake()};

 /* ---------- the sheets in the air ---------- */
 /* A sheet lies between lo and hi: its front is the text of lo, its back is the opening of hi. t is 0 on the side not read yet and 1 on the side already read.
    What lies under the sheets follows from them alone, so a turn can be reversed, caught or joined by another at any moment. */
 const fly=[];let W=0,H=0,mode=0,raf=0,was=0,open=1,sway=0,sv=0,tx=0,ty=0,gx=0,gy=0,after=null;
 const put=(a,b)=>{const w=[a,b];if(sp.children.length!==2||sp.children[0]!==a||sp.children[1]!==b)sp.replaceChildren(...w)};
 const base=()=>{const lo=fly.length?Math.min(...fly.map(l=>l.lo)):p,hi=fly.length?Math.max(...fly.map(l=>l.hi)):p;put(page(one()?hi:lo).a,page(hi).b)};
 const copy=e=>{const c=e.cloneNode(true);[c,...$$('[id],[name],[tabindex]',c)].forEach(n=>{n.removeAttribute('id');n.removeAttribute('name');n.removeAttribute('tabindex')});const A=$$('input',e);$$('input',c).forEach((n,k)=>n.checked=A[k].checked);return c};
 const sheet=(lo,hi,t0,goal,wait=0)=>{const hard=lo<0,single=one(),n=hard?1:single?9:12,w=single?W:W/2,sw=w/n,l={lo,hi,t:t0,v:0,goal,hard,at:performance.now()+wait,st:[]};
  const F=[],K=[];if(single){F.push(...(hard?[page(-1).b]:[page(lo).a,page(lo).b]))}else{F.push(page(lo).b);K.push(page(hi).a)}
  const face=(c,k)=>{const f=document.createElement('div');f.className='fc '+c;const s=document.createElement('div');s.className='sp';s.style.cssText=`width:${w}px;height:${H}px;${c==='f'?'inset-inline-start':'inset-inline-end'}:${-k*sw}px`;const X=c==='f'?F:K;if(X.length)s.append(...X.map(copy));else s.innerHTML='<div class="pg blk"></div>';const i=document.createElement('i');f.append(s,i);return [f,i]};
  let up=l.el=document.createElement('div');up.className='lf'+(hard?' hard':'');up.style.cssText=`inset-inline-start:${single?0:w}px;height:${H}px`;
  for(let k=0;k<n;k++){const s=document.createElement('div');s.className='bnd';s.style.cssText=`width:${sw}px;height:${H}px;${k?`inset-inline-start:${sw}px`:''}`;const [f,a]=face('f',k),[b,c]=face('k',k);s.append(f,b);up.append(s);up=s;l.st.push([s,a,c])}
  lvs.append(l.el);fly.push(l);pose(l);return l};
 const pose=l=>{const d=way(),n=l.st.length,t=clamp(l.t),th=180*t,bend=l.hard?0:66*Math.sin(2*Math.PI*t);let was=0,q0=Math.sin(th*Math.PI/180);
  /* lower sheets lie on top on one side, and at the bottom on the other */
  l.el.style.transform=`translateZ(${(.6+(t<.5?RES-l.lo:l.lo+1)*.35).toFixed(2)}px)`;
  l.st.forEach(([s,a,b],k)=>{const g=clamp(th+bend*(n>1?(k/(n-1))**1.25:0),0,180),q=Math.sin(g*Math.PI/180);s.style.transform=`rotateY(${(-d*(g-was)).toFixed(3)}deg)`;was=g;
   /* the shade runs on from strip to strip, so the paper looks bent and not folded */const to=d>0?90:270;a.style.background=`linear-gradient(${to}deg,rgb(26 15 5/${(.3*q0).toFixed(3)}),rgb(26 15 5/${(.3*q).toFixed(3)}))`;b.style.background=`linear-gradient(${360-to}deg,rgb(26 15 5/${(.3*q0).toFixed(3)}),rgb(26 15 5/${(.3*q).toFixed(3)}))`;q0=q})};
 const land=l=>{fly.splice(fly.indexOf(l),1);if(l.lo<0)open=l.goal;base();l.el.remove()};
 const snap=()=>{while(fly.length){const l=fly[0];l.t=l.goal>.5?1:0;l.goal=l.t;land(l)}};
 const frame=now=>{raf=0;if(!ra.isConnected||B!==me)return;const d=Math.min(.034,(now-was)/1000||.016);was=now;let more=false,push=0,s0=0,s1=0;
  for(const l of [...fly]){if(now<l.at){more=true;continue}
   if(l.held!=null){l.v=(l.held-l.t)*18;l.t+=(l.held-l.t)*(1-Math.exp(-d*26));more=true}
   else for(let k=0;k<3;k++){const h=d/3,K=l.k||(l.hard?34:44);l.v+=((l.goal-l.t)*K-l.v*2*Math.sqrt(K)*.92)*h;l.t+=l.v*h}
   push+=l.v;pose(l);if(l.lo<0)open=clamp(l.t);
   const q=Math.sin(Math.PI*clamp(l.t));s1=Math.max(s1,q*(1-l.t));s0=Math.max(s0,q*l.t);
   const end=l.goal===1?l.lo===Math.min(...fly.map(x=>x.lo)):l.goal===0&&l.hi===Math.max(...fly.map(x=>x.hi));
   if(l.held==null&&Math.abs(l.goal-l.t)<.004&&Math.abs(l.v)<.05){if((l.goal===0||l.goal===1)&&end)land(l);else l.t=l.goal,l.v=0}else more=true}
  bko.classList.toggle('air',fly.length>0);sh[0].style.opacity=s0*.8;sh[1].style.opacity=s1*.8;place();
  /* the ribbon swings with the air of the page */
  sv+=((-sway)*38-sv*4.2+push*way()*26)*d;sway+=sv*d;if(Math.abs(sway)+Math.abs(sv)>.06){more=true;rbn.style.transform=`rotate(${clamp(sway,-13,13).toFixed(2)}deg)`}else{sway=sv=0;rbn.style.transform=''}
  if(wet){const q=clamp((now-wet.t0)/1300),e=q<.5?4*q**3:1-(-2*q+2)**3/2;ink(wet.e,wet.a+(wet.b-wet.a)*e);if(q<1)more=true;else wet=null}
  gx+=(tx-gx)*(1-Math.exp(-d*8));gy+=(ty-gy)*(1-Math.exp(-d*8));const A=$('.pa .art',sp);if(A)A.style.transform=Math.abs(gx)+Math.abs(gy)>.01?`perspective(700px) rotateX(${(-gy*13).toFixed(2)}deg) rotateY(${(gx*13).toFixed(2)}deg)`:'';if(Math.abs(tx-gx)+Math.abs(ty-gy)>.01)more=true;
  if(after&&!fly.length){const f=after;after=null;f()}
  if(more||fly.some(l=>l.at>now))wake()};
 const wake=()=>{if(!raf){was=performance.now();raf=requestAnimationFrame(frame)}};
 /* a closed book is one page wide, so it stands in the middle and moves aside as it opens */
 const place=()=>{bko.style.transform=open<1&&!one()?`translateX(${(-way()*(1-open)*W/4).toFixed(1)}px)`:'';ra.classList.toggle('shut',open<.995);R.classList.toggle('rpre',open<.55)};
 const range=(a,b,o={})=>{const f=b>a,A=[],lo=Math.min(a,b),hi=Math.max(a,b),s=Math.max(lo,0),m=Math.min(hi-s,o.max||4);if(lo<0)A.push([-1,0]);for(let k=0;k<m;k++)A.push([s+Math.round((hi-s)*k/m),s+Math.round((hi-s)*(k+1)/m)]);if(!f)A.reverse();
  A.forEach(([x,y],k)=>{const l=sheet(x,y,f?0:1,f?1:0,(o.wait||0)+k*(o.gap||90)+(f&&lo<0&&k?260:0));if(o.k)l.k=o.k});base();wake()};
 const go=(j,o={})=>{if(j===p&&!fly.length)return;const from=p;p=j;scrollTo(0,0);
  if(calm()){snap();open=j<0?0:1;base();place();sp.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease'});o.then?.();return rest()}
  if(fly.some(l=>l.lo<j&&j<l.hi)){p=from;snap();p=j}
  if(fly.length){for(const l of fly){l.goal=l.hi<=j?1:0;l.held=null;l.peek=false}const lo=Math.min(...fly.map(l=>l.lo)),hi=Math.max(...fly.map(l=>l.hi));if(j>hi)range(hi,j,o);else if(j<lo)range(lo,j,o)}else range(from,j,o);
  after=()=>{o.then?.();rest()};wake()};
 /* when the page is down: the drawing goes on, the main idea is marked, and the reader's place in the page is set */
 const rest=()=>{if(p<0||!ra.isConnected)return;const g=page(p);write();if(p<QZ)requestAnimationFrame(()=>requestAnimationFrame(()=>g.b.classList.add('lit')));if(p===RES)g.b.classList.add('lit');const a=document.activeElement;if(!a||a===document.body||!a.isConnected||ra.contains(a))$('h2',g.a)?.focus({preventScroll:true})};

 /* ---------- the size of the book: one size for all its pages, so nothing jumps when a page is turned ---------- */
 const fit=()=>{if(!D)return;const single=one();mode=single;W=ra.clientWidth;const box=document.createElement('div');box.className='sp ms';box.style.width=(single?W:W/2)+'px';ra.append(box);let h=single?0:clamp(innerHeight-214,440,640);
  const K=[...new Set([...Array(N).keys(),...P.keys()])].filter(k=>k>=0);for(const k of K){const g=page(k),a=copy(g.a),b=copy(g.b);if(single){box.replaceChildren(a,b);h=Math.max(h,box.scrollHeight)}else for(const x of [a,b]){box.replaceChildren(x);h=Math.max(h,box.scrollHeight)}}
  box.remove();H=Math.ceil(h);ra.style.height=H+'px';tabs()};

 /* ---------- around the book ---------- */
 const names=()=>[...D.map((c,j)=>L(`פרק ${j+1}: ${c[0]}`,`Chapter ${j+1}: ${c[1]}`)),L('מבחן','Quiz')];
 const where=()=>p>=QZ?L('מבחן','Quiz'):L(`${Math.max(p,0)+1} מתוך ${N}`,`${Math.max(p,0)+1} of ${N}`);
 /* the markers at the top of the pages go over with their page */
 const tabs=()=>{const cur=clamp(p,0,N),A=names();if(!rp.children.length){rp.innerHTML=A.map((n,j)=>`<button type="button" aria-label="${esc(n)}"><span aria-hidden="true">${j<N?j+1:L('מבחן','Quiz')}</span></button>`).join('');$$('button',rp).forEach((b,j)=>{b.onclick=()=>to(j);b.onpointerenter=b.onfocus=()=>{$('#rn').textContent=A[j]};b.onpointerleave=b.onblur=()=>{$('#rn').textContent=where()}})}
  const w=one()?W:W/2,pad=one()?10:22,step=(w-pad*2)/(N+1);$$('button',rp).forEach((b,j)=>{b.style.width=step-6+'px';b.style.transform=`translate(${way()*(pad+3+j*step+(!one()&&j>=cur?w:0))}px,${j===cur?0:7}px)`;b.classList.toggle('on',j<=cur);if(j===cur)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})};
 const chrome=()=>{if(p<0)return;$('#rn').textContent=where();$('#rm').textContent='';tabs();const f=p/RES;ed[0].style.transform=`scaleX(${.15+f*.85})`;ed[1].style.transform=`scaleX(${1-f*.85})`;
  bk.disabled=!p;bk.textContent=L('הקודם','Previous');nx.disabled=false;
  if(p<QZ){nx.textContent=p===N-1?L('למבחן הקצר','To the quiz'):L('הבא','Next');nx.onclick=()=>to(p+1);bk.onclick=()=>to(p-1)}
  else if(p<RES){const n=p-QZ;bk.onclick=()=>to(N-1);if(Q.ans[n]==null){nx.textContent=L('בדוק תשובה','Check answer');nx.disabled=Q.sel==null;nx.onclick=check}else{nx.textContent=n<Z.length-1?L('לשאלה הבאה','Next question'):L('לתוצאה','See your result');nx.onclick=()=>ahead()}}
  else{bk.textContent=L('ניסיון חוזר','Try again');bk.onclick=()=>{start();move(QZ)};nx.textContent=L('סיום','Finish');nx.onclick=()=>close(true)}};
 const move=(j,o)=>{go(j,o);chrome()};

 /* ---------- the quiz: one question on a page, answers in a new order each time ---------- */
 const mix=n=>{const o=[...Array(n).keys()];for(let k=n;k>1;){const r=Math.random()*k--|0;[o[k],o[r]]=[o[r],o[k]]}return o};
 const start=()=>{/* where the right answer stands: every place is used, and never the same place twice in a row */let s;do s=[...mix(4),Math.random()*4|0];while(s[3]===s[4]);
  Q={ok:0,ans:Z.map(()=>null),sel:null,old:null,order:Z.map((_,n)=>{const o=mix(3).map(k=>k+1);o.splice(s[n%5],0,0);return o})};for(let k=QZ;k<RES;k++)P.delete(k);for(let k=QZ;k<RES;k++)page(k);fit()};
 const check=()=>{const n=p-QZ,right=Q.sel===0,g=page(p),ch=Z[n][0];Q.ans[n]=right;if(right)Q.ok++;Q.sel=null;
  $$('.qz label',g.b).forEach(l=>{const r=$('input',l);r.disabled=true;const c=r.value==='0'?'yes':r.checked?'no':'';if(c){l.classList.add(c);l.insertAdjacentHTML('beforeend',pen(c==='yes'?TICK:CROSS,c==='yes'?'':'bad'))}});
  $('.qr',g.b).innerHTML=right?`<b>${L('נכון.','Correct.')}</b>`:`<b>${L('לא מדויק.','Not quite.')}</b> ${L(`התשובה המסומנת היא הנכונה. ההסבר נמצא בפרק ${ch}: ${esc(D[ch-1][0])}.`,`The marked answer is the right one. Chapter ${ch} explains it: ${esc(D[ch-1][1])}.`)}`;
  for(let k=p;k<RES;k++)$('.mks',page(k).a).outerHTML=marks();$('.qr',g.b).scrollIntoView({block:'nearest'});chrome()};
 const ahead=()=>{if(p===RES-1){Q.old=at(i)?.[3];save(i,N-1,1,Q.ok);P.delete(RES);page(RES);fit()}move(p+1)};
 const quiz=(o,then)=>{nx.disabled=true;$('#rm').textContent=L('טוען…','Loading…');load('quiz','SS_QUIZ').then(T=>{if(!ra.isConnected||B!==me)return;Z=T[i];if(p>=QZ&&p<=RES&&Q)return;start();if(o){p=QZ;base();chrome();write();rest()}else move(QZ,{then})}).catch(()=>{then?.();if(!ra.isConnected)return;$('#rm').textContent=L('המבחן לא נטען. בדוק את החיבור ונסה שוב.','The quiz did not load. Check your connection and try again.');nx.disabled=false;nx.textContent=L('נסה שוב','Try again');nx.onclick=()=>quiz(o)})};
 const to=j=>{if(!D||j<0||j>N||j===p||j===N&&p>=QZ)return;if(j===N){if(p===N-1)done=1;save(i,N-1,done);return quiz()}save(i,j,done);if(j>=N-2)load('quiz','SS_QUIZ').catch(()=>{});move(j)};
 const can=d=>D&&(d>0?p<QZ||p<RES&&Q?.ans[p-QZ]!=null:p>0&&p<QZ);
 const turn=d=>{if(!can(d))return;if(d>0&&p>=QZ)ahead();else to(p+d)};
 /* closing: the pages go back under the cover, the book returns to the middle, and then the library opens */
 let leaving=false;const close=fin=>{let gone;const out=()=>{location.hash='learn-books';gone?.()};if(leaving||calm()||!D)return out();leaving=true;ext.film=new Promise(r=>{gone=r});R.classList.add('bye');
  go(-1,{k:fin?52:95,gap:fin?80:50,max:fin?4:1,then:()=>{if(B!==me)return;if(!fin)return out();bko.animate([{transform:bko.style.transform||'none',opacity:1},{transform:`${bko.style.transform} translateY(-10px) scale(1.03)`,opacity:1,offset:.45},{transform:`${bko.style.transform} translateY(-26px) scale(1.04)`,opacity:0}],{duration:760,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'}).finished.then(()=>{if(B===me)out()})}})};
 $('#bkx').onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();close()};

 /* ---------- the hand: the edge of a page lifts under the pointer, and a page can be pulled over ---------- */
 let grab=null,moved=false;const spot=e=>{const r=ra.getBoundingClientRect(),d=way(),x=d>0?e.clientX-r.left:r.right-e.clientX,w=one()?r.width:r.width/2;return {x,w,u:one()?x/w:(x-w)/w,side:x>r.width-46?1:!one()&&x<46?-1:0}};
 const lift=side=>{const L0=fly.find(l=>l.peek);if(L0&&L0.side===side)return;if(L0){L0.goal=L0.side>0?0:1;L0.peek=false}if(!side||fly.length||!can(side))return;const l=side>0?sheet(p,p+1,0,.05):sheet(p-1,p,1,.95);l.peek=true;l.side=side;base();wake()};
 const ready=()=>p<QZ-1||p>=QZ;   /* the first page of the quiz exists only after the quiz has been loaded */
 ra.addEventListener('pointermove',e=>{
  if(grab&&grab.id===e.pointerId){const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
   if(!grab.l){if(Math.abs(dx)<(e.pointerType==='mouse'?4:9)||Math.abs(dx)<Math.abs(dy)*1.2)return;const d=dx*way()<0?1:-1;if(e.pointerType==='mouse'&&d!==grab.side||!can(d)||d>0&&!ready()&&!Z||p===RES-1&&d>0&&!P.has(RES)){if(e.pointerType!=='mouse'&&can(d)){grab=null;turn(d)}return}
    if(d>0&&p===QZ-1)return void(grab=null,turn(1));
    const pk=fly.find(l=>l.peek);if(fly.length&&!pk){grab=null;moved=true;return turn(d)}grab.d=d;grab.l=pk||(d>0?sheet(p,p+1,0,0):sheet(p-1,p,1,1));grab.l.peek=false;grab.u=spot(e).u;grab.pu=grab.u;grab.pt=e.timeStamp;grab.vu=0;moved=true;try{ra.setPointerCapture(e.pointerId)}catch{}ra.classList.add('drag');base()}
   const u=spot(e).u,dt=Math.max(1,e.timeStamp-grab.pt);grab.vu=grab.vu*.6+(u-grab.pu)/dt*400;grab.pu=u;grab.pt=e.timeStamp;const k=one()?1.7:1.2,q=clamp((grab.d>0?1:-1)+(u-grab.u)*k,-1,1);grab.l.held=Math.acos(q)/Math.PI;wake();return}
  if(e.pointerType!=='mouse')return;const s=spot(e);if(!fly.length||fly.some(l=>l.peek)){lift(ready()&&p!==RES-1||Z&&p>=QZ&&p!==RES-1?s.side:s.side<0?-1:0);ra.classList.toggle('edge',!!s.side&&can(s.side))}
  if(!calm()&&s.x<s.w&&!one()){const r=ra.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*4-(way()>0?1:3);ty=(e.clientY-r.top)/r.height*2-1}else tx=ty=0;wake()});
 const free=()=>{const g=grab;grab=null;ra.classList.remove('drag');if(!g?.l)return;const l=g.l;l.held=null;const gone=g.d>0?l.t>.3||g.vu<-.5:l.t<.7||g.vu>.5;if(gone){save(i,Math.min(N-1,p+g.d),done);move(p+g.d)}else{l.goal=g.d>0?0:1;wake()}};
 ra.addEventListener('pointerdown',e=>{moved=false;if(e.button)return;const s=spot(e);if(e.pointerType==='mouse'&&fly.some(l=>!l.peek))return;if(e.pointerType==='mouse'&&!s.side)return;if(calm()&&e.pointerType==='mouse')return;if(e.pointerType==='mouse')e.preventDefault();grab={id:e.pointerId,x:e.clientX,y:e.clientY,side:s.side}});
 ra.addEventListener('pointerup',free);ra.addEventListener('pointercancel',free);
 ra.addEventListener('pointerleave',()=>{if(!grab){lift(0);ra.classList.remove('edge')}tx=ty=0;wake()});
 ra.addEventListener('click',e=>{if(moved){moved=false;e.preventDefault();return e.stopPropagation()}if(e.target.closest('button,a,label,input')||String(getSelection()))return;const s=spot(e);if(!one()&&s.side)turn(s.side)},true);

 /* ---------- the settings ---------- */
 const o=$('#rs'),pop=v=>{o.classList.toggle('open',v);o.inert=!v;$('#ro').setAttribute('aria-expanded',v)};dress();$('#ro').onclick=()=>pop(!o.classList.contains('open'));
 R.addEventListener('pointerdown',e=>{if(!e.target.closest('#rs,#ro'))pop(false)});me.pop=()=>o.classList.contains('open')&&(pop(false),$('#ro').focus(),true);
 const set=v=>{const l=look();store.set('bkv',{p:l.p,s:l.s,...v});dress();if('s' in v&&D){snap();fit();base()}};$('#sm').onclick=()=>set({s:look().s-1});$('#sp').onclick=()=>set({s:look().s+1});$$('#rs [data-pp]').forEach(b=>b.onclick=()=>set({p:b.dataset.pp}));

 bk.disabled=nx.disabled=true;
 /* the guided tour waits until the book has opened (tour.js) */
 let opened=()=>{};if(!calm())ext.film=new Promise(r=>{opened=r});
 const get=()=>load().then(T=>{if(!ra.isConnected||B!==me)return;D=T[i];const q=wanted(i);shown=i;const dive=!!document.querySelector('.dive'),still=calm()||again;
  /* in the tour the pages go over to the quiz */
  if(q){p=0;fit();if(!ext.touring||calm()){opened();return quiz(true)}base();chrome();place();return quiz(false,opened)}
  save(i,p,done);const last=p;
  /* a book that is opened again turns by itself to the page where the reader stopped */
  if(!still&&!dive){p=-1;open=0;fit();base();place();move(last,{wait:220,then:opened})}
  else if(!still&&last){p=0;fit();base();move(last,{wait:620,then:opened})}
  else{fit();base();chrome();place();rest();opened()}
  document.fonts?.ready.then(()=>{if(B===me&&ra.isConnected&&!fly.length)me.resize()});
  if(last>=N-2)load('quiz','SS_QUIZ').catch(()=>{})}).catch(e=>{if(!ra.isConnected)return;console.error(e);sp.innerHTML=`<div class="ld"><p role="alert">${L('הספר לא נטען. בדוק את החיבור ונסה שוב.','The book did not load. Check your connection and try again.')}</p><button type="button" class="btn" id="rt">${L('נסה שוב','Try again')}</button></div>`;$('#rt').onclick=get});get()};
pages.book=book;

/* ---------- keys, the size of the window, and leaving ---------- */
const reading=()=>B&&document.documentElement.classList.contains('reading')&&!dlg.open;
document.addEventListener('keydown',e=>{if(!reading()||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input')&&e.key.startsWith('Arrow'))return;const f=way();if(e.key==='ArrowRight')B.turn(f);else if(e.key==='ArrowLeft')B.turn(-f);else if(e.key==='Escape'&&!B.pop())B.close()});
let rz=0;addEventListener('resize',()=>{if(!reading())return;clearTimeout(rz);rz=setTimeout(()=>{if(reading())B.resize()},120)});
const fr=ext.framed;ext.framed=v=>{fr?.(v);document.documentElement.classList.toggle('reading',v==='book');if(v!=='book')B=shown=null};
/* new data waits while someone is in the middle of a quiz */
const bz=ext.busy;ext.busy=()=>bz?.()||!!B?.busy();
})();
