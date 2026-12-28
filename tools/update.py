"""Refresh alphalens/data.js from SEC EDGAR. Standard library only.

Every run asks the SEC for each company's filing list. A company's figures are rebuilt only when a new
10-K/10-Q shows up; filing counts are refreshed for all. If a rebuild fails, the last good figures stay.
  python3 tools/update.py            regular run
  python3 tools/update.py --discover also look for newly listed companies
  --limit N                          test on the first N companies, writes nothing
"""
import argparse,datetime as D,gzip,http.client,json,os,re,sys,tempfile,threading,time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','alphalens'); STATE=os.path.join(HERE,'state.json')
CACHE=tempfile.mkdtemp(prefix='sec-'); os.environ['SEC_CACHE']=CACHE
for d in('sub','facts'): os.mkdir(os.path.join(CACHE,d))
sys.path.insert(0,HERE); import extract as X,detail as T
# The SEC asks automated clients to identify themselves; set SEC_USER_AGENT to "name contact@example.com".
UA=os.environ.get('SEC_USER_AGENT') or 'public-filings-client/1.0'
lock=threading.Lock(); nxt=[0.0]; loc=threading.local(); blocked=threading.Event()
def get(path,host='data.sec.gov'):
    for a in range(5):
        if blocked.is_set(): return None
        with lock: w=max(0,nxt[0]-time.time()); nxt[0]=max(time.time(),nxt[0])+.125   # 8 a second; the SEC allows 10
        time.sleep(w)
        try:
            if not hasattr(loc,'c'): loc.c={}
            c=loc.c.get(host) or loc.c.setdefault(host,http.client.HTTPSConnection(host,timeout=25))
            c.request('GET',path,headers={'User-Agent':UA,'Accept-Encoding':'gzip'}); r=c.getresponse(); b=r.read()
            if r.status==200: return gzip.decompress(b) if r.getheader('Content-Encoding')=='gzip' else b
            if r.status==404: return None
            if r.status in(403,429):
                if host=='data.sec.gov': blocked.set()   # the archive needs a contact in SEC_USER_AGENT; without one only the annual-report text is skipped
                print('SEC refused:',r.status,path); return None
        except Exception:
            getattr(loc,'c',{}).pop(host,None)
        time.sleep(1+a)
    return None
def save(kind,k,b):
    with gzip.open(f'{CACHE}/{kind}/{k}.gz','wb',1) as f: f.write(b)
def newest(sub):
    r=sub['filings']['recent']
    return next((a.replace('-','') for f,a in zip(r['form'],r['accessionNumber']) if f in('10-K','10-Q')),'')
