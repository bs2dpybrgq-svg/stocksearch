// The home page: every company as a circle on a globe that can be turned, sized by revenue. Each scroll sorts the same circles in one more way, and always plays to the end.
// Below it: today's articles, a receipt for $100 of sales, and what large investors hold. Premium's band is in premium.js.
(() => {
const S=window.SS;if(!S)return;
const {L,$,$$,esc,DB,SEC,COUNT,by,B,bad,usd,pc,pcc,dt,lnk,ic,lookup,store,ext}=S;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nm=s=>`<span translate="no">${esc(s.n)}</span>`,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*t*(t*(t*6-15)+10);

/* ---------- packing circles: the front-chain method, after d3-hierarchy (Copyright 2010-2021 Mike Bostock, ISC licence) ---------- */
const place=(b,a,c)=>{const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(!d2){c.x=a.x+c.r;c.y=a.y;return}const a2=(a.r+c.r)**2,b2=(b.r+c.r)**2;let x,y;
 if(a2>b2){x=(d2+b2-a2)/(2*d2);y=Math.sqrt(Math.max(0,b2/d2-x*x));c.x=b.x-x*dx-y*dy;c.y=b.y-x*dy+y*dx}else{x=(d2+a2-b2)/(2*d2);y=Math.sqrt(Math.max(0,a2/d2-x*x));c.x=a.x+x*dx-y*dy;c.y=a.y+x*dy+y*dx}};
const hits=(a,b)=>{const r=a.r+b.r-1e-6,x=b.x-a.x,y=b.y-a.y;return r>0&&r*r>x*x+y*y};
const score=n=>{const a=n._,b=n.next._,s=a.r+b.r,x=(a.x*b.r+b.x*a.r)/s,y=(a.y*b.r+b.y*a.r)/s;return x*x+y*y};
/* sets x and y on every circle, centred on 0,0, and returns the radius around them all */
const pack=C=>{const n=C.length,node=c=>({_:c,next:null,previous:null});if(!n)return 0;let a=C[0],b,c;a.x=a.y=0;
 if(n>1){b=C[1];a.x=-b.r;b.x=a.r;b.y=0}
 if(n>2){place(b,a,c=C[2]);a=node(a);b=node(b);c=node(c);a.next=c.previous=b;b.next=a.previous=c;c.next=b.previous=a;
  each:for(let i=3;i<n;i++){place(a._,b._,c=C[i]);c=node(c);let j=b.next,k=a.previous,sj=b._.r,sk=a._.r;
   do{if(sj<=sk){if(hits(j._,c._)){b=j;a.next=b;b.previous=a;i--;continue each}sj+=j._.r;j=j.next}else{if(hits(k._,c._)){a=k;a.next=b;b.previous=a;i--;continue each}sk+=k._.r;k=k.previous}}while(j!==k.next);
   c.previous=a;c.next=b;a.next=b.previous=b=c;let aa=score(a),q=c;while((q=q.next)!==b){const s=score(q);if(s<aa){a=q;aa=s}}b=a.next}}
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of C){x0=Math.min(x0,p.x-p.r);x1=Math.max(x1,p.x+p.r);y0=Math.min(y0,p.y-p.r);y1=Math.max(y1,p.y+p.r)}
 const cx=(x0+x1)/2,cy=(y0+y1)/2;let R=0;for(const p of C){p.x-=cx;p.y-=cy;R=Math.max(R,Math.hypot(p.x,p.y)+p.r)}return R};

/* ---------- colour: how much of its sales a company keeps ---------- */
const TONE={d:['#ff9257','#c9592b','#7c3f28','#21405f','#2a5c93','#3987e5','#6cb0fa','#b4d7ff'],l:['#1d5654','#558d88','#a9c8bd','#dccaa6','#d2a07c','#bd7148','#8f431f','#54230d']};
const tone=v=>v==null||v!==v?3:v<-.25?0:v<-.05?1:v<0?2:v<.03?3:v<.08?4:v<.15?5:v<.25?6:7;
const INK={d:['#2b0f02','#fff','#fff','#fff','#fff','#fff','#04203f','#04203f'],l:['#fff','#0c2524','#14332f','#3a2d18','#3a1a08','#2b0f02','#fff','#fff']};

/* a colour is named as it looks in the dark and in the light mode; the style sheet shows the right one */
const TWO=(d,l)=>`<span class="in-d">${d}</span><span class="in-l">${l}</span>`;

/* ---------- facts for the four stops, worked out from the same figures ---------- */
const ALL=DB.filter(s=>s.T.rev>0).sort((a,b)=>b.T.rev-a.T.rev),SUM=ALL.reduce((t,s)=>t+s.T.rev,0);
const HALF=(()=>{let t=0;return ALL.findIndex(s=>(t+=s.T.rev)>=SUM/2)+1})();
const GROUPS=Object.keys(SEC).map(id=>{const R=ALL.filter(s=>s.sec===id),k=R.filter(s=>!bad(s.nm));return{id,R,rev:R.reduce((t,s)=>t+s.T.rev,0),loss:k.filter(s=>s.nm<0).length/(k.length||1)}}).filter(g=>g.R.length).sort((a,b)=>b.rev-a.rev);
const WORST=[...GROUPS].sort((a,b)=>b.loss-a.loss)[0],GOOD=ALL.filter(s=>s.gy>=.15&&s.nm>=.15),nice=n=>n.toLocaleString('en-US');

const STOPS=()=>[[L('הכול','All'),'',''],
 [L('גודל','Size'),L(`${HALF} חברות מוכרות כמו ${nice(ALL.length-HALF)} האחרות יחד.`,`${HALF} companies sell as much as the other ${nice(ALL.length-HALF)} combined.`),L(`בצד אחד ${esc(ALL[0].n)}, ${esc(ALL[1].n)}, ${esc(ALL[2].n)} ועוד ${HALF-3}. בצד השני כל השאר. לשני הצדדים אותו סכום: ${usd(SUM/2)} בשנה.`,`${esc(ALL[0].n)}, ${esc(ALL[1].n)}, ${esc(ALL[2].n)} and ${HALF-3} more on one side, everyone else on the other. Each side sells ${usd(SUM/2)} a year.`)],
 [L('תחום','Sector'),L(`${Math.round(WORST.loss*100)}% מהחברות בתחום ה${SEC[WORST.id][0]} מפסידות כסף.`,`${Math.round(WORST.loss*100)}% of ${SEC[WORST.id][1].toLowerCase()} companies lose money.`),L(`${TWO('כתום','טורקיז')} הוא הפסד. ${TWO('כחול','חום־אדום')} הוא רווח, וככל שהוא בולט יותר החברה שומרת יותר מכל דולר שהיא מוכרת.`,`${TWO('Orange','Teal')} means a loss. ${TWO('Blue','Brick red')} means a profit, and the more a company keeps of each dollar it sells, the stronger the colour.`)],
 [L('צמיחה<i> ורווח</i>','Growth<i> and profit</i>'),L(`${GOOD.length} חברות צומחות מהר וגם מרוויחות הרבה.`,`${GOOD.length} companies grow fast and keep a lot of what they sell.`),L('הן למעלה, בצד ימין: מכירות שעלו ב־15% לפחות בשנה, ורווח של 15% לפחות מהמכירות.','They sit at the top right: sales up 15% or more in a year, and at least 15% of sales kept as profit.')]];

/* ---------- the globe: every company as a cap on a ball ---------- */
/* Large companies are spread evenly over the ball; each of the others takes the first free spot it fits in, tried in a scattered order. The candidate spots run from pole to pole, so only a band of them changes with each placement */
const settle=P=>{const N=13000,X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),free=new Float32Array(N).fill(9),G=Math.PI*(3-Math.sqrt(5)),k=Math.sqrt(4*.6/SUM),HEAD=48;
 for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,h=Math.sqrt(1-y*y);X[i]=Math.cos(i*G)*h;Y[i]=y;Z[i]=Math.sin(i*G)*h}
 P.forEach((q,n)=>{let a=Math.max(.0085,k*Math.sqrt(q.s.T.rev)),at=-1,b=9;const need=a+.0035;
  if(n<HEAD){const j=(n*29+24)%HEAD,y=1-2*(j+.5)/HEAD,h=Math.sqrt(1-y*y),x=Math.cos(j*G)*h,z=Math.sin(j*G)*h;b=-2;for(let i=0;i<N;i++)if(free[i]>=need){const d=X[i]*x+Y[i]*y+Z[i]*z;if(d>b){b=d;at=i}}}
  else for(let j=0,i=n*977%N;j<N;j++,i=(i+4999)%N)if(free[i]>=need){at=i;break}
  if(at<0){b=0;for(let i=0;i<N;i++)if(free[i]>b){b=free[i];at=i}a=Math.max(.004,b-.0035)}
  const x=X[at],y=Y[at],z=Z[at],lat=Math.asin(y),w=2*a+.01,i0=Math.max(0,Math.floor((1-Math.sin(Math.min(1.5707,lat+w)))/2*N)-1),i1=Math.min(N,Math.ceil((1-Math.sin(Math.max(-1.5707,lat-w)))/2*N)+1),c=Math.cos(Math.min(3.1,w));
  for(let i=i0;i<i1;i++){const d=X[i]*x+Y[i]*y+Z[i]*z;if(d>c){const f=Math.acos(Math.min(1,d))-a;if(f<free[i])free[i]=f}}
  q.u=[x,y,z];q.a=a})};
