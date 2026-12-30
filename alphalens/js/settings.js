// The settings, at the top of #settings and further down on #account. account.js decides who is signed in; this file draws the page and saves the choices.
(() => {
const S=window.SS;if(!S||!S.accounts)return;
const {L,$,$$,esc,store,ic}=S;
const PN=()=>({blue:L('כחול','Blue'),green:L('ירוק','Green'),plum:L('סגול','Plum'),graphite:L('גרפיט','Graphite')});
const row=(t,d,c,x='')=>`<div class="ac-r ${x}"><div><h3>${t}</h3>${d?`<p>${d}</p>`:''}</div><div class="ac-c">${c}</div></div>`;
const seg=(k,n,now,O)=>`<div class="seg ac-g" role="group" aria-label="${n}">${O.map(([v,t])=>`<button type="button" data-ac="${k}" data-v="${v}" aria-pressed="${now===v}">${t}</button>`).join('')}</div>`;
const sw=(k,n,on)=>`<button type="button" class="ac-s" role="switch" data-sw="${k}" aria-checked="${on}" aria-label="${n}"><i></i></button>`;
const sec=(t,h)=>`<section><h2>${t}</h2><div class="ac-b">${h}</div></section>`;
const look=()=>sec(L('מראה','Look'),
 row(L('מצב תצוגה','Theme'),'',seg('th0',L('מצב תצוגה','Theme'),store.get('th0','d'),[['d',L('כהה','Dark')],['l',L('בהיר','Light')],['s',L('כמו במכשיר','Match device')]]))
 +row(L('צבע הרקע','Background colour'),'',`<div class="ac-p" role="group" aria-label="${L('צבע הרקע','Background colour')}">${LOOK.papers.map(p=>`<button type="button" data-ac="lk" data-v="${p}" data-pp="${p}" aria-pressed="${LOOK.paper()===p}"><i></i><span>${PN()[p]}</span></button>`).join('')}</div>`,'ac-w')
 +row(L('תנועה','Movement'),L('הרקע והכדור בדף הבית זזים. כשזה כבוי הם עומדים, ועדיין אפשר לסובב את הכדור.','The background and the globe on the home page move. When this is off they stand still, and you can still turn the globe.'),sw('mo',L('תנועה','Movement'),!LOOK.still())));
const read=me=>sec(L('שימוש באתר','Using the site'),
 row(L('שפה','Language'),'',`<button type="button" class="btn" data-go="lang">${ic('globe',18)}${L('עברית','English')}</button>`)
 +row(L('רשימות של חברות','Lists of companies'),L('כך ייפתחו הדוחות האחרונים ורשימות נוספות.','How the latest reports and similar lists open.'),S.tog())
 +(me?row(L('תחומי העניין שלך','Your interests'),L('לפיהם נבחרות החדשות בעמוד החדשות.','They decide which news you see first.'),`<button type="button" class="btn" id="oq">${L('שנה תשובות','Change answers')}</button>`):''));
const html=o=>{const u=o.user,P=u.app_metadata?.providers||[u.app_metadata?.provider||'email'],mail=P.includes('email'),out=P.filter(p=>p!=='email').map(p=>p[0].toUpperCase()+p.slice(1)),C=S.consent,rec=store.get('rec',[]).length;
 return `<div class="ac-2"><div class="ac-t">${look()}${read(true)}</div><div class="ac-t">
${sec(L('כניסה לחשבון','Signing in'),row(L('מייל','Email'),`<bdi>${esc(u.email||'')}</bdi>`,out.length?`<span class="mut">${L('כניסה עם','You sign in with')} ${out.join(', ')}</span>`:'')
 +(mail?row(L('סיסמה','Password'),'',`<button type="button" class="btn" id="cp" aria-expanded="false">${L('החלף סיסמה','Change password')}</button>`)+`<form id="cpf" class="ac-f" hidden><label>${L('סיסמה חדשה','New password')}<input class="field" id="cp1" type="password" dir="ltr" autocomplete="new-password" minlength="8" required></label><button class="btn main">${L('שמור סיסמה','Save password')}</button><p id="cpm" role="status" class="sm"></p></form>`:''))}
${sec(L('פרטיות ומידע','Privacy and data'),(C?row(L('סטטיסטיקת ביקורים','Visit statistics'),`${L('ספירת עמודים וזמן, עם מספר אקראי במקום שם.','Pages and time, with a random number instead of a name.')} <a href="#privacy">${L('פרטים','Details')}</a>`,sw('cs',L('סטטיסטיקת ביקורים','Visit statistics'),C.get())):'')
 +row(L('חברות שראית לאחרונה','Recently viewed companies'),'',`<button type="button" class="btn" id="cr" ${rec?'':'disabled'}>${rec?L('נקה','Clear'):L('הרשימה ריקה','The list is empty')}</button>`)
 +row(L('הורדת המידע שלך','Download your data'),L('קובץ עם כל מה ששמרת באתר.','One file with everything you saved here.'),`<button type="button" class="btn" id="dd">${ic('down',18)}${L('הורד','Download')}</button>`))}
<p class="src">${L('המראה, השפה והתנועה נשמרים במכשיר הזה בלבד.','Look, language and movement are kept on this device only.')}</p></div></div>`};
const wire=o=>{
 $$('.ac-t [data-ac]').forEach(b=>b.onclick=()=>{const k=b.dataset.ac,v=b.dataset.v;if(k==='lk')LOOK.setPaper(v);else{store.set(k,v);S.reTheme()}$$(`.ac-t [data-ac="${k}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $$('[data-sw]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',on);b.dataset.sw==='mo'?LOOK.setStill(!on):S.consent.set(on)});
 $$('[data-go=lang]').forEach(b=>b.onclick=()=>$('#lang').click());
 if(!o)return;const say=(q,t,bad)=>{const m=$(q);if(m){m.textContent=t;m.className='sm '+(bad?'dn':'up')}};
 const cp=$('#cp');if(cp){const f=$('#cpf');cp.onclick=()=>{f.hidden=!f.hidden;cp.setAttribute('aria-expanded',!f.hidden);if(!f.hidden)$('#cp1').focus()};
  f.onsubmit=async e=>{e.preventDefault();const b=$('button',f);b.disabled=true;const {error}=await o.sb.auth.updateUser({password:$('#cp1').value});b.disabled=false;if(!error)f.reset();say('#cpm',error?o.msg(error):L('הסיסמה הוחלפה.','Your password was changed.'),error)}}
 $('#cr').onclick=e=>{store.set('rec',[]);e.target.disabled=true;e.target.textContent=L('נוקה','Cleared')};
 $('#dd').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({site:'StockSearch',email:o.user.email,member_since:o.user.created_at,plan:o.plan,saved:o.local()},null,1)],{type:'application/json'}));a.download='stocksearch-my-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}};
/* a visitor who is not signed in can still choose how the site looks */
addEventListener('ss-theme',()=>$$('.ac-t [data-ac=th0]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===store.get('th0','d'))));
S.settings={html,wire,out:()=>`<div class="wrap page"><div class="ac-t ac-o">${look()}${read(false)}</div></div>`};
})();
