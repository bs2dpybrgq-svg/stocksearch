"""Companies held by the well-known investors that the main data cannot hold: foreign companies that report once a year, and US companies whose figures do not pass its checks.
Each gets a shorter page from its own reports: yearly revenue and net income in its own currency, and links to the filings. Writes alphalens/more.js. Nothing is filled in: a year without a figure stays empty.
The SEC's data service leaves out the newest annual report of some foreign companies. Their figures are then read from the report itself, which needs a contact in SEC_USER_AGENT.
Runs once a day, or at once when a company is missing. The list is in tools/held.json, and tools/investors.py adds newly held companies through the "need" field of investors.json."""
import datetime as D,gzip,http.client,json,os,re,sys,time,xml.etree.ElementTree as ET
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','alphalens'); OUT=os.path.join(SITE,'more.js'); UA=os.environ.get('SEC_USER_AGENT') or 'public-filings-client/1.0'
sys.path.insert(0,HERE); import extract as X
REV={'us-gaap':['Revenues','RevenueFromContractWithCustomerExcludingAssessedTax','RevenuesNetOfInterestExpense','RevenueFromContractWithCustomerIncludingAssessedTax','SalesRevenueNet','GrossInvestmentIncomeOperating'],'ifrs-full':['Revenue','RevenueFromContractsWithCustomers','RevenueFromSaleOfGoods']}
NI={'us-gaap':['NetIncomeLoss','ProfitLoss','NetIncomeLossAvailableToCommonStockholdersBasic'],'ifrs-full':['ProfitLossAttributableToOwnersOfParent','ProfitLoss']}
def get(q,host='data.sec.gov',js=True):
    for i in range(3):
        time.sleep(.13)
        try:
            c=http.client.HTTPSConnection(host,timeout=40); c.request('GET',q,headers={'User-Agent':UA,'Accept-Encoding':'gzip'}); r=c.getresponse(); b=r.read()
            if r.status==200: b=gzip.decompress(b) if r.getheader('Content-Encoding')=='gzip' else b; return json.loads(b) if js else b
            if r.status==404: return None
        except (OSError,http.client.HTTPException): pass
        time.sleep(2+i*4)
    raise RuntimeError('not read: '+q)
def yearly(g,tags,cur):
    o={}
    for t in tags:
        m={}
        for x in g.get(t,{}).get('units',{}).get(cur,[]):
            if 'start' in x and 350<=X.days(x['start'],x['end'])<=380 and (x['end'] not in m or x['filed']>=m[x['end']][1]): m[x['end']]=(x['val'],x['filed'])
        for e,(v,_) in m.items(): o.setdefault(e,v)
    return o
def figures(facts,today):
    """The accounting rules and currency with the most recent and longest run of full years. Returns [rules, currency, year ends, revenue, net income]."""
    best=None; old=(D.date.fromisoformat(today)-D.timedelta(1000)).isoformat()
    for rules in REV:
        g=(facts or {}).get('facts',{}).get(rules)
        if not g: continue
        for cur in sorted({u for t in REV[rules]+NI[rules] for u in g.get(t,{}).get('units',{}) if re.fullmatch('[A-Z]{3}',u)}):
            R,N=yearly(g,REV[rules],cur),yearly(g,NI[rules],cur); E=sorted({*R,*N})[-6:]
            if not E or E[-1]<old: continue
            k=(E[-1],2*len(R)+len(N))       # the newest year first: a company that changed its accounting rules keeps old figures under the old ones
            if not best or k>best[0]: best=(k,rules,cur,E,R,N)
    if not best: return None
    _,rules,cur,E,R,N=best; num=lambda v:None if v is None else float('%.5g'%(v/1e6))
    return [rules,cur,E,[num(R.get(e)) for e in E],[num(N.get(e)) for e in E]]