/* turning: a 3 by 3 matrix, turned around an axis of the screen (x to the right, y up, z to the viewer) */
const turn=(M,ax,ay,az,t)=>{const c=Math.cos(t),s=Math.sin(t),u=1-c,A=[c+ax*ax*u,ax*ay*u-az*s,ax*az*u+ay*s,ay*ax*u+az*s,c+ay*ay*u,ay*az*u-ax*s,az*ax*u-ay*s,az*ay*u+ax*s,c+az*az*u],O=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)O.push(A[i*3]*M[j]+A[i*3+1]*M[3+j]+A[i*3+2]*M[6+j]);return O};
const spin=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
/* the turn that brings a point to the middle, `part` of the way */
const toward=(M,v,x,y,part)=>{const a=spin(M,v),z=Math.sqrt(1-x*x-y*y),d=clamp(a[0]*x+a[1]*y+a[2]*z,-1,1),t=Math.acos(d);if(t<.002)return[M,0];let X=a[1]*z-a[2]*y,Y=a[2]*x-a[0]*z,Z=a[0]*y-a[1]*x;const l=Math.hypot(X,Y,Z);if(l<1e-4){X=0;Y=1;Z=0}else{X/=l;Y/=l;Z/=l}return[turn(M,X,Y,Z,t*part),t]};

