import json,gzip,re,os,sys,datetime as D
from collections import defaultdict,Counter
HERE=os.path.dirname(os.path.abspath(__file__)); CACHE=os.environ.get('SEC_CACHE','.')
SNAP=os.environ.get('SNAP') or D.datetime.now(D.timezone.utc).date().isoformat()
ago=lambda n:(D.date.fromisoformat(SNAP)-D.timedelta(n)).isoformat()
SINCE=ago(90)
P=lambda s:D.date.fromisoformat(s)
def days(a,b): return (P(b)-P(a)).days+1
REV=['Revenues','RevenueFromContractWithCustomerExcludingAssessedTax','RevenuesNetOfInterestExpense','RevenueFromContractWithCustomerIncludingAssessedTax','SalesRevenueNet','RegulatedAndUnregulatedOperatingRevenue','OperatingLeaseLeaseIncome']
NI=['NetIncomeLoss','ProfitLoss','NetIncomeLossAvailableToCommonStockholdersBasic']
OP=['OperatingIncomeLoss']
CFO=['NetCashProvidedByUsedInOperatingActivities','NetCashProvidedByUsedInOperatingActivitiesContinuingOperations']
CX=['PaymentsToAcquirePropertyPlantAndEquipment','PaymentsToAcquireProductiveAssets','PaymentsToAcquireOtherPropertyPlantAndEquipment','PaymentsForCapitalImprovements','PaymentsToAcquirePropertyPlantAndEquipmentAndIntangibleAssets']
DIV=['PaymentsOfDividends','PaymentsOfDividendsCommonStock','PaymentsOfOrdinaryDividends']
BB=['PaymentsForRepurchaseOfCommonStock','PaymentsForRepurchaseOfEquity']
SH=['WeightedAverageNumberOfDilutedSharesOutstanding','WeightedAverageNumberOfShareOutstandingBasicAndDiluted','WeightedAverageNumberOfSharesOutstandingBasic','WeightedAverageNumberOfSharesOutstandingBasicAndDiluted','WeightedAverageLimitedPartnershipUnitsOutstandingDiluted','WeightedAverageLimitedPartnershipUnitsOutstanding']
EPS=['EarningsPerShareDiluted','EarningsPerShareBasicAndDiluted','EarningsPerShareBasic']
RAT=[1.5,2,3,4,5,6,7,8,10,12,15,16,20,25,30,40,50,60,80,100]
def raw(g,tag,unit): return [f for f in g.get(tag,{}).get('units',{}).get(unit,[]) if f.get('val') is not None and f.get('form','').split('/')[0] in('10-K','10-Q','10-KT','8-K','10-QT')]
def flow(fs):  # (start,end)->latest filed
    m={}
    for f in fs:
        if 'start' not in f: continue
        k=(f['start'],f['end'])
        if k not in m or f['filed']>=m[k][1]: m[k]=(f['val'],f['filed'])
    return {k:v[0] for k,v in m.items()}
def inst(g,tag):
    m={}
    for f in raw(g,tag,'USD'):
        if 'start' in f: continue
        if f['end'] not in m or f['filed']>=m[f['end']][1]: m[f['end']]=(f['val'],f['filed'])
    return {k:v[0] for k,v in m.items()}
class Series:
    def __init__(s,maps): s.maps=[m for m in maps if m]
    def annual(s,e):
        for m in s.maps:
            for (a,b),v in m.items():
                if b==e and 350<=days(a,b)<=380: return v
    def span(s,a,b):
        for m in s.maps:
            if (a,b) in m: return m[(a,b)]
            for (x,y),v in m.items():
                if y==b and abs((P(x)-P(a)).days)<=4: return v
    def quarter(s,e):
        for m in s.maps:
            for (a,b),v in m.items():
                if b==e and 75<=days(a,b)<=120 and not any(y==e and w==v and days(x,y)>340 for (x,y),w in m.items()): return v
            # derive from cumulative spans that share a start
            L=[(a,days(a,b),v) for (a,b),v in m.items() if b==e and 150<=days(a,b)<=380]
            for a,n,v in sorted(L,key=lambda x:x[1]):
                for (x,y),w in m.items():
                    if abs((P(x)-P(a)).days)<=4 and y<e and 75<=(P(e)-P(y)).days<=120: return v-w
