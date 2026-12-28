"""Per-company detail for the company page: full history, revenue breakdown, business text and recent filings.

build(k,facts,sub,line)  -> history from SEC company facts (data.sec.gov)
report(k,sub,get)        -> what the company says it does and how revenue splits, from its latest 10-K (www.sec.gov)
Money in US$ millions, shares in millions. A figure that was not reported is null, never filled in.
"""
import datetime as D,html,json,os,re,xml.etree.ElementTree as ET
import extract as X
HERE=os.path.dirname(os.path.abspath(__file__))
P,days,raw,flow,Series=X.P,X.days,X.raw,X.flow,X.Series
COST=['CostOfRevenue','CostOfGoodsAndServicesSold','CostOfGoodsSold']
FLOWS={'op':X.OP,'ni':X.NI,'cfo':X.CFO,'cx':X.CX,'cfi':['NetCashProvidedByUsedInInvestingActivities','NetCashProvidedByUsedInInvestingActivitiesContinuingOperations'],
 'cff':['NetCashProvidedByUsedInFinancingActivities','NetCashProvidedByUsedInFinancingActivitiesContinuingOperations'],'sbc':['ShareBasedCompensation'],
 'da':['DepreciationDepletionAndAmortization','DepreciationAmortizationAndAccretionNet','DepreciationAndAmortization'],'div':X.DIV,'bb':X.BB}
DPS=['CommonStockDividendsPerShareDeclared','CommonStockDividendsPerShareCashPaid']
def num(v,d=1e6):
    if v is None: return None
    x=round(v/d) if abs(v/d)>=1000 else float('%.4g'%(v/d)); return int(x) if x==int(x) else x
def dps(g,sp):
    maps=[]
    for t in DPS:
        m={}
        for f in raw(g,t,'USD/shares'):
            if 'start' not in f: continue
            v=f['val']
            for lo,hi,c in sp:
                if f['filed']<hi: v/=c
            k=(f['start'],f['end'])
            if k not in m or f['filed']>=m[k][1]: m[k]=(v,f['filed'])
        maps.append({k:v[0] for k,v in m.items()})
    return Series(maps)
