"""What the stock finder needs to know about each company over the years. Reads alphalens/d/*.json and tools/flows.json, writes alphalens/finder.json. No requests.

Every value covers several years, up to ten, so one quarter never decides. A value that cannot be worked out stays empty; nothing is filled in.
The scores themselves are worked out in the visitor's browser (js/finder.js), because they depend on the answers.
"""
import json,os,statistics as st
HERE=os.path.dirname(os.path.abspath(__file__)); A=os.path.join(HERE,'..','alphalens')
KEYS=['n','om','nm','fm','roe','roic','gm','g5','e5','g1','g0','debt','eqa','ret','dv','inv','rd','acq','aqg','shg','up','vol','mv','cp','cv','pos','dd','s20','n20','rec','tn','cov']
med=lambda x:st.median(x) if x else None
def cagr(a,b,n): return (b/a)**(1/n)-1 if a and b and a>0 and b>0 and n>0 else None
def cal(e): y,m=int(e[:4]),int(e[5:7]); return str(y if m>=6 else y-1)        # the calendar year a fiscal year mostly falls in
def one(a,fl,fin,bal=''):
    e=a['e']; N=len(e); G=lambda k:(a.get(k) or [None]*N)[-10:]; e=e[-10:]; n=len(e)
    rev,op,ni,cfo,cx,div,bb,sh,eq,debt,cash,li,gp=(G(k) for k in('rev','op','ni','cfo','cx','div','bb','sh','eq','debt','cash','li','gp'))
    r=lambda num:[x/y for x,y in zip(num,rev) if x is not None and y and y>0]
    fcf=[c-(x or 0) if c is not None and (x is not None or fin) else None for c,x in zip(cfo,cx)]; F=lambda k:[fl.get(k,{}).get(cal(x)) for x in e]; acq,rd=F('acq'),F('rd')
    gr=[(y/x-1) for x,y in zip(rev,rev[1:]) if x and y is not None and x>0]; five=lambda x:x[-5:]; S=lambda x:sum(v for v in five(x) if v is not None)
    o=dict.fromkeys(KEYS); o['n']=N; o['om']=med(five(r(op))); o['nm']=med(five(r(ni))); o['fm']=med(five(r(fcf))); o['gm']=med(five(r(gp)))
    E=[max(-1,min(1,x/y)) for x,y in zip(five(ni),five(eq)) if x is not None and y and y>0]; o['roe']=med(E) if len(E)>=3 else None
    cap=[(p*.79,q+(d or 0)-(c or 0)) for p,q,d,c in zip(five(op),five(eq),five(debt),five(cash)) if p is not None and q is not None]; o['roic']=med([max(-.5,min(1,p/c)) if c>0 else 1. for p,c in cap if c>0 or p>0])
    k=min(5,n-1)
    if k>=2: o['g5']=cagr(rev[-1-k],rev[-1],k); base=op if op[-1] is not None and op[-1-k] is not None else ni; o['e5']=cagr(base[-1-k],base[-1],k) if base[-1-k] and base[-1-k]>0 and base[-1] and base[-1]>0 else (-1. if base[-1] is not None and base[-1]<=0 else None)
    if gr: o['g1']=gr[-1]
    if len(gr)>=3: o['g0']=sum(gr[-4:-1])/len(gr[-4:-1])
    f3=[x for x in fcf[-3:] if x is not None]
    # cash, short-term investments, debt and equity of the latest report; without a reported debt the measure stays empty
    c0,c1,d0=[float(x) if x else None for x in (bal.split(',')+['']*3)[:3]]
    if not fin and d0 is not None and c0 is not None and f3:
        net=d0-c0-(c1 or 0); m=sum(f3)/len(f3); o['debt']=0. if net<=0 else (min(99.,net/m) if m>0 else 99.)
    if eq[-1] is not None and li[-1]: o['eqa']=eq[-1]/(eq[-1]+li[-1])
    C=S(cfo)
    if C>0:
        if a.get('div') or a.get('bb'): o['ret']=min(3.,(S(div)+S(bb))/C)
        if any(x is not None for x in five(acq)): o['acq']=min(5.,max(0,S(acq))/C)
    o['dv']=sum(bool(x) for x in five(div)); R=S(rev)
    if R>0:
        if any(x is not None for x in five(cx)+five(rd)): o['inv']=(S(cx)+S(rd))/R
        if any(x is not None for x in five(rd)): o['rd']=S(rd)/R
    if o['acq'] is not None and k>=2 and rev[-1] and rev[-1-k] and rev[-1]>rev[-1-k]: o['aqg']=min(20.,max(0,S(acq))/(rev[-1]-rev[-1-k]))      # dollars spent on buying companies for each dollar of added yearly revenue
    if k>=2 and sh[-1] and sh[-1-k]: o['shg']=cagr(sh[-1-k],sh[-1],k)
    if gr: o['up']=sum(x>0 for x in gr)/len(gr); o['dd']=min(gr)
    if len(gr)>=4: o['vol']=st.pstdev([max(-1,min(2,x)) for x in gr])
    m=r(op) if len(r(op))>=4 else r(ni)
    if len(m)>=4: o['mv']=st.pstdev([max(-2,min(2,x)) for x in m])
    c=[x for x in (cfo if fin else fcf) if x is not None]
    if c: o['cp']=sum(x>0 for x in c)/len(c)
    if len(r(fcf))>=4: o['cv']=st.pstdev([max(-2,min(2,x)) for x in r(fcf)])
    p=[x for x in ni if x is not None]
    if p: o['pos']=sum(x>0 for x in p)/len(p)
    for i in range(1,n):                      # the year of the 2020 slowdown
        if cal(e[i])=='2020' and rev[i] is not None and rev[i-1]: o['s20']=rev[i]/rev[i-1]-1; o['n20']=None if ni[i] is None else int(ni[i]>0)
    if len(gr)>=3:                            # years until revenue passed its level from before the sharpest fall
        i=min(range(1,n),key=lambda i:rev[i]/rev[i-1] if rev[i] is not None and rev[i-1] else 9); b=rev[i-1]
        o['rec']=0 if not b or rev[i]>=b else next((j-i+1 for j in range(i,n) if rev[j] is not None and rev[j]>=b),9)
    if len(gr)>=3: weak=min(gr[-3:-1])<0 or any(x is not None and x<0 for x in ni[-3:-1]); o['tn']=int(weak and gr[-1]>.02 and (ni[-1] or 0)>0)
    need=['om' if not fin else 'roe','nm','fm' if not fin else 'eqa','g5','debt' if not fin else 'eqa','ret','up','cp','pos','shg']; o['cov']=sum(o[x] is not None for x in need)/len(need)
    return o
