// The gear in the top bar, the settings page (#settings) and the parts of the account page (#account) that are drawn rather than read: the engraved sheet and its rosette. account.js decides who is signed in. Styles are in css/account.css.
(() => {
const S=window.SS;if(!S||!S.accounts)return;
const {L,$,$$,esc,store,ic,ext}=S;
/* ---------- the rosette, as engraved on share certificates ----------
   One closed wave per ring, copied and turned. The seed is the account, so every account gets a pattern of its own and always the same one */
const seed=t=>{let h=2166136261;for(const c of String(t)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
const wave=(r,d,n)=>{let p='';const N=n*20;for(let i=0;i<N;i++){const a=i/N*2*Math.PI,q=r+d*Math.cos(n*a);p+=(i?'L':'M')+(q*Math.cos(a)).toFixed(1)+' '+(q*Math.sin(a)).toFixed(1)}return p+'Z'};
let RN=0;
const rosette=(key,o={})=>{const f=seed(key),id='rs'+RN++,R=[[82,16,8+Math.floor(f()*9),6],[60,14+f()*8,5+Math.floor(f()*7),7],[42,8+f()*8,6+Math.floor(f()*8),5]].slice(0,o.rings||3);
 return `<svg class="ros" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">${R.map(([r,d,n,k],i)=>`<g class="ros-g"><path id="${id}${i}" d="${wave(r,d,n)}" style="--a:0deg"/>${Array.from({length:k-1},(_,j)=>`<use href="#${id}${i}" style="--a:${((j+1)*360/n/k).toFixed(2)}deg"/>`).join('')}</g>`).join('')}</svg>`};
/* the woven band around the sheet */
const band=()=>{const w=(a,o)=>Array.from({length:5},(_,i)=>{const y=[1.5,4,7,10,12.5][i],s=i%2?1:-1;return a?`<path d="M0 ${y}Q6 ${y+s*o} 12 ${y}T24 ${y}"/>`:`<path d="M${y} 0Q${y+s*o} 6 ${y} 12T${y} 24"/>`}).join('');
 return `<svg class="kc-w" aria-hidden="true" focusable="false"><defs><pattern id="kwh" width="24" height="14" patternUnits="userSpaceOnUse">${w(1,9)}</pattern><pattern id="kwv" width="14" height="24" patternUnits="userSpaceOnUse">${w(0,9)}</pattern></defs><rect width="100%" height="14" fill="url(#kwh)"/><rect y="100%" width="100%" height="14" transform="translate(0 -14)" fill="url(#kwh)"/><rect width="14" height="100%" fill="url(#kwv)"/><rect x="100%" width="14" height="100%" transform="translate(-14 0)" fill="url(#kwv)"/></svg>`};
/* the sheet at the top of the account page */
const sheet=o=>`<section class="kc">${band()}<div class="kc-b"><p class="kc-l" dir="ltr" translate="no">${ic('logo',20)}<span>StockSearch</span></p><h1 data-t="${L('החשבון שלי','My account')}">${o.name?L(`שלום, ${esc(o.name)}`,`Hello, ${esc(o.name)}`):L('החשבון שלי','My account')}</h1><p class="kc-m"><bdi>${esc(o.mail)}</bdi></p><dl>${o.since?`<div><dt>${L('איתנו מאז','Here since')}</dt><dd>${o.since}</dd></div>`:''}<div><dt>${L('תוכנית','Plan')}</dt><dd>${o.prem?L('פרימיום','Premium'):L('חינמית','Free')}</dd></div><div><dt>${L('נשמר','Saved')}</dt><dd>${L('בכל מכשיר','On every device')}</dd></div></dl></div>
<div class="kc-r"><div class="kc-s">${rosette(o.id)}<b aria-hidden="true">${esc((o.name||o.mail||'?')[0].toUpperCase())}</b></div><p>${L('הדוגמה הזאת צוירה לפי החשבון שלך','This pattern is drawn from your account')}</p></div></section>`;
/* the rings turn a little against each other as the pointer crosses the sheet */
const turn=e=>{const c=e.target.closest?.('.kc');if(!c||e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;$$('.ros-g',c).forEach((g,i)=>g.style.transform=`rotate(${((x*34+y*16)*[1,-1.4,1.8][i]).toFixed(1)}deg)`)};
document.addEventListener('pointermove',turn,{passive:true});

/* ---------- the gear ---------- */
const COG=(()=>{let d='';const p=(r,a)=>(12+r*Math.sin(a*Math.PI/180)).toFixed(2)+' '+(12-r*Math.cos(a*Math.PI/180)).toFixed(2);for(let i=0;i<8;i++){const a=i*45;d+=`${i?'L':'M'}${p(7.1,a-13.5)}L${p(9.9,a-8)}A9.900 9.900 0 0 1 ${p(9.9,a+8)}L${p(7.1,a+13.5)}A7.100 7.100 0 0 1 ${p(7.1,a+31.5)}`}return `<path d="${d}Z"/><circle cx="12" cy="12" r="3.100"/>`})();
const cog=S.cog=(z=20)=>`<svg class="cog" viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${COG}</svg>`;
let who=null;
ext.gear=v=>`<div class="gw" id="gw"><button type="button" class="ib${v==='account'?' on':''}" id="gwb" aria-expanded="false" aria-controls="gwm" aria-label="${L('הגדרות וחשבון','Settings and account')}">${cog(21)}</button><nav class="gw-m" id="gwm" aria-label="${L('הגדרות וחשבון','Settings and account')}"><a href="#settings" ${S.here()==='settings'?'aria-current="page"':''}><b>${L('הגדרות','Settings')}</b><small>${L('מראה, שפה ופרטיות','Look, language and privacy')}</small></a><a href="#account" ${S.here()==='account'?'aria-current="page"':''}><b>${L('חשבון','Account')}</b><small>${who?`<bdi>${esc(who)}</bdi>`:L('כניסה או הרשמה בחינם','Sign in, or join for free')}</small></a><button type="button" data-tour><b>${L('סיור באתר, באנגלית','Take the tour')}</b><small>${S.tour?.mins?L(`סיור מלא, או העיקר בכ-${S.tour.mins()} דקות`,`The full tour, or the essentials in about ${S.tour.mins()} minutes`):''}</small></button></nav></div>`;
const gear=(on,back)=>{const g=$('#gw'),b=$('#gwb');if(!g||g.classList.contains('open')===on)return;g.classList.toggle('open',on);b.setAttribute('aria-expanded',on);if(back)b.focus({preventScroll:true})};
document.addEventListener('click',e=>{const g=$('#gw');if(!g)return;if(e.target.closest?.('#gwb'))gear(!g.classList.contains('open'));else if(!e.target.closest?.('#gwm')||e.target.closest('a,button'))gear(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#gw.open')){e.preventDefault();gear(false,true)}});
document.addEventListener('focusin',e=>{if($('#gw.open')&&!e.target.closest?.('#gw'))gear(false)});

/* ---------- the settings page ---------- */
const PN=()=>({blue:L('כחול','Blue'),green:L('ירוק','Green'),plum:L('סגול','Plum'),graphite:L('גרפיט','Graphite')});
const row=(t,d,c,x='')=>`<div class="st-r ${x}"><div><h3>${t}</h3>${d?`<p>${d}</p>`:''}</div><div class="st-c">${c}</div></div>`;
const sw=(k,n,on)=>`<button type="button" class="st-s" role="switch" data-sw="${k}" aria-checked="${on}" aria-label="${n}"><i></i></button>`;
const sec=(t,d,h)=>`<section class="st-g"><header><h2>${t}</h2>${d?`<p>${d}</p>`:''}</header><div>${h}</div></section>`;
/* a small window of the site itself, in the colours it will have */
const win=m=>`<span class="st-v" data-m="${m}" aria-hidden="true"><i class="v1"></i><b>${L('חיפוש אחד.','One search.')}</b><i class="v2"></i><i class="v3"></i></span>`;
const page=me=>{const t0=store.get('th0','l'),C=S.consent,rec=store.get('rec',[]).length+store.get('ts',[]).length,on=!LOOK.still();
 return `<div class="wrap page setp"><h1>${L('הגדרות','Settings')}</h1>
${sec(L('מראה','Look'),L('נשמר במכשיר הזה בלבד.','Kept on this device only.'),
 `<div class="st-t" role="group" aria-label="${L('מצב תצוגה','Theme')}">${[['l',L('בהיר','Light'),win('l')],['d',L('כהה','Dark'),win('d')],['s',L('כמו במכשיר','Match device'),win('d')+win('l')]].map(([v,n,w])=>`<button type="button" data-ac="th0" data-v="${v}" aria-pressed="${t0===v}"><span class="st-f">${w}</span><span class="st-n">${n}${ic('check',17)}</span></button>`).join('')}</div>
<div class="st-cw"><h3 id="pcl">${L('צבע הרקע במצב כהה','Background colour in the dark theme')}</h3><div class="st-p" role="group" aria-labelledby="pcl">${LOOK.papers.map(p=>`<button type="button" data-ac="lk" data-v="${p}" data-pp="${p}" aria-pressed="${LOOK.paper()===p}">${rosette(p,{rings:2})}<span>${PN()[p]}</span></button>`).join('')}</div></div>`
 +row(L('תנועה','Movement'),L('הרקע והכדור בדף הבית זזים. כשזה כבוי הם עומדים, ועדיין אפשר לסובב את הכדור.','The background and the globe on the home page move. When this is off they stand still, and you can still turn the globe.'),`<span class="st-m" aria-hidden="true"><svg viewBox="0 0 96 28">${[8,14,20].map(y=>`<path d="M-48 ${y}q12-9 24 0t24 0 24 0 24 0 24 0 24 0 24 0"/>`).join('')}</svg></span>`+sw('mo',L('תנועה','Movement'),on))
 +row(L('הקווים מגיבים לעכבר','Lines follow the mouse'),L('בדף הבית הקווים ברקע נוטים בעדינות סביב העכבר.','On the home page the lines behind lean gently around the pointer.'),`<span class="st-m st-mm" aria-hidden="true"><svg viewBox="0 0 96 28"><path d="M0 9c30 0 36-7 48-7s18 7 48 7M0 17c30 0 36-8 48-8s18 8 48 8M0 25c30 0 36-6 48-6s18 6 48 6"/></svg></span>`+sw('ml',L('הקווים מגיבים לעכבר','Lines follow the mouse'),LOOK.mouse()),'pc')
 +`<div class="st-cv pc"><h3 id="nvl">${L('ניווט במחשב','Getting around on a computer')}</h3><p>${L('סרגל קבוע למעלה, או תפריט שנפתח מהצד כמו בטלפון ומשאיר את כל המסך לתוכן.','A bar that stays at the top, or a menu that opens from the side as on a phone and leaves the whole screen to the page.')}</p><div class="st-nv" role="group" aria-labelledby="nvl">${[['b',L('סרגל עליון','Top bar')],['m',L('תפריט צד','Side menu')]].map(([v,n])=>`<button type="button" data-ac="nv" data-v="${v}" aria-pressed="${(LOOK.menu()?'m':'b')===v}"><span class="nv-${v}" aria-hidden="true"><i></i><i></i><i></i><i></i><u></u></span><b>${n}${ic('check',17)}</b></button>`).join('')}</div></div>`)}
${sec(L('שימוש באתר','Using the site'),'',
 row(L('שפה','Language'),'',`<button type="button" class="btn" data-go="lang">${ic('globe',18)}<span translate="no">${esc($('#lang span')?.textContent||L('עברית','English'))}</span></button>`)
 +row(L('רשימות של חברות','Lists of companies'),L('כך ייפתחו הדוחות האחרונים ורשימות נוספות.','How the latest reports and similar lists open.'),S.tog())
 +row(L('תחומי העניין שלך','Your interests'),L('לפיהם נבחרות החדשות בעמוד החדשות.','They decide which news you see first.'),`<button type="button" class="btn" id="oq">${store.get('pr',null)?L('שנה תשובות','Change answers'):L('ענה על 4 שאלות','Answer 4 questions')}</button>`))}
${sec(L('פרטיות','Privacy'),`<a href="#privacy">${L('מה האתר שומר','What the site keeps')}</a>`,
 (C?row(L('סטטיסטיקת ביקורים','Visit statistics'),L('ספירת עמודים וזמן, עם מספר אקראי במקום שם.','Pages and time, with a random number instead of a name.'),sw('cs',L('סטטיסטיקת ביקורים','Visit statistics'),C.get())):'')
 +row(L('חברות שראית לאחרונה','Recently viewed companies'),L('לפיהן נבחרות ההצעות בחיפוש.','They decide what the search suggests.'),`<button type="button" class="btn" id="cr" ${rec?'':'disabled'}>${rec?L('נקה','Clear'):L('הרשימה ריקה','The list is empty')}</button>`))}
<p class="st-e">${me?L('מייל, סיסמה והמידע ששמרת נמצאים ב','Your email, password and saved work are in '):L('רוצה שהרשימות שלך יעברו איתך בין מכשירים? ','Want your lists on every device? ')}<a href="#account">${me?L('חשבון','your account'):L('פתח חשבון בחינם','Open a free account')}</a>.</p></div>`};
/* the rows of the account page that deal with signing in and with the visitor's own data */
const own=o=>{const u=o.user,P=u.app_metadata?.providers||[u.app_metadata?.provider||'email'],mail=P.includes('email'),out=P.filter(p=>p!=='email').map(p=>p[0].toUpperCase()+p.slice(1));
 return sec(L('כניסה ומידע','Sign-in and data'),'',
  row(L('מייל','Email'),`<bdi>${esc(u.email||'')}</bdi>`,out.length?`<span class="mut">${L('כניסה עם','You sign in with')} ${esc(out.join(', '))}</span>`:'')
 +(mail?row(L('סיסמה','Password'),'',`<button type="button" class="btn" id="cp" aria-expanded="false" aria-controls="cpf">${L('החלף סיסמה','Change password')}</button>`)+`<form id="cpf" class="st-q" hidden><label>${L('סיסמה חדשה','New password')}<input class="field" id="cp1" type="password" dir="ltr" autocomplete="new-password" minlength="8" required></label><button class="btn main">${L('שמור סיסמה','Save password')}</button><p id="cpm" role="status" class="sm"></p></form>`:'')
 +row(L('הורדת המידע שלך','Download your data'),L('קובץ עם כל מה ששמרת באתר.','One file with everything you saved here.'),`<button type="button" class="btn" id="dd">${ic('down',18)}${L('הורד','Download')}</button>`))};
const mark=(k,v)=>$$(`.setp [data-ac="${k}"]`).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));
const wire=o=>{
 $$('.setp [data-ac]').forEach(b=>b.onclick=e=>{const k=b.dataset.ac,v=b.dataset.v;if(b.getAttribute('aria-pressed')==='true')return;const r=b.getBoundingClientRect();
  /* the new colours open from the picture that was pressed */
  (ext.veil||((x,y,f)=>f()))(r.left+r.width/2,r.top+r.height/2,()=>{if(k==='lk')LOOK.setPaper(v);else if(k==='nv')LOOK.setMenu(v==='m');else{store.set(k,v);S.reTheme()}mark(k,v)})});
 $$('[data-sw]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',on);b.dataset.sw==='mo'?LOOK.setStill(!on):b.dataset.sw==='ml'?LOOK.setMouse(on):S.consent.set(on)});
 $$('[data-go=lang]').forEach(b=>b.onclick=()=>$('#lang').click());
 if($('#oq'))$('#oq').onclick=()=>ext.onboard();
 if($('#cr'))$('#cr').onclick=e=>{store.set('rec',[]);store.set('ts',[]);e.target.disabled=true;e.target.textContent=L('נוקה','Cleared')};
 if(!o)return;const say=(q,t,bad)=>{const m=$(q);if(m){m.textContent=t;m.className='sm '+(bad?'dn':'up')}};
 const cp=$('#cp');if(cp){const f=$('#cpf');cp.onclick=()=>{f.hidden=!f.hidden;cp.setAttribute('aria-expanded',!f.hidden);if(!f.hidden)$('#cp1').focus()};
  f.onsubmit=async e=>{e.preventDefault();const b=$('button',f);b.disabled=true;const {error}=await o.sb.auth.updateUser({password:$('#cp1').value});b.disabled=false;if(!error)f.reset();say('#cpm',error?o.msg(error):L('הסיסמה הוחלפה.','Your password was changed.'),error)}}
 $('#dd').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({site:'StockSearch',email:o.user.email,member_since:o.user.created_at,plan:o.plan,saved:o.local()},null,1)],{type:'application/json'}));a.download='stocksearch-my-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}};
/* the button in the top bar changes the theme too */
addEventListener('ss-theme',()=>mark('th0',store.get('th0','l')));
S.parts={...S.parts,settings:()=>[['settings',L('הגדרות','Settings')],['account',L('חשבון','Account')]]};
S.settings={page,own,wire,sheet,sec,who:m=>{if(who===m)return;who=m;const e=$('#gw');if(e&&!e.classList.contains('open'))e.outerHTML=ext.gear($('#gwb').classList.contains('on')?'account':'')}};
})();