def build(k,facts,sub,line):
    F=facts['facts']; g=F.get('us-gaap')
    if not g: return None
    p=line.split('|'); fy=p[5].split(',')[-1]; want=float(p[6].split(',')[-1])*1e6
    rm={x:flow(raw(g,x,'USD')) for x in X.REV}; a=flow(raw(g,'InterestIncomeExpenseNet','USD')); b=flow(raw(g,'NoninterestIncome','USD'))
    rm['bank']={i:a[i]+b[i] for i in a if i in b}; rm={x:m for x,m in rm.items() if m}
    def at_fy(m): return next((v for (s,e),v in m.items() if 350<=days(s,e)<=380 and e[:7]==fy),None)
    hit=[x for x in rm if (v:=at_fy(rm[x])) and abs(v/want-1)<.01]
    if not hit: return None
    main=rm[hit[0]]; ok=[main]
    for x,m in rm.items():                       # older or newer tags continue the series only where they agree with it
        if x==hit[0] or (x=='bank')!=(hit[0]=='bank'): continue
        both=[i for i in m if i in main and main[i]]
        if sum(abs(m[i]/main[i]-1)<.02 for i in both)>=.7*len(both): ok.append(m)
    R=Series(ok); X.rescale(g); S,sp=X.shares(g); no_sh=p[15]==''
    M={n:Series([flow(raw(g,t,'USD')) for t in T]) for n,T in FLOWS.items()}
    GP=Series([flow(raw(g,'GrossProfit','USD'))]); CO=Series([flow(raw(g,t,'USD')) for t in COST]); DP=dps(g,sp)
    ann=sorted({e for m in ok for s,e in m if 350<=days(s,e)<=380}); yr=[]
    for e in reversed(ann):
        if not yr or 340<=(P(yr[-1])-P(e)).days<=390: yr.append(e)
    yr=yr[::-1]
    qs=sorted({e for m in ok for s,e in m if 75<=days(s,e)<=120}|set(yr)); qe=[]
    for e in reversed(qs):
        if not qe or 75<=(P(qe[-1])-P(e)).days<=120: qe.append(e)
        elif (P(qe[-1])-P(e)).days>120: break    # a hole in the reports ends the run
    qe=qe[::-1]
    I={n:[X.inst(g,t) for t in T] for n,T in {'eq':['StockholdersEquity','StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest'],'eqt':['StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest','StockholdersEquity'],'ca':['AssetsCurrent'],'cl':['LiabilitiesCurrent'],'li':['Liabilities'],'as':['Assets'],
      'cash':['CashAndCashEquivalentsAtCarryingValue','CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents','Cash','CashAndDueFromBanks'],
      'tot':['DebtLongtermAndShorttermCombinedAmount'],'nc':['LongTermDebtNoncurrent','LongTermDebtAndCapitalLeaseObligations','LongTermNotesPayable'],'cu':['DebtCurrent'],'lc':['LongTermDebtCurrent','LongTermDebtAndCapitalLeaseObligationsCurrent','NotesPayableCurrent'],'stb':['ShortTermBorrowings','CommercialPaper','OtherShortTermBorrowings'],'lt':['LongTermDebt']}.items()}
    at=lambda n,e:next((m[e] for m in I[n] if e in m),None)
    bank=6000<=int(sub.get('sic') or 0)<=6199 and p[0] not in('MA','V','PYPL')
    def debt(e):
        if bank: return None
        if at('tot',e) is not None: return at('tot',e)
        nc,cu,lt=at('nc',e),at('cu',e),at('lt',e)
        if cu is None and (at('lc',e) is not None or at('stb',e) is not None): cu=(at('lc',e) or 0)+(at('stb',e) or 0)
        return nc+(cu or 0) if nc is not None else lt+(at('stb',e) or 0) if lt is not None else None
    def table(ends,f):
        o={'e':[e[:7] for e in ends]}; rev=[f(R,e) for e in ends]; o['rev']=[num(v) for v in rev]
        gp=[]
        for e,r in zip(ends,rev):
            v=f(GP,e)
            if v is None and r and (c:=f(CO,e)) is not None and 0<c<r*1.5: v=r-c
            gp.append(v if v is None or not r or abs(v)<=r*1.02 else None)
        o['gp']=[num(v) for v in gp]
        for n in FLOWS: o[n]=[num(f(M[n],e)) for e in ends]
        def sh(e):
            if no_sh: return None
            if f is Q: return next((v for m in S.maps for (s,b),v in m.items() if b==e and 75<=days(s,b)<=120),None) or S.annual(e)
            return S.annual(e)
        o['sh']=[num(sh(e)) for e in ends]
        o['dps']=[None if (v:=f(DP,e)) is None or v<0 or v>1e3 else round(v,4) for e in ends]
        for n in('eq','ca','cl','cash'): o[n]=[num(at(n,e)) for e in ends]
        o['li']=[num(v if (v:=at('li',e)) is not None else (at('as',e)-at('eqt',e) if at('as',e) is not None and at('eqt',e) is not None else None)) for e in ends]
        o['debt']=[num(debt(e)) for e in ends]
        return {n:v for n,v in o.items() if n in('e','rev') or any(x is not None for x in v)}
    A=lambda s,e:s.annual(e); Q=lambda s,e:s.quarter(e)
    t={'a':table(yr,A),'q':table(qe,Q)}
    for o in t.values():                         # leading periods without revenue say nothing
        while any(o['rev']) and not o['rev'][0]:
            for n in o: o[n].pop(0)
    return t