def discover(known):
    y=D.date.fromisoformat(X.SNAP).year; new=set()
    for t in('Revenues','RevenueFromContractWithCustomerExcludingAssessedTax','RevenueFromContractWithCustomerIncludingAssessedTax','RegulatedAndUnregulatedOperatingRevenue','OperatingLeaseLeaseIncome','InterestIncomeExpenseNet','RevenuesNetOfInterestExpense'):
        for p,m in[(f'CY{y-1}',1e7)]+[(f'CY{a}Q{q}',2.5e6) for a in(y-1,y) for q in(1,2,3,4)]:
            b=get(f'/api/xbrl/frames/us-gaap/{t}/USD/{p}.json')
            if b: new|={str(x['cik']) for x in json.loads(b)['data'] if x['val']>=m}
    return new-known
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--discover',action='store_true'); ap.add_argument('--limit',type=int); ap.add_argument('--no-detail',action='store_true'); o=ap.parse_args()
    st=json.load(open(STATE)); C=st['companies']; before=sum(1 for c in C.values() if c.get('line')); n=Counter(); changed=[]
    # new listings are looked for once a day, on the first run after 20 hours: scheduled runs do not start at fixed times
    now0=time.time()
    if not o.limit and now0-st.get('discovered',0)>72000: o.discover=True
    if o.discover:
        st['discovered']=int(now0)
        for k in discover(set(C)): C[k]={'acc':'','line':None}; n['discovered']+=1
    # companies with no listed shares or no US-format reports are only looked at again on the daily run
    ks=[k for k,c in C.items() if o.discover or c.get('why') not in('not listed','no report','no us-gaap')]
    if o.limit: ks=ks[:o.limit]
    feed=[]; cal=[]; since=X.ago(14)
    def one(k):
        c=C[k]; b=get(f'/submissions/CIK{int(k):010d}.json')
        if b is None: return k,'unread'
        sub=json.loads(b); acc=newest(sub)
        if not sub.get('tickers') and c['line']: c['line']=None; return k,'delisted'
        if c['line']:
            t=c['line'].split('|')[0]; r=sub['filings']['recent']
            feed.extend([t,f,d,a.replace('-',''),doc,it] for f,d,a,doc,it in zip(r['form'],r['filingDate'],r['accessionNumber'],r['primaryDocument'],r['items']) if d>=since and f in('8-K','10-Q','10-K'))
            if e:=T.next_report(sub): cal.append([t,*e])
        if acc==c['acc']:
            if c['line']:
                if not o.no_detail and (old:=T.load(t)): T.write(t,T.light(sub,old))
                r=sub['filings']['recent']; cnt=lambda t:str(sum(f==t and d>=X.SINCE for f,d in zip(r['form'],r['filingDate'])))
                p=c['line'].split('|'); p[18],p[19]=cnt('4'),cnt('8-K'); c['line']='|'.join(p)
            return k,'same'
        save('sub',k,b)
        for i in{int(k),X.PRED.get(int(k),int(k))}:
            f=get(f'/api/xbrl/companyfacts/CIK{i:010d}.json')
            if f: save('facts',i,f)
        return k,'new'
    with ThreadPoolExecutor(12) as ex: res=list(ex.map(one,ks))
    for k,w in res:
        n[w]+=1
        if w!='new': continue
        c=C[k]; r,why=X.safe(int(k)); acc=newest(json.load(gzip.open(f'{CACHE}/sub/{k}.gz')))
        if r:
            line=r[1]; got=line.split('|')[17].split(',')[2]
            if line!=c['line']: changed.append(line.split('|')[0])
            c['line']=line; c.pop('why',None)
            if not o.no_detail and not o.limit:
                try:
                    sub=json.load(gzip.open(f'{CACHE}/sub/{k}.gz')); facts=json.load(gzip.open(f'{CACHE}/facts/{k}.gz')); t=line.split('|')[0]
                    if int(k) in X.PRED: facts=T.merge(facts,json.load(gzip.open(f'{CACHE}/facts/{X.PRED[int(k)]}.gz')))
                    T.write(t,T.make(k,line,sub,facts,get,T.load(t)))
                except Exception as e: print('detail',line.split('|')[0],type(e).__name__,str(e)[:60])
            if got==acc: c['acc']=acc
            else: n['waiting for figures']+=1      # filed, but its data is not in the API yet: look again next run
        else:
            c['why']=why; n['rejected']+=1
            c['tries']=c.get('tries',0)+1
            if c['tries']>=48 or not c['line']: c['acc']=acc; c.pop('tries',None)
    # one row per ticker, largest first
    rows={}
    for c in C.values():
        if c.get('line'):
            p=c['line'].split('|')
            if p[4]<X.ago(460): continue       # no usable report for well over a year
            if p[0] not in rows or rows[p[0]].split('|')[4]<p[4]: rows[p[0]]=c['line']
    L=sorted(rows.values(),key=lambda l:-float(l.split('|')[11].split(',')[0]))
    print(dict(n),'| companies:',before,'->',len(L),'| updated:',' '.join(changed[:60]))
    if blocked.is_set() or n['unread']>len(ks)*.05: sys.exit('Too many companies could not be read; keeping the previous data.')
    if not o.limit and len(L)<before*.95: sys.exit('The company count dropped sharply; keeping the previous data.')
    if any('`' in l or '\\' in l or '${' in l or l.count('|')!=20 for l in L): sys.exit('Malformed row; keeping the previous data.')
    if o.limit: return
    now=D.datetime.now(D.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    head=('// Source: SEC EDGAR XBRL company facts and submissions APIs (data.sec.gov). US$ millions, shares in millions. Written by tools/update.py.\n'
     '// Fields: ticker|name|CIK|sector|data as of|fiscal year ends|revenue|net income|operating income|free cash flow|diluted shares (split-adjusted)\n'
     '//   |TTM: revenue,net income,operating income,operating cash flow,capex,dividends,buybacks\n'
     '//   |quarter ends|quarterly revenue|quarterly net income|latest diluted shares|cash,short-term investments,debt,equity\n'
     '//   |latest report: form,filed,accession,document|Form 4 filings, 90 days|8-K filings, 90 days|SIC code\n'
     f"const SNAPSHOT = '{X.SNAP}', UPDATED = '{now}', AUTO_UPDATE = {'true' if os.environ.get('AUTO_UPDATE')=='1' else 'false'};\n")
    def put(p,t):
        with open(p+'.tmp','w',encoding='utf8') as f: f.write(t)
        os.replace(p+'.tmp',p)
    put(os.path.join(SITE,'data.js'),head+'const RAW = `\n'+'\n'.join(L)+'\n`;\n')
    put(os.path.join(SITE,'meta.json'),json.dumps({'updated':now,'companies':len(L)}))
    have={l.split('|')[0] for l in L}; feed=sorted((x for x in feed if x[0] in have),key=lambda x:(x[2],x[3]),reverse=True)
    put(os.path.join(SITE,'feed.json'),json.dumps({'u':now[:10],'f':feed[:2500],'c':sorted((x for x in cal if x[0] in have),key=lambda x:x[1])},separators=(',',':')))
    st['updated']=now; put(STATE,json.dumps(st,ensure_ascii=False,indent=0))
    if os.environ.get('GITHUB_OUTPUT'): open(os.environ['GITHUB_OUTPUT'],'a').write(f"changed={len(changed)}\n")
if __name__=='__main__': main()