def main():
    rows=[l.split('|') for l in open(os.path.join(A,'data.js'),encoding='utf8').read().split('`')[1].strip().split('\n')]; p=os.path.join(HERE,'flows.json'); fl=json.load(open(p,encoding='utf8'))['c'] if os.path.exists(p) else {}
    out={}
    for r in rows:
        t=r[0]; f=os.path.join(A,'d',(t+'_' if t in('CON','PRN','AUX','NUL') else t)+'.json')
        if not os.path.exists(f): continue
        a=(json.load(open(f,encoding='utf8')).get('t') or {}).get('a')
        if not a or len(a['e'])<2: continue
        o=one(a,fl.get(r[2],{}),r[3]=='finance',next((x for x in r[12:] if x.count(',')==3 and '-' not in x),'')); out[t]=[None if o[k] is None else int(o[k]) if k in('n','dv','n20','rec','tn') else round(o[k],3) for k in KEYS]
    new=json.dumps({'k':KEYS,'c':out},separators=(',',':')); q=os.path.join(A,'finder.json')
    if not os.path.exists(q) or open(q,encoding='utf8').read()!=new: open(q,'w',encoding='utf8',newline='\n').write(new)
    print(len(out),'companies',len(new)//1000,'KB')
if __name__=='__main__': main()