KEEP_FORMS=re.compile(r'^(8-K|10-Q|10-K|SC 13[DG]|SCHEDULE 13[DG]|DEF 14A|S-1|424B4)(/A)?$')
def filings(sub,n=25):
    r=sub['filings']['recent']; o=[]
    for f,d,a,doc,it in zip(r['form'],r['filingDate'],r['accessionNumber'],r['primaryDocument'],r['items']):
        if KEEP_FORMS.match(f): o.append([f,d,a.replace('-',''),doc,it])
        if len(o)>=n: break
    return o
def next_report(sub):
    """Expected date of the next 10-Q/10-K: the date of the same report last year plus 52 weeks. An estimate, and labelled so."""
    r=sub['filings']['recent']; L=[(d,f) for f,d in zip(r['form'],r['filingDate']) if f in('10-Q','10-K')]
    if len(L)<4: return None
    d,f=L[3]; e=P(d)+D.timedelta(364)
    return [e.isoformat(),f] if P(L[0][0])<e<P(L[0][0])+D.timedelta(200) else None
# ---------- from the annual report itself ----------
AX={'ProductOrServiceAxis':'p','StatementBusinessSegmentsAxis':'s','StatementGeographicalAxis':'g'}
def words(m):
    m=re.sub(r'(Member|Segment|Segments)+$','',m) or m; m=re.sub(r'([a-z\d])([A-Z])',r'\1 \2',m); m=re.sub(r'([A-Z]+)([A-Z][a-z])',r'\1 \2',m)
    w=m.split(); return ' '.join([w[0]]+[x if x.isupper() else x.lower() for x in w[1:]]) if w else m
CC={'US':'United States','CN':'China','JP':'Japan','GB':'United Kingdom','DE':'Germany','CA':'Canada','TW':'Taiwan','KR':'South Korea','IN':'India','FR':'France','IE':'Ireland','MX':'Mexico','BR':'Brazil','AU':'Australia','NL':'Netherlands','CH':'Switzerland','SG':'Singapore','IL':'Israel','IT':'Italy','ES':'Spain','HK':'Hong Kong'}
def labels(xml):
    ns='{http://www.xbrl.org/2003/linkbase}'; xl='{http://www.w3.org/1999/xlink}'; loc,arc,lab={},{},{}
    for x in ET.fromstring(xml).iter():
        if x.tag==ns+'loc': loc[x.get(xl+'label')]=x.get(xl+'href').split('#')[-1].split('_',1)[-1]
        elif x.tag==ns+'labelArc': arc.setdefault(x.get(xl+'from'),[]).append(x.get(xl+'to'))
        elif x.tag==ns+'label' and x.get(xl+'role','').endswith(('/label','/terseLabel')): lab.setdefault(x.get(xl+'label'),[]).append((x.get(xl+'role').endswith('/label'),x.text or ''))
    o,terse={},{}; clean=lambda x:re.sub(r'\s*\[.*?\]|\s*\((Segment|Member)\)','',x).strip()
    for a,m in loc.items():
        c=sorted(l for to in arc.get(a,[]) for l in lab.get(to,[]))
        if c:
            o[m]=clean(c[-1][1])
            if not c[0][0]: terse[m]=clean(c[0][1])
    # Upwork files two members under each other's names; the short label is the one printed in the report
    swap={m:t for m,t in terse.items() if t!=o[m] and any(n!=m and o[n]==t and terse.get(n)==o[m] for n in terse)}
    return {**o,**swap}
def cover(M,total):
    """The largest set of members that adds up to total revenue, so that subtotals are not counted twice."""
    M=sorted(M.items(),key=lambda x:-x[1])[:18]; best=None
    if len(M)<2: return None
    for mask in range(3,1<<len(M)):
        n=mask.bit_count()
        if n<2 or best and n<=best[0]: continue
        s=sum(v for i,(_,v) in enumerate(M) if mask>>i&1)
        if abs(s/total-1)<.005: best=(n,mask)
    return [M[i] for i in range(len(M)) if best[1]>>i&1] if best else None