/* ---------- the circles ---------- */
const universe=(box,cv,tip,tags)=>{const c=cv.getContext('2d'),st=box.querySelector('.uni-s'),caps=$$('.uni-c',box),btn=$$('.uni-n button',box),bar=$('.uni-n',box);
 const P=ALL.map((s,i)=>({s,i,k:tone(s.nm),h:(i*2654435761%4294967296)/4294967296,q:[]})),big=P[0].s.T.rev;
 settle(P);let M=toward([1,0,0,0,1,0,0,0,1],P[0].u,-.3,.16,1)[0],gx=0,gy=0,gR=1,vx=0,vy=0,go=null,grab=null,moved=false,last=0,rest=0,easy=0;
 let W=0,H=0,ext0=0,raf=0,p=-1,hot=null,find=null,born=0,seenAt=0,alive=true;
 /* one layout for each stop: [x, y, radius] of every circle */
 let capH=0;const layout=()=>{const top0=$('.top').offsetHeight,vw=box.clientWidth,wr=$('.top .wrap'),cs=getComputedStyle(wr),cx=wr.getBoundingClientRect().left+parseFloat(cs.paddingLeft),cw=clamp(vw*.32,300,520);box.style.setProperty('--hh',top0+'px');box.style.setProperty('--cx',cx+'px');box.style.setProperty('--cw',cw+'px');const d=Math.min(devicePixelRatio||1,2);W=st.clientWidth;H=st.clientHeight;stick=parseFloat(getComputedStyle(st).top)||0;ext0=W>900?0:110;capH=caps[0].offsetHeight;cv.width=W*d;cv.height=(H+ext0)*d;cv.style.height=H+ext0+'px';c.setTransform(d,0,0,d,0,0);
  const wide=W>900,rtl=document.dir==='rtl',nav=wide?76:bar.offsetHeight+6;
  /* the free part of the screen, beside the text on a wide screen and under it on a narrow one */
  const off=cx+cw+28,free=i=>{const y=caps[i].offsetHeight+14;return wide?{x:rtl?0:off,y:16,w:W-off,h:H-nav-24}:{x:0,y,w:W,h:H-nav-y}};let a=free(1);
  const pk=(R,rad)=>{const C=R.map(q=>({r:rad(q.s),p:q}));return{C,R:pack(C)}},put=(k,o,x,y,z)=>{for(const e of o.C)e.p.q[k]=[x+e.x*z,y+e.y*z,Math.max(.6,(e.r-e.g)*z)]};
  const rad=(m,g=0)=>s=>Math.max(1,m*Math.sqrt(s.T.rev/big))+g,gap=(o,g)=>{for(const e of o.C)e.g=g;return o};
  /* 0: the globe */
  {const y0=caps[0].offsetHeight+18,w=a.w-(wide?92:0),D=wide?Math.min(H-nav-64,w-32,780):Math.min(W-24,Math.max(H-nav-y0-34,300));gR=D/2;gx=wide?a.x+(rtl?92:0)+w/2:W/2;gy=wide?(H-nav+4)/2:y0+gR;cv.dataset.g=[gx,gy,gR].map(Math.round)}
  /* 1: half of all sales against the other half, as two equal circles */
  const A=gap(pk(P.slice(0,HALF),rad(60,.6)),.6),Z=gap(pk(P.slice(HALF),rad(60,.35)),.35),r1=Math.min((a.w-(wide?136:28))/4,a.h/2-26),m=wide?24:6,mid=a.x+a.w/2,cy=a.y+a.h/2-(wide?0:10),dir=rtl?-1:1;put(1,A,mid-dir*(r1+m),cy,r1/A.R);put(1,Z,mid+dir*(r1+m),cy,r1/Z.R);
  tags.half=[[mid-dir*(r1+m),cy+r1+10],[mid+dir*(r1+m),cy+r1+10]];
  /* 2: one cluster for each sector, itself packed, with room for its name underneath */
  a=free(2);const G=GROUPS.map(g=>({g,o:gap(pk(P.filter(q=>q.s.sec===g.id),rad(60,.45)),.45),r:0}));let z=wide?.5:.3;
  for(let i=0;i<4;i++){for(const e of G)e.r=e.o.R+(wide?22:10)/z;pack(G);const X0=Math.min(...G.map(e=>e.x-e.r)),X1=Math.max(...G.map(e=>e.x+e.r)),Y0=Math.min(...G.map(e=>e.y-e.r)),Y1=Math.max(...G.map(e=>e.y+e.r));for(const e of G){e.x-=(X0+X1)/2;e.y-=(Y0+Y1)/2}z=Math.min(a.w/(X1-X0),a.h/(Y1-Y0))}
  tags.sec=G.map(e=>{const x=mid+e.x*z,y=a.y+a.h/2+e.y*z-(wide?14:6);put(2,e.o,x,y,z);return{g:e.g,x,y,r:e.o.R*z}});
  /* 3: growth across, profit up. Scales bend so that the crowd in the middle has room */
  a=free(3);const f=v=>Math.asinh(v/.12),X=[-.5,1.5],Y=[-.6,.7],N=(v,[l,u])=>(f(clamp(bad(v)?0:v,l,u))-f(l))/(f(u)-f(l)),pad=wide?34:20,top=wide?84:0,mx=a.x+pad,mw=a.w-2*pad,my=a.y+top*.2+pad*.6,mh=a.h-pad*1.2-top*.2,k=(wide?46:22)/60;
  for(const q of P)q.out=!(q.s.gy>=.15&&q.s.nm>=.15)&&(bad(q.s.gy)||bad(q.s.nm)||q.s.gy<X[0]||q.s.gy>X[1]||q.s.nm<Y[0]||q.s.nm>Y[1]),q.q[3]=[mx+N(q.s.gy,X)*mw,my+(1-N(q.s.nm,Y))*mh,Math.max(1.1,60*k*Math.sqrt(q.s.T.rev/big))];
  tags.map={x0:mx,y0:my,x1:mx+mw,y1:my+mh,zx:mx+N(0,X)*mw,zy:my+(1-N(0,Y))*mh,gx:mx+N(.15,X)*mw,gy:my+(1-N(.15,Y))*mh};
  tags.draw()};
 let stick=0;const prog=()=>{const h=box.offsetHeight-st.offsetHeight;return h>0?clamp((stick-box.getBoundingClientRect().top)/h)*3:0};
 /* between two stops the circles rest first, then leave one after another */
 const pos=(q,p)=>{const i=Math.min(2,Math.floor(p));if(!i){const v=q.g=spin(M,q.u),n=Math.cos(q.a);q.q[0]=[gx+gR*v[0]*n,gy-gR*v[1]*n,gR*Math.sin(q.a)]}const t=smooth(clamp(((p-i)-.18-q.h*.14)/.5)),a=q.q[i],b=q.q[i+1];q.t=i?1:t;if(t<=0)return a;if(t>=1)return b;const bend=Math.sin(t*Math.PI)*(q.h-.5)*.22,dx=b[0]-a[0],dy=b[1]-a[1];return[a[0]+dx*t-dy*bend,a[1]+dy*t+dx*bend,a[2]+(b[2]-a[2])*t]};
 const draw=now=>{raf=0;if(!alive||!W)return;const dt=clamp((now-last)/1000,0,.05),ball=1-clamp((p-.16)/.2),moving=move(dt);last=now;const lt=S.THEMED()==='l',th=lt?'l':'d',T=TONE[th],I=INK[th],age=born?(now-born)/1500:9,mapT=clamp((p-2.4)/.5),goodT=clamp((p-2.75)/.2);
  c.clearRect(0,0,W,H+ext0);
  if(mapT>0){const m=tags.map;c.globalAlpha=mapT;c.fillStyle=lt?'#f1e2c8':'#ffffff0d';c.fillRect(m.gx,m.y0-12,W-m.gx,m.gy-m.y0+12);c.fillStyle=lt?'#c7b592':'#2c3948';c.fillRect(m.x0,Math.round(m.zy),m.x1-m.x0,1);c.fillRect(Math.round(m.zx),m.y0,1,m.y1-m.y0);c.globalAlpha=1}
  const L0=[],all=[];
  if(p<1){const back=[],front=[];for(const q of P){q.w=pos(q,p);(q.g[2]>0?front:q.t>0?back:all).push(q)}all.length=0;if(p>.18)all.push(...back);if(ball>0)all.push(null);all.push(...front)}else for(const q of P){q.w=pos(q,p);all.push(q)}
  for(const q of P)q.x=null;
  for(const q of all){if(!q){globe(ball*clamp(age*2.2),0);continue}const a=q.w;let x=a[0],y=a[1],r=a[2],al=1;
   if(age<1.6){const e=clamp((age-q.i/P.length*.55-q.h*.12)/.62),u=1-(1-e)**4,an=q.h*6.283,far=(1-u)*(W*.45+q.h*W*.5);x+=Math.cos(an)*far;y+=Math.sin(an)*far;al=clamp(e*3)}
   if(mapT>0&&q.out)al*=1-mapT;if(al<.01){q.x=null;continue}
   if(x+r<0||x-r>W||y+r<0||y-r>H+ext0)continue;
   const on=find&&find.has(q.s),dim=find?!on:hot&&hot!==q;if(find)al*=on?1:.16;else if(dim)al*=.72;
   if(goodT>0&&!find)al*=1-goodT*(q.s.gy>=.15&&q.s.nm>=.15?0:.62);
   q.x=x;q.y=y;q.r=r;c.globalAlpha=mapT>0&&r>4?al*(1-mapT*.28):al;c.beginPath();const rr=on?Math.max(r,5):r;if(q.t<1){const v=q.g,flat=Math.abs(v[2]);if(v[2]<=0)c.globalAlpha*=q.t;c.ellipse(x,y,Math.max(.3,rr*(flat+(1-flat)*q.t)),rr,Math.atan2(-v[1],v[0]),0,6.2832)}else c.arc(x,y,rr,0,6.2832);c.fillStyle=T[q.k];c.fill();if(on||hot===q){c.globalAlpha=1;c.lineWidth=2;c.strokeStyle=lt?'#2f281e':'#fff';c.stroke()}
   if((r>13&&al>.5||on)&&(q.t>=.5||q.g[2]>(on?.05:.3))){q.good=q.s.gy>=.15&&q.s.nm>=.15;L0.push(q)}}
  if(ball>0&&p<1)globe(ball*clamp(age*2.2),1);
  /* on the way to the map the names would pile up, so only the named companies there keep theirs */
  const lab=1-clamp((p-2.12)/.22);c.textAlign='center';c.textBaseline='middle';let out=0;
  for(const q of L0){const on=find?.has(q.s),z=clamp(q.r*.46,9,26);c.font=`600 ${z}px "Google Sans",sans-serif`;const w=c.measureText(q.s.t).width;if(w<q.r*1.8){const la=(find&&!on?.2:1)*(q.good||on?1:lab);if(la<.02)continue;c.globalAlpha=la;c.fillStyle=I[q.k];if(q.t<1){/* the name lies on the ball and stays upright */const v=q.g,h=Math.hypot(v[0],v[2])||1,m=(a,b)=>a+(b-a)*q.t;c.save();c.transform(m(v[2]/h,1),0,m(v[0]*v[1]/h,0),m(h,1),q.x,q.y);c.fillText(q.s.t,0,z*.04);c.restore()}else c.fillText(q.s.t,q.x,q.y+z*.04)}
   else if(on&&out<8){out++;c.globalAlpha=1;c.font='600 13px "Google Sans",sans-serif';c.lineWidth=5;c.lineJoin='round';c.strokeStyle=lt?'#e9dfcc':LOOK.globe()[1];c.strokeText(q.s.t,q.x,q.y-q.r-13);c.fillStyle=lt?'#2f281e':'#fff';c.fillText(q.s.t,q.x,q.y-q.r-13)}}
  c.globalAlpha=1;if(age<1.6||moving)ask()};
 /* the ball itself: a thin body under the caps, clear enough for the lines behind the page to show through it, and soft light and shade over them */
 const globe=(al,over)=>{if(al<=0)return;const lt=S.THEMED()==='l',B=LOOK.globe();c.globalAlpha=al*(over?.5:.25);c.beginPath();c.arc(gx,gy,gR+(over?.5:0),0,6.2832);const g=c.createRadialGradient(gx-gR*.38,gy-gR*.46,gR*.04,gx-gR*.1,gy-gR*.12,gR*1.14);
  if(over){g.addColorStop(0,lt?'#ffffff55':'#ffffff2e');g.addColorStop(.38,'#ffffff00');g.addColorStop(.7,lt?'#4a2a0f14':'#02061240');g.addColorStop(1,lt?'#4a2a0f8c':'#020612e0')}else{g.addColorStop(0,B[0]);g.addColorStop(1,B[1])}c.fillStyle=g;c.fill();c.globalAlpha=1};
 /* it turns slowly by itself, stops for a hand or a company under the pointer, and keeps some of the swing it was given */
 const onBall=()=>p<.14,move=dt=>{if(!onBall()){vx=vy=0;return false}
  if(go){const [m,left]=toward(M,go,0,0,calm()?1:1-Math.exp(-dt*5));M=m;if(left<.004)go=null;return true}
  if(grab)return false;
  const sp=Math.hypot(vx,vy);if(sp>.02){M=turn(M,vy/sp,vx/sp,0,sp*dt);const f=Math.exp(-dt*2.4);vx*=f;vy*=f;rest=performance.now()+1800;return true}
  if(calm()||find)return false;const on=!hot&&performance.now()>rest?1:0;easy+=(on-easy)*(1-Math.exp(-dt*3));if(easy>.004)M=turn(M,0,1,0,.075*easy*dt);return true};
 const give=(dx,dy)=>{const l=Math.hypot(dx,dy);if(l)M=turn(M,dy/l,dx/l,0,l/gR)},point=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left-gx)/gR,y=-(e.clientY-r.top-gy)/gR,d=x*x+y*y;return d<1?[x,y,Math.sqrt(1-d)]:null};
 let lock=false;const ask=()=>{if(raf)return;if(document.hidden){/* one picture, without a loop */if(!lock){lock=true;born=0;draw(last);lock=false}return}raf=requestAnimationFrame(draw)};
 /* text and marks follow the same position as the circles */
 const set=n=>{if(n===p)return;p=n;const at=Math.round(p);caps.forEach((e,i)=>{const o=clamp(1-(Math.abs(p-i)-.16)/.2);e.style.opacity=o;e.style.visibility=o?'visible':'hidden';e.style.transform=calm()?'':`translateY(${(i-p)*56}px)`});
  btn.forEach((b,i)=>b.setAttribute('aria-pressed',i===at));tags.at(p);if(hot)over(null);ask()};
 /* the scroll only chooses the stop. The way there runs on its own clock, so the circles never rest half way.
    at: the stop the scroll last rested on. goal: the stop being played. The stage is pinned, so moving the scroll to a stop is not seen */
 let at=Math.round(prog()),goal=at,run=0,runAt=0,busy=0,idleT=0,held=false,wAt=0,wLast=0,eat=false,finger=false,tx=0,ty=0,own=0;
 const range=()=>box.offsetHeight-st.offsetHeight,off=()=>stick-box.getBoundingClientRect().top,pinned=()=>{const o=off();return o>-1&&o<range()+1},
  /* at the very top a strip of prices sits above the stage: a push down from there already counts */
  ready=dir=>pinned()||dir>0&&goal===0&&off()<0&&off()>-90,out=dir=>dir>0?goal===3:goal===0;
 const step=now=>{run=0;if(!alive)return;const dt=clamp((now-runAt)/1000,0,.05),d=goal-p;runAt=now;if(!d)return;const v=dt*Math.max(1,Math.abs(d))/.95;set(Math.abs(d)<=v?goal:p+Math.sign(d)*v);if(p!==goal)run=requestAnimationFrame(step)};
 const play=n=>{goal=n;if(p===n)return;if(calm()||document.hidden)return set(n);if(!run){runAt=performance.now();run=requestAnimationFrame(step)}};
 const rest0=n=>{at=n;const y=off(),t=range()*n/3;if(Math.abs(y-t)>1)scrollTo({top:Math.round(scrollY+t-y),behavior:pinned()||calm()?'instant':'smooth'})};
 const jump=n=>{n=clamp(n,0,3);busy=performance.now()+850;rest0(n);play(n)};
 const park=()=>{if(held||!alive)return;if(pinned())rest0(goal);else at=goal};
 const show=()=>{bar.style.transform=`translateY(${-clamp(-off(),0,60)}px)`;const d=prog()-at;if(performance.now()>busy)play(Math.abs(d)<.1?at:clamp(at+Math.sign(d)*(finger?1:Math.max(1,Math.round(Math.abs(d)))),0,3));clearTimeout(idleT);idleT=setTimeout(park,150)};
 /* one turn of the wheel or one swipe on a trackpad is one stop. The tail of a swipe is swallowed; a new push is told from it by a pause or by growing */
 const wheel=e=>{if(e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.target.closest?.('.hits'))return;const now=performance.now(),m=Math.abs(e.deltaY)*(e.deltaMode?30:1),fresh=now-wAt>140||now>busy+400&&m>=40||m>=30&&m>=wLast*(e.deltaMode||m%100===0||m%120===0?1:1.4);wAt=now;wLast=m;if(fresh&&now>busy)eat=false;
  finger=false;const dir=Math.sign(e.deltaY),end=out(dir);if(!ready(dir)||end&&!eat||!e.cancelable)return;e.preventDefault();if(!end&&fresh&&now>busy){eat=true;jump(goal+dir)}};
 const keys=e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,button,a,[contenteditable],dialog,canvas'))return;const d={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key];if(!d||!ready(d)||out(d))return;e.preventDefault();if(performance.now()>busy)jump(goal+d)};
 /* one swipe of a finger is one stop too. own: 0 not decided yet, 1 ours, 2 already used, -1 left to the page */
 const hold=e=>{held=finger=true;const t=e.touches[0];tx=t.clientX;ty=t.clientY;own=e.touches.length>1||e.target.closest?.('.hits,dialog')?-1:0},
  drag=e=>{if(own<0)return;const t=e.touches[0],dx=t.clientX-tx,dy=ty-t.clientY,dir=Math.sign(dy);if(!own){if(!dx&&!dy)return;own=Math.abs(dy)>=Math.abs(dx)&&ready(dir)&&!out(dir)&&e.cancelable?1:-1;if(own<0)return}if(e.cancelable)e.preventDefault();if(own===1&&Math.abs(dy)>22){own=2;if(!out(dir)&&performance.now()>busy)jump(goal+dir)}};
 const free0=e=>{if(e.touches.length)return;held=false;clearTimeout(idleT);idleT=setTimeout(park,150)};
 const EV=[['scroll',show],['wheel',wheel,{passive:false}],['keydown',keys],['touchstart',hold,{passive:true}],['touchmove',drag,{passive:false}],['touchend',free0],['touchcancel',free0]];
 const near=e=>{if(onBall()){const v=point(e);if(!v)return null;let b=null,bd=(e.pointerType==='touch'?14:5)/gR;for(const q of P){if(q.x==null)continue;const g=q.g,d=Math.acos(clamp(g[0]*v[0]+g[1]*v[1]+g[2]*v[2],-1,1))-q.a;if(d<bd){b=q;bd=d}}return b}const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=e.pointerType==='touch'?22:7;for(const q of P){if(q.x==null)continue;const d=Math.hypot(q.x-x,q.y-y)-q.r;if(d<0?(!b||bd>0||q.r<b.r):d<bd){b=q;bd=Math.min(d,bd)}}return b};
 const over=q=>{if(q===hot)return;hot=q;cv.style.cursor=q?'pointer':'';tip.hidden=!q;if(q){const s=q.s;tip.innerHTML=`<b translate="no">${esc(s.n)}</b><span>${L('הכנסות','Revenue')} ${usd(s.T.rev)}</span><span>${L('שולי רווח','Margin')} ${pc(s.nm)}</span><span>${L('צמיחה','Growth')} ${pcc(s.gy)}</span>`;const w=tip.offsetWidth,h=tip.offsetHeight,up=q.y-q.r-h-12;tip.style.left=clamp(q.x-w/2,8,W-w-8)+'px';tip.style.top=clamp(up<8?q.y+q.r+12:up,8,H-h-8)+'px'}ask()};
 const idle=e=>{if(!grab)cv.style.cursor=hot?'pointer':onBall()&&point(e)?'grab':''};
 cv.onpointerdown=e=>{moved=false;if(e.button||!onBall()||!point(e))return;grab={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};vx=vy=0;go=null};
 cv.onpointermove=e=>{if(grab){const n=performance.now(),dx=e.clientX-grab.x,dy=e.clientY-grab.y;if(!moved){if(Math.hypot(e.clientX-grab.x0,e.clientY-grab.y0)<5)return;moved=true;over(null);cv.style.cursor='grabbing';try{cv.setPointerCapture(e.pointerId)}catch{}}
  give(dx,dy);const g=Math.max(8,n-grab.t)/1000,k=.55;vx=vx*(1-k)+dx/gR/g*k;vy=vy*(1-k)+dy/gR/g*k;Object.assign(grab,{x:e.clientX,y:e.clientY,t:n});ask();return}
  if(e.pointerType!=='touch'){over(near(e));idle(e)}};
 const drop=e=>{if(!grab)return;if(performance.now()-grab.t>90||calm())vx=vy=0;const f=Math.hypot(vx,vy);if(f>7){vx*=7/f;vy*=7/f}grab=null;rest=performance.now()+1800;idle(e);last=performance.now();ask()};
 cv.onpointerup=drop;cv.onpointercancel=drop;cv.onpointerleave=e=>{if(!grab&&e.pointerType!=='touch')over(null)};
 cv.onclick=e=>{if(moved){moved=false;return}const q=near(e),was=hot;if(e.pointerType==='touch'&&q!==was){over(q);return}if(q)location.hash=q.s.t;else over(null)};
 cv.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!onBall())return;e.preventDefault();go=null;if(calm())give(d[0]*gR*.3,d[1]*gR*.3);else{vx=d[0]*1.3;vy=d[1]*1.3}last=performance.now();ask()};
 btn.forEach((b,i)=>b.onclick=()=>jump(i));
 const wake=()=>{last=performance.now();ask()},size=()=>{const n=p,on=pinned();layout();p=-1;set(n);if(on&&!held)rest0(goal);ask()},ro=new ResizeObserver(()=>{if(W<=900&&Math.abs(caps[0].offsetHeight-capH)>2||st.clientWidth!==W||Math.abs(st.clientHeight-H)>90||W>900&&st.clientHeight!==H)size()});
 let first=true;try{first=!sessionStorage.getItem('ss-uni');sessionStorage.setItem('ss-uni','1')}catch{}
 if(first&&!calm()&&!document.hidden)born=performance.now()+120;
 layout();at=goal=Math.round(prog());set(at);show();ro.observe(st);ro.observe(caps[0]);EV.forEach(([n,f,o])=>addEventListener(n,f,o||{passive:n==='scroll'}));addEventListener('ss-theme',ask);document.addEventListener('visibilitychange',wake);document.fonts?.ready.then(()=>alive&&ask());
 return{find:v=>{find=v?new Set(v):null;const f=v&&P.find(q=>q.s===v[0]);go=f?f.u:null;rest=performance.now()+900;last=performance.now();ask()},stop:()=>{alive=false;cancelAnimationFrame(raf);cancelAnimationFrame(run);clearTimeout(idleT);ro.disconnect();EV.forEach(([n,f])=>removeEventListener(n,f));removeEventListener('ss-theme',ask);document.removeEventListener('visibilitychange',wake)}}};

