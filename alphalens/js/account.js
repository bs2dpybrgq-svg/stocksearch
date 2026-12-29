// Accounts: sign-in, saved work across devices, and the plans page. Does nothing until config.js is filled in.
(() => {
const S=window.SS;if(!S||!S.accounts)return;
const {L,esc,dlg,ic}=S,$=(q,e=document)=>e.querySelector(q);
/* only the visitor's own work is synced; never the market-data API key they may have entered */
const SYNC=/^al_(px|rec|vw|as_.+|th_.+|pf|wl|ar|pr|ln|np|bs|vm|cset|bk|vd)$/,DIRTY='al__dirty';
/* 'site': an account is needed to enter. 'company': only for company pages. false: never */
const FIRST=typeof SIGN_IN_FIRST!=='undefined'&&SIGN_IN_FIRST;let down=false;
let ready,sb=null,user=null,pulled=false,plan='free',timer=0,loading=true,failed=false,recovering=false,ways=[],note='';
/* buttons appear only for the services switched on in the Supabase project */
const WAYS=[['google','Google'],['discord','Discord'],['facebook','Facebook']];
const keys=()=>Object.keys(localStorage).filter(k=>SYNC.test(k));
const local=()=>{const o={};for(const k of keys())try{o[k.slice(3)]=JSON.parse(localStorage.getItem(k))}catch{}return o};
const back=()=>$('.gate')?S.BASE:location.origin+location.pathname;
/* null: not known yet. The home page strip waits for this before choosing what to show */
S.ext.signed=()=>user?pulled||null:!failed&&Object.keys(localStorage).some(k=>/^sb-.+-auth-token$/.test(k))?null:false;
const redraw=()=>{S.tape();document.documentElement.classList.toggle('is-prem',!!user&&plan==='premium');document.documentElement.classList.toggle('on-list',!!user&&!!want);if((/^#(account|plans)$/.test(location.hash)||$('.gate')||FIRST&&!user&&!loading)&&!dlg.open)S.route()};
const msg=e=>{const c=e?.code||'';return c==='invalid_credentials'?L('המייל או הסיסמה לא נכונים.','The email or password is wrong.')
 :c==='email_not_confirmed'?L('צריך לאשר קודם את המייל. חפש את ההודעה ששלחנו.','Confirm your email first. Look for the message we sent.')
 :c==='weak_password'?L('הסיסמה חלשה מדי. בחר סיסמה ארוכה יותר.','That password is too weak. Choose a longer one.')
 :c==='same_password'?L('בחר סיסמה שונה מהקודמת.','Choose a password different from the old one.')
 :c==='email_address_not_authorized'?L('ההרשמה עם מייל עוד לא פתוחה. אפשר להיכנס עם Google.','Sign-up by email is not open yet. You can continue with Google.')
 :/rate_limit/.test(c)||e?.status===429?L('יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.','Too many attempts. Try again in a few minutes.')
 :L('הפעולה לא הצליחה. בדוק את החיבור ונסה שוב.','That did not work. Check your connection and try again.')};
const push=async()=>{clearTimeout(timer);timer=0;if(!user)return true;const sent=JSON.stringify(local());
 const {error}=await sb.from('user_data').upsert({user_id:user.id,data:JSON.parse(sent),updated_at:new Date().toISOString()});
 if(!error&&sent===JSON.stringify(local()))localStorage.removeItem(DIRTY);return !error};
const pull=async()=>{const {data,error}=await sb.from('user_data').select('data').eq('user_id',user.id).maybeSingle();if(error)return;
 const cloud=data?.data||{},mine=local(),dirty=localStorage.getItem(DIRTY),all=dirty?{...cloud,...mine}:{...mine,...cloud};
 for(const k in all)if(SYNC.test('al_'+k))localStorage.setItem('al_'+k,JSON.stringify(all[k]));
 if(JSON.stringify(all)!==JSON.stringify(cloud))await push()};
const clear=()=>{keys().forEach(k=>localStorage.removeItem(k));localStorage.removeItem(DIRTY)};
addEventListener('ss-save',e=>{if(!SYNC.test('al_'+e.detail))return;try{localStorage.setItem(DIRTY,'1')}catch{}if(user){clearTimeout(timer);timer=setTimeout(push,1500)}});
addEventListener('ss-wipe',()=>{localStorage.removeItem(DIRTY);if(user)push()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)push()});
const signedIn=async u=>{if(user?.id===u.id)return;user=u;pulled=false;
 const [p]=await Promise.all([sb.from('profiles').select('plan').eq('id',u.id).maybeSingle(),pull(),wants()]);plan=p.data?.plan||'free';pulled=true;redraw();
 /* someone who pressed "Join the list" before signing in joins now and goes back to that page */
 const go=recovering?null:wanted();if(go){if(plan!=='premium')await joinL(go);location.hash='plans';return}
 const co=recovering?null:goTo();if(co)location.hash=co;
 if(!recovering&&!S.store.get('pr',null)&&!dlg.open)S.ext.onboard?.()};

/* ---------- pages ---------- */
const G='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 20v8h11.3C33.7 32.7 29.300 36 24 36a12 12 0 1 1 7.900-21l5.700-5.700A20 20 0 1 0 44 24c0-1.300-.1-2.700-.4-4z"/></svg>';
let mode='in';
const say=(t,bad)=>{const m=$('#am');if(m){m.textContent=t;m.className='sm '+(bad?'dn':'')}};
const busy=(f,on)=>f.querySelectorAll('button').forEach(b=>b.disabled=on);
const account=()=>{
 if(recovering&&user)return S.page('account',L('בחירת סיסמה חדשה','Choose a new password'),`<form id="np" class="acc"><label>${L('סיסמה חדשה','New password')}<input class="field" id="p2" type="password" autocomplete="new-password" minlength="8" required></label><p id="am" role="status" class="sm"></p><button class="btn main">${L('שמור סיסמה','Save password')}</button></form>`,()=>{$('#np').onsubmit=async e=>{e.preventDefault();busy(e.target,true);const {error}=await sb.auth.updateUser({password:$('#p2').value});if(error){busy(e.target,false);return say(msg(error),true)}recovering=false;S.route()}});
 if(user)return S.page('account',L('החשבון שלי','My account'),`<div class="acc"><p>${L('מחובר בתור','Signed in as')} <b><bdi>${esc(user.email||'')}</bdi></b></p><p>${L('תוכנית','Plan')}: <b>${plan==='premium'?L('פרמיום','Premium'):L('חינם','Free')}</b> · <a href="#plans">${L('כל התוכניות','See plans')}</a></p><p class="mut">${L('התיק, הרשימות, ההתראות, התזות, ההנחות והמחירים שהזנת נשמרים בחשבון ומופיעים בכל מכשיר שתתחבר בו.','Your portfolio, lists, alerts, theses, assumptions and entered prices are saved to your account and appear on every device you sign in on.')}</p><p id="am" role="status" class="sm"></p><div class="act"><button class="btn" id="oq">${L('התאמה אישית','Personalise')}</button><button class="btn" id="so">${L('התנתק','Sign out')}</button><button class="btn" id="del">${L('מחק חשבון','Delete account')}</button></div></div>`,()=>{
  $('#oq').onclick=()=>S.ext.onboard();
  $('#so').onclick=async()=>{if(!await push())return say(L('לא הצלחנו לשמור את השינויים האחרונים, ולכן לא התנתקת. בדוק את החיבור ונסה שוב.','Your latest changes could not be saved, so you are still signed in. Check your connection and try again.'),true);await sb.auth.signOut({scope:'local'});clear();user=null;plan='free';want=null;asked=false;S.route()};
  $('#del').onclick=()=>{dlg.className='';dlg.innerHTML=`<h2 id="dt">${L('למחוק את החשבון?','Delete your account?')}</h2><p>${L('החשבון וכל מה ששמרת בו יימחקו לצמיתות. אי אפשר לבטל את זה.','Your account and everything saved in it will be permanently deleted. This cannot be undone.')}</p><p id="dm" role="alert" class="sm dn"></p><div class="act"><button class="btn" id="dy">${L('מחק לצמיתות','Delete permanently')}</button><button class="btn main" id="dn">${L('ביטול','Cancel')}</button></div>`;dlg.showModal();$('#dn').focus();$('#dn').onclick=()=>dlg.close();
   $('#dy').onclick=async e=>{e.target.disabled=true;const {error}=await sb.rpc('delete_my_account');if(error){e.target.disabled=false;$('#dm').textContent=msg(error);return}await sb.auth.signOut({scope:'local'});clear();user=null;plan='free';want=null;asked=false;dlg.close();S.route()}}});
 if(loading||failed)return S.page('account',L('החשבון שלי','My account'),`<p role="status">${failed?L('שירות ההתחברות לא זמין כרגע. שאר האתר עובד כרגיל.','Sign-in is unavailable right now. The rest of the site works as usual.'):L('טוען…','Loading…')}</p>`);
 S.page('account',titleOf(),form(),wire)};
const titleOf=()=>mode==='up'?L('יצירת חשבון','Create an account'):mode==='re'?L('איפוס סיסמה','Reset your password'):L('כניסה','Sign in');
/* the same form serves the account page and the screen in front of a company */
const form=()=>{const up=mode==='up',re=mode==='re';return `<div class="acc">${re?'':`${ways.map(([w,n])=>`<button type="button" class="btn" data-w="${w}">${w==='google'?G:''}${L('המשך עם','Continue with')} ${n}</button>`).join('')}${ways.length?`<p class="sm mut or">${L('או עם מייל','or with email')}</p>`:''}`}<form id="af"><label>${L('מייל','Email')}<input class="field" id="em" type="email" dir="ltr" autocomplete="email" required></label>${re?'':`<label>${L('סיסמה','Password')}<input class="field" id="pw" type="password" dir="ltr" autocomplete="${up?'new-password':'current-password'}" ${up?'minlength="8"':''} required></label>`}${up?`<label class="ck"><input type="checkbox" id="ag" required><span>${L('אני מאשר שאני בן 13 או יותר','I confirm that I am 13 or older')}</span></label>`:''}<p id="am" role="status" class="sm"></p><button class="btn main">${up?L('צור חשבון','Create account'):re?L('שלח קישור לאיפוס','Send reset link'):L('היכנס','Sign in')}</button></form><p class="sm mut">${L('בכניסה או בהרשמה אתה מסכים ל','By continuing you accept the ')}<a href="#terms">${L('תנאי השימוש','terms')}</a>${L(' ול',' and the ')}<a href="#privacy">${L('מדיניות הפרטיות','privacy policy')}</a>.</p><div class="act">${[['in',L('יש לי חשבון','I have an account')],['up',L('חשבון חדש','New account')],['re',L('שכחתי סיסמה','Forgot password')]].filter(x=>x[0]!==mode).map(([m,n])=>`<button type="button" class="lk" data-m="${m}">${n}</button>`).join('')}</div></div>`};
const wire=()=>{const up=mode==='up',re=mode==='re';
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;S.route();$('#em').focus()});
  if(note){say(note,true);note=''}
  document.querySelectorAll('[data-w]').forEach(b=>b.onclick=async()=>{const {error}=await sb.auth.signInWithOAuth({provider:b.dataset.w,options:{redirectTo:back()}});if(error)say(msg(error),true)});
  $('#af').onsubmit=async e=>{e.preventDefault();const f=e.target,email=$('#em').value.trim();busy(f,true);say(L('רגע…','One moment…'));
   const {data,error}=re?await sb.auth.resetPasswordForEmail(email,{redirectTo:back()}):up?await sb.auth.signUp({email,password:$('#pw').value,options:{emailRedirectTo:back(),data:{age_13:true}}}):await sb.auth.signInWithPassword({email,password:$('#pw').value});
   if(!f.isConnected)return;busy(f,false);if(error)return say(msg(error),true);
   if(re||up&&!data.session)say(re?L('אם יש חשבון עם המייל הזה, נשלח אליו קישור.','If there is an account with this email, a link is on its way.'):L('שלחנו מייל לאישור. פתח את הקישור שבו כדי לסיים.','We sent a confirmation email. Open its link to finish.'));else say('')}};
/* the list of people who want Premium; the page itself is in plans.js */
let want=null,wantOk=false,asked=false;
const wants=async()=>{const {data,error}=await sb.from('premium_waitlist').select('billing').maybeSingle();asked=true;wantOk=!error;want=data?.billing||null;document.documentElement.classList.toggle('on-list',!!want)};
const joinL=billing=>sb.from('premium_waitlist').insert({billing});
/* the choice waits up to two hours, long enough to confirm an email in another tab */
S.prem={state:()=>({user:!!user,plan,want,ok:wantOk,asked}),load:wants,join:joinL,leave:()=>sb.from('premium_waitlist').delete().eq('user_id',user.id),msg,start:b=>{mode='up';try{localStorage.setItem('ss-want',JSON.stringify([b,Date.now()]))}catch{}}};
const wanted=()=>{try{const x=JSON.parse(localStorage.getItem('ss-want'));localStorage.removeItem('ss-want');return x&&/^(year|month)$/.test(x[0])&&Date.now()-x[1]<72e5?x[0]:null}catch{return null}};
/* the full history of a company as a file Excel opens. Only Premium accounts see the button */
S.ext.tools=s=>`<button type="button" class="btn sb1 prem" data-csv="${s.t}">${ic('down',17)}<span role="status">${L('הורד לאקסל','Download for Excel')}</span></button>`;
const COLS=()=>[['rev',L('הכנסות','Revenue')],['gp',L('רווח גולמי','Gross profit')],['op',L('רווח תפעולי','Operating income')],['ni',L('רווח נקי','Net income')],['cfo',L('תזרים מפעילות','Operating cash flow')],['cx',L('השקעות הוניות','Capital expenditure')],['div',L('דיבידנדים','Dividends paid')],['bb',L('רכישה עצמית','Share buybacks')],['cash',L('מזומן','Cash')],['debt',L('חוב','Debt')],['eq',L('הון עצמי','Equity')],['sh',L('מניות, במיליונים','Shares, millions')]];
const sheet=(s,d)=>{const q=v=>{v=v==null?'':String(v);return /[",\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v},C=COLS(),part=(n,x)=>[[n],[L('סוף התקופה','Period end'),...C.map(c=>c[1])],...x.e.map((e,i)=>[e,...C.map(([k])=>x[k]?.[i])]),[]];
 return '\ufeff'+[[`${s.n} (${s.t})`],[L('במיליוני דולר, מדיווחי SEC. מידע כללי, לא ייעוץ השקעות.','US$ millions, from SEC filings. General information, not investment advice.')],[],...part(L('שנתי','Annual'),d.t.a),...part(L('רבעוני','Quarterly'),d.t.q)].map(r=>r.map(q).join(',')).join('\r\n')};
S.sheet=sheet;
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-csv]');if(!b||plan!=='premium')return;const s=S.by(b.dataset.csv),t=$('span',b);b.disabled=true;
 try{const u=URL.createObjectURL(new Blob([sheet(s,await S.detail(s.t))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`StockSearch ${s.t}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1e4)}catch{t.textContent=L('לא נטען. נסה שוב','Did not load. Try again')}b.disabled=false});
S.pages.account=account;
/* ---------- sign-in first, when config.js asks for it ---------- */
/* This is a screen, not a lock: the figures are public SEC data in public files. If sign-in is down, the site stays open.
   Someone whose session is still being read is let in at once and asked only if it turns out to have ended. */
const goTo=()=>{try{const x=JSON.parse(localStorage.getItem('ss-go'));localStorage.removeItem('ss-go');return x&&/^[\w.%-]{1,60}$/.test(x[0])&&Date.now()-x[1]<72e5?x[0]:null}catch{return null}};
if(FIRST)S.ext.gate=(s,h,open)=>{const site=FIRST==='site';document.documentElement.classList.remove('locked');if(open||user||failed||down||!site&&!s||loading&&S.ext.signed()===null)return null;return()=>{
 try{if(h&&h!=='plans')localStorage.setItem('ss-go',JSON.stringify([h,Date.now()]))}catch{}S.setCur();if(dlg.open)dlg.close();
 const box=`<section class="gtc" aria-labelledby="gt">${loading?`<p role="status" id="gt">${L('טוען…','Loading…')}</p>`:`<h2 id="gt">${titleOf()}</h2><p>${s?L('כדי לראות את החברה צריך חשבון. הוא חינמי.','You need an account to see this company. It is free.'):L('צריך חשבון כדי להיכנס. הוא חינמי.','You need an account to enter. It is free.')}</p>${form()}`}</section>`;
 document.documentElement.classList.toggle('locked',site);
 if(site)S.frame('gate',`<div class="wrap gate gsite"><div class="gin"><h1 data-t="${L('כניסה','Sign in')}">${s?`<span translate="no">${esc(s.n)}</span>`:L(`${S.COUNT} חברות, במספרים שאפשר להבין.`,`${S.COUNT} companies, in figures you can follow.`)}</h1><ul><li>${ic('bars',20)}<span>${L('הכנסות, רווח ושווי, ישירות מהדיווחים ל־SEC','Revenue, profit and value, straight from SEC filings')}</span></li><li>${ic('star',20)}<span>${L('התיק, הרשימות וההערות שלך, בכל מכשיר','Your portfolio, lists and notes on every device')}</span></li><li>${ic('search',20)}<span>${L(`23 ספרים בקיצור ו־${S.videos||35} סרטונים ללימוד`,`23 short books and ${S.videos||35} videos to learn from`)}</span></li></ul></div>${box}</div>`);
 else S.frame('gate',`<div class="wrap gate"><h1 translate="no">${esc(s.n)} <span dir="ltr">${s.t}</span></h1><div class="gtb" aria-hidden="true"><div class="bs">${[34,42,40,55,61,58,72,80,92].map(h=>`<i style="height:${h}%"></i>`).join('')}</div>${[96,88,92,60,94,84,70].map(w=>`<p style="width:${w}%"></p>`).join('')}</div>${box}</div>`);
 if(!loading)wire()}};

/* ---------- start ---------- */
/* a cancelled or refused outside sign-in comes back with an error in the address */
if(/[?#&]error=/.test(location.search+location.hash)){note=L('הכניסה לא הושלמה. נסה שוב, או היכנס בדרך אחרת.','Sign-in was not completed. Try again, or use another way.');history.replaceState(null,'',location.pathname+'#account')}
S.client=new Promise((y,n)=>ready={y,n});S.client.catch(()=>{});
const s=document.createElement('script');s.src=S.BASE+'vendor/supabase.js';s.onerror=()=>{ready.n();loading=false;failed=true;redraw()};
s.onload=async()=>{sb=supabase.createClient(ACCOUNTS.url,ACCOUNTS.key,{auth:{flowType:'pkce'}});
 /* calls to Supabase must not run inside this callback, so they start on the next tick */
 sb.auth.onAuthStateChange((ev,ses)=>{if(ev==='PASSWORD_RECOVERY'){recovering=true;location.hash='account'}
  if(ses?.user)setTimeout(()=>signedIn(ses.user).then(()=>{if(ev==='PASSWORD_RECOVERY')S.route()}));
  else if(ev==='SIGNED_OUT'&&user){user=null;plan='free';want=null;asked=false;clear();redraw()}});
 let on=false;const off=fetch(ACCOUNTS.url+'/auth/v1/settings',{headers:{apikey:ACCOUNTS.key}}).then(r=>r.ok?r.json():{}).catch(()=>({}));
 try{on=!!(await sb.auth.getSession()).data.session}catch{failed=true}const set=await off,ext=set.external||{};down=!set.external;ways=WAYS.filter(([w])=>ext[w]);loading=false;ready.y(sb);if(!on)redraw()};
document.head.append(s);
})();
