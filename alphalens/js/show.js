// Two parts of the home page: a balance that weighs one share's price against its calculated value (kept here, not on the page now),
// and the shelf with the books of the library, which is drawn by shelf.js.
// Everything is drawn from the site's own figures. Nothing runs while it is off the screen, and people who asked for less motion see the finished picture.
(() => {
const S=window.SS;if(!S)return;
const {L,$,$$,esc,by,usd,px,ext,dt,BASE,logo}=S;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),light=()=>S.THEMED()==='l',rtl=()=>document.dir==='rtl';
/* the site's figures come wrapped in tags; a picture, a label and a count need the bare text */
const bare=h=>String(h).replace(/<[^>]+>/g,''),list=A=>A.length<2?A.join(''):A.slice(0,-1).join(', ')+L(' ו',' and ')+A.at(-1);
const nm=s=>`<span translate="no">${esc(s.n)}</span>`;
/* f(dt) runs on every frame while e is on the screen and returns false when it has come to rest; wake() starts it again */
const loop=(e,f)=>{let on=false,raf=0,was=0;const run=now=>{raf=0;if(!e.isConnected)return;const d=Math.min(.05,(now-was)/1000||.016);was=now;if(f(d)!==false&&on)raf=requestAnimationFrame(run)},wake=()=>{if(on&&!raf&&!document.hidden){was=performance.now();raf=requestAnimationFrame(run)}};
 const o=new IntersectionObserver(E=>{if(!e.isConnected)return o.disconnect();on=E.at(-1).isIntersecting;wake()});o.observe(e);const back=()=>e.isConnected?wake():document.removeEventListener('visibilitychange',back);document.addEventListener('visibilitychange',back);return wake};
const near=(e,f)=>{const o=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting)){o.disconnect();if(e.isConnected)f()}},{rootMargin:'900px 0px'});o.observe(e)};
/* a listener on the window that leaves together with the part it serves */
const listen=(e,t,f)=>{const g=()=>e.isConnected?f():removeEventListener(t,g);addEventListener(t,g,{passive:true})};

