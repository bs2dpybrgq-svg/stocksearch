// The drawing of Valuation (js/value.js): a glass box as tall as the share price, and inside it a stack as tall as the calculated value. Styles are in css/value.css.
// Every layer is a figure of the calculation: a year of cash, or a year of profit. The stack can be turned by hand.
(() => {
const S=window.SS;if(!S)return;
const {ext}=S,calm=matchMedia('(prefers-reduced-motion:reduce)'),still=()=>calm.matches||document.documentElement.classList.contains('still')||!!ext.touring;
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,out=t=>1-(1-cl(t,0,1))**3;
const rgb=h=>{h=h.trim().replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))},ink=(c,k)=>`rgb(${c.map(v=>Math.round(k<=1?v*k:v+(255-v)*(k-1))).join()})`;
const REST=-.62,PITCH=.44,SP=Math.sin(PITCH),CP=Math.cos(PITCH);
/* o.num(v, building) shows the value while the stack grows. d: {v, price, layers:[{q: share of the value, far}], words:[price, value], label} */
const tower=(box,o)=>{const cv=document.createElement('canvas'),c=cv.getContext('2d');cv.setAttribute('role','img');box.replaceChildren(cv);
 let W=0,H=0,D=null,css=null,raf=0,last=0,t0=0,yaw=REST,spin=0,grab=null,dead=false,lw=0,V={p:0,s:0,h:[]},T=null;
 const color=()=>{const s=getComputedStyle(box),v=n=>s.getPropertyValue(n).trim();css={a:rgb(v('--wa')),b:rgb(v('--wb')),l:v('--wl'),m:v('--wm'),g:v('--wg'),f:s.fontFamily}};
 const size=()=>{const w=Math.round(box.clientWidth),h=Math.round(box.clientHeight),d=Math.min(2.5,devicePixelRatio||1);if(!w||!h||w===W&&h===H)return false;W=w;H=h;cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);return true};
 /* half the side of the stack, and the height the taller of the two may reach. On a narrow drawing the stack is thinner, so that the two names beside it fit (lw: the wider of them) */
 const geo=()=>{const a=cl(Math.min(W*.18,H*.2,(W/2-lw-28)/1.7),40,100);return{a,gy:H-a*1.42*SP-26,top:H-a*1.42*SP*2-64}};
 const face=()=>`500 ${W<420?16:18}px ${css.f}`;
 const goal=()=>{if(!css)color();c.font=face();lw=Math.max(...D.words.map(w=>c.measureText(w).width));const g=geo(),m=Math.max(D.v||0,D.price||0,1e-9),k=g.top/CP/m;return{p:(D.price||0)*k,h:D.v>0?D.layers.map(x=>x.q*D.v*k):[]}};
 const quad=(P,fill,line)=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.stroke()}};
 const block=(a,z0,z1,turn,base,al)=>{const g=geo(),t=yaw+turn,s=Math.sin(t),k=Math.cos(t),C=[[-a,-a],[a,-a],[a,a],[-a,a]],pt=(x,y,z)=>[W/2+x*k-y*s,g.gy+(x*s+y*k)*SP-z*CP],N=[[0,-1],[1,0],[0,1],[-1,0]];c.globalAlpha=al;
  N.forEach(([nx,ny],i)=>{if(nx*s+ny*k<=0)return;const p=C[i],q=C[(i+1)%4],sh=mix(.86,.5,(nx*k-ny*s+1)/2);quad([pt(...p,z0),pt(...q,z0),pt(...q,z1),pt(...p,z1)],ink(base,sh))});quad(C.map(p=>pt(...p,z1)),ink(base,1.1));c.globalAlpha=1;return C.map(p=>pt(...p,z1))};
 const glass=(a,z,front,al)=>{const g=geo(),s=Math.sin(yaw),k=Math.cos(yaw),C=[[-a,-a],[a,-a],[a,a],[-a,a]],pt=(x,y,h)=>[W/2+x*k-y*s,g.gy+(x*s+y*k)*SP-h*CP],dep=C.map(([x,y])=>x*s+y*k),far=dep.indexOf(Math.min(...dep));c.globalAlpha=al;c.lineWidth=1.5;c.strokeStyle=css.l;c.lineJoin='round';
  const seg=(p,q)=>{c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()};
  C.forEach((p,i)=>{const q=C[(i+1)%4],back=i===far||(i+1)%4===far;if(front&&!back){quad([pt(...p,0),pt(...q,0),pt(...q,z),pt(...p,z)],css.g)}});
  C.forEach((p,i)=>{const q=C[(i+1)%4],back=i===far||(i+1)%4===far;if(back!==front){c.setLineDash(front?[]:[4,5]);if(back||front)seg(pt(...p,0),pt(...q,0));seg(pt(...p,z),pt(...q,z))}if((i===far)!==front){c.setLineDash(front?[]:[4,5]);seg(pt(...p,0),pt(...p,z))}});c.setLineDash([]);c.globalAlpha=1;return C.map(p=>pt(...p,z))};
 /* the name of a height, outside the glass so that it never crosses it */
 const label=(P,left,name,al)=>{const e=P.reduce((a,b)=>(left?b[0]<a[0]:b[0]>a[0])?b:a),g=geo(),r=g.a*1.2*Math.SQRT2+8,x=left?Math.min(e[0]-6,W/2-r):Math.max(e[0]+6,W/2+r),y=cl(e[1],24,H-12),d=left?-1:1;c.globalAlpha=al;c.strokeStyle=css.m;c.lineWidth=1.5;c.beginPath();c.moveTo(e[0]+d*4,y);c.lineTo(x+d*6,y);c.stroke();c.textAlign=left?'right':'left';c.textBaseline='middle';c.direction='ltr';c.fillStyle=css.l;c.font=face();c.fillText(name,x+d*12,y);c.globalAlpha=1};
 /* the layers lie a little askew, like a real pile of paper. f(i): how far layer i has fallen, 0 to 1 */
 const draw=(f,box_=1)=>{if(!css)color();const g=geo();c.clearRect(0,0,W,H);const a=g.a,s=V.p>0;
  if(s)glass(a*1.2,V.p*box_,false,box_);let z=0,top=null;const n=V.h.length;V.h.forEach((h,i)=>{const k=f?f(i):1;if(k<=0||h<.05)return;const gap=h>5?1.6:h>2.4?.8:0,y=z+(1-k)*g.top*.55,L=D.layers[i];top=block(a,y,y+Math.max(.6,h-gap),Math.sin(i*12.9898)*.035,L?.far?css.b:css.a,cl(k*2.2,0,1));z+=h});
  if(s){const P=glass(a*1.2,V.p*box_,true,box_);if(D.price)label(P,true,D.words[0],out((box_-.6)/.4))}if(top&&!f)label(top,false,D.words[1],V.s)};
 const tick=now=>{if(dead)return;const dt=Math.min(50,now-last||16);last=now;let on=false;const q=1-Math.exp(-dt/85);
  if(t0){const t=now-t0,n=V.h.length,each=Math.min(85,1500/Math.max(1,n)),fall=420,from=420,end=from+each*(n-1)+fall;yaw=mix(REST-1.15,REST,out(t/(end+500)));let sum=0;const f=i=>{const u=cl((t-from-i*each)/fall,0,1),b=u<.8?(u/.8)**2:1-Math.sin((u-.8)/.2*Math.PI)*.03;return b};D.layers.forEach((l,i)=>{if(t>from+i*each+fall*.8)sum+=l.q});draw(f,out(t/650));const part=cl((t-from)/(end-from),0,1);o.num(D.v*mix(part,sum,.35),true);if(t<end+520){raf=requestAnimationFrame(tick);return}t0=0;V.s=0;o.num(D.v)}
  const to=(k,x)=>{const d=x-V[k];if(Math.abs(d)>.05){V[k]+=d*q;on=true}else V[k]=x};to('p',T.p);if(V.s<1){V.s=Math.min(1,V.s+dt/260);on=true}
  for(let i=0;i<Math.max(V.h.length,T.h.length);i++){const x=T.h[i]||0,d=x-(V.h[i]||0);if(Math.abs(d)>.03){V.h[i]=(V.h[i]||0)+d*q;on=true}else V.h[i]=x}V.h.length=on?V.h.length:T.h.length;
  if(!grab&&Math.abs(spin)>.0004){yaw+=spin;spin*=.95;on=true}draw();raf=on?requestAnimationFrame(tick):0};
 const go=()=>{if(!raf&&!dead){last=performance.now();raf=requestAnimationFrame(tick)}},jump=()=>{cancelAnimationFrame(raf);raf=0;t0=0;V={p:T.p,s:1,h:[...T.h]};draw();o.num(D.v)};
 const intro=()=>{cancelAnimationFrame(raf);T=goal();V={p:T.p,s:0,h:[...T.h]};spin=0;t0=performance.now();raf=requestAnimationFrame(tick)};
 const ro=new ResizeObserver(()=>{if(D&&size()){T=goal();if(!t0)jump();else V={...V,p:T.p,h:[...T.h]}}});ro.observe(box);
 cv.addEventListener('pointerdown',e=>{if(e.button||t0)return;grab={x:e.clientX,t:e.timeStamp};spin=0;cv.setPointerCapture(e.pointerId);cv.classList.add('drag')});
 cv.addEventListener('pointermove',e=>{if(!grab)return;const d=(grab.x-e.clientX)*.008;yaw+=d;spin=mix(spin,d,.5);grab.x=e.clientX;grab.t=e.timeStamp;go()});
 for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(!grab)return;if(e.timeStamp-grab.t>60||still())spin=0;grab=null;cv.classList.remove('drag');go()});
 const th=()=>{css=null;if(D&&!t0)draw()};addEventListener('ss-theme',th);document.fonts?.ready.then(()=>{if(D&&!t0&&!dead&&W)draw()});
 return{set(d,first){D=d;cv.setAttribute('aria-label',d.label);const s=size();if(!W)return;T=goal();if(first&&!still())return intro();if(still()||!V.h.length&&!V.p||s)return jump();if(t0){t0=0;V.s=0}o.num(d.v);go()},again(){if(D&&W&&!still())intro()},stop(){dead=true;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('ss-theme',th)}}};
ext.worth={tower,still};
})();
