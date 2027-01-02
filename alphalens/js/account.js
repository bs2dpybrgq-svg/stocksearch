// Accounts: sign-in, saved work across devices, and the plans page. Does nothing until config.js is filled in.
(() => {
const S=window.SS;if(!S||!S.accounts)return;
const {L,esc,dlg,ic}=S,$=(q,e=document)=>e.querySelector(q);
/* only the visitor's own work is synced; never the market-data API key they may have entered */
const SYNC=/^al_(px|rec|vw|as_.+|th_.+|pf|ph|wl|ar|pr|ln|np|bs|vm|cset|bk|vd|cmp|dy|ts|fs)$/,DIRTY='al__dirty',OF='al__of';
/* 'tour': every page needs an account once the guided tour has ended or was turned down (tour.js offers it to a new visitor before anything else). 'site': the home page and its search are always open, and every other page needs an account after a short look. 'company': only company pages do. false: never */
const FIRST=typeof SIGN_IN_FIRST!=='undefined'&&SIGN_IN_FIRST;let down=false;
let ready,sb=null,user=null,pulled=false,plan='free',timer=0,loading=true,failed=false,recovering=false,ways=[],note='';
/* buttons appear only for the services switched on in the Supabase project */
const WAYS=[['google','Google'],['github','GitHub'],['discord','Discord'],['facebook','Facebook']];
const keys=()=>Object.keys(localStorage).filter(k=>SYNC.test(k));
const local=()=>{const o={};for(const k of keys())try{o[k.slice(3)]=JSON.parse(localStorage.getItem(k))}catch{}return o};
const TOUR=FIRST==='tour',toured=()=>{try{return !!localStorage.getItem('ss-tour')}catch{return true}};
const back=()=>walled?S.BASE:location.origin+location.pathname;
/* null: not known yet. The home page strip waits for this before choosing what to show */
/* none: the session was looked for and there is none, even if an old key of it is still in the browser */
let none=false;S.ext.signed=()=>user?pulled||null:!failed&&!none&&Object.keys(localStorage).some(k=>/^sb-.+-auth-token$/.test(k))?null:false;
const redraw=()=>{dispatchEvent(new Event('ss-mine'));document.documentElement.classList.toggle('is-prem',!!user&&plan==='premium');document.documentElement.classList.toggle('on-list',!!user&&!!want);S.settings.who(user?user.email||'':null);if((/^#(account|plans)$/.test(location.hash)||location.hash==='#settings'&&drawn!==!!user||walled)&&!dlg.open)S.route();else if(at&&!user&&S.ext.look(at[1],at[0]))(S.ext.wall||showWall)()};
const msg=e=>{const c=e?.code||'';return c==='invalid_credentials'?L('המייל או הסיסמה לא נכונים.','The email or password is wrong.')
 :c==='email_not_confirmed'?L('צריך לאשר קודם את המייל. חפש את ההודעה ששלחנו.','Confirm your email first. Look for the message we sent.')
 :c==='weak_password'?L('הסיסמה חלשה מדי. בחר סיסמה ארוכה יותר.','That password is too weak. Choose a longer one.')
 :c==='same_password'?L('בחר סיסמה שונה מהקודמת.','Choose a password different from the old one.')
 :c==='email_address_not_authorized'?L('ההרשמה עם מייל עוד לא פתוחה. אפשר להיכנס עם Google.','Sign-up by email is not open yet. You can continue with Google.')
 :/rate_limit/.test(c)||e?.status===429?L('יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.','Too many attempts. Try again in a few minutes.')
 :L('הפעולה לא הצליחה. בדוק את החיבור ונסה שוב.','That did not work. Check your connection and try again.')};
/* got: the account has been read. Until then nothing is written to it, so a failed connection can never put this device's data in place of what the account holds */
let got=false,news=false;   /* news: this device holds something else than before the account was read */
const owner=()=>{try{return localStorage.getItem(OF)}catch{return null}},own=()=>{try{localStorage.setItem(OF,user.id)}catch{}};
const push=async()=>{clearTimeout(timer);timer=0;if(!user)return true;if(!got){await pull();if(!got)return false}const sent=JSON.stringify(local());
 const {error}=await sb.from('user_data').upsert({user_id:user.id,data:JSON.parse(sent),updated_at:new Date().toISOString()});
 if(!error&&sent===JSON.stringify(local()))localStorage.removeItem(DIRTY);return !error};
const pull=async()=>{const {data,error}=await sb.from('user_data').select('data').eq('user_id',user.id).maybeSingle();if(error)return;
 const cloud=data?.data||{},mine=local(),dirty=localStorage.getItem(DIRTY),was=owner();
 /* saved here by a guest: both sides are kept (merge.js). Saved here by this account: the changes that did not arrive yet win. Left here by another account: not ours, so it stays out */
 const guest=!was&&dirty,all=was&&was!==user.id?cloud:guest?SS_MERGE(cloud,mine):dirty?{...cloud,...mine}:{...mine,...cloud};if(was&&was!==user.id)clear();
 for(const k in all)if(SYNC.test('al_'+k))localStorage.setItem('al_'+k,JSON.stringify(all[k]));
 got=true;own();news=guest||JSON.stringify(all)!==JSON.stringify(mine);if(guest&&(mine.wl?.length||mine.pf?.length||mine.fs?.length||mine.ar?.length||Object.keys(mine).some(k=>k.startsWith('th_'))))moved();
 if(JSON.stringify(all)!==JSON.stringify(cloud))await push()};
/* one line at the foot of the page, for a few seconds */
const moved=()=>{const e=document.createElement('p');e.id='moved';e.setAttribute('role','status');document.body.append(e);setTimeout(()=>{e.innerHTML=`${ic('check',19)}<span>${L('מה ששמרת במכשיר הזה נמצא עכשיו בחשבון שלך.','What you saved on this device is now in your account.')}</span>`},60);setTimeout(()=>e.remove(),7000)};
const clear=()=>{keys().forEach(k=>localStorage.removeItem(k));localStorage.removeItem(DIRTY);localStorage.removeItem(OF)};
addEventListener('ss-save',e=>{if(!SYNC.test('al_'+e.detail))return;try{localStorage.setItem(DIRTY,'1')}catch{}if(user){clearTimeout(timer);timer=setTimeout(push,1500)}});
addEventListener('ss-wipe',()=>{localStorage.removeItem(DIRTY);if(user)push()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)push()});
/* a new account, counted once: it was made in the last quarter of an hour, and a sign-up was started here */
const fresh=u=>{try{const p=localStorage.getItem('ss-from');localStorage.removeItem('ss-from');if(p&&Date.now()-Date.parse(u.created_at)<9e5)act('done',p)}catch{}};
const signedIn=async u=>{if(user?.id===u.id)return;user=u;pulled=false;got=false;fresh(u);
 const [p]=await Promise.all([sb.from('profiles').select('plan').eq('id',u.id).maybeSingle(),pull(),wants()]);plan=p.data?.plan||'free';pulled=true;const mineP=/^mine/.test(S.here())&&news&&!walled&&!dlg.open&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);news=false;redraw();if(mineP)S.route();
 /* signing in only signs in: the Premium list is joined by its own button */
  const co=recovering?null:goTo();if(co){location.hash=co[0];const y=+co[2]||0;let n=0;if(y)(function down(){if(S.here()===co[0]&&document.documentElement.scrollHeight>=y+innerHeight)return scrollTo(0,y);if(++n<20)setTimeout(down,150)})()}
 if(!recovering&&!S.store.get('pr',null)&&!dlg.open)S.ext.onboard?.()};

/* ---------- pages ---------- */
const G='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 20v8h11.3C33.7 32.7 29.300 36 24 36a12 12 0 1 1 7.900-21l5.700-5.700A20 20 0 1 0 44 24c0-1.300-.1-2.700-.4-4z"/></svg>',GH='<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>';
let mode='in',mail=false,pass=false;   /* pass: with a password. Otherwise a link by email signs in, or opens the account */   /* mail: the form for email and password is open. Google comes first, because it needs no password */
const say=(t,bad)=>{const m=$('#am');if(m){m.textContent=t;m.className='sm '+(bad?'dn':'')}};
const busy=(f,on)=>f.querySelectorAll('button').forEach(b=>b.disabled=on);
/* the page of someone who is signed in: what they have here, where to go on, settings (settings.js) */
const kit=()=>({user,plan,sb,msg,local});
/* a line of the ledger: what it is, how many, or where to start when there is none */
const line=(h,t,n,none)=>`<li><a href="#${h}"><span>${t}</span><i aria-hidden="true"></i>${n?`<b>${n}</b>`:`<em>${none}</em>`}</a></li>`;
const mine=()=>{const g=(k,d)=>S.store.get(k,d),pf=g('pf',[]),wl=g('wl',[]),ln=g('ln',[]),bk=Object.values(g('bk',{})||{}),vd=Object.values(g('vd',{})||{}),th=Object.keys(localStorage).filter(k=>k.startsWith('al_th_')).length,nm=(user.user_metadata?.full_name||user.user_metadata?.name||'').trim(),first=nm.split(' ')[0],em=user.email||'',since=user.created_at?S.dt(user.created_at.slice(0,10)):'';
 const book=S.lib?.going()[0],vid=S.vid?.going()[0],les=ln.length<10?ln.length+1:0,go=[book&&['book-'+book,L('ממשיכים לקרוא','Keep reading'),`<bdi dir="ltr" translate="no">${esc(S.lib.BK[book][0])}</bdi>`],vid&&['video-'+vid,L('ממשיכים לצפות','Keep watching'),L('הסרטון האחרון שלך','Your last video')],les&&['learn',L('הלימוד שלך','Your lessons'),L(`${ln.length} מתוך 10 שיעורים`,`${ln.length} of 10 lessons`)],!pf.length&&['mine',L('הוסף את התיק שלך','Add your portfolio'),L('וראה כמה הרווחת','and see how you are doing')],['compare',L('השווה בין חברות','Compare companies'),L('עד חמש זו מול זו','Up to five side by side')],['news',L('התדריך של היום','Today’s brief'),L('מה חדש בחברות שלך','What is new in your companies')]].filter(Boolean).slice(0,4);
 S.setCur();S.frame('account',`<div class="wrap page setp">${S.settings.sheet({id:user.id,name:first,mail:em,since,prem:plan==='premium'})}
<div class="kc-2"><section><h2>${L('מה שמרת כאן','What you keep here')}</h2><ul class="kc-g">${line('mine',L('חברות בתיק','Companies in your portfolio'),S.holds().length,L('הוסף את הראשונה','Add the first'))}${line('mine-lists',L('רשימות מעקב','Watchlists'),wl.length,L('צור רשימה','Start a list'))}${line('mine-notes',L('תזות','Theses'),th,L('כתוב תזה','Write one'))}${line('learn',L('שיעורים שסיימת','Lessons done'),ln.length,L('לשיעור הראשון','Start lesson 1'))}${line('learn-books',L('ספרים שסיימת','Books finished'),bk.filter(x=>x?.[1]).length,L('לספרייה','Open the library'))}${line('learn-videos',L('סרטונים שראית','Videos watched'),vd.filter(x=>x?.[1]).length,L('לסרטונים','See the videos'))}</ul></section>
<section><h2>${L('להמשיך מכאן','Carry on from here')}</h2><ul class="kc-n">${go.map(([h,t,d])=>`<li><a href="#${h}"><span><b>${t}</b><small>${d}</small></span>${ic(L('prev','next'),18)}</a></li>`).join('')}</ul></section></div>
${S.settings.sec(plan==='premium'?L('יש לך פרימיום','You have Premium'):L('התוכנית שלך חינמית','You are on the free plan'),'',`<div class="kc-p"><p>${plan==='premium'?L('מיילים על דוחות והורדה לאקסל פתוחים לך.','Report emails and Excel downloads are open to you.'):want?L('אתה ברשימה של פרימיום. נכתוב לך כשהוא יושק.','You are on the Premium list. We will write when it launches.'):L('כל מה שיש באתר היום פתוח לך. פרימיום יוסיף מיילים על כל דוח של החברות שלך.','Everything on the site today is open to you. Premium will add an email for every report of your companies.')}</p><a class="btn" href="#plans">${want?L('לרשימה של פרימיום','The Premium list'):L('מה יש בפרימיום','See Premium')}</a></div>`)}
${S.settings.own(kit())}
<section class="kc-x"><p id="am" role="status" class="sm"></p><button class="btn" id="so">${ic('out',18)}${L('התנתק','Sign out')}</button><button type="button" class="lk dn" id="del">${L('מחק את החשבון','Delete my account')}</button></section></div>`);
  S.settings.wire(kit());
  $('#so').onclick=async()=>{if(!await push())return say(L('לא הצלחנו לשמור את השינויים האחרונים, ולכן לא התנתקת. בדוק את החיבור ונסה שוב.','Your latest changes could not be saved, so you are still signed in. Check your connection and try again.'),true);await sb.auth.signOut({scope:'local'});clear();user=null;plan='free';want=null;asked=false;S.route();none=true;dispatchEvent(new Event('ss-out'))};
  $('#del').onclick=()=>{dlg.className='';dlg.innerHTML=`<h2 id="dt">${L('למחוק את החשבון?','Delete your account?')}</h2><p>${L('החשבון וכל מה ששמרת בו יימחקו לצמיתות. אי אפשר לבטל את זה.','Your account and everything saved in it will be permanently deleted. This cannot be undone.')}</p><p id="dm" role="alert" class="sm dn"></p><div class="act"><button class="btn" id="dy">${L('מחק לצמיתות','Delete permanently')}</button><button class="btn main" id="dn">${L('ביטול','Cancel')}</button></div>`;dlg.showModal();$('#dn').focus();$('#dn').onclick=()=>dlg.close();
   $('#dy').onclick=async e=>{e.target.disabled=true;const {error}=await sb.rpc('delete_my_account');if(error){e.target.disabled=false;$('#dm').textContent=msg(error);return}await sb.auth.signOut({scope:'local'});clear();user=null;plan='free';want=null;asked=false;dlg.close();S.route();none=true;dispatchEvent(new Event('ss-out'))}}}
/* how the site looks and behaves. The same for everyone, so it never waits for sign-in */
let drawn=null;const settings=()=>{drawn=!!user;S.setCur();S.frame('account',S.settings.page(!!user));S.settings.wire()};
const account=()=>{
 if(recovering&&user)return S.page('account',L('בחירת סיסמה חדשה','Choose a new password'),`<form id="np" class="acc"><label>${L('סיסמה חדשה','New password')}<input class="field" id="p2" type="password" autocomplete="new-password" minlength="8" required></label><p id="am" role="status" class="sm"></p><button class="btn main">${L('שמור סיסמה','Save password')}</button></form>`,()=>{$('#np').onsubmit=async e=>{e.preventDefault();busy(e.target,true);const {error}=await sb.auth.updateUser({password:$('#p2').value});if(error){busy(e.target,false);return say(msg(error),true)}recovering=false;S.route()}});
 if(user)return mine();
 if(loading||failed)return S.page('account',L('החשבון שלי','My account'),`<p role="status">${failed?L('שירות ההתחברות לא זמין כרגע. שאר האתר עובד כרגיל.','Sign-in is unavailable right now. The rest of the site works as usual.'):L('טוען…','Loading…')}</p>`);
 /* signed out: what an account gives, beside the form */
 S.setCur();S.frame('account',`<div class="wrap gsite acg"><div class="gin"><h1 data-t="${titleOf()}">${L('המניות, הלימוד והרשימות שלך, במקום אחד.','Your stocks, lessons and lists, in one place.')}</h1><ul><li><span>${L('התיק ורשימות המעקב שלך, בכל מכשיר','Your portfolio and watchlists on every device')}</span></li><li><span>${L('ספרים וסרטונים ממשיכים מהמקום שעצרת','Books and videos continue where you stopped')}</span></li><li><span>${L('חינם. בלי כרטיס אשראי ובלי חיבור לבנק','Free. No card and nothing connected to your bank')}</span></li></ul></div><section class="gtc" aria-labelledby="gt"><h2 id="gt">${titleOf()}</h2>${form()}</section></div>`);wire()};
const titleOf=()=>!pass&&mode!=='re'?L('כניסה או הרשמה','Sign in or join'):mode==='up'?L('יצירת חשבון','Create an account'):mode==='re'?L('איפוס סיסמה','Reset your password'):L('כניסה','Sign in');
/* the same form serves the account page and the window over a blurred page */
const form=()=>{const up=mode==='up'&&pass,re=mode==='re',link=!pass&&!re;const fold=!mail&&!re&&ways.length>0;return `<div class="acc">${re?'':`${ways.map(([w,n],k)=>`<button type="button" class="btn${k?'':' main'}" data-w="${w}">${w==='google'?G:w==='github'?GH:''}${L('המשך עם','Continue with')} ${n}</button>`).join('')}${fold?`<button type="button" class="btn" data-mail>${L('המשך עם מייל','Continue with email')}</button>`:ways.length?`<p class="sm mut or">${L('או עם מייל','or with email')}</p>`:''}`}<form id="af"${fold?' hidden':''}><label>${L('מייל','Email')}<input class="field" id="em" type="email" dir="ltr" autocomplete="email" required></label>${re||link?'':`<label>${L('סיסמה','Password')}<input class="field" id="pw" type="password" dir="ltr" autocomplete="${up?'new-password':'current-password'}" ${up?'minlength="8"':''} required></label>`}${up?`<label class="ck"><input type="checkbox" id="ag" required><span>${L('אני מאשר שאני בן 13 או יותר','I confirm that I am 13 or older')}</span></label>`:''}<button class="btn${ways.length&&!re?'':' main'}">${link?L('שלחו לי קישור כניסה','Email me a sign-in link'):up?L('צור חשבון','Create account'):re?L('שלח קישור לאיפוס','Send reset link'):L('היכנס','Sign in')}</button></form><p id="am" role="status" class="sm"></p><p class="sm mut">${link?L('בהמשך אתה מאשר שאתה בן 13 או יותר ומסכים ל','By continuing you confirm that you are 13 or older and accept the '):L('בכניסה או בהרשמה אתה מסכים ל','By continuing you accept the ')}<a href="#terms">${L('תנאי השימוש','terms')}</a>${L(' ול',' and the ')}<a href="#privacy">${L('מדיניות הפרטיות','privacy policy')}</a>.</p><div class="act"${fold&&!up?' hidden':''}>${link?`<button type="button" class="lk" data-m="in">${L('להיכנס עם סיסמה','Use a password instead')}</button>`:[['in',L('יש לי חשבון','I have an account')],['up',L('חשבון חדש','New account')],['re',L('שכחתי סיסמה','Forgot password')],['link',L('בלי סיסמה, עם קישור במייל','No password, a link by email')]].filter(x=>x[0]!==mode).map(([m,n])=>`<button type="button" class="lk" data-m="${m}">${n}</button>`).join('')}</div></div>`};
/* a sign-up was started; where it came from is kept until it is finished, also through Google or an email */
const began=()=>{const p=walled?spot:'own';try{localStorage.setItem('ss-from',p)}catch{}act('start',p)};
const wire=()=>{const up=mode==='up'&&pass,re=mode==='re',link=!pass&&!re;
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{pass=b.dataset.m!=='link';mode=pass?b.dataset.m:'in';mail=true;walled?drawWall():S.route();$('#em').focus()});
  {const b=$('[data-mail]');if(b)b.onclick=()=>{mail=true;walled?drawWall():S.route();$('#em').focus()}}
  if(note){say(note,true);note=''}
  document.querySelectorAll('[data-w]').forEach(b=>b.onclick=async()=>{began();const {error}=await sb.auth.signInWithOAuth({provider:b.dataset.w,options:{redirectTo:back()}});if(error)say(msg(error),true)});
  $('#af').onsubmit=async e=>{e.preventDefault();if(!re)began();const f=e.target,email=$('#em').value.trim();busy(f,true);say(L('רגע…','One moment…'));
   const {data,error}=link?await sb.auth.signInWithOtp({email,options:{emailRedirectTo:back(),shouldCreateUser:true,data:{age_13:true}}}):re?await sb.auth.resetPasswordForEmail(email,{redirectTo:back()}):up?await sb.auth.signUp({email,password:$('#pw').value,options:{emailRedirectTo:back(),data:{age_13:true}}}):await sb.auth.signInWithPassword({email,password:$('#pw').value});
   if(!f.isConnected)return;busy(f,false);if(error)return say(msg(error),true);
   if(link)say(L('שלחנו לך קישור. פתח אותו באותו דפדפן, והוא יכניס אותך לחשבון.','We sent you a link. Open it in this same browser and it signs you in.'));else if(re||up&&!data.session)say(re?L('אם יש חשבון עם המייל הזה, נשלח אליו קישור.','If there is an account with this email, a link is on its way.'):L('שלחנו מייל לאישור. פתח את הקישור שבו כדי לסיים.','We sent a confirmation email. Open its link to finish.'));else say('')}};
/* the list of people who want Premium; the page itself is in plans.js */
let want=null,wantOk=false,asked=false;
const wants=async()=>{const {data,error}=await sb.from('premium_waitlist').select('billing').maybeSingle();asked=true;wantOk=!error;want=data?.billing||null;document.documentElement.classList.toggle('on-list',!!want)};
const joinL=billing=>sb.from('premium_waitlist').insert({billing});
S.prem={state:()=>({user:!!user,plan,want,ok:wantOk,asked}),load:wants,join:joinL,leave:()=>sb.from('premium_waitlist').delete().eq('user_id',user.id),msg,start:()=>{mode='up';try{localStorage.setItem('ss-go',JSON.stringify(['plans',Date.now()]))}catch{}}};
/* the full history of a company as a file Excel opens. Only Premium accounts see the button */
S.ext.tools=s=>`<button type="button" class="btn sb1 prem" data-csv="${s.t}">${ic('down',17)}<span role="status">${L('הורד לאקסל','Download for Excel')}</span></button>`;
const COLS=()=>[['rev',L('הכנסות','Revenue')],['gp',L('רווח גולמי','Gross profit')],['op',L('רווח תפעולי','Operating income')],['ni',L('רווח נקי','Net income')],['cfo',L('תזרים מפעילות','Operating cash flow')],['cx',L('השקעות הוניות','Capital expenditure')],['div',L('דיבידנדים','Dividends paid')],['bb',L('רכישה עצמית','Share buybacks')],['cash',L('מזומן','Cash')],['debt',L('חוב','Debt')],['eq',L('הון עצמי','Equity')],['sh',L('מניות, במיליונים','Shares, millions')]];
const sheet=(s,d)=>{const q=v=>{v=v==null?'':String(v);return /[",\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v},C=COLS(),part=(n,x)=>[[n],[L('סוף התקופה','Period end'),...C.map(c=>c[1])],...x.e.map((e,i)=>[e,...C.map(([k])=>x[k]?.[i])]),[]];
 return '\ufeff'+[[`${s.n} (${s.t})`],[L('במיליוני דולר, מדיווחי SEC. מידע כללי, לא ייעוץ השקעות.','US$ millions, from SEC filings. General information, not investment advice.')],[],...part(L('שנתי','Annual'),d.t.a),...part(L('רבעוני','Quarterly'),d.t.q)].map(r=>r.map(q).join(',')).join('\r\n')};
S.sheet=sheet;
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-csv]');if(!b||plan!=='premium')return;const s=S.by(b.dataset.csv),t=$('span',b);b.disabled=true;
 try{const u=URL.createObjectURL(new Blob([sheet(s,await S.detail(s.t))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`StockSearch ${s.t}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1e4)}catch{t.textContent=L('לא נטען. נסה שוב','Did not load. Try again')}b.disabled=false});
S.pages.account=account;S.pages.settings=settings;
/* ---------- a short look around, then an account, when config.js asks for it ---------- */
/* This is a screen, not a lock: the figures are public SEC data in public files. If sign-in is down, the site stays open.
   Someone whose session is still being read is let in at once and asked only if it turns out to have ended. */
const goTo=()=>{try{const x=JSON.parse(localStorage.getItem('ss-go'));localStorage.removeItem('ss-go');return x&&/^[\w.%-]{1,60}$/.test(x[0])&&Date.now()-x[1]<72e5?x:null}catch{return null}};
const CAP={minutes:3,pages:5,...(typeof FREE_LOOK!=='undefined'?FREE_LOOK:{})};
/* what this browser has seen without an account: s seconds, p pages. Memory stands in when nothing can be stored */
let had={s:0,p:[]},at=null,walled=false,wall=null;
const read=()=>{try{const x=JSON.parse(localStorage.getItem('ss-look'));if(x)had={s:Math.max(had.s,+x.s||0),p:[...new Set([...had.p,...(Array.isArray(x.p)?x.p:[])])].slice(0,CAP.pages+1)}}catch{}return had};
const count=(s,p)=>{read();had.s+=s;if(p&&!had.p.includes(p)&&had.p.length<=CAP.pages)had.p.push(p);try{localStorage.setItem('ss-look',JSON.stringify(had))}catch{}return had.s>=CAP.minutes*60||had.p.length>CAP.pages};
const asks=()=>!user&&!failed&&!down&&!(loading&&S.ext.signed()===null);
const letIn=()=>{if(!walled)return;walled=false;if(user)dispatchEvent(new CustomEvent('ss-count',{detail:'signin'}));document.documentElement.classList.remove('walled');wall.close()};
/* the window that can be closed: what an account gives, and a plain way out. Closing it forgets the page to come back to, so a later sign-in does not jump there */
let why=null,off0=null,spot='own';const act=(k,p)=>dispatchEvent(new CustomEvent('ss-act',{detail:[k,p]}));/* spot: which offer the window came from, for the statistics of those who agreed *//* [title, text] when the visitor asked for something that needs an account */
S.ext.guest=()=>asks();S.ext.join=(t,p,off,from)=>{if(!ASK){location.hash='account';return}if(walled)return;why=[t,p];off0=off||null;spot=from||'list';at=[S.here(),null];mode='up';mail=false;showWall()};
const OPEN=FIRST==='places',ASK=OPEN||FIRST==='ask',no=()=>{try{localStorage.removeItem('ss-go')}catch{}mode='in';mail=false;why=null;const f=off0;off0=null;if(spot==='tour')act('no','tour');spot='own';letIn();f?.()},out=e=>{const b=wall.getBoundingClientRect();return e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom};
const drawWall=()=>{if(ASK){wall.innerHTML=`<button type="button" class="x wx" data-no aria-label="${L('סגירה','Close')}">${ic('x',20)}</button><p class="wl" dir="ltr" translate="no">${ic('logo',24)}<b>StockSearch</b></p><h2 id="gt">${mode==='re'?titleOf():why?why[0]:L('רוצה לשמור את מה שתמצא?','Want to keep what you find?')}</h2><p class="ws">${why?why[1]:L('חשבון חינמי שומר את התיק, הרשימות והלימוד שלך בכל מכשיר. אפשר להשתמש באתר גם בלי חשבון.','A free account keeps your portfolio, lists and lessons on every device. You can use the site without one.')}</p>${loading?`<p role="status">${L('טוען…','Loading…')}</p>`:form()}<button type="button" class="btn wn" data-no>${L('לא עכשיו','Not now')}</button>`;if(!loading)wire();return}
 wall.innerHTML=`<p class="wl" dir="ltr" translate="no">${ic('logo',24)}<b>StockSearch</b></p>${loading?`<p role="status" id="gt">${L('טוען…','Loading…')}</p>`:`<h2 id="gt">${mode==='in'?TOUR?L('נכנסים לחשבון וממשיכים','Sign in and carry on'):L('כדי להמשיך צריך להתחבר','Sign in to keep going'):titleOf()}</h2><p class="ws">${L('החשבון חינמי, ותחזור בדיוק לעמוד הזה.','The account is free, and you come back to this same page.')}</p>${form()}`}<p class="wh">${TOUR?`<button type="button" class="lk" data-tour>${L('לסיור באתר, באנגלית','Take the tour first')}</button>`:`<a href="#">${L('חזרה לדף הבית','Back to the home page')}</a>`}</p>`;if(!loading)wire()};
/* the page stays where it is, blurred, with the form in the middle. Escape does not close it; the home page and the legal pages do */
const showWall=()=>{if(!at)return;try{localStorage.setItem('ss-go',JSON.stringify([at[0],Date.now(),Math.round(scrollY)]))}catch{}if(dlg.open)dlg.close();
 if(!wall){wall=document.createElement('dialog');wall.id='wall';wall.setAttribute('aria-labelledby','gt');wall.oncancel=e=>{e.preventDefault();if(ASK)no()};wall.onclick=e=>{if(ASK&&(e.target===wall&&out(e)||e.target.closest('[data-no]')))no()};wall.onclose=()=>{if(walled)wall.showModal()};document.body.append(wall)}
 drawWall();document.documentElement.classList.add('walled');if(!walled){walled=true;wall.showModal();dispatchEvent(new CustomEvent('ss-count',{detail:'wall'}))}};
if(OPEN){
 /* the home page, the search and everything about a stock are open to everyone. Every other page needs an account, also pages that are added later */
 const FREE=/^(account|settings|terms|data|privacy|access|operator)$/,/* a page comes before a stock of the same name, such as MINE */
  locked=h=>!!h&&!FREE.test(h)&&!/^world-/.test(h)&&!!(S.pages[h]||S.pages[h.replace(/-\d+$/,'')]||/^(finder|guide|reports)$/.test(h));
 /* [address, in Hebrew after ל, in English] */
 const NAMES=[[/^(finder|guide)/,'מציאת מניה','Find a stock'],[/^screener/,'סורק המניות','the stock screener'],[/^compare/,'השוואת החברות','Compare'],[/^maps/,'מפות','the maps'],[/^investors/,'תיקים של המשקיעים','the investors’ portfolios'],[/^news-calendar/,'יומן האירועים','the calendar'],[/^(news|reports)/,'חדשות','the news'],[/^(learn-books|book)/,'ספרייה','the library'],[/^(learn-videos|video)/,'סרטונים','the videos'],[/^(learn|lesson)/,'לימוד','the lessons'],[/^mine/,'מניות שלך','your stocks'],[/^plans/,'עמוד הפרימיום','the Premium page']];
 const say=h=>{const n=NAMES.find(x=>x[0].test(h))||[0,'עמוד הזה','this page'];return[L(`כדי להיכנס ל${n[1]} צריך להתחבר`,`To access ${n[2]}, you have to be logged in`),L('החשבון חינמי, ומיד אחרי הכניסה תגיע לשם. חיפוש מניות וכל המידע עליהן פתוחים גם בלי חשבון.','The account is free, and you go straight there. Searching stocks and everything about them stays open without one.')]};
 const press=h=>{const a=document.createElement('a');a.href='#'+h;a.hidden=true;document.body.append(a);a.click();a.remove()};
 let under='',last='';/* under: the page below the window. last: the open page seen before it, to go back to */
 const gate=h=>{under=S.here();if(walled&&at?.[0]===h)return drawWall();why=say(h);off0=()=>{if(locked(S.here()))press(last)};spot='page';at=[h,null];mode='up';pass=mail=false;act('shown','page');showWall()};
 S.ext.wall=()=>gate(S.here());
 /* asked by every move: true when the page about to be drawn needs an account, as when its address was typed. A page that is only drawn again keeps its window */
 S.ext.look=(s,h,free)=>{if(S.ext.touring||S.tour?.on()){at=null;return S.ext.shut=false}const shut=asks()&&!s&&!free&&locked(h)&&S.tour?.seen()!==false;/* a new visitor is offered the tour first */S.ext.shut=shut;
  if(walled&&!shut){if(asks()&&h===under)drawWall();else letIn()}if(!shut){if(!locked(h))last=h;if(!walled)at=locked(h)?[h,null]:null}return shut};
 /* a link to a closed page opens the window right where the visitor is */
 document.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||walled||!asks()||S.ext.touring||S.tour?.on())return;const a=e.target.closest?.('a[href^="#"]'),h=a?.getAttribute('href').slice(1);if(!h||a.closest('#tour')||!locked(h))return;e.preventDefault();setTimeout(()=>gate(h))},true);
 /* left in the middle, the tour gives the home page back. It asks for nothing, unless the visitor came to a closed page */
 addEventListener('ss-toured',e=>{if(!asks())return;const h=S.here();if(e.detail?.mid||e.detail?.done&&locked(h)){if(h)press('');scrollTo(0,0)}else if(locked(h))setTimeout(()=>{if(!walled&&asks()&&S.here()===h&&!S.tour.on())gate(h)},matchMedia('(prefers-reduced-motion:reduce)').matches?0:440)})}
else if(ASK){
 /* nothing is ever shut. The window goes away when its visitor has signed in or moves to another page, such as the terms */
 S.ext.look=(s,h)=>{if(walled){if(user||h!==at[0])letIn();else drawWall()}return false};
 addEventListener('ss-toured',()=>setTimeout(()=>{if(!asks()||walled||S.tour.on()||dlg.open)return;at=[S.here(),null];why=off0=null;spot='tour';act('shown','tour');S.ext.asked?.();mode='up';mail=false;showWall()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:440))}
else if(FIRST){
 /* asked by every move: true when the page about to be drawn needs an account */
 S.ext.look=(s,h,open)=>{/* the guided tour (tour.js) shows pages by itself, so they are not counted */if(S.ext.touring||S.tour?.on()){at=null;S.ext.shut=false;return false}if(TOUR)open=open&&h!=='';at=open||FIRST==='company'&&!s?null:[h,s];const shut=!!at&&asks()&&(TOUR?toured():count(0,s?s.t:h.replace(/-.*/,'')));S.ext.shut=shut;if(!shut)letIn();return shut};
 S.ext.wall=showWall;S.ext.gated=()=>TOUR&&asks();
 if(TOUR){/* the tour has ended, or was turned down */addEventListener('ss-toured',()=>{const h=S.here(),s=S.by(h.replace(/-[a-z]+$/,''))||S.by(h);if(S.ext.look(s||null,h,/^(account|settings|terms|data|privacy|access|operator)$/.test(h)))setTimeout(()=>{if(at&&!user&&!walled&&!S.tour.on())showWall()},420)});
  document.addEventListener('click',e=>{if(walled&&e.target.closest?.('#wall [data-tour]'))letIn()},true)}else
 setInterval(()=>{if(!at||walled||document.hidden||!asks())return;if(count(1)&&!dlg.open)S.ext.busy?.()?S.route():showWall()},1000)}

/* ---------- start ---------- */
/* a cancelled or refused outside sign-in comes back with an error in the address */
if(/[?#&]error=/.test(location.search+location.hash)){note=L('הכניסה לא הושלמה. נסה שוב, או היכנס בדרך אחרת.','Sign-in was not completed. Try again, or use another way.');history.replaceState(null,'',location.pathname+'#account')}
S.client=new Promise((y,n)=>ready={y,n});S.client.catch(()=>{});
const s=document.createElement('script');s.src=S.BASE+'vendor/supabase.js';s.onerror=()=>{ready.n();loading=false;failed=true;redraw()};
/* sign-in that does not answer in time, or is broken, never keeps anyone out: the site opens, and asks again if the answer comes later */
setTimeout(()=>{if(loading){loading=false;down=true;redraw()}},8000);
s.onload=async()=>{if(typeof supabase==='undefined')return s.onerror();sb=supabase.createClient(ACCOUNTS.url,ACCOUNTS.key,{auth:{flowType:'pkce'}});
 /* calls to Supabase must not run inside this callback, so they start on the next tick */
 sb.auth.onAuthStateChange((ev,ses)=>{if(ev==='PASSWORD_RECOVERY'){recovering=true;location.hash='account'}
  if(ses?.user)setTimeout(()=>signedIn(ses.user).then(()=>{if(ev==='PASSWORD_RECOVERY')S.route()}));
  else if(ev==='SIGNED_OUT'&&user){user=null;plan='free';want=null;asked=false;clear();redraw();none=true;dispatchEvent(new Event('ss-out'))}});
 let on=false;const off=fetch(ACCOUNTS.url+'/auth/v1/settings',{headers:{apikey:ACCOUNTS.key}}).then(r=>r.ok?r.json():{}).catch(()=>({}));
 try{on=!!(await sb.auth.getSession()).data.session}catch{failed=true}const set=await off,ext=set.external||{};down=!set.external;ways=WAYS.filter(([w])=>ext[w]);loading=false;none=!on;ready.y(sb);if(!on)redraw()};
document.head.append(s);
})();