/* names of the groups, written over the circles */
const marks=el=>{const t={half:[],sec:[],map:null};
 t.draw=()=>{el.innerHTML=`<div class="uni-g" data-g="1">${t.half.map(([x,y],i)=>`<p style="left:${x}px;top:${y}px"><b>${i?nice(ALL.length-HALF):HALF}</b> ${L('חברות','companies')}</p>`).join('')}</div><div class="uni-g" data-g="2">${t.sec.map(({g,x,y,r})=>`<p style="left:${x}px;top:${y+r+4}px"><b>${L(...SEC[g.id])}</b><i> ${usd(g.rev)}</i></p>`).join('')}</div><div class="uni-g" data-g="3"><p class="lx" style="left:${t.map.zx}px;top:${t.map.y0-4}px">${L('רווח גבוה יותר ↑','More profit ↑')}</p><p class="ly" style="left:${t.map.x1}px;top:${t.map.zy+6}px">${L('צמיחה מהירה יותר','Faster growth')} →</p></div>`};
 t.at=p=>{el.closest('.uni').classList.toggle('on-map',p>.14);$$('.uni-g',el).forEach(e=>{e.style.opacity=clamp(1-(Math.abs(p-e.dataset.g)-.12)/.14)})};return t};

/* ---------- today's articles: one large story and a short list, each opening at its publisher ---------- */
const shot=(p,big)=>{const u=w=>`https://thumb.wikimedia.org/wikipedia/commons/thumb/${p[0]}/${w}px-${p[0].split('/')[2]}`;return `<img src="${u(330)}" srcset="${u(330)} 330w, ${u(960)} 960w" sizes="${big}" alt="" loading="lazy" decoding="async">`};
const story=(o,big)=>`<article class="nw${big?' big':''}"><a class="ph" href="${S.safeU(o.u)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span class="nt">${o.t}</span>${o.p?shot(o.p,big?'(max-width:900px) 100vw, 760px':'160px'):''}</a><div><h3 dir="ltr" class="en"><a href="${S.safeU(o.u)}" target="_blank" rel="noopener">${o.h}</a></h3><p class="nb"><span>${L('הכתבה ב־','Read at ')}<bdi>${o.src}</bdi></span> <time datetime="${o.d}">${dt(o.d)}</time> <a class="chip" href="#${o.t}" dir="ltr" translate="no">${o.t}</a></p></div></article>`;
const press=()=>S.arts().then(Z=>{const e=$('#hn');if(!e)return;const N=S.nw,my=new Set(S.mineT?.()||[]),all=Z.a.filter(N.known),own=all.filter(x=>x[4].some(t=>my.has(t))),C=N.some([...own.slice(0,5),...all.filter(x=>!own.includes(x))],1).slice(0,16),pic=x=>!!N.PH.co[x[4].find(by)],A=N.order([...C.filter(pic),...C.filter(x=>!pic(x))].slice(0,5));if(A.length<4){e.remove();return}
 N.pics();const I=A.map(N.artA);I.forEach(o=>N.seen(o.p));e.innerHTML=`<div class="wrap"><div class="hmh"><h2>${L('מה כותבים על החברות','What is being written about them')}</h2><a class="btn" href="#news">${L('לכל החדשות','All news')}</a></div><div class="hmf">${story(I[0],1)}<div>${I.slice(1,5).map(o=>story(o)).join('')}</div></div></div>`;credit()});
