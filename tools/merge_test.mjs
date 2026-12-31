// Checks alphalens/js/merge.js: node tools/merge_test.mjs
import '../alphalens/js/merge.js';
import assert from 'node:assert/strict';
const M=globalThis.SS_MERGE,copy=x=>JSON.parse(JSON.stringify(x));let n=0;const is=(name,a,b)=>{assert.deepEqual(a,b,name);n++};
const buy={t:'AAPL',k:'b',n:10,c:150,d:'2026-01-02',f:0},sell={t:'AAPL',k:'s',n:2,c:200,d:'2026-05-02',f:0};
is('a guest list and an account list both stay',M({wl:[{n:'Chips',r:'',t:['NVDA']}]},{wl:[{n:'Food',r:'',t:['KO']}]}).wl.map(l=>l.n),['Chips','Food']);
is('lists of the same name join, without doubles',M({wl:[{n:'Chips',r:'2',t:['NVDA','AMD']}]},{wl:[{n:' chips ',r:'',t:['AMD','MU']}]}).wl,[{n:'Chips',r:'2',t:['NVDA','AMD','MU']}]);
is('a new account takes everything',M({},{wl:[{n:'A',t:['KO']}],pf:[buy],pr:{x:'some'}}),{wl:[{n:'A',t:['KO']}],pf:[buy],pr:{x:'some'}});
is('nothing on the device: the account is untouched',M({wl:[{n:'A',t:['KO']}],vw:'t'},{}),{wl:[{n:'A',t:['KO']}],vw:'t'});
is('an empty list in the account does not hide the guest list',M({wl:[]},{wl:[{n:'A',t:['KO']}]}).wl.length,1);
is('an empty list on the device does not empty the account',M({wl:[{n:'A',t:['KO']}]},{wl:[]}).wl.length,1);
is('the same purchase is kept once',M({pf:[buy,sell]},{pf:[buy]}).pf,[buy,sell]);
is('two equal purchases stay two',M({pf:[buy]},{pf:[buy,buy]}).pf,[buy,buy]);
is('different purchases are all kept',M({pf:[buy]},{pf:[sell]}).pf,[buy,sell]);
is('alerts',M({ar:[{t:'KO',m:'px',d:1,v:70}]},{ar:[{t:'KO',m:'px',d:1,v:70},{t:'V',m:'nm',d:1,v:50}]}).ar.length,2);
is('lessons',M({ln:[1,2]},{ln:[2,3]}).ln,[1,2,3]);
is('a finished book stays finished',M({bk:{3:[9,1,100]}},{bk:{3:[2,0,200],5:[1,0,50]}}).bk,{3:[2,1,200],5:[1,0,50]});
is('the newer price',M({px:{KO:{p:60,d:'2026-01-01'}}},{px:{KO:{p:70,d:'2026-02-01'},V:{p:300,d:'2026-01-01'}}}).px,{KO:{p:70,d:'2026-02-01'},V:{p:300,d:'2026-01-01'}});
is('two theses are both kept',M({th_KO:{x:'Strong brand.',p:[{m:'nm',d:1,v:20}]}},{th_KO:{x:'Sugar taxes.',p:[{m:'nm',d:1,v:20},{m:'gy',d:1,v:3}]}}).th_KO,{x:'Strong brand.\n\nSugar taxes.',p:[{m:'nm',d:1,v:20},{m:'gy',d:1,v:3}]});
is('the same thesis is kept once',M({th_KO:{x:'Strong brand.',p:[]}},{th_KO:{x:'Strong brand.',p:[]}}).th_KO.x,'Strong brand.');
is('answers of the account win',M({pr:{x:'pro'}},{pr:{x:'some'}}).pr,{x:'pro'});
is('finder results: once for the same answers, the newer one',M({fs:[{a:[1,2],d:'2026-01-01',t:[]}]},{fs:[{a:[1,2],d:'2026-03-01',t:[]},{a:[0,0],d:'2026-02-01',t:[]}]}).fs.map(x=>x.d),['2026-03-01','2026-02-01']);
const a={wl:[{n:'A',t:['KO']}],pf:[buy],th_KO:{x:'One',p:[]},ln:[1],bk:{1:[1,0,1]},px:{KO:{p:1,d:'a'}},fs:[{a:[1],d:'2026-01-01'}]},b={wl:[{n:'B',t:['V']}],pf:[sell],th_KO:{x:'Two',p:[]},ln:[2],bk:{2:[1,0,1]}},ca=copy(a),cb=copy(b),once=M(a,b);
is('the inputs are not changed',[a,b],[ca,cb]);is('doing it twice changes nothing more',M(copy(once),copy(b)),once);is('merging with itself changes nothing',M(copy(a),copy(a)),a);
for(const bad of[null,undefined,5,'x',[],{wl:null,pf:'x',bk:[],th_KO:null,px:5}]){M(bad,copy(b));M(copy(a),bad)}n++;is('broken data on the device never harms the account',M(copy(a),{wl:'x',pf:5,bk:7,ln:'q'}).wl,a.wl);
/* many random pairs: nothing that either side had may be missing */
const pickS=(L,k)=>L.filter(()=>Math.random()<k),T=['KO','V','AAPL','MU','JPM','COST'];for(let i=0;i<4000;i++){const side=()=>({wl:pickS(['A','B','C'],.6).map(n=>({n,r:'',t:pickS(T,.5)})),pf:pickS(T,.5).map(t=>({t,k:'b',n:1+(Math.random()*3|0),c:10,d:'2026-01-01'})),ln:pickS([1,2,3,4,5],.5)}),x=side(),y=side(),z=M(x,y);
 for(const s of[x,y]){for(const l of s.wl)for(const t of l.t)assert(z.wl.find(q=>q.n===l.n).t.includes(t));for(const p of s.pf)assert(z.pf.some(q=>JSON.stringify(q)===JSON.stringify(p)));for(const l of s.ln)assert(z.ln.includes(l))}assert.equal(new Set(z.wl.map(l=>l.n)).size,z.wl.length)}n++;
console.log(n,'checks passed');