def split_revenue(xml,lab):
    ns='{http://www.xbrl.org/2003/instance}'; di='{http://xbrl.org/2006/xbrldi}'; ctx={}; root=ET.fromstring(xml)
    for c in root.iter(ns+'context'):
        s,e=c.find(f'.//{ns}startDate'),c.find(f'.//{ns}endDate')
        if s is None or not 350<=days(s.text.strip()[:10],e.text.strip()[:10])<=380: continue
        dim=[(m.get('dimension').split(':')[-1],m.text.strip()) for m in c.iter(di+'explicitMember')]
        if c.find(f'.//{di}typedMember') is not None: continue
        dim=[x for x in dim if not(x[0]=='ConsolidationItemsAxis' and 'OperatingSegments' in x[1])]
        if len(dim)<=1: ctx[c.get('id')]=(e.text.strip()[:10],dim[0] if dim else None)
    tot,by={},{}
    for f in root:
        t=f.tag.split('}')[-1]
        if t not in X.REV or f.get('contextRef') not in ctx or not (f.text or '').strip(): continue
        e,dm=ctx[f.get('contextRef')]
        try: v=float(f.text)
        except ValueError: continue
        if dm is None: tot.setdefault(e,{})[t]=v
        elif dm[0] in AX and v>0: by.setdefault((e,AX[dm[0]]),{}).setdefault(t,{})[dm[1].split(':')[-1]]=v
    if not tot: return None
    ends=sorted(tot); fy=ends[-1]; out={'e':fy}
    for ax in 'psg':
        best=None
        for t,M in by.get((fy,ax),{}).items():
            for T in set(tot[fy].values()):
                c=cover(M,T) if T>0 else None
                if c and (not best or len(c)>len(best[0])): best=(c,t)
        if best:
            prev=by.get((ends[-2],ax),{}).get(best[1],{}) if len(ends)>1 else {}
            out[ax]=[[m,num(v),num(prev.get(m))] for m,v in best[0]]
    if len(out)<2: return None
    L=lab() or {}
    for ax in 'psg':
        for x in out.get(ax,[]):
            n=L.get(x[0]) or ''; x[0]=CC.get(x[0]) or (n if 1<len(n)<70 else words(x[0]))
    return out