const credit=()=>{const e=$('#hc');if(e)e.innerHTML=S.nw.creds()};

/* ---------- where $100 of sales goes, printed as a receipt ---------- */
const TILL=['COST','AAPL','NVDA','MCD','WMT','NFLX','TSLA','KO','MSFT'].filter(by);
const cents=v=>`${v<0?'−':''}$${Math.abs(v).toFixed(2)}`;
const split=a=>{const n=a.e.length-1,v=k=>a[k]?.[n],R=v('rev'),z=x=>Math.round(x/R*1e4)/100;if(!(R>0)||bad(v('ni')))return null;const gp=v('gp'),op=v('op'),ni=v('ni'),o=[];
 if(!bad(gp)&&gp>0&&gp<R)o.push([L('המוצרים והשירותים עצמם','Making or buying what it sells'),z(R-gp),'a']);
 if(!bad(op))o.push([L('ניהול, שיווק ופיתוח','Running, marketing, developing'),z((o.length?gp:R)-op),'b']);
 const left=100-o.reduce((t,x)=>t+x[1],0)-z(ni);o.push([left>=0?L('מסים, ריבית ואחר','Taxes, interest and other'):L('הכנסות אחרות, פחות מסים','Other income, less taxes'),Math.round(left*100)/100,'c']);return{o,ni:z(ni),e:a.e[n],R}};
