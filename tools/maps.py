"""Which companies are in each index and which sector they belong to, for the Maps page. Writes alphalens/maps.json.

The members come from Wikipedia (CC BY-SA, credited on the page): S&P 500, Russell 1000, Nasdaq-100 and the Dow Jones Industrial Average. A company outside these lists gets the sector that is most common among the listed companies of its industry (ind.json).
Shares come from the site's own data. A listed company the site has no share count for is read from the SEC, from the first page of its latest report.
Run by hand when an index changes: python3 tools/maps.py. Prices and the change of the day are in px.json (tools/prices.py), which also reads the prices of the listed companies that have no page here (x in maps.json).
"""
import collections,concurrent.futures,datetime,html,json,os,re,sys,time,urllib.parse,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','alphalens'); UA=os.environ.get('SEC_USER_AGENT') or 'public-filings-client/1.0'
GICS=['Information Technology','Communication Services','Consumer Discretionary','Consumer Staples','Financials','Health Care','Industrials','Energy','Utilities','Real Estate','Materials']
# industries that the list in ind.json does not tell apart: their number continues after it. The names are in js/maps.js
MORE={'Interactive Media & Services':'net','Transaction & Payment Processing Services':'pay','Financial Exchanges & Data':'exch','Passenger Ground Transportation':'ride','Industrial Gases':'gas','Construction Machinery & Heavy Transportation Equipment':'mach','Agricultural & Farm Machinery':'mach','Consumer Finance':'card','Systems Software':'soft','Application Software':'soft','Hotels, Resorts & Cruise Lines':'trav'}
SECOND={'GOOG','FOX','NWS','BF-A','HEI-A','LEN-B','LBRDA','FWONA','LLYVA','LBTYA','UHAL-B','CWEN-A','Z','PARAA','UA','ATHS'}   # the second class of a company that is already on the map, and a symbol that is not its company's common stock
# share counts, in millions, that the SEC's data service does not have as one number. Checked on 2026-12-31, for September 30, 2026
SHARES={'V':1870,                 # all classes, as converted to class A
 'BRK-B':2128.4,                  # 1,418,900 class A equivalents, from the company's release; one is 1,500 class B shares
 'ONC':117.3,'ZLAB':112.3}        # the traded unit is 13 and 10 ordinary shares
def get(url):
    r=urllib.request.Request(url,headers={'User-Agent':UA})
    with urllib.request.urlopen(r,timeout=40) as f: return f.read().decode('utf8')
def table(page,least,head):
    """The rows of the first table that is long enough and has this column, as {column: text}."""
    t=json.loads(get('https://en.wikipedia.org/w/api.php?action=parse&prop=text&format=json&formatversion=2&redirects=1&page='+urllib.parse.quote(page)))['parse']['text']
    for x in re.findall(r'<table.*?</table>',t,re.S):
        R=[[html.unescape(re.sub(r'<[^>]+>|\[\w+\]','',c)).strip() for c in re.findall(r'<t[dh].*?</t[dh]>',r,re.S)] for r in re.findall(r'<tr.*?</tr>',x,re.S)]
        if len(R)>least and head in R[0]: return [dict(zip(R[0],r)) for r in R[1:] if len(r)>1]
    sys.exit(f'No table of members on the page {page}; the file stays as it was.')
def shares(cik):
    """The newest share count in the reports, in millions: the first page, or the count behind the earnings per share. Counts that a company gives for each class apart are not in this service."""
    B=[]
    for tag in ('dei/EntityCommonStockSharesOutstanding','us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding','us-gaap/CommonStockSharesOutstanding'):
        try: B.append(max(json.loads(get(f'https://data.sec.gov/api/xbrl/companyconcept/CIK{int(cik):010d}/{tag}.json'))['units']['shares'],key=lambda f:(f['end'],f['filed'])))
        except Exception: pass
        time.sleep(.3)
    B=[f for f in B if (datetime.date.today()-datetime.date.fromisoformat(f['end'])).days<400 and 1e6<f['val']<3e10]     # above 30 billion shares the report used thousands where it should not have
    return round(max(B,key=lambda f:f['end'][:7])['val']/1e6,1) if B else None
def many(todo):
    with concurrent.futures.ThreadPoolExecutor(5) as e: return dict(zip(todo,e.map(shares,todo.values())))
def main():
    C=json.load(open(os.path.join(SITE,'companies.json'),encoding='utf8')); IND=json.load(open(os.path.join(SITE,'ind.json'),encoding='utf8')); D={}
    for l in open(os.path.join(SITE,'data.js'),encoding='utf8'):
        f=l.lstrip('`').split('|')
        if len(f)>18: D[f[0]]=f
    tick=lambda s:s.replace('.','-').upper()
    sp=table('List of S&P 500 companies',450,'Symbol'); r1=table('List of Russell 1000 companies',900,'Symbol'); nd=table('List of NASDAQ-100 companies',95,'Ticker'); dj=table('List of Dow Jones Industrial Average companies',28,'Symbol')
    if len(dj)!=30: sys.exit('The Dow should have 30 companies.')
    M={}
    for bit,R,k in ((8,r1,'Symbol'),(4,nd,'Ticker'),(2,dj,'Symbol'),(1,sp,'Symbol')):
        for r in R: m=M.setdefault(tick(r[k]),{'b':0}); m['b']|=bit; m['s']=r.get('GICS Sector') or r.get('GICSSector') or m.get('s'); m['u']=r.get('GICS Sub-Industry') or m.get('u'); m['n']=r.get('Security') or r.get('Company') or m.get('n'); m['c']=r.get('CIK') or m.get('c')
    ind=lambda t:IND['t'].get(t,IND['s'].get(D[t][3])) if t in D else None
    near=collections.defaultdict(collections.Counter); same=collections.defaultdict(collections.Counter)
    for t,m in M.items():
        if m.get('s') in GICS and t in D: near[ind(t)][m['s']]+=1; near[D[t][3]][m['s']]+=1; same[m['u']][ind(t)]+=1
    g,x,none={},{},[]
    own=many({t:(D[t][2] if t in D else M[t]['c']) for t in set(D)|set(M) if t not in SECOND and t not in SHARES and (t in D and not D[t][15] or t not in D and M[t].get('c'))}); own.update(SHARES)
    for t in sorted(set(D)|set(M)):
        if t in SECOND: continue
        m=M.get(t,{'b':0}); s=m.get('s')
        if s not in GICS:
            if t not in D: none.append(t); continue
            s=(near[ind(t)] or near[D[t][3]]).most_common(1)[0][0]
        row=[GICS.index(s),m['b']]; u=MORE.get(m.get('u')); sh=None
        if t not in D:                                      # no page on the site: a name, an industry and a share count of its own
            sh=own.get(t)
            if not sh: none.append(t); continue
            x[t]=[m['n'],same[m['u']].most_common(1)[0][0] if same.get(m['u']) else None]
        elif not D[t][15] or t in SHARES:
            sh=own.get(t)
            if not sh: none.append(t); continue
        if u or sh: row.append(u or 0)
        if sh: row.append(sh)
        g[t]=row
    count=lambda b:sum(1 for v in g.values() if v[1]&b)
    print(len(g),'companies; S&P',count(1),'Dow',count(2),'Nasdaq',count(4),'Russell 1000',count(8),'; own share count',sum(len(v)>3 for v in g.values()),'; without a page',len(x)); print('left out:',none)
    json.dump({'d':datetime.date.today().isoformat(),'of':{'sp':len(sp),'dow':len(dj),'ndx':len(nd),'r1':len(r1)},'g':g,'x':x},open(os.path.join(SITE,'maps.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__': main()