def rescale(g):
    # some filers tag share counts in thousands or millions; use reported EPS to find the scale
    ni=flow(raw(g,'NetIncomeLoss','USD')); ep={}
    for x in EPS:
        for k,v in flow(raw(g,x,'USD/shares')).items(): ep.setdefault(k,v)
    ref=sorted(ni[k]/ep[k] for k in ni if k in ep and abs(ep[k])>=.05 and ni[k]/ep[k]>0)
    if not ref: return
    m=ref[len(ref)//2]
    for tag in SH:
        for f in raw(g,tag,'shares'):
            if f['val']>0 and f['val']<m/200:
                for c in(1e3,1e6):
                    if .1<f['val']*c/m<10: f['val']*=c; break
def splits(g):
    ev=defaultdict(list)
    for tag in SH:
        by=defaultdict(list)
        for f in raw(g,tag,'shares'):
            if 'start' in f: by[(f['start'],f['end'])].append((f['filed'],f['val']))
        for k,l in by.items():
            l.sort()
            for (d0,v0),(d1,v1) in zip(l,l[1:]):
                if v0>0 and v1>0:
                    r=v1/v0
                    for q in RAT:
                        for c in(q,1/q):
                            if abs(r/c-1)<.02: ev[c].append((d0,d1))
    out=[]
    for c,l in ev.items():
        l=sorted(set(l),key=lambda x:x[1])
        while l:
            hi=l[0][1]; grp=[x for x in l if x[0]<hi]; lo=max(x[0] for x in grp); out.append((lo,hi,c)); l=[x for x in l if x not in grp]
    return out
def shares(g):
    sp=splits(g); maps=[]
    for tag in SH:
        m={}
        for f in raw(g,tag,'shares'):
            if 'start' not in f or f['val']<=0: continue
            v=f['val']
            for lo,hi,c in sp:
                if f['filed']<hi: v*=c
            k=(f['start'],f['end'])
            if k not in m or f['filed']>=m[k][1]: m[k]=(v,f['filed'])
        maps.append({k:v[0] for k,v in m.items()})
    return Series(maps),sp
def sector(sic,name):
    s=int(sic or 0)
    if s==3674 or s==3559 and re.search('ASML|LAM|APPLIED MAT|KLA|ONTO|AMTECH|ACM RES|AXCELIS',name.upper()): return 'semi'
    if s in(4841,4833,4832,4813,4812,4822,4899,2711,2721,2731,2741,7310,7311,7812,7819,7822,7841,7900,4830,7330): return 'comm'
    if 7370<=s<=7379 or 3570<=s<=3579 or 3660<=s<=3672 or 3677<=s<=3679 or s in(3661,3663,3669,5045,5065,3825,3823,3829,3827,3812 if False else 3825): return 'tech'
    if 2833<=s<=2836 or 3841<=s<=3851 or 8000<=s<=8099 or s in(5122,5047,6324,8731,3826,5912,8071,8734): return 'health' if s!=5912 else 'consumer'
    if s==6798 or 6500<=s<=6553: return 'real'
    if 6000<=s<=6799: return 'finance'
    if 1300<=s<=1399 or s in(2911,2990,5171,5172,1220,1221,4922,6792) or 4900<=s<=4949 or s in(4610,4991): return 'energy'
    if 1000<=s<=1099 or 1400<=s<=1499 or 2400<=s<=2499 or 2600<=s<=2670 or 2800<=s<=2829 or 2850<=s<=2899 or 3200<=s<=3399 or 3050<=s<=3089 and s not in(3021,): return 'materials'
    if 100<=s<=999 or 2000<=s<=2399 or 2500<=s<=2599 or 2840<=s<=2844 or 3000<=s<=3021 or 3100<=s<=3199 or 3630<=s<=3652 or 3711==s or s in(3714,3716,3751,3790) or 3900<=s<=3999 or 5000<=s<=5099 and s in(5010,5013,5030,5090,5094) or 5110<=s<=5199 or 5200<=s<=5999 or 7000<=s<=7299 or 7500<=s<=7599 or 7800<=s<=7999 or s in(8200,4400,2510,3140) or s==3860: return 'consumer'
    return 'industry'
KEEP={'CVS':'health','MELI':'consumer','FSLR':'energy','NXT':'energy','TYGO':'energy','ENPH':'energy','SEDG':'energy','RUN':'energy','ARRY':'energy','SHLS':'energy','TMO':'health','DHR':'health','KMB':'consumer','GLW':'tech','A':'health','WAT':'health','MTD':'health','IQV':'health','CRL':'health','FISV':'tech','SPGI':'finance','DASH':'consumer','BKR':'energy','SLB':'energy','HAL':'energy','MMM':'industry','BRK-B':'finance','NVDA':'semi','AVGO':'semi','AMD':'semi','INTC':'semi','QCOM':'semi','MU':'semi','AAPL':'tech','MSFT':'tech','GOOGL':'tech','META':'tech','ORCL':'tech','CRM':'tech','NFLX':'comm','AMZN':'consumer','TSLA':'consumer','MA':'finance','V':'finance','UNH':'health','LLY':'health','VRT':'industry','CAT':'industry','CVX':'energy','DIS':'comm','IBM':'tech','ACN':'tech','PYPL':'finance','AMAT':'semi','LRCX':'semi','KLAC':'semi','TMUS':'comm','GOOG':'tech','UBER':'tech','ABNB':'consumer','BKNG':'consumer','ADP':'industry'}
names=dict(l.split('|') for l in open(os.path.join(HERE,'orig_list.txt'),encoding='utf8').read().split('\n'))
olddb={}
for l in open(os.path.join(HERE,'first25.txt'),encoding='utf8'):
    t,n=l.rstrip('\n').split('|'); olddb[t]=n; names[t]=n
UP={'IBM','USA','US','UPS','AT&T','II','III','IV','REIT','LLC','LP','NV','PLC','AG','SA','CVS','ADT','AES','PPL','DTE','CMS','CSX','EQT','PNC','KKR','TJX','NRG','ITT','MSC','SEI','CDW','HP','HCA','DXC','RLI','CNO','TTM','ESCO','AMC','GE','NCR','VF','PG&E','BWX','FMC','CF','CH','EMCOR','LKQ','MGM','NVR','UDR','UGI','WEC','AGCO','AECOM','WESCO','BJS','ABM','CBIZ','CSG','SPX','TD','JM','H&R','S&P'}
def pretty(n):
    n=re.sub(r'\s*/[A-Z]{2,3}/?\s*$','',n).strip(); n=re.sub(r'\\.*$','',n)
    n=re.sub(r'[ /]+$','',n); n=re.sub(r'[, ]+(CORP|INC|CO|LTD|CORPORATION|COMPANY|LLC|LP)\.?$','',n)
    if n.upper()==n: n=' '.join(w if w.strip('.,') in UP else '-'.join(x.capitalize() for x in w.split('-')) for w in n.split())
    n=re.sub(r'\b(Of|And|The|For|In)\b',lambda m:m.group(0).lower() if m.start() else m.group(0),n)
    n=re.sub(r"[, ]+(Inc|Corp|Corporation|Incorporated|Co|Company|Ltd|Limited|PLC|Plc|plc|LLC|L\.?P\.?|N\.?V\.?|S\.?A\.?|Holdings?|Group)\.?,?$",lambda m:m.group(0) if m.group(1) in('Holdings','Holding','Group') else '',n.strip(' .,'))
    n=re.sub(r"[, ]+(Inc|Corp|Corporation|Co|Ltd)\.?$",'',n).strip(' ,&'); return n.replace('|',' ')
fm=lambda v,d=1e6:'' if v is None else ('%d'%round(v/d) if abs(v/d)>=1000 else ('%.4g'%(v/d) if v else '0'))
def build(k):
    sub=json.load(gzip.open(f'{CACHE}/sub/{k}.gz')); 
    try: F=json.load(gzip.open(f'{CACHE}/facts/{k}.gz'))['facts']
    except FileNotFoundError: return None,'not listed'
    if k in PRED: # successor registrant: earlier periods were filed under the predecessor's CIK
        for tag,d in json.load(gzip.open(f'{CACHE}/facts/{PRED[k]}.gz'))['facts']['us-gaap'].items():
            for u,l in d['units'].items(): x=F['us-gaap'].setdefault(tag,{'units':{}})['units']; x[u]=l+x.get(u,[])
    g=F.get('us-gaap')
    if not g: return None,'no us-gaap'
    tk=[t for t,e in zip(sub['tickers'],sub['exchanges']) if e in('NYSE','Nasdaq','CBOE','NYSE American','TXSE','NYSE Arca')]
    tk=[x for x in tk if not re.search(r'-P[A-Z]?$',x)]
    if not tk or set(tk)&{'CTGG','CHSCL','SNUS-PH'}: return None,'not listed'
    t=next((x for x in tk if x in olddb),None) or next((x for x in tk if x in names),None) or tk[0]
    r=sub['filings']['recent']; rep=None
    fe={x['end'] for x in raw(g,'NetIncomeLoss','USD')+raw(g,'ProfitLoss','USD')+raw(g,'Assets','USD')}
    for i,f in enumerate(r['form']):
        if f in('10-K','10-Q') and r['reportDate'][i] in fe: rep=(f,r['filingDate'][i],r['accessionNumber'][i].replace('-',''),r['primaryDocument'][i]); break
    if not rep: return None,'no report'
    f4=sum(1 for f,d in zip(r['form'],r['filingDate']) if f=='4' and d>=SINCE); k8=sum(1 for f,d in zip(r['form'],r['filingDate']) if f=='8-K' and d>=SINCE)
    M=lambda tags:Series([flow(raw(g,x,'USD')) for x in tags])
    rm={x:flow(raw(g,x,'USD')) for x in REV}; rm={x:m for x,m in rm.items() if m}
    sic=int(sub.get('sic') or 0); bank=6000<=sic<=6199 and t not in('MA','V','PYPL')
    if bank:
        a=flow(raw(g,'InterestIncomeExpenseNet','USD')); b=flow(raw(g,'NoninterestIncome','USD')); c={k:a[k]+b[k] for k in a if k in b}
        if c and max(k[1] for k in c)>=ago(301): rm={'Revenues':c}
        elif 'RevenuesNetOfInterestExpense' in rm: rm={'RevenuesNetOfInterestExpense':rm['RevenuesNetOfInterestExpense']}
        else: rm={x:m for x,m in rm.items() if x=='Revenues'}
    elif 6200<=sic<=6799 and sic not in(6411,6531) and t not in KEEP and not ({'Revenues','RevenuesNetOfInterestExpense'}&set(rm)): return None,'partial revenue tag'
    if not rm: return None,'no revenue'
    ann=sorted({b for m in rm.values() for (a,b) in m if 350<=days(a,b)<=380})
    if not ann or ann[-1]<ago(574): return None,'stale annual'
    fy=ann[-1]
    val={x:Series([m]).annual(fy) for x,m in rm.items()}; val={x:v for x,v in val.items() if v}
    if not val: return None,'no revenue'
    mx=max(val.values()); cands=sorted((x for x in val if val[x]>=.99*mx or x=='Revenues'),key=lambda x:(-round(val[x]/mx,2),REV.index(x)))
    why=None
    for prim in cands:
        res,w=rest(k,sub,F,g,t,sic,rep,f4,k8,rm,ann,fy,prim)
        if res: return res,None
        why=why or w
    return None,why
def rest(k,sub,F,g,t,sic,rep,f4,k8,rm,ann,fy,prim):
    M=lambda tags:Series([flow(raw(g,x,'USD')) for x in tags])
    R=Series([rm[prim]]+[rm[x] for x in REV if x in rm and x!=prim])
    yr=[]
    for e in reversed(ann):
        if not yr or 340<=(P(yr[-1])-P(e)).days<=390: yr.append(e)
        if len(yr)==5: break
    yr=yr[::-1]
    N,O,C,X=M(NI),M(OP),M(CFO),M(CX); (g.get('_r') or rescale(g)); g['_r']={'units':{}}; S,sp=shares(g)
    rev=[R.annual(e) for e in yr]; ni=[N.annual(e) for e in yr]; op=[O.annual(e) for e in yr]
    fcf=[(lambda c,x:None if c is None or x is None else c-x)(C.annual(e),X.annual(e)) for e in yr]; sh=[S.annual(e) for e in yr]
    while rev and not (rev[0] and rev[0]>0): 
        for l in(yr,rev,ni,op,fcf,sh): l.pop(0)
    if len(yr)<2 or any(not v or v<=0 for v in rev): return None,'short history'
    qs=sorted({b for x in NI for (a,b) in flow(raw(g,x,'USD')) if 75<=days(a,b)<=380}|{b for m in rm.values() for (a,b) in m if 75<=days(a,b)<=380})
    last=qs[-1]
    if last<ago(301) or last>SNAP: return None,'stale quarter'
    q=[(e,R.quarter(e),N.quarter(e)) for e in qs if e>=ago(878)]; q=[x for x in q if x[1] is not None and x[1]>0][-8:]
    if len(q)<5 or q[-1][0]!=last: return None,'quarters missing'
    def ttm(s):
        a=s.annual(last)
        if a is not None: return a
        base=s.annual(fy)
        if base is None or last<=fy: return None
        st=(P(fy)+D.timedelta(1)).isoformat(); cur=s.span(st,last)
        pst=(P(yr[-2])+D.timedelta(1)).isoformat(); prior=None
        for off in range(-8,9):
            e=(P(last)-D.timedelta(364+off)).isoformat(); prior=s.span(pst,e)
            if prior is not None: break
        return None if cur is None or prior is None else base+cur-prior
    T=[ttm(s) for s in(R,N,O,C,X,M(DIV),M(BB))]
    if T[0] is None and len(q)>=4 and (P(q[-1][0])-P(q[-4][0])).days<290: T[0]=sum(x[1] for x in q[-4:])
    if T[1] is None and len(q)>=4 and (P(q[-1][0])-P(q[-4][0])).days<290 and all(x[2] is not None for x in q[-4:]): T[1]=sum(x[2] for x in q[-4:])
    if T[0] is None or T[1] is None or T[0]<=0: return None,'no TTM'
    s4=sum(x[1] for x in q[-4:]) if (P(q[-1][0])-P(q[-4][0])).days<290 else None
    if s4 and abs(s4/T[0]-1)>.06: return None,'quarters disagree with TTM'
    shr=S.quarter(last) if last!=fy else None
    if shr is None:
        shr=next((v for m in S.maps for (a,b),v in m.items() if b==last and 75<=days(a,b)<=120),None) or S.annual(last)
    if last==fy or not shr: shr=shr if shr and shr>0 else S.annual(fy)
    # a derived (year minus nine months) share count is meaningless
    dq=[v for m in S.maps for (a,b),v in m.items() if b==last and 75<=days(a,b)<=120]; shr=dq[0] if dq else (S.annual(last) or None)
    dl=sorted(F.get('dei',{}).get('EntityCommonStockSharesOutstanding',{}).get('units',{}).get('shares',[]),key=lambda x:(x['end'],x['filed'])); dei=dl[-1]['val'] if dl and dl[-1]['end']>=ago(301) else None
    if not shr: shr=dei
    noshr=not shr
    if noshr and any(f['val']==0 for x in SH for f in raw(g,x,'shares')): return None,'no common stock'
    if noshr: sh=[None]*len(sh)
    if shr and sh[-1] and not .4<shr/sh[-1]<2.6:
        shr=None; sh=[None]*len(sh)
    for a,b in zip(sh,sh[1:]):
        if a and b and not .2<b/a<6: sh=[None]*(len(sh)-1)+[sh[-1]]; break
    ep=Series([flow(raw(g,x,'USD/shares')) for x in EPS]); e=ep.annual(fy)
    if e is not None and sh[-1] and ni[-1] and abs(e)>.2:
        adj=1
        for lo,hi,c in sp:
            fl=max(f['filed'] for x in EPS for f in raw(g,x,'USD/shares') if f['end']==fy)
            if fl<hi: adj*=c
        rt=(ni[-1]/sh[-1])/(e/adj)
        if not .6<rt<1.7 and not (dei and shr and .75<shr/dei<1.35 and abs(ni[-1]-e/adj*sh[-1])<.03*rev[-1]):
            if Series([flow(raw(g,'NetIncomeLoss','USD'))]).annual(fy) is not None: return None,'EPS mismatch'
            shr=None; sh=[None]*len(sh)
    if max(T[0],rev[-1])<1e7: return None,'under $10M revenue'
    if T[1]>T[0] or (T[2] is not None and T[2]>T[0]): return None,'profit above revenue'
    if any(a and b and not 1/8<b/a<8 for a,b in zip(rev,rev[1:])): return None,'revenue break'
    if any(x[1]>.75*T[0] for x in q[-4:]): return None,'quarter break'
    if t.startswith('BRK'): t='BRK-B'; shr=None; sh=[None]*len(sh)
    st0=(P(yr[-2])+D.timedelta(1)).isoformat()
    for (a,b),v in rm[prim].items():
        if abs((P(a)-P(st0)).days)<=4 and 250<=days(a,b)<=300 and v>rev[-1]*1.01: return None,'year below nine months'
    qe=[x[0] for x in q]
    if fy in qe and qe.index(fy)>=3:
        i=qe.index(fy)
        if (P(fy)-P(qe[i-3])).days<290 and not .93<sum(x[1] for x in q[i-3:i+1])/rev[-1]<1.07: return None,'year disagrees with quarters'
    if shr and (shr>3e10 or dei and not .6<shr/dei<1.6): shr=None; sh=[None]*len(sh)
    def last_i(tags,fresh=last):
        for x in tags:
            m=inst(g,x)
            if fresh in m: return m[fresh]
    cash=last_i(['CashAndCashEquivalentsAtCarryingValue','CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents','Cash','CashAndDueFromBanks'])
    sti=last_i(['ShortTermInvestments','MarketableSecuritiesCurrent','AvailableForSaleSecuritiesDebtSecuritiesCurrent','DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent','OtherShortTermInvestments'])
    tot=last_i(['DebtLongtermAndShorttermCombinedAmount']); nc=last_i(['LongTermDebtNoncurrent','LongTermDebtAndCapitalLeaseObligations','LongTermNotesAndLoans','LongTermNotesPayable']); cu=last_i(['DebtCurrent']); 
    if cu is None:
        a=last_i(['LongTermDebtCurrent','LongTermDebtAndCapitalLeaseObligationsCurrent','NotesPayableCurrent']); b=last_i(['ShortTermBorrowings','CommercialPaper','OtherShortTermBorrowings']); cu=None if a is None and b is None else (a or 0)+(b or 0)
    lt=last_i(['LongTermDebt']); stb=last_i(['ShortTermBorrowings','CommercialPaper']) or 0
    debt=tot if tot is not None else (nc+(cu or 0) if nc is not None else (lt+stb if lt is not None else None))
    eq=last_i(['StockholdersEquity','StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest'])
    sec=KEEP.get(t) or sector(sub.get('sic'),sub['name'])
    if sec=='finance' and int(sub.get('sic') or 0) in range(6000,6200): debt=None
    nm=names.get(t) or pretty(sub['name'])
    J=lambda l,d=1e6:','.join(fm(v,d) for v in l); ym=lambda e,n:((P(e)-D.timedelta(5)) if P(e).day<=5 and n else P(e)).isoformat()
    T[3]=T[3]; 
    line='|'.join([t,nm,str(k),sec,last,','.join(e[:7] for e in yr),J(rev),J(ni),J(op),J(fcf),J(sh),J(T),','.join(e[2:7] for e,_,_ in q),J([x[1] for x in q]),J([x[2] for x in q]),fm(shr),J([cash,sti,debt,eq]),','.join(rep),str(f4),str(k8),str(sub.get('sic') or '')])
    return (T[0],line),None
PRED={2115436:34088}
def safe(k):
    try: return build(k)
    except Exception as e: return None,'error '+type(e).__name__+str(e)[:40]