const slip=(s,x)=>{let n=0;const S0=x.o.filter(q=>q[1]>0).map(q=>{const k=Math.round(q[1]);n+=k;return q[2].repeat(k)}).join('').slice(0,100-Math.max(0,Math.round(x.ni))).padEnd(100-Math.max(0,Math.round(x.ni)),'c')+'p'.repeat(Math.max(0,Math.round(x.ni)));
 return `<header><b translate="no">${esc(s.n)}</b><span>${L('שנת הכספים שהסתיימה ב־','Fiscal year ended ')}${dt(x.e+'-15').replace(/ 15,| 15 ב?/,' ')}</span></header><dl><div><dt>${L('מכירות','Sales')}</dt><dd>$100.00</dd></div>${x.o.map(q=>`<div class="hmq-${q[2]}"><dt>${q[0]}</dt><dd>${q[1]>=0?cents(-q[1]):'+'+cents(-q[1])}</dd></div>`).join('')}<div class="hmtot${x.ni<0?' neg':''}"><dt>${x.ni<0?L('הפסד','Loss'):L('נשאר לחברה','Left for the company')}</dt><dd>${cents(x.ni)}</dd></div></dl><div class="hmb" aria-hidden="true">${[...S0].map(k=>`<i class="hmq-${k}"></i>`).join('')}</div><p>${L('כל קו הוא דולר אחד. הקווים הצבעוניים הם הרווח.','Each line is one dollar. The coloured ones are the profit.')}</p>`};
const till=()=>{const box=$('#rc');if(!box)return;let now=null,turn=0;const go=t=>{const s=by(t),my=++turn;$$('[data-rc]',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.rc===t));
  S.detail(t).then(d=>{if(my!==turn||!box.isConnected)return;const x=split(d.t.a);if(!x)return;const was=$('.hmp',box),el=document.createElement('div');el.className='hmp';el.innerHTML=slip(s,x);
   $('#rch').innerHTML=x.ni<0?L(`על כל $100 שהיא מוכרת, ${nm(s)} מפסידה ${B(cents(-x.ni))}.`,`For every $100 it sells, ${nm(s)} loses ${cents(-x.ni)}.`):L(`מכל $100 שהיא מוכרת, ל־${nm(s)} נשארים ${B(cents(x.ni))}.`,`Of every $100 it sells, ${nm(s)} keeps ${cents(x.ni)}.`);$('#rcl').href='#'+t;$('#rcl').innerHTML=L(`לעמוד של ${nm(s)}`,`Open ${nm(s)}`);
   $('.hmr-o',box).append(el);
   if(was){if(calm())was.remove();else{was.setAttribute('aria-hidden','true');was.animate([{transform:'none',opacity:1},{transform:'translate(26px,70%) rotate(7deg)',opacity:0}],{duration:420,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}).finished.then(()=>was.remove(),()=>was.remove())}}
   if(!calm()&&(now||box.dataset.seen))print(el);else if(!calm()){el.style.visibility='hidden';const o=new IntersectionObserver(E=>{if(E.some(q=>q.isIntersecting)){o.disconnect();el.style.visibility='';print(el);box.dataset.seen=1}},{threshold:.35});o.observe($('.hmr-p',box))}now=t}).catch(()=>{if(!now)box.remove()})};
  /* paper comes out of the slot line by line */
  const print=el=>{const n=el.querySelectorAll('dl>div').length+3,K=[];for(let i=0;i<=n;i++){const y=100-i/n*100;K.push({transform:`translateY(-${y}%)`,offset:clamp(i/n-.045)},{transform:`translateY(-${y}%)`,offset:i/n})}K[0].offset=0;el.animate(K,{duration:1250,easing:'linear'})};
  $$('[data-rc]',box).forEach(b=>b.onclick=()=>go(b.dataset.rc));go(TILL[0])};

/* ---------- what large investors hold: every stock takes the share of the wall it has of the portfolio ---------- */
const wall=(V,W,H)=>{const T=V.reduce((a,b)=>a+b,0),O=[];let x=0,y=0,w=W,h=H,i=0;const A=V.map(v=>v/T*W*H);
 while(i<A.length){const side=Math.min(w,h);let row=[A[i]],best=1e9,j=i+1;const bad=R=>{const s=R.reduce((a,b)=>a+b,0);return Math.max(...R.map(v=>Math.max(side*side*v/(s*s),s*s/(side*side*v))))};best=bad(row);while(j<A.length){const n=bad([...row,A[j]]);if(n>best)break;row.push(A[j++]);best=n}
  const s=row.reduce((a,b)=>a+b,0),t=s/side;let o=0;for(const v of row){const l=v/t;O.push(w>=h?[x,y+o,t,l]:[x+o,y,l,t]);o+=l}if(w>=h){x+=t;w-=t}else{y+=t;h-=t}i=j}return O};