SKIP=re.compile(r'forward-looking|annual report on form|incorporated by reference|refer(s|ences)? to|trademark|table of contents|unless (the context|otherwise)|fiscal year|website|incorporated (in|under)|was (founded|formed|incorporated|organized)|risk factors|private securities|item 1a|available free|exchange act|we use the term|should be read',re.I)
DOES=re.compile(r"\b(is an?|is the|are an?|are the|is one of|are one of|provides?|develops?|designs?|manufactures?|operates?|offers?|sells?|delivers?|engaged in|produces?|markets?|owns?)\b",re.I)
WHO=re.compile(r"\b(customers?|clients|clientele|customer base|end[- ]users)\b[^.;]{0,45}\b(include|includes|are|is|range|consists?|comprised?|represent|span)\b(?! (able|not|also|increasingly|generally|typically required|critical|important|subject|expected|likely))|\b(we|company|corporation|products|services|segment|that|and|which|business|operations)\b[^.;]{0,60}\b(sells?|sold|serves?|markets?|marketed|distributes?|provides?|offers?|leases?)\b[^.;]{0,150}\bto\b[^.;]{0,110}\b(customers|clients|consumers|businesses|enterprises|governments?|agencies|hospitals|physicians|retailers|wholesalers|distributors|patients|individuals|households|manufacturers|OEMs|tenants|guests|merchants|contractors|utilities|members)\b|\b(we|bank|company|segment) (currently |primarily )?serves?\b[^.;]{0,120}\b(customers|clients|consumers|businesses|members|patients|communities|households)\b",re.I)
NOT=re.compile(r"\b(believe|needs of|team members|employees|innovat|depend|risk|strateg|focused|committed|satisfaction|loyalty|goal|mission|culture|feedback|competit|could|may|would|compliance|regulat|laws?|10%|ten percent|support\b|credit|unlock|utiliz|no (single|one|customer)|backlog|warrant)",re.I)
def sents(t): return [s.strip() for s in re.split(r'(?<=[a-z\d)”"][.])\s+(?=[A-Z“"])',t) if s.strip()]
def business(doc,name):
    t=re.sub(r'(?is)<(script|style|ix:header)\b.*?</\1>',' ',doc); t=re.sub(r'(?i)</?(p|div|tr|table|h\d|li|br)\b[^>]*>','\n',t); t=html.unescape(re.sub(r'<[^>]+>','',t)).replace('\xa0',' ')
    t=re.sub(r'[ \t]+',' ',t); best=''
    for m in re.finditer(r'(?im)^\s*(part\s+i\W*)?item\s*1\s*[.:\-–—|]?\s*(and\s+2\W+)?\s*(description of )?(our )?business\b.*$|^\s*business\s*$',t):
        e=re.search(r'(?im)^\s*item\s*(1a|1b|2)\b',t[m.end():]); part=t[m.end():m.end()+(e.start() if e else 60000)]
        if len(part)>len(best): best=part
    if len(best)<1500: return None
    paras=[re.sub(r'\s+',' ',x).strip() for x in best[:90000].split('\n')]; paras=[x for x in paras if len(x)>=90 and re.search(r'[.]["”)]?$',x)]
    first=re.sub(r'\W','',name.split()[0]).lower(); what=[]
    for x in paras[:40]:
        for s in sents(x):
            if 60<=len(s)<=460 and not SKIP.search(s) and DOES.search(s[:220]) and (re.match(r'(We|Our|The Company|Through)\b',s) or first in re.sub(r'\W','',s[:60]).lower()):
                what.append(s)
                if len(what)==2 or sum(map(len,what))>330: break
        if what: break
    who=[]
    for x in paras[:200]:
        for s in sents(x):
            if 50<=len(s)<=360 and WHO.search(s) and not NOT.search(s) and not SKIP.search(s) and s not in what: who.append(s)
        if len(who)>12: break
    who.sort(key=lambda s:-(3*bool(re.search(r'\b(customers?|clients|customer base)\b[^.]{0,45}\b(include|range|consist|compris|are primarily|are (?!able))',s,re.I))+bool(re.search(r'customers|clients',s,re.I))+.5*bool(re.match(r'(We|Our)\b',s))+.4*s.count(',')*(s.count(',')<6)/5))
    return {'w':' '.join(what) or None,'c':who[0] if who else None} if what or who else None
def report(k,sub,get,name):
    r=sub['filings']['recent']
    i=next((i for i,f in enumerate(r['form']) if f in('10-K','10-KT')),None)
    if i is None: return None
    acc=r['accessionNumber'][i].replace('-',''); doc=r['primaryDocument'][i]; base=f'/Archives/edgar/data/{int(k)}/{acc}/'
    o={'acc':acc,'doc':doc,'d':r['filingDate'][i]}
    x=get(base+re.sub(r'\.html?$','_htm.xml',doc))
    if x:
        try:
            if s:=split_revenue(x,lambda:(lambda b:labels(b) if b else {})(get(base+re.sub(r'\.html?$','_lab.xml',doc)))): o['seg']=s
        except ET.ParseError: pass
    h=get(base+doc)
    if h and (b:=business(h.decode('utf8','replace'),name)): o.update(b)
    return o

# ---------- one file per company: alphalens/d/TICKER.json ----------
DIR=os.path.join(HERE,'..','alphalens','d')
# Windows cannot store files called CON, PRN, AUX, NUL, COM1 or LPT1, so those tickers get a trailing _ . company.js has the same rule.
def path(t): return os.path.join(DIR,re.sub(r'^(CON|PRN|AUX|NUL|COM\d|LPT\d)$',r'\1_',t)+'.json')
def load(t):
    try: return json.load(open(path(t),encoding='utf8'))
    except (OSError,ValueError): return None
