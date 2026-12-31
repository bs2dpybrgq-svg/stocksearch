// Someone who used the site as a guest signs in: what this device holds and what the account holds become one, and neither replaces the other (js/account.js).
// The same thing saved in both places is kept once. Where the two can not both stand, such as an answer or a display choice, the account's own is kept.
// It reads and returns plain data, so it can be tried without a browser: node tools/merge_test.mjs
(g=>{
const arr=x=>Array.isArray(x)?x:[],obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},J=JSON.stringify,full=x=>x!=null&&(typeof x!=='object'||Object.keys(x).length>0);
const uniq=(...L)=>{const seen=new Set,o=[];for(const x of L.flatMap(arr)){const k=J(x);if(!seen.has(k)){seen.add(k);o.push(x)}}return o};
/* entries that may rightly repeat, such as two equal purchases on one day: as many of each as the side that has more of them */
const most=(a,b)=>{const n=new Map;for(const x of arr(a))n.set(J(x),(n.get(J(x))||0)+1);const o=[...arr(a)],m=new Map;for(const x of arr(b)){const k=J(x),c=(m.get(k)||0)+1;m.set(k,c);if(c>(n.get(k)||0))o.push(x)}return o};
/* one entry for each name, chosen by f when both sides have it */
const each=(a,b,f)=>{const o={...obj(b),...obj(a)};for(const k in obj(a))if(k in obj(b))o[k]=f(a[k],b[k]);return o};
/* lists of the same name become one list */
const lists=(a,b)=>{const o=arr(a).map(l=>({...l,t:[...arr(l.t)]})),nm=l=>String(l.n||'').trim().toLowerCase();for(const l of arr(b)){const x=o.find(y=>nm(y)===nm(l));if(x){x.t=[...new Set([...x.t,...arr(l.t)])];if(!x.r&&l.r)x.r=l.r}else o.push({...l,t:[...arr(l.t)]})}return o};
/* a book or a video: [place, finished, time, ...]. The later visit counts, and finished stays finished */
const place=(a,b)=>{const x=arr(a),y=arr(b),n=[...((y[2]||0)>(x[2]||0)?y:x)];n[1]=x[1]||y[1]?1:0;return n};
/* a thesis is the visitor's own writing: two different texts are both kept, one under the other */
const thesis=(a,b)=>{const x=(obj(a).x||'').trim(),y=(obj(b).x||'').trim();return{...obj(b),...obj(a),x:!y||x.includes(y)?obj(a).x||'':!x||y.includes(x)?obj(b).x:`${x}\n\n${y}`,p:uniq(obj(a).p,obj(b).p)}};
const RULE={wl:lists,pf:most,ar:uniq,ln:uniq,
 rec:(a,b)=>uniq(b,a).slice(0,Math.max(arr(a).length,arr(b).length)),ts:uniq,bs:(a,b)=>uniq(b,a).slice(0,300),
 px:(a,b)=>each(a,b,(x,y)=>(y?.d||'')>(x?.d||'')?y:x),bk:(a,b)=>each(a,b,place),vd:(a,b)=>each(a,b,place),np:(a,b)=>each(a,b,x=>x),
 dy:(a,b)=>({...((obj(b).d||'')>(obj(a).d||'')?{...obj(a),...obj(b)}:{...obj(b),...obj(a)}),...(full(obj(a).k)||full(obj(b).k)?{k:uniq(obj(a).k,obj(b).k)}:{})}),
 fs:(a,b)=>{const m=new Map;for(const x of[...arr(a),...arr(b)]){const k=J([x.a,x.sm||0]),y=m.get(k);if(!y||(x.d||'')>(y.d||''))m.set(k,x)}return[...m.values()].sort((x,y)=>(y.d||'').localeCompare(x.d||''))}};
/* cloud: what the account holds. mine: what was saved on this device without an account */
g.SS_MERGE=(cloud,mine)=>{const a=obj(cloud),b=obj(mine),o={...b,...a};for(const k in b){if(!(k in a)||!full(a[k])){o[k]=b[k];continue}if(!full(b[k]))continue;const f=RULE[k]||(k.startsWith('th_')?thesis:k.startsWith('as_')?(x,y)=>({...obj(y),...obj(x)}):null);if(f)o[k]=f(a[k],b[k])}return o};
})(typeof window==='undefined'?globalThis:window);