const proper=n=>n.toLowerCase().replace(/\b(inc|corp|co|ltd|plc|new|del|cl [a-c]|com|class [a-c])\b\.?/g,'').replace(/\s+/g,' ').trim().replace(/(^|[\s\-&.])\w/g,c=>c.toUpperCase());
const wallet=()=>fetch(`${S.BASE}investors.json?v=${encodeURIComponent(typeof UPDATED!=='undefined'?UPDATED:'')}`).then(r=>r.ok?r.json():Promise.reject()).then(D=>{const e=$('#hw');if(!e)return;const F=D.i;let at=0,open=false;
 e.innerHTML=`<div class="wrap"><div class="hmh"><h2 id="hwh"></h2><a class="btn" href="#investors">${L('לכל המשקיעים','All investors')}</a></div><div class="hmnv"><button type="button" class="hmar" data-mv="-1" aria-label="${L('הקודמים','Previous firms')}">${ic(L('next','prev'),20)}</button><div class="hmw-b" role="group" aria-label="${L('משקיע','Investor')}">${F.map((f,i)=>`<button type="button" data-i="${i}">${S.logo('F-'+f.cik,f.firm)}${esc(f.firm.replace(/ \(.*\)$/,''))}</button>`).join('')}</div><button type="button" class="hmar" data-mv="1" aria-label="${L('הבאים','Next firms')}">${ic(L('prev','next'),20)}</button></div><div class="hml" id="wl"></div><div class="hmo"><button type="button" class="btn" id="wm" aria-controls="wg"></button><a href="#investors" id="wf"></a></div><ol class="hmg" id="wg" hidden></ol><p class="src" id="hws"></p><div id="hc"></div></div>`;
 /* the whole portfolio, under the wall */
 const list=()=>{const f=F[at],g=$('#wg'),b=$('#wm');g.hidden=!open;b.setAttribute('aria-expanded',open);b.textContent=open?L('פחות','Show less'):L(`עוד · כל ${f.n} ההשקעות`,`More · all ${f.n} investments`);$('#wf').href='#investors-'+f.cik;$('#wf').textContent=L('מה נקנה ונמכר ברבעון','What was bought and sold in the quarter');
  g.innerHTML=open?f.h.map(h=>{const s=S.co(h[1]),n=s?s.n:S.held.name(h),k=S.held.kind(h[5]),r=`${S.logo(S.held.key(h),n)}<span><b translate="no">${esc(n)}</b><small>${s?B(h[1]):''}${k?`${s?' · ':''}${k}`:''}</small></span><em>${pc(h[2]/f.v)}</em>`;return `<li>${s?`<a href="#${h[1]}">${r}</a>`:`<div>${r}</div>`}</li>`}).join(''):''};
 /* the block of the smaller holdings: a logo for each, as large as fits, and under them the way to the full list */
 const more=(q,x,y,w,h,W,H)=>{const iw=w-30,ih=h-72;let s=88;while(s>18&&Math.floor((iw+6)/(s+6))*Math.floor((ih+6)/(s+6))<q.D.length)s--;
  return `<div class="hmt hmz" style="left:${x}%;top:${y}%;width:${w/W*100}%;height:${h/H*100}%;--s:${s}px"><div>${q.D.map(o=>{const c=S.co(o.t),n=c?c.n:S.held.name([o.n,o.t]),l=S.logo(S.held.key([o.n,o.t]),n);return c?`<a href="#${c.t}" title="${esc(n)}" aria-label="${esc(n)}">${l}</a>`:`<b title="${esc(n)}">${l}</b>`}).join('')}</div><button type="button" class="hmz-b"><b>${(q.sh*100).toFixed(q.sh<.1?1:0)}%</b><i>${L(`עוד ${q.rest}`,`${q.rest} more`)}</i></button></div>`};
 const draw=move=>{const f=F[at],m=new Map;for(const h of f.h){const k=(h[1]||h[0]).replace(/^GOOG$/,'GOOGL')+(h[5]||''),o=m.get(k)||{t:h[1].replace(/^GOOG$/,'GOOGL'),n:h[0],v:0,x:h[5]};o.v+=h[2];m.set(k,o)}const b=$('#wl'),W=b.clientWidth,H=b.clientHeight,all=[...m.values()].sort((p,q)=>q.v-p.v),tot=+f.v,T=all.slice(0,W>700?12:8).filter(q=>q.v/tot>.004),R=all.slice(T.length);
  /* the smaller holdings share one block, wide enough for the logo of each of them. Only when they are many is it drawn larger than their part */
  if(R.length){const v=R.reduce((a,c)=>a+c.v,0),D=R.filter((q,i)=>R.findIndex(x=>x.t?x.t===q.t:x.n===q.n)===i);T.push({rest:R.length,D,sh:v/tot,v:Math.max(v,Math.min(tot*.75,(D.length*1900+11000)/(W*H)*tot))})}
  $$('[data-i]',e).forEach(q=>q.setAttribute('aria-pressed',+q.dataset.i===at));
  $('#hwh').innerHTML=L(`כך נראים ${usd(tot)} של <span translate="no">${esc(f.firm)}</span>`,`This is what ${usd(tot)} looks like at <span translate="no">${esc(f.firm)}</span>`);
  $('#hws').innerHTML=L(`${esc(f.who)}. החזקות במניות שנסחרות בארה"ב ב־${dt(f.q)}, לפי דיווח ל־SEC מ־${dt(f.d)}. מאז ייתכן שהן השתנו.`,`${esc(f.who)}. Holdings in US-listed stocks on ${dt(f.q)}, as filed with the SEC on ${dt(f.d)}. They may have changed since.`)+(f.o?' '+S.ownNote(f).replace(/<\/?p[^>]*>/g,''):'');
  b.innerHTML=wall(T.map(q=>q.v),W,H).map(([x,y,w,h],i)=>{const q=T[i],s=q.t&&S.co(q.t),p=s&&S.nw.PH.co[q.t],sh=q.v/tot,big=Math.min(w/7,h/3.2,54),zz=clamp(big,13,54),sm=w<92||h<58,
   /* the logo above the text, a smaller one above it, one beside it, or the logo alone: whatever fits without touching */
   lay=sm?(w>=44&&h>=78?'':w>=112&&h>=34?'row':'only'):h>=60+zz+34?'':h>=40+zz+34?'sml':h>=34&&w>=112?'row':'only';if(p)S.nw.seen(p);
   if(q.rest)return more(q,x/W*100,y/H*100,w,h,W,H);const tag=s?'a':'div',lab=esc(s?s.n:proper(q.n));
   return `<${tag} ${s?`href="#${s.t}"`:''} class="hmt${p?' hmpic':''} ${lay}" title="${lab} ${(sh*100).toFixed(1)}%" data-k="${Math.min(3,Math.floor(sh*20))}" style="left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${h/H*100}%;--z:${clamp(big,13,54).toFixed(1)}px">${p?shot(p,Math.round(w)+'px'):''}${S.logo(S.held.key([q.n,q.t]),s?s.n:proper(q.n))}<span class="${w<92||h<58?'sm':''}"><b>${(sh*100).toFixed(sh<.1?1:0)}%</b><i translate="no">${lab}${q.x?` (${S.held.kind(q.x)||esc(q.x)})`:''}</i></span></${tag}>`}).join('');credit();
  const M=$('.hmz-b',b);if(M)M.onclick=()=>{open=true;list();$('#wg').focus({preventScroll:true});$('#wg').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})};list();
  if(move&&!calm())$$('.hmt',b).forEach((q,i)=>q.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:420,delay:i*22,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))};
 $$('[data-i]',e).forEach(q=>q.onclick=()=>{at=+q.dataset.i;draw(1);const k=q.getBoundingClientRect(),v=bar.getBoundingClientRect(),d=k.left<v.left+40?k.left-v.left-40:k.right>v.right-40?k.right-v.right+40:0;/* the row stays where it is; it moves only when the chosen firm is partly cut off */if(k.left<v.left||k.right>v.right)slide(bar.scrollLeft+d)});
 /* the row of firms stays within the page. An arrow brings the first firm that is cut off to the near edge, so none is skipped, and rests at the end; scrollLeft counts from the right, below zero, in a page read from right to left */
 const bar=$('.hmw-b',e),ars=$$('.hmar',e),rtl=document.dir==='rtl',slide=x=>bar.scrollTo({left:x,behavior:calm()?'auto':'smooth'}),ends=()=>{const x=Math.abs(bar.scrollLeft),m=bar.scrollWidth-bar.clientWidth;ars[0].disabled=x<4;ars[1].disabled=x>m-4;bar.classList.toggle('more0',x>=4);bar.classList.toggle('more1',x<=m-4);bar.parentElement.classList.toggle('fits',m<4)};
 ars.forEach(a=>a.onclick=()=>{const right=(a.dataset.mv==='1')!==rtl,q=bar.getBoundingClientRect(),B=$$('button',bar).map(b=>b.getBoundingClientRect()),C=B.filter(b=>right?b.right>q.right+1:b.left<q.left-1).sort((m,n)=>right?m.left-n.left:n.left-m.left)[0];if(C)slide(bar.scrollLeft+(right?Math.max(60,C.left-q.left-40):Math.min(-60,C.right-q.right+40)))});bar.addEventListener('scroll',ends,{passive:true});new ResizeObserver(ends).observe(bar);ends();$('#wg').tabIndex=-1;$('#wm').onclick=()=>{open=!open;list();if(!open)$('#wl').scrollIntoView({block:'nearest'})};draw();
 let w0=innerWidth;const ro=()=>{if(!e.isConnected)return removeEventListener('resize',ro);if(innerWidth!==w0){w0=innerWidth;draw()}};addEventListener('resize',ro)}).catch(()=>$('#hw')?.remove());

