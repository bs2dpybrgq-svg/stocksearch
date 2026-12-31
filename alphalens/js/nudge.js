// Small reminders that a free account keeps what a guest saves. Never when a page opens for the first time and never by a clock: only after the first company was saved, beside the results of Find a stock, and on a later visit of someone who has saved companies.
// The limits are in config.js (PROMPTS): one in a visit, a rest after "Not now", and none after a few of them. The sign-in window after the tour counts as the one of its visit. A sign-up that the visitor starts is always open and is not counted.
// What is remembered stays in this browser: ss-vis (when this visit began, and whether something was saved before it) and ss-ask (how often it was turned down, and when).
(()=>{
const S=window.SS;if(!S?.accounts)return;
const {L,$,ext,dlg}=S,root=document.documentElement,LIM={visit:1,wait:7,stop:3,rest:30,...(typeof PROMPTS!=='undefined'?PROMPTS:{})},DAY=864e5;
const get=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},saved=()=>S.mineT().length;
/* a visit ends after half an hour without a page */
let V;const now=Date.now();V=(()=>{const v=get('ss-vis');return v.s&&now-(v.l||0)<LIM.rest*6e4?v:{s:now,h:saved()>0}})();
/* with two tabs open, the later visit is the one that counts in both */
const touch=()=>{const v=get('ss-vis');if(v.s>V.s)V=v;V.l=Date.now();set('ss-vis',V)};touch();
const asked=()=>{const a=get('ss-ask');return a.v===V.s?a.c||0:0},mark=()=>{const c=asked()+1;set('ss-ask',{...get('ss-ask'),v:V.s,c})},no=()=>{const a=get('ss-ask');set('ss-ask',{...a,n:(a.n||0)+1,t:Date.now()})};
const may=()=>{const a=get('ss-ask');return !!ext.guest?.()&&S.tour?.seen()!==false&&!S.tour?.on()&&asked()<LIM.visit&&(a.n||0)<LIM.stop&&Date.now()-(a.t||0)>=LIM.wait*DAY};
ext.asked=mark;
/* the three moments: [title, text] of the reminder, and of the window that its button opens */
const SAY={
 saved:()=>[L('נשמר במכשיר הזה','Saved on this device'),L('עם חשבון חינמי זה יישמר בכל מכשיר.','Create a free account to keep it everywhere.')],
 finder:()=>[L('לשמור את התוצאות ולחזור אליהן?','Save these results and come back to them'),L('הן יישמרו במכשיר הזה, ועם חשבון חינמי בכל מכשיר.','They are kept on this device, and with a free account on every device.')],
 back:()=>{const n=saved();return[n===1?L('חברה אחת שמורה רק במכשיר הזה','1 company is saved on this device only'):L(`${n} חברות שמורות רק במכשיר הזה`,`${n} companies are saved on this device only`),n===1?L('חשבון חינמי ישמור אותה בכל מכשיר.','A free account keeps it on every device.'):L('חשבון חינמי ישמור אותן בכל מכשיר.','A free account keeps them on every device.')]}};
let live=null,card=null;const drop=()=>{live=null;card?.remove();card=null;root.classList.remove('asking')};
const draw=(k,put,sheet)=>{const [t,p]=SAY[k]();if(live!==k)mark();live=k;card?.remove();card=document.createElement('aside');card.className='ndg'+(sheet?' ndg-s':'');card.setAttribute('aria-label',L('חשבון חינמי','A free account'));card.innerHTML=`<div><b>${t}</b><p>${p}</p></div><div class="ndg-a"><button type="button" class="btn${sheet?' main':''}" data-nd="y">${L('פתח חשבון חינמי','Create a free account')}</button><button type="button" class="lk" data-nd="n">${L('לא עכשיו','Not now')}</button></div>`;
 card.onclick=e=>{const a=e.target.closest('[data-nd]')?.dataset.nd;if(!a)return;drop();if(a==='n')return no();
  /* the results are saved before the visitor leaves for Google or for an email, and open again on the way back */
  if(k==='finder'){const b=$('#gk');if(b?.getAttribute('aria-pressed')==='false')b.click();const x=S.store.get('fs',[])[0];if(x)set('ss-fr',[x.a,x.sm||0,Date.now()])}
  ext.join(L('שומרים את מה שמצאת','Keep what you found'),L('מה ששמרת במכשיר הזה עובר לחשבון מעצמו, ותחזור בדיוק לכאן.','What you saved on this device moves into the account by itself, and you come back right here.'),()=>{try{localStorage.removeItem('ss-fr')}catch{}no()})};
 if(sheet){root.classList.add('asking');$('#app').after(card)}else put.append(card)};
/* the first company: once the small window it was saved in is closed */
let had=saved(),where='';const first=()=>{if(live||!may()||S.tour?.on()||root.classList.contains('walled'))return;if(dlg.open)return dlg.addEventListener('close',()=>setTimeout(first,350),{once:true});where=S.here();draw('saved',null,true)};
addEventListener('ss-save',e=>{if(e.detail!=='wl'&&e.detail!=='pf')return;const n=saved();if(!had&&n)setTimeout(first,350);had=n});
/* on a page: beside the results of the finder, or the reminder of a later visit. A page that is drawn again keeps the one it had */
const page=v=>{touch();had=saved();if(live==='saved'){if(S.here()!==where)drop();return}
 const f=v==='finder'&&$('#ndf'),b=!f&&V.h&&had&&(v==='home'?/* a low wide screen has no room for it beside the globe */(innerWidth<=900||innerHeight>=900)&&$('.uni-c.sky'):v==='mine'?$('.my'):null);
 if(f&&(live==='finder'||!live&&may()))draw('finder',f);else if(b&&(live==='back'||!live&&may())){draw('back',b);if(v==='mine')$('.my>.sc-h').after(card)}else if(live)drop()};
const fr=ext.framed;ext.framed=v=>{fr?.(v);page(v)};
/* signed in, or the service turned out to be down: the reminder has nothing left to say */
addEventListener('ss-mine',()=>{if(live&&!ext.guest())drop()});document.addEventListener('visibilitychange',()=>{if(document.hidden)touch()});
S.nudge={may};
})();