/* ---------- the balance ---------- */
const WEIGH=['AAPL','PEP','MSFT','HD','GOOGL','PG','JNJ','COST'];
const scale=e=>Promise.all([S.iexOn(),ext.ind()]).then(()=>{if(!e.isConnected)return;
 const at=(s,g)=>S.dcf({...S.asm(s),g,gv:{}}).v,C=WEIGH.map(by).filter(s=>s&&S.iex(s)&&at(s,5)>0);if(!C.length)return e.remove();
 e.innerHTML=`<div class="wrap"><div class="scl-t"><h2></h2><div class="scl-b" role="group" aria-label="${L('חברה','Company')}">${C.map(s=>`<button type="button" data-t="${s.t}">${nm(s)}</button>`).join('')}</div><div class="scl-r"><label for="sclg">${L('צמיחת התזרים החופשי בשנה הראשונה','Growth of its free cash flow in the first year')}</label><output for="sclg" dir="ltr"></output><input type="range" id="sclg" min="0" max="40" step="0.5"></div><p class="scl-o" aria-live="polite"></p><a class="btn main"></a><p class="src">${L('תוצאה של נוסחה לפי ההנחות שלך, לא המלצה.','The result of a formula on your assumptions, not a recommendation.')} ${S.iexBy()}</p></div>
<svg class="scl-v" viewBox="0 0 600 470" aria-hidden="true"><path class="s0" d="M212 452h176l-18-22H230z"/><path class="s0" d="M293 78h14l7 354h-28z"/><g class="bm"><path class="s1" d="M90 82Q300 62 510 82v7Q300 80 90 89z"/><circle class="s1" cx="96" cy="86" r="8"/><circle class="s1" cx="504" cy="86" r="8"/></g><circle class="s2" cx="300" cy="78" r="17"/><path class="s1" d="M297 60h6l-3-34z"/>
<g class="pn"><path class="s3" d="M0 0-78 190M0 0 78 190"/><g class="ld"><path class="wt" d="M-46 188l9-68h74l9 68z"/><path class="wh" d="M-16 121v-8a16 16 0 0 1 32 0v8"/><text y="164"></text></g><path class="s1" d="M-92 188H92q-14 26-92 26T-92 188z"/><text class="cp" y="242">${L('המחיר','The price')}</text></g>
<g class="pn"><path class="s3" d="M0 0-78 190M0 0 78 190"/><g class="ld">${Array.from({length:18},(_,i)=>`<g class="nt" style="--y:${-i*8}px;--r:${[-1.2,.8,-.4,1.4,-.9,.5][i%6]}deg"><path d="M-46 179h92v8h-92z"/><path class="nl" d="M-46 183h92"/></g>`).join('')}</g><path class="s1" d="M-92 188H92q-14 26-92 26T-92 188z"/><text class="cp" y="242">${L('השווי המחושב','The calculated value')}</text><text class="vl"></text></g></svg></div>`;
 const h=$('h2',e),R=$('input',e),out=$('output',e),say=$('.scl-o',e),go=$('.btn.main',e),beam=$('.bm',e),P=$$('.pn',e),NT=$$('.nt',e),wt=$('.ld text',P[0]),vl=$('.vl',e),B=$$('[data-t]',e);
 let s=null,a=0,v=0,aim=0,sw=[0,0],sv=[0,0],num=null,want=0;
 const pose=()=>{const r=a*Math.PI/180;beam.setAttribute('transform',`rotate(${a} 300 78)`);P.forEach((p,i)=>{const d=i?204:-204,x=300+d*Math.cos(r)-8*Math.sin(r),y=78+d*Math.sin(r)+8*Math.cos(r);p.setAttribute('transform',`translate(${x} ${y}) rotate(${sw[i]})`)});vl.textContent=bare(px(num))};
 const wake=loop($('svg',e),d=>{if(calm()){a=aim;sw=[0,0];num=want;pose();return false}
  const acc=(aim-a)*26-v*3.6;v+=acc*d;a+=v*d;for(const i of [0,1]){sv[i]+=(-sw[i]*30-sv[i]*2.2+(i?-1:1)*acc*.16)*d;sw[i]+=sv[i]*d}num+=(want-num)*(1-Math.exp(-d*8));if(Math.abs(want-num)<.005)num=want;pose();
  return Math.abs(aim-a)+Math.abs(v)+Math.abs(sw[0])+Math.abs(sv[0])>.02||num!==want});
 const work=()=>{const g=+R.value,val=at(s,g),q=S.iex(s),k=val/q.p;want=val;num??=val;aim=clamp(Math.log(k)*24,-17,17);out.textContent=g+'%';R.style.setProperty('--v',g/40*100+'%');
  const n=clamp(Math.round(k*8),1,NT.length);NT.forEach((x,i)=>{x.classList.toggle('on',i<n);x.style.transitionDelay=i<n?Math.min(i,8)*18+'ms':'0ms'});vl.setAttribute('y',188-n*8-16);
  const off=Math.abs(k-1);say.innerHTML=L(`לפי ההנחות האלה מניה אחת שווה <b dir="ltr">${px(val)}</b>. ב־${dt(q.d)} היא עלתה <b dir="ltr">${px(q.p)}</b>${off<.03?', כמעט אותו דבר':''}.`,`On these assumptions, one share is worth <b>${px(val)}</b>. On ${dt(q.d)} it cost <b>${px(q.p)}</b>${off<.03?', almost the same':''}.`);wake()};
 const pick=t=>{s=by(t);B.forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));const n=nm(s).replace(/(\w)-(\w)/g,'$1\u2011$2');h.innerHTML=L(`כמה שווה מניה אחת של ${n}?`,`What is one ${n} share worth?`);R.value=clamp(S.asm(s).g,0,40);wt.textContent=bare(px(S.iex(s).p));go.href=`#${t}-valuation`;go.textContent=L('להערכת השווי המלאה','Open the full valuation');work()};
 B.forEach(b=>b.onclick=()=>pick(b.dataset.t));R.oninput=work;pick(C[0].t);a=aim*-.4;pose()}).catch(()=>e.remove());

ext.show={scale:'<section class="scl" id="scale"></section>',shelf:'<section class="shf" id="shelf"></section>',start:()=>{const s=$('#scale'),b=$('#shelf');if(s)near(s,()=>scale(s));if(b)near(b,()=>ext.shelf.home(b))}};
})();
