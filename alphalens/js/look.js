// How the site looks on this device: light unless the visitor chose dark, the colour of the paper, movement, and the engraved lines behind every page. Loaded before everything else.
(() => {
const root=document.documentElement,get=(k,d)=>{try{return JSON.parse(localStorage.getItem('al_'+k))??d}catch{return d}},set=(k,v)=>{try{localStorage.setItem('al_'+k,JSON.stringify(v))}catch{}};
/* the colours of the lines: [shade, light, line], and of the globe. The colour of the page itself is --bg in site.css */
/* the light mode is the paper of the book pages, whatever the colour chosen for the dark one */
const LIGHT={d:[[.865,.805,.695],[.965,.93,.86],[.60,.38,.22]],globe:['#fffaf0','#d6c39d']};
const PAPER={
 blue:{d:[[.030,.055,.125],[.055,.215,.520],[.30,.60,.98]],globe:['#1c3f86','#070f26']},
 green:{d:[[.018,.085,.078],[.030,.300,.250],[.28,.76,.62]],globe:['#12564b','#041512']},
 plum:{d:[[.085,.045,.150],[.310,.140,.480],[.72,.52,.96]],globe:['#4d2c7c','#130a22']},
 graphite:{d:[[.045,.050,.058],[.190,.205,.225],[.56,.60,.66]],globe:['#3a4149','#0c0e10']}};
const paper=()=>PAPER[get('lk','blue')]?get('lk','blue'):'blue',still=()=>get('mo',1)===0;
/* the lines lean away from the pointer on the home page, unless that is switched off in the settings */
const mouse=()=>get('ml',1)!==0;
/* the menu in place of the top bar: always on phones and tablets, and on wide screens for someone who chose it in the settings */
const small=matchMedia('(max-width:900px)'),menu=()=>get('nv','b')==='m',mode=()=>root.classList.toggle('mm',small.matches||menu());small.addEventListener('change',mode);
const mark=()=>{root.dataset.lk=paper();root.classList.toggle('still',still());mode()};mark();
/* before the first picture is drawn; app.js keeps it up to date afterwards */
{const t=get('th0','l');root.dataset.th=t==='d'||t==='s'&&!matchMedia('(prefers-color-scheme:light)').matches?'d':'l'}
/* "no movement" in the settings answers like the same choice in the visitor's system, so every part of the site follows it */
const mm=window.matchMedia.bind(window);
window.matchMedia=q=>{const m=mm(q);if(!/prefers-reduced-motion/.test(q))return m;const no=/no-preference/.test(q);return new Proxy(m,{get:(t,k)=>{if(k==='matches')return still()?!no:t.matches;const v=t[k];return typeof v==='function'?v.bind(t):v},set:(t,k,v)=>{t[k]=v;return true}})};

/* ---------- long, quiet waves of fine lines, like silk. They run across the page, never close into rings, and fade in and out along the way. The surface is lit from one side: the lines swell and brighten where the light falls ---------- */
const FRAG=`#version 300 es
precision highp float;uniform vec2 R;uniform float T,Y,D,K,S,N;uniform vec2 M;uniform vec3 Q;uniform vec4 C;uniform vec3 Z,A,B,L;out vec4 o;
/* a soft rise under the pointer (Q: place and strength): the lines lean away from it and come back */
float rise(vec2 p){vec2 d=p-Q.xy;return Q.z*exp(-dot(d,d)*7.);}
float field(vec2 p){return rise(p)+p.y*.52+p.x*.13+.25*sin(p.x*1.05+.7*sin(p.y*.8+T*.021)+T*.030)+.075*sin(p.x*2.2-p.y*1.1-T*.024+1.7);}
float veil(vec2 p){return smoothstep(-.95,.75,sin(p.x*.85-p.y*1.3+T*.013+.9));}
void main(){vec2 f=gl_FragCoord.xy/D,p=(f-.5*R)/max(620.,min(R.x,R.y));p.y-=Y;p+=M*.018;p*=1.55;
float h=field(p),e=.004;vec2 g=vec2(field(p+vec2(e,0.))-h,field(p+vec2(0.,e))-h)/e-vec2(.13,.52);float lit=clamp(.5+.36*dot(normalize(vec3(-g*1.15,1.)),normalize(vec3(-.6,.75,.35)))*1.6-.18,0.,1.);
float v=h*34.,w=fwidth(v),d=abs(fract(v)-.5)/max(w,1e-4),fat=mix(.55,1.35,lit)*D*.5,line=(1.-smoothstep(fat-.55,fat+.65,d))*(1.-smoothstep(.32,.6,w));
float calm;if(N>.5){float y=R.y-f.y+S;calm=mix(.62,.0,smoothstep(40.,560.,y))+.09*(1.-smoothstep(.55*R.y,.98*R.y,y));calm*=mix(1.,.55,1.-smoothstep(.30,.56,abs(f.x/R.x-.5)));}else{vec2 u=(f-C.xy)/C.zw;calm=mix(.30,1.,smoothstep(.45,1.05,length(u)));}
vec3 base=mix(A,B,smoothstep(.25,1.,lit));float s=K<.5?mix(.22,1.,lit*lit):mix(.75,.12,lit);
vec3 k=mix(Z,base,N>.5?calm:mix(.45,1.,calm));k=mix(k,L,min(1.,line*s*calm*(mix(.26,.92,veil(p))+rise(p)*5.)));
float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(k+(n-.5)*.012,1.);}`;
/* the same picture without the graphics card, for browsers where WebGL is off: the surface is read on a coarse grid, the shade is stretched over the page, and the lines are drawn between the points */
const plain=(x,{W,H,d,T,Y,S,N,K,M,Q,C,Z,A,B,L,cell})=>{const nx=Math.ceil(W/cell)+1,ny=Math.ceil(H/cell)+1,n=nx*ny,v=new Float32Array(n),lit=new Float32Array(n),q=new Float32Array(n),ve=new Float32Array(n),R=Math.max(620,Math.min(W,H)),mix=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t,sm=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
 const im=new ImageData(nx,ny),step=cell/R*1.55;
 for(let j=0,k=0;j<ny;j++)for(let i=0;i<nx;i++,k++){const a=((i*cell-.5*W)/R+M[0]*.018)*1.55,b=((.5*H-j*cell)/R-Y+M[1]*.018)*1.55,up=Q[2]?Q[2]*Math.exp(-((a-Q[0])**2+(b-Q[1])**2)*7):0;v[k]=up+b*.52+a*.13+.25*Math.sin(a*1.05+.7*Math.sin(b*.8+T*.021)+T*.030)+.075*Math.sin(a*2.2-b*1.1-T*.024+1.7);ve[k]=mix(.26,.92,sm(-.95,.75,Math.sin(a*.85-b*1.3+T*.013+.9)))+up*5}
 const l3=Math.hypot(.6,.75,.35);
 for(let j=0,k=0;j<ny;j++)for(let i=0;i<nx;i++,k++){const i0=i?k-1:k,i1=i<nx-1?k+1:k,j0=j?k-nx:k,j1=j<ny-1?k+nx:k,gx=(v[i1]-v[i0])/((i1-i0)*step),gy=(v[j0]-v[j1])/((j1-j0)/nx*step),a=-(gx-.13)*1.15,b=-(gy-.52)*1.15,m=cl(.5+.576*(-.6*a+.75*b+.35)/(Math.hypot(a,b,1)*l3)-.18);lit[k]=m;let c;const X=i*cell,y=j*cell;
  if(N){c=mix(.62,0,sm(40,560,y+S))+.09*(1-sm(.55*H,.98*H,y+S));c*=mix(1,.55,1-sm(.30,.56,Math.abs(X/W-.5)))}else c=mix(.30,1,sm(.45,1.05,Math.hypot((X-C[0])/C[2],(H-y-C[1])/C[3])));
  const e=sm(.25,1,m),f=N?c:mix(.45,1,c),w=Math.hypot(gx,gy)*34*1.55/R/d;for(let z=0;z<3;z++)im.data[k*4+z]=255*mix(Z[z],mix(A[z],B[z],e),f);im.data[k*4+3]=255;q[k]=Math.min(1,(K?mix(.75,.12,m):mix(.22,1,m*m))*c*ve[k]*(1-sm(.32,.6,w)))}
 const o=plain.o||(plain.o=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas'));if(o.width!==nx||o.height!==ny){o.width=nx;o.height=ny}o.getContext('2d').putImageData(im,0,0);x.setTransform(d,0,0,d,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(o,.5,.5,nx-1,ny-1,0,0,(nx-1)*cell,(ny-1)*cell);
 const P=new Map;for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i,s=q[k];if(s<.015)continue;const a=v[k]*34-.5,b=v[k+1]*34-.5,c=v[k+nx+1]*34-.5,e=v[k+nx]*34-.5,hi=Math.max(a,b,c,e);let g=Math.ceil(Math.min(a,b,c,e));if(g>hi)continue;const id=Math.min(23,Math.round(s*30))*8+Math.round(lit[k]*7);let w=P.get(id);if(!w)P.set(id,w=new Path2D);const X=i*cell,y=j*cell;
  for(;g<=hi;g++){let c0=0;const pt=(px,py)=>{c0++%2?w.lineTo(px,py):w.moveTo(px,py)};if(a<g!==b<g)pt(X+cell*(g-a)/(b-a),y);if(b<g!==c<g)pt(X+cell,y+cell*(g-b)/(c-b));if(e<g!==c<g)pt(X+cell*(g-e)/(c-e),y+cell);if(a<g!==e<g)pt(X,y+cell*(g-a)/(e-a))}}
 x.lineCap='round';const ink=L.map(t=>Math.round(t*255)).join();for(const[id,w]of P){x.strokeStyle=`rgba(${ink},${(id>>3)/30})`;x.lineWidth=mix(.55,1.35,(id&7)/7)+.35;x.stroke(w)}};
/* drawn beside the page, in a worker, so that nothing on the page waits for it */
const aside=(cv,done)=>{try{if(!cv.transferControlToOffscreen||!window.Worker)return null;
 const u=URL.createObjectURL(new Blob([`const plain=${plain};let c,x;onmessage=e=>{const m=e.data;if(m.cv){c=m.cv;x=c.getContext('2d',{alpha:false});return}const t=performance.now();if(c.width!==m.w||c.height!==m.h){c.width=m.w;c.height=m.h}plain(x,m);postMessage(performance.now()-t)}`],{type:'text/javascript'})),w=new Worker(u);
 const o=cv.transferControlToOffscreen();w.postMessage({cv:o},[o]);let busy=false,next=null;const send=m=>{if(busy){next=m;return}busy=true;w.postMessage(m)};w.onmessage=e=>{busy=false;done(e.data);if(next){const m=next;next=null;send(m)}};return{send,busy:()=>busy,stop:()=>w.terminate(),fail:f=>{w.onerror=f}}}catch{return null}};
const backdrop=()=>{let cv,F=null,A2=null,pace=31;const fresh=()=>{const e=document.createElement('canvas');e.id='bgl';e.setAttribute('aria-hidden','true');cv?cv.replaceWith(e):document.body.prepend(e);cv=e};fresh();
 let g,u,W=0,H=0,d=1,raf=0,last=0,time=210,mx=0,my=0,tx=0,ty=0,qx=0,qy=0,qz=0,wx=0,wy=0,seenAt=-1e9,idle=[],slow=0,home=null,sum=0,cnt=0;
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,wide=()=>innerWidth>900;
 const start=()=>{g=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return false;
  const sh=(t,x)=>{const q=g.createShader(t);g.shaderSource(q,x);g.compileShader(q);return q},pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FRAG));g.linkProgram(pr);
  if(!g.getProgramParameter(pr,g.LINK_STATUS))return false;g.useProgram(pr);u=Object.fromEntries([...'RTYDKSNMQCZABL'].map(k=>[k,g.getUniformLocation(pr,k)]));return true};
 const flat=side=>{fresh();const off=side!==false&&aside(cv,ms=>{idle.splice(0).forEach(f=>f());pace=Math.min(200,Math.max(100,ms*2));if(ms>90)slow=1});if(off){A2=off;F=off;off.fail(()=>{off.stop();A2=null;ok=flat(false);wake()})}else F=cv.getContext('2d',{alpha:false});pace=100;cv.classList.add('on');return !!F};
 let ok=false;try{ok=start()}catch{}if(!ok)ok=flat();if(!ok){cv.remove();return{home:()=>()=>{},paint(){}}}
 const size=()=>{d=Math.min(devicePixelRatio||1,wide()?1.5:2)*(slow&&!F?.66:1);if(F)d=Math.min(d,1.5,Math.sqrt(1.5e6/(cv.clientWidth*cv.clientHeight||1)));W=cv.clientWidth;H=cv.clientHeight;const w=Math.round(W*d),h=Math.round(H*d);if(!A2&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h}if(!F)g.viewport(0,0,w,h)};
 /* where the words of the first screen stand; the lines are fainter there */
 const box=at=>{const w=wide(),rtl=document.dir==='rtl',b=at.getBoundingClientRect(),cx=parseFloat(at.style.getPropertyValue('--cx'))||24,cw=parseFloat(at.style.getPropertyValue('--cw'))||440;return b.bottom>H*.3?[w?(rtl?W-cx-cw/2:cx+cw/2):W/2,w?H*.5:H*.72,w?cw*.78:W*.8,w?H*.36:H*.24]:[W/2,H/2,W*.62,H*.8]};
 /* the pointer in the measures of the field */
 const bump=()=>{const R=Math.max(620,Math.min(W,H));return qz<.0008?[0,0,0]:[((qx-.5*W)/R+mx*.018)*1.55,((.5*H-qy)/R+my*.018)*1.55,qz]};
 const paint=()=>{if(!ok||!W||cv.offsetParent===null&&getComputedStyle(cv).display==='none')return;const lt=root.dataset.th==='l',c=(lt?LIGHT:PAPER[paper()]).d,z=getComputedStyle(root).getPropertyValue('--bg').trim().match(/^#(..)(..)(..)$/),at=home?.isConnected?home:null;
  if(F){const t=performance.now(),q=v=>v.map(x=>parseInt(x,16)/255);const m={w:Math.round(W*d),h:Math.round(H*d),W,H,d,T:time,Y:0,S:0,N:!at,K:lt,M:[mx,my],Q:at?bump():[0,0,0],C:at?box(at):null,Z:z?q(z.slice(1)):c[0],A:c[0],B:c[1],L:c[2],cell:slow?20:14};if(A2){A2.send(m);return}idle.splice(0).forEach(f=>f());plain(F,m);const ms=performance.now()-t;pace=Math.min(200,Math.max(100,ms*4));if(ms>40)slow=1;return}
  g.uniform2f(u.R,W,H);g.uniform1f(u.T,time);g.uniform1f(u.Y,0);g.uniform1f(u.D,d);g.uniform1f(u.K,lt?1:0);g.uniform1f(u.S,0);g.uniform1f(u.N,at?0:1);g.uniform2f(u.M,mx,my);g.uniform3f(u.Q,...(at?bump():[0,0,0]));g.uniform3fv(u.Z,z?z.slice(1).map(x=>parseInt(x,16)/255):c[0]);g.uniform3fv(u.A,c[0]);g.uniform3fv(u.B,c[1]);g.uniform3fv(u.L,c[2]);
  if(at)g.uniform4f(u.C,...box(at));
  g.drawArrays(g.TRIANGLES,0,3)};
 /* the lines move on the home page only, and only while they can be seen. On every other page they are one still picture */
 const seen=()=>[home,...['#race','#scale','#hw'].map(q=>document.querySelector(q))].some(e=>{if(!e?.isConnected)return false;const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});
 const loop=now=>{raf=0;if(!ok||!home?.isConnected||calm())return paint();const dt=now-last;if(dt>=(now-seenAt<2600&&F?Math.min(pace,66):pace)&&!A2?.busy()){last=now;if(dt<400){time+=dt/1000;sum+=dt;if(!F&&++cnt===45){if(sum/cnt>52&&!slow){slow=1;size()}sum=cnt=0}}{const k=1-Math.exp(-dt/520),e=1-Math.exp(-dt/170),near=now-seenAt<1600&&mouse()?.055:0;mx+=(tx-mx)*k;my+=(ty-my)*k;qx+=(wx-qx)*e;qy+=(wy-qy)*e;qz+=(near-qz)*(1-Math.exp(-dt/(near?420:900)))}if(seen())paint()}raf=requestAnimationFrame(loop)};
 const wake=()=>{root.classList.toggle('inner',!home);if(!ok)return;size();paint();if(home&&!calm()&&!raf&&!document.hidden)raf=requestAnimationFrame(loop)};
 /* The picture does not depend on how far the page is scrolled. It used to be drawn again on every step of a scroll, always a moment after the page itself had moved, and that made scrolling look broken. On the home page it stands still behind the words; everywhere else it is the top of the page and moves up with it (css: .inner #bgl) */
 const past=()=>root.classList.toggle('past',scrollY>8);addEventListener('scroll',past,{passive:true});addEventListener('ss-page',past);
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&home&&mouse()){tx=e.clientX/W-.5;ty=.5-e.clientY/H;wx=e.clientX;wy=e.clientY;if(qz<.004){qx=wx;qy=wy}seenAt=performance.now()}},{passive:true});
 addEventListener('resize',wake);addEventListener('ss-theme',wake);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;ok=false;cv.hidden=true;/* the graphics card did not come back: draw without it */setTimeout(()=>{if(!ok){ok=flat();wake()}},2500)});
 cv.addEventListener('webglcontextrestored',()=>{if(F)return;ok=start();cv.hidden=!ok;wake()});
 wake();cv.classList.add('on');
 return{paint:wake,ready:()=>!ok||!A2?null:new Promise(f=>idle.push(f)),home:e=>{home=e;wake();return()=>{home=null;cancelAnimationFrame(raf);raf=0;mx=my=tx=ty=0;requestAnimationFrame(wake)}}}};
const B=backdrop();
const seam=()=>dispatchEvent(new Event('ss-theme'));
window.LOOK={papers:Object.keys(PAPER),paper,globe:()=>(root.dataset.th==='l'?LIGHT:PAPER[paper()]).globe,still,home:B.home,paint:B.paint,ready:B.ready||(()=>null),mouse,setMouse:v=>set('ml',v?1:0),menu,setMenu:v=>{set('nv',v?'m':'b');mark();dispatchEvent(new Event('ss-nav'))},setPaper:v=>{set('lk',v);mark();seam()},setStill:v=>{set('mo',v?0:1);mark();seam()}};
})();