def part(facts,today):
    """For a company without a full year: the latest and longest part of a year it has reported. Returns [start, end, currency, revenue, net income, revenue in the same part of the year before]."""
    best=None; old=(D.date.fromisoformat(today)-D.timedelta(400)).isoformat(); num=lambda v:None if v is None else float('%.5g'%(v/1e6))
    for rules in REV:
        g=(facts or {}).get('facts',{}).get(rules)
        if not g: continue
        for cur in sorted({u for t in REV[rules]+NI[rules] for u in g.get(t,{}).get('units',{}) if re.fullmatch('[A-Z]{3}',u)}):
            def spans(tags):
                o={}
                for t in tags:
                    m={}
                    for x in g.get(t,{}).get('units',{}).get(cur,[]):
                        k=(x.get('start'),x['end'])
                        if k[0] and 80<=X.days(*k)<350 and (k not in m or x['filed']>=m[k][1]): m[k]=(x['val'],x['filed'])
                    for k,(v,_) in m.items(): o.setdefault(k,v)
                return o
            R,N=spans(REV[rules]),spans(NI[rules])
            for k in {*R,*N}:
                w=(k[1],X.days(*k),(k in R)+(k in N))
                if k[1]<old or best and w<=best[0]: continue
                before=next((v for (a,b),v in R.items() if 358<=X.days(a,k[0])<=374 and 358<=X.days(b,k[1])<=374),None)
                best=(w,[k[0],k[1],cur,num(R.get(k)),num(N.get(k)),num(before)])
    return best and best[1]
def facts_in(xml,form,filed):
    """Full-year company totals in one report, in the same shape as the SEC's data service. Figures for a part of the company carry a dimension and are left out."""
    ns='{http://www.xbrl.org/2003/instance}'; di='{http://xbrl.org/2006/xbrldi}'; root=ET.fromstring(xml); ctx,unit,o={},{},{}
    for c in root.iter(ns+'context'):
        s,e=c.find(f'.//{ns}startDate'),c.find(f'.//{ns}endDate')
        if s is not None and e is not None and c.find(f'.//{di}explicitMember') is None and c.find(f'.//{di}typedMember') is None: ctx[c.get('id')]=(s.text.strip()[:10],e.text.strip()[:10])
    for u in root.iter(ns+'unit'):
        m=[x.text.strip() for x in u.iter(ns+'measure')]
        if len(m)==1 and m[0].lower().startswith('iso4217:'): unit[u.get('id')]=m[0].split(':')[1].upper()
    for x in root:
        k=re.fullmatch(r'\{https?://(?:[^}]*/)?(us-gaap|ifrs-full)(?:/[^}]*)?\}(\w+)',x.tag)
        if not k or k[2] not in REV[k[1]]+NI[k[1]] or x.get('contextRef') not in ctx or x.get('unitRef') not in unit: continue
        try: v=float(x.text)
        except (TypeError,ValueError): continue
        s,e=ctx[x.get('contextRef')]; o.setdefault(k[1],{}).setdefault(k[2],{'units':{}})['units'].setdefault(unit[x.get('unitRef')],[]).append({'start':s,'end':e,'val':v,'filed':filed,'form':form})
    return o
def newest(cik,facts,y):
    """Adds the figures of the latest annual report when the data service does not have them. y is [form, filed, accession, document]."""
    base=f'/Archives/edgar/data/{int(cik)}/{y[2]}/'; b=get(base+re.sub(r'\.html?$','_htm.xml',y[3]),'www.sec.gov',False)
    if not b:
        i=get(base+'index.json','www.sec.gov') or {}; n=next((x['name'] for x in i.get('directory',{}).get('item',[]) if x['name'].endswith('_htm.xml')),None)
        b=n and get(base+n,'www.sec.gov',False)
    if not b: return facts
    facts=facts or {'facts':{}}
    for rules,T in facts_in(b,y[0],y[1]).items():
        g=facts['facts'].setdefault(rules,{})
        for t,v in T.items():
            for cur,xs in v['units'].items(): g.setdefault(t,{}).setdefault('units',{}).setdefault(cur,[]).extend(xs)
    return facts
