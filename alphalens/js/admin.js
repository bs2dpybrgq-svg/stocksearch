// Visit statistics, collected only after the visitor agrees, and the door to the admin page (dash.js).
(() => {
const S=window.SS;if(!S.accounts)return;
const {L,$,store,pages,ext}=S;
const get=()=>store.get('cs',null),uuid=()=>crypto.randomUUID();
/* nothing is measured, stored or sent before "yes"; "no" is remembered and removes the visitor number */
let on=null,t0=0,acc=0,ses=uuid(),cc=null;
const page=()=>{const h=S.here();if(!h)return 'home';if(S.pages[h])return h;if(/^investors-\d+$/.test(h))return 'investors';if(/^book-\d+$/.test(h))return 'book';if(/^video-\d+$/.test(h))return 'video';const i=h.lastIndexOf('-'),p=i>0&&S.P[h.slice(i+1)]?h.slice(i+1):'';if(S.by(p?h.slice(0,i):h))return 'company-'+(p||'business');return S.ext.other?.(h)?'company-short':/^[a-z0-9-]{1,40}$/.test(h)?h:'other'};
const dev=()=>/iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)?'tablet':/Mobi|iPhone|Android/i.test(navigator.userAgent)?'phone':'computer';
const src=(()=>{try{const u=new URLSearchParams(location.search).get('utm_source');const v=(u||(document.referrer&&new URL(document.referrer).hostname!==location.hostname?new URL(document.referrer).hostname.replace(/^www\./,''):'direct')).toLowerCase();return /^[a-z0-9.-]{1,80}$/.test(v)?v:'other'}catch{return 'direct'}})();
const send=(p,sec)=>{const c=get();if(!c?.v||!on||sec<1)return;fetch(ACCOUNTS.url+'/rest/v1/visits',{method:'POST',keepalive:true,headers:{apikey:ACCOUNTS.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({visitor:c.v,session:ses,page:p,seconds:Math.min(7200,Math.round(sec)),device:dev(),source:src,country:cc})}).catch(()=>{})};
const flush=()=>{if(!on)return;if(t0){acc+=(performance.now()-t0)/1e3;t0=0}send(on,acc);acc=0};
const start=()=>{if(!get()?.v||/^(localhost|127\.0\.0\.1|.+\.localhost)$/.test(location.hostname))return;on=page();acc=0;t0=document.hidden?0:performance.now();if(cc===null){cc=undefined;land().then(c=>cc=c||undefined)}};
addEventListener('ss-page',()=>{if(on){flush();start()}});
document.addEventListener('visibilitychange',()=>{if(!on)return;if(document.hidden)flush();else{on=page();t0=performance.now()}});
/* A plain counter of everyone, also without consent: one is added to a number in the database. No visitor number, no page, and nothing is stored on the device. A program that opens the site by itself is counted apart from people */
const robot=navigator.webdriver||/bot|crawl|spider|slurp|headless|lighthouse|preview|scan|monitor|facebookexternalhit|embedly|python|curl|wget|phantom/i.test(navigator.userAgent)||!navigator.languages?.length;let dead=/^(localhost|127\.0\.0\.1|.+\.localhost)$/.test(location.hostname)||navigator.globalPrivacyControl,where=null;
const land=()=>where??=fetch('/cdn-cgi/trace').then(r=>r.ok?r.text():'').then(t=>t.match(/^loc=([A-Z]{2})$/m)?.[1]||null).catch(()=>null);
const tick=async kind=>{if(dead)return;const country=await land();fetch(ACCOUNTS.url+'/rest/v1/rpc/count_open',{method:'POST',keepalive:true,headers:{apikey:ACCOUNTS.key,'Content-Type':'application/json'},body:JSON.stringify({kind,source:src,country,device:dev(),bot:!!robot})}).then(r=>{if(!r.ok)dead=true}).catch(()=>{})};
addEventListener('ss-count',e=>tick(e.detail));tick('open');
/* a person moves, touches, scrolls or types */
{const E=['pointermove','pointerdown','touchstart','wheel','keydown'],t1=performance.now(),hit=()=>{if(performance.now()-t1<1500)return;E.forEach(k=>removeEventListener(k,hit));tick('human')};E.forEach(k=>addEventListener(k,hit,{passive:true}))}
const set=y=>{if(!get())tick(y?'yes':'no');if(y)store.set('cs',{v:get()?.v||uuid(),at:new Date().toISOString().slice(0,10)});else{on=null;store.set('cs',{v:0,at:new Date().toISOString().slice(0,10)})}$('#cons')?.remove();if(y)start();if(location.hash==='#privacy')S.route()};
S.consent={get:()=>!!get()?.v,set};
const ask=()=>{if(get()||$('#cons')||navigator.globalPrivacyControl)return;/* a new visitor is offered the tour first, and is asked after it */if(S.tour&&!S.tour.seen()||S.tour?.on()){addEventListener('ss-toured',()=>setTimeout(ask,700),{once:true});return}const d=document.createElement('section');d.id='cons';d.setAttribute('aria-label',L('הסכמה לסטטיסטיקה','Consent to statistics'));d.innerHTML=`<p>${L('לאשר לנו לספור ביקורים? נשמור באילו עמודים ביקרת, כמה זמן, סוג המכשיר, מאיזה אתר הגעת והמדינה, עם מספר אקראי במקום שם. אפשר לשנות בכל עת בעמוד','May we count visits? We would store which pages you open, for how long, your device type, the site you came from and your country, with a random number instead of a name. You can change this at any time on the')} <a href="#privacy">${L('הפרטיות','privacy page')}</a>.</p><div class="act"><button type="button" class="btn" id="cy">${L('מאשר','Allow')}</button><button type="button" class="btn" id="cn">${L('לא','No')}</button></div>`;($('#wall[open]')||document.body).append(d);$('#cy').onclick=()=>set(1);$('#cn').onclick=()=>set(0)};
addEventListener('DOMContentLoaded',()=>{if(get()?.v)start();else ask()});
const fr=ext.framed;ext.framed=v=>{fr?.(v);const c=$('#cons');if(c){c.remove();ask()}};
/* ---------- admin page ---------- */
/* The page itself is in dash.js and css/dash.css, and is loaded only here. The database checks the account on every call, so hiding the link is not what protects it */
const got={},file=u=>got[u]??=new Promise((y,n)=>{const c=u.endsWith('.css'),e=document.createElement(c?'link':'script');if(c){e.rel='stylesheet';e.href=S.BASE+u}else e.src=S.BASE+u;e.onload=y;e.onerror=()=>{delete got[u];n()};document.head.append(e)});
pages.admin=()=>{S.setCur();S.frame('admin',`<div class="wrap page"><div id="ad" aria-live="polite"><h1>${L('ניהול','Admin')}</h1><p class="mut">${L('בודק הרשאה…','Checking access…')}</p></div></div>`);(async()=>{const e=$('#ad'),no=t=>{if(e.isConnected)e.innerHTML=`<h1>${L('ניהול','Admin')}</h1><p>${t}</p>`},sb=await S.client?.catch(()=>null);
 if(!sb)return no(L('שירות ההתחברות לא זמין כרגע.','Sign-in is unavailable right now.'));
 const {data:{session}}=await sb.auth.getSession();if(!session)return no(`${L('העמוד פתוח למנהלי האתר בלבד.','This page is for site admins only.')} <a href="#account">${L('כניסה','Sign in')}</a>`);
 const {data:yes,error}=await sb.rpc('is_admin');if(error)return no(L('ההרשאה לא נבדקה. נסה שוב.','Your access could not be checked. Try again.'));if(!yes)return no(L('לחשבון הזה אין הרשאת ניהול.','This account does not have admin access.'));
 try{await Promise.all([file('css/dash.css'),file('js/dash.js')]);await SS_DASH.draw(e,sb)}catch(x){no(x?.code==='PGRST202'?L('החלק של העמוד הזה במסד הנתונים עוד לא הותקן. ההסבר ב־README.','The database part of this page is not installed yet. README explains how.'):x?.code==='42501'?L('לחשבון הזה אין הרשאת ניהול.','This account does not have admin access.'):L('הנתונים לא נטענו. נסה שוב.','This did not load. Try again.'))}})()};
/* a link in the gear, for admins only */
let boss=null;S.boss=()=>!!boss;const mark=()=>{dispatchEvent(new Event('ss-boss'));const m=$('#gwm');if(boss&&m&&!$('[href="#admin"]',m))m.insertAdjacentHTML('beforeend',`<a href="#admin"><b>${L('ניהול האתר','Site admin')}</b><small>${L('משתמשים, ביקורים וגישה','People, visits and access')}</small></a>`)};
const f2=ext.framed;ext.framed=v=>{f2?.(v);mark()};
S.client?.then(sb=>sb.auth.onAuthStateChange((ev,ses)=>{const id=ses?.user?.id||null;if(!id){boss=null;$('#gwm [href="#admin"]')?.remove();return}if(boss?.id===id)return;setTimeout(()=>sb.rpc('is_admin').then(({data})=>{boss=data?{id}:null;mark()}),0)})).catch(()=>{});
})();