/* ---------- a map of this page at its side: every part by name, with arrows to the previous and the next one ---------- */
const guide=()=>{const nav=$('#hmi'),ul=$('ul',nav),[up,menu,down]=$$(':scope>button',nav),uni=$('#uni'),still=()=>calm()?'auto':'smooth';let cur=-1,end=-1,raf=0,on=true;
 const P=[[L('חיפוש חברה','Find a company'),'#uni'],[L('מה בכותרות','In the headlines'),'#hn'],[L('לאן הולך הכסף','Where the money goes'),'#rc'],[L('בתוך התיקים הגדולים','Inside famous portfolios'),'#hw'],[L('דוחות ישר למייל','Reports by email'),'.pmb']].filter(p=>$(p[1]));
 const el=p=>{const e=$(p[1]);return e?.offsetHeight?e:null},go=i=>{const p=P[i];if(!p)return;close();if(!i)scrollTo({top:0,behavior:still()});else{const e=el(p);if(e)scrollTo({top:Math.ceil(e.getBoundingClientRect().top+scrollY-$('.top').offsetHeight),behavior:still()})}};
 const close=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded',false)};
 ul.innerHTML=P.map((p,i)=>`<li><button type="button" data-p="${i}"><span>${p[0]}</span><i></i></button></li>`).join('');
 const B$=$$('[data-p]',ul),mark=()=>{raf=0;if(!on)return;
  P.forEach((p,i)=>B$[i].parentElement.hidden=!el(p));   /* a part that did not load, or is hidden for this visitor, is left out */
  const last=P.findLastIndex(el);let n=0;P.forEach((p,i)=>{const e=i&&el(p);if(e&&e.getBoundingClientRect().top<innerHeight*.5)n=i});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)n=last;if(n===cur&&last===end)return;cur=n;end=last;B$.forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));up.disabled=n===0;down.disabled=n===last};
 const step=d=>{let i=cur+d;while(P[i]&&!el(P[i]))i+=d;go(i)},sc=()=>{raf||=requestAnimationFrame(mark)},out=e=>{if(!nav.contains(e.target))close()},key=e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();menu.focus()}};
 B$.forEach((b,i)=>b.onclick=()=>go(i));up.onclick=()=>step(-1);down.onclick=()=>step(1);menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
 addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);document.addEventListener('pointerdown',out);nav.addEventListener('keydown',key);mark();
 return()=>{on=false;removeEventListener('scroll',sc);removeEventListener('resize',sc);document.removeEventListener('pointerdown',out)}};

/* ---------- the page ---------- */
const arrow=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
ext.start=()=>{const mine=store.get('rec',[]).map(by).filter(Boolean).slice(0,5),Q=STOPS();
 S.frame('home',`<div class="tape" id="tape" role="region" dir="ltr" translate="no"></div><section class="uni" id="uni"><div class="uni-s"><canvas id="sky" role="img" tabindex="0" aria-label="${L('כל החברות באתר על כדור, לפי הכנסות. מקשי החצים מסובבים אותו. אותם נתונים נמצאים בסורק המניות.','Every company on the site on a globe, sized by revenue. The arrow keys turn it. The same figures are in the screener.')}"></canvas><div class="uni-m" id="um" aria-hidden="true"></div><div class="sky-tip" id="skt" hidden></div>
<div class="uni-c sky"><h1>${L(`${COUNT} <br class="w">חברות.<br>חיפוש אחד.`,`${COUNT} <br class="w">companies.<br>One search.`)}</h1><div class="find big" role="search">${ic('search',22)}<input id="q" autocomplete="off" spellcheck="false" aria-label="${L('חיפוש סימול או חברה','Search a ticker or company')}" placeholder="${L('סימול או שם חברה','Ticker or company name')}"><div class="hits" id="hits" hidden></div></div><div class="sky-a"><a class="btn main" href="#finder">${L('מצא מניות ששווה לבדוק','Find stocks worth a look')}</a>${mine.length?`<span class="rec">${mine.map(s=>`<a href="#${s.t}" title="${esc(s.n)}">${B(s.t)}</a>`).join('')}</span>`:`<a class="btn" href="#screener">${L('סורק מניות','Screener')}</a>`}</div></div>
${Q.slice(1).map((q,i)=>`<div class="uni-c"><h2>${q[1]}</h2><p>${q[2]}</p>${i===2?`<a class="btn main" href="#screener">${L('פתח בסורק','Open the screener')}</a>`:''}</div>`).join('')}
<div class="uni-n"><span>${L('מיין לפי','Sort by')}</span><div role="group" aria-label="${L('סידור העיגולים','Arrange the circles')}">${Q.map((q,i)=>`<button type="button" aria-pressed="${!i}">${q[0]}</button>`).join('')}</div><p><b>${L('גרור כדי לסובב.','Drag to turn.')}</b> ${L(`גודל לפי הכנסות, ${TWO('כתום','טורקיז')} הוא הפסד.`,`Size is revenue, ${TWO('orange','teal')} is a loss.`)}</p></div></div></section>
<section class="hmn" id="hn"></section>
<section class="hmr" id="rc"><div class="wrap"><div class="hmr-t"><h2 id="rch">${L('לאן הולכים $100 של מכירות?','Where does $100 of sales go?')}</h2><div class="hmr-b" role="group" aria-label="${L('חברה','Company')}">${TILL.map(t=>`<button type="button" data-rc="${t}">${nm(by(t))}</button>`).join('')}</div><a class="hmr-l" id="rcl" href="#${TILL[0]}"></a></div><div class="hmr-p"><i class="hms" aria-hidden="true"></i><div class="hmr-o"></div></div></div></section>
<section class="hmw" id="hw"></section>${ext.home?.()||''}
<nav id="hmi" aria-label="${L('חלקי דף הבית','Parts of this page')}"><button type="button" aria-label="${L('לחלק הקודם','Previous part')}">${arrow('m6 15 6-6 6 6')}</button><button type="button" class="hmi-m" aria-expanded="false" aria-label="${L('כל חלקי דף הבית','All parts of this page')}">${arrow('M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01')}</button><ul></ul><button type="button" aria-label="${L('לחלק הבא','Next part')}">${arrow('m6 9 6 6 6-6')}</button></nav>`);
 const U=universe($('#uni'),$('#sky'),$('#skt'),marks($('#um')));const off=LOOK.home($('#uni')),quit=guide();press();till();wallet();return{find:U.find,stop:()=>{U.stop();off();quit()}}};
})();