def tidy(n): return n if re.search('[a-z]',n) else ' '.join(w if len(w)<4 else w.capitalize() for w in re.sub(r'/.*?/|\s+/\w+$','',n).split())
def company(cik,name,today):
    s=get(f'/submissions/CIK{int(cik):010d}.json')
    if not s: return None
    w=re.sub(r'[^A-Z]','',name.upper())[:5]
    if w and not any(w in re.sub(r'[^A-Z]','',x.upper()) for x in [s['name'],*[f['name'] for f in s.get('formerNames',[])]]) and name not in('SpaceX','TSMC (Taiwan Semiconductor)','JBS','XP','YPF'): print('another company?',cik,name,'|',s['name']); return None
    r=s['filings']['recent']; doc=lambda F:next(([f,r['filingDate'][i],r['accessionNumber'][i].replace('-',''),r['primaryDocument'][i]] for i,f in enumerate(r['form']) if f in F),None)
    has=r.get('isXBRL') or []
    a=(s.get('addresses') or {}).get('business') or {}; facts=get(f'/api/xbrl/companyfacts/CIK{int(cik):010d}.json'); f=figures(facts,today); YR=('10-K','20-F','40-F','10-KT')
    i=next((i for i,x in enumerate(r['form']) if x in YR),None); end=i is not None and r['reportDate'][i]      # the year the latest annual report covers
    if end and os.environ.get('SEC_USER_AGENT') and (not f or X.days(f[2][-1],end)>300):
        try:
            n=figures(newest(cik,facts,doc(YR)),today); print('more: from the report itself',name,'|',f and f[2][-1],'->',n and [n[1],n[2][-2:],n[3][-2:],n[4][-2:]]); f=n or f
        except (RuntimeError,ET.ParseError,ValueError) as e: print('more: report not read',name,type(e).__name__,str(e)[:80])
    q=None
    if not f:
        q=part(facts,today); i=next((i for i,x in enumerate(r['form']) if x in YR+('10-Q','6-K') and i<len(has) and has[i]),None)      # the newest report with figures in it
        if i is not None and os.environ.get('SEC_USER_AGENT') and r['reportDate'][i] and (not q or X.days(q[1],r['reportDate'][i])>20):
            try: q=part(newest(cik,facts,[r['form'][i],r['filingDate'][i],r['accessionNumber'][i].replace('-',''),r['primaryDocument'][i]]),today) or q; print('more: part of a year from the report itself',name,q)
            except (RuntimeError,ET.ParseError,ValueError) as e: print('more: report not read',name,type(e).__name__,str(e)[:80])
    o={'n':name,'c':int(cik),'s':X.sector(s.get('sic'),s['name']) if s.get('sic') else 'finance','w':a.get('country') or a.get('stateOrCountryDescription') or ''}
    if f: o.update(g=f[0],u=f[1],e=f[2],r=f[3],p=f[4])
    if q: o['q']=q
    for k,F in(('y',YR),('l',YR+('10-Q','6-K'))):
        if d:=doc(F): o[k]=d
    return o
HEAD='// Companies held by the investors on the site that have a short page. Money in millions of the currency named in u. Source: SEC EDGAR, from its data service or the report itself. Written by tools/more.py.'      # after a change here every company is read again
def main():
    now=D.datetime.now(D.timezone.utc); today=now.date().isoformat(); held=json.load(open(os.path.join(HERE,'held.json'),encoding='utf8'))['more']
    try: need=json.load(open(os.path.join(SITE,'investors.json'),encoding='utf8')).get('need',{})
    except (OSError,ValueError): need={}
    want={**{t:[c,tidy(n)] for t,(c,n) in need.items()},**held}; at='';old={}
    if os.path.exists(OUT):
        t=open(OUT,encoding='utf8').read(); at=re.search(r"MORE_AT = '([^']*)'",t)[1]; old=json.loads(t[t.index('const MORE = ')+13:t.rindex(';')])
    ours={l.split('|')[0] for l in open(os.path.join(SITE,'data.js'),encoding='utf8').read().split('`')[1].strip().split('\n')}      # a company with full figures needs no short page
    want={t:v for t,v in want.items() if t not in ours}; full=os.path.exists(OUT) and HEAD in t and all(t in old and 'c' in old[t] and 'l' in old[t] for t in want if t!='INDV')
    if full and at[:10]==today: return print('more: up to date')
    out={}; bad=0
    for t,(c,n) in want.items():
        try: x=company(c,n,today)
        except Exception as e: print('more:',t,type(e).__name__,str(e)[:80]); x=old.get(t); bad+=1
        if x: out[t]=x
    print('more:',len(out),'of',len(want),'| not read:',bad,'| with revenue:',sum(any(v for v in x.get('r',[])) for x in out.values()))
    if bad>len(want)*.3 or len(out)<len(want)*.8: sys.exit('Too few companies could be read; keeping the previous file.')
    with open(OUT,'w',encoding='utf8') as f: f.write(f"{HEAD}\n// n name, c CIK, s sector, w where, g accounting rules, u currency, e year ends, r revenue, p net income, y latest annual report, l latest report, q part of a year when there is no full one: start, end, currency, revenue, net income, revenue a year before\nconst MORE_AT = '{today}';\nconst MORE = {{\n"+',\n'.join(json.dumps(t)+':'+json.dumps(x,ensure_ascii=False,separators=(',',':')) for t,x in sorted(out.items()))+'\n};\n')
if __name__=='__main__': main()