def write(t,o):
    """Writes only when something other than the read date changed. Returns True if it wrote."""
    old=load(t)
    if old and {**old,'u':0}=={**o,'u':0}: return False
    os.makedirs(DIR,exist_ok=True); tmp=path(t)+'.tmp'
    with open(tmp,'w',encoding='utf8') as f: json.dump(o,f,ensure_ascii=False,separators=(',',':'))
    os.replace(tmp,path(t)); return True
def light(sub,old): return {**old,'f':filings(sub),'n':next_report(sub)}
def make(k,line,sub,facts,get,old=None):
    """Full detail. The annual report is read again only when a newer one was filed; a failed part keeps its last good version."""
    p=line.split('|'); old=old or {}; o={'u':X.SNAP,'t':(build(k,facts,sub,line) if facts else None) or old.get('t'),'b':old.get('b')}
    src=sub
    if int(k) in X.PRED and not any(f in('10-K','10-KT') for f in sub['filings']['recent']['form']): k=X.PRED[int(k)]; b=get(f'/submissions/CIK{k:010d}.json','data.sec.gov'); src=json.loads(b) if b else sub
    r=src['filings']['recent']; acc=next((a.replace('-','') for f,a in zip(r['form'],r['accessionNumber']) if f in('10-K','10-KT')),None)
    if acc and (o['b'] or {}).get('acc')!=acc:
        n=report(k,src,lambda q:get(q,'www.sec.gov'),p[1])
        if n and len(n)>3: n['cik']=int(k); o['b']=n
    return light(sub,o)
def merge(facts,pred):
    for tag,d in pred['facts']['us-gaap'].items():
        for u,l in d['units'].items(): x=facts['facts']['us-gaap'].setdefault(tag,{'units':{}})['units']; x[u]=l+x.get(u,[])
    return facts
def _worker(a):
    """Backfill: each process keeps its own connection and its own share of the SEC's request limit."""
    import gzip,http.client,time
    n,rate,rows=a; con={}; nxt=[time.time()+n/8]; UA=os.environ['SEC_USER_AGENT']; done=0
    def get(q,host='data.sec.gov'):
        for i in range(4):
            w=nxt[0]-time.time(); nxt[0]=max(time.time(),nxt[0])+1/rate
            if w>0: time.sleep(w)
            try:
                c=con.get(host) or con.setdefault(host,http.client.HTTPSConnection(host,timeout=40)); c.request('GET',q,headers={'User-Agent':UA,'Accept-Encoding':'gzip'}); r=c.getresponse(); b=r.read()
                if r.status==200: return gzip.decompress(b) if r.getheader('Content-Encoding')=='gzip' else b
                if r.status==404: return None
                if r.status in(403,429): time.sleep(60)
            except Exception: con.pop(host,None)
            time.sleep(1+i)
    for l in rows:
        p=l.split('|'); k=int(p[2])
        try:
            sub=json.loads(get(f'/submissions/CIK{k:010d}.json')); facts=json.loads(get(f'/api/xbrl/companyfacts/CIK{k:010d}.json'))
            if k in X.PRED: facts=merge(facts,json.loads(get(f'/api/xbrl/companyfacts/CIK{X.PRED[k]:010d}.json')))
            write(p[0],make(k,l,sub,facts,get,load(p[0]))); done+=1
        except Exception as e: print(p[0],type(e).__name__,str(e)[:80],flush=True)
    return done
if __name__=='__main__':                         # python3 tools/detail.py [TICKER ...] : backfill what is missing, or the named companies
    import multiprocessing as mp,sys
    L=[l for l in open(os.path.join(HERE,'..','alphalens','data.js'),encoding='utf8').read().split('`')[1].strip().split('\n')]
    w=set(sys.argv[1:]); L=[l for l in L if (l.split('|')[0] in w if w else not os.path.exists(path(l.split('|')[0])))]
    N=min(6,len(L)) or 1; print(len(L),'companies',flush=True)
    with mp.Pool(N) as pool: print('written',sum(pool.map(_worker,[(i,8.4/N,L[i::N]) for i in range(N)])))
