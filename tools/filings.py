"""What each current report (8-K) says and who the large holders are, for the Updates section of a company page.
Reads the filings that are listed in alphalens/d/ and were not read before, newest first, and writes alphalens/f/TICKER.json:
  {accession: {"i": [[item, "its first sentences, in the company's own words"], ...]}}   a current report
  {accession: {"h": [holder, percent, shares]}}                                           a report by a large holder
  {accession: {"o": [another company, percent, shares]}}                                  the company itself is the holder
  {accession: 0}                                                                          read, and nothing in it worth quoting
Needs a contact in SEC_USER_AGENT. FILINGS_SECONDS limits one run. python3 tools/filings.py [--show] [TICKER ...]"""
import glob,gzip,html,http.client,json,os,re,sys,threading,time
HERE=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(HERE,'..','alphalens','d'); OUT=os.path.join(HERE,'..','alphalens','f')
UA=os.environ.get('SEC_USER_AGENT'); LIMIT=int(os.environ.get('FILINGS_SECONDS') or 480); RATE=7
WANT={'1.01','1.02','1.03','1.05','2.01','2.03','2.04','2.05','2.06','3.01','3.02','3.03','4.01','4.02','5.01','5.02','5.03','5.07','7.01','8.01'}
# the official headings of the items, which stand between the number and the text
HEAD=[r'Entry into a Material Definitive Agreement',r'Termination of a Material Definitive Agreement',r'Bankruptcy or Receivership',r'Material Cybersecurity Incidents?',r'Completion of Acquisition or Disposition of Assets',r'Creation of a Direct Financial Obligation or an Obligation under an Off-Balance Sheet Arrangement of a Registrant',r'Triggering Events That Accelerate or Increase a Direct Financial Obligation.*?Arrangement',r'Costs? Associated with Exit or Disposal Activities',r'Material Impairments?',r'Notice of Delisting or Failure to Satisfy a Continued Listing Rule or Standard; Transfer of Listing',r'Unregistered Sales? of Equity Securities',r'Material Modifications? to (?:the )?Rights of Security Holders',r"Changes? in Registrant.?s Certifying Accountants?",r'Non-Reliance on Previously Issued Financial Statements or a Related Audit Report or Completed Interim Review',r'Changes? in Control of (?:the )?Registrant',r'Departure of Directors or (?:Certain|Principal) Officers; Election of Directors; Appointment of (?:Certain|Principal) Officers(?:; Compensatory Arrangements of Certain Officers)?',r'Amendments? to Articles of Incorporation or By-?laws; Change in Fiscal Year',r'Submission of Matters to a Vote of Security Holders',r'Regulation FD Disclosures?',r'Other Events(?: and Regulation FD Disclosure)?']
HEAD=re.compile(r'^[\s.:;,\-–—]*(?:'+'|'.join(h.replace(' ',r'\s+') for h in HEAD)+r')[\s.:;,\-–—]*',re.I)
# sentences that only point somewhere else or protect the company
SKIP=re.compile(r'furnished|exhibits?\s+\d|exhibit hereto|attached (?:hereto|as)|incorporated (?:herein |into |in )?.{0,40}by reference|deemed|forward-looking|qualified in (?:its|their) entirety|section 18|securities exchange act of 1934|does not purport|foregoing|required by (?:this )?item|set forth (?:above )?(?:in|under) item|disclosed (?:above )?(?:in|under) item|cautionary|virtual meeting|record date|described below|(?:is|are) as follows|eligible shares|general instruction|set forth below|quorum|furnishing of (?:the|this) information|include references to non-gaap|^creation of a direct|entitled to (?:be voted|vote)|held virtually|items were submitted|cast their votes|definitive proxy|pursuant to notice|^departure of directors|^entry into a|^submission of matters|^\W*items? \d|undertakes? no|webcast|investor relations (?:section|page|website)|filed (?:herewith|as)',re.I)
ABBR=re.compile(r'(?:\b(?:Inc|Corp|Co|Ltd|Mr|Mrs|Ms|Dr|Jr|Sr|No|Nos|St|v|vs|Messrs|Bros|Dept|Gen|Hon|Prof|Mt|Ft|approx|Jan|Feb|Mar|Apr|Aug|Sept?|Oct|Nov|Dec)|\b[A-Z]|\b[A-Z]\.[A-Z]|\bL\.L\.C|\bp\.m|\ba\.m|\bi\.e|\be\.g)\.$')
def text(b):
    t=b.decode('utf8','replace') if isinstance(b,bytes) else b
    t=re.sub(r'(?is)<(script|style|ix:header|head)\b.*?</\1>',' ',t); t=re.sub(r'(?i)<(?:/p|/div|/tr|br|/h\d|/li|/table)\b[^>]*>','\n',t)
    t=re.sub(r'(?i)</?(?:span|font|b|i|u|a|em|strong|ix:\w+)\b[^>]*>','',t)     # these can stand in the middle of a word
    t=html.unescape(re.sub(r'(?s)<[^>]+>',' ',t)).replace('\u200b','').replace('\xa0',' ').replace('\u00ad','')
    return '\n'.join(x for x in (re.sub(r'\s+',' ',l).strip() for l in t.split('\n')) if x)
MONTH='January|February|March|April|May|June|July|August|September|October|November|December'
def sentences(t):
    o=['']
    for w in t.split(' '):
        o[-1]=(o[-1]+' '+w).strip()
        if re.search(r'[.!?][”"’)]*$',w) and not ABBR.search(re.sub(r'[”"’)]+$','',o[-1])): o.append('')
    return [x for x in o if x]
def quote(t):
    """The first sentences that say something, up to about two lines of a page."""
    t=re.sub(r'\s*\((?:[^()]{0,90}?)[“"][^()]{1,90}[”"](?:[^()]{0,60}?)\)','',t); t=re.sub(r'\s+([,.;])',r'\1',re.sub(r'\s+',' ',t)).strip()
    t=re.sub(r'^(?:\(?[a-z](?:-[a-z])?\)\s*)+','',t); t=re.sub(r'\s*\(as (?:such term is )?defined (?:below|above|herein)\)','',t).replace('..','.')
    # a small heading that ran into the first sentence
    t=re.sub(r'^[A-Z][^.]{3,110}?\s(?=(?:On|Effective|As of) (?:'+MONTH+r')\.? \d)','',t); got=[]; n=0
    for s in sentences(t):
        s=re.sub(r'^\([a-z0-9]{1,3}\)\s*','',s)
        if len(s)<25: continue
        if SKIP.search(s) or not re.search(r'[a-z]',s): 
            if got: break
            continue
        if got and n+len(s)>340: break
        got.append(s); n+=len(s)
        if n>200: break
    q=' '.join(got)
    if len(q)>430: q=q[:420].rsplit(' ',1)[0].rstrip(',;:')+'…'
    return q if len(q)>=40 else ''
NOTE=re.compile(r'([$€£¥])\s?([\d,.]+)( [mb]illion)?(?: in)? aggregate principal amount of (?:its |the Company.s |the )?(?:new )?([\d.]+\s?%|Floating Rate)[^$€£¥]{0,70}?due (?:\w+ \d+, )?(\d{4})',re.I)
def notes(t):
    """A long list of bonds, told in one sentence."""
    N=set(NOTE.findall(t)); cur={x[0] for x in N}
    if len(N)<3 or len(cur)>1: return ''
    v=sum(float(x[1].replace(',','').strip('.'))*{'m':1e6,'b':1e9}.get(x[2].strip()[:1].lower(),1) for x in N); y=sorted(x[4] for x in N)
    if v<1e6: return ''
    a=f'{v/1e9:.2f}'.rstrip('0').rstrip('.')+' billion' if v>=1e9 else f'{v/1e6:.0f} million'
    return f'The filing is about company bonds (notes) of {cur.pop()}{a} in all, in {len(N)} parts, due '+(f'from {y[0]} to {y[-1]}.' if y[0]!=y[-1] else f'in {y[0]}.')
def report(b,items):
    t=text(b); M=[(m.start(),m.end(),m[1]) for m in re.finditer(r'(?mi)^\W{0,3}Items?\s*(\d\.\d\d)(?!\d)\.?',t)]
    if not M: M=[(m.start(),m.end(),m[1]) for m in re.finditer(r'(?i)\bItem\s*(\d\.\d\d)(?!\d)\.?',t)]
    end=re.search(r'(?mi)^\W{0,3}SIGNATURES?\W*$',t); end=end.start() if end else len(t); o=[]
    for i in items:
        if i not in WANT: continue
        for n,(a,b_,k) in enumerate(M):
            if k!=i: continue
            z=min([x[0] for x in M[n+1:n+2]]+[max(end,b_)]); part=t[b_:z].replace('\n',' '); q=quote(HEAD.sub('',part))
            if len(q)>300 and 'principal amount' in q: q=notes(part) or q
            if q: o.append([i,q]); break
    return {'i':o} if o else 0
def neat(n):
    n=re.sub(r'\s+',' ',html.unescape(n)).strip()
    if n.upper()==n: n=re.sub(r"[A-Z][A-Z'’]+",lambda m:m[0] if m[0] in('LLC','LP','LLP','PLC','AG','SA','NV','USA','US','UK','FMR','ARK','AQR','UBS','TCW','DE','II','III','IV') else m[0].capitalize(),n)
    return n[:90]
def holder(b,cik=None):
    t=b.decode('utf8','replace'); iss=re.search(r'(?i)<(?:\w+:)?issuerCik>\s*(\d+)',t); own=cik and iss and int(iss[1])!=int(cik); name=re.search(r'(?i)<(?:\w+:)?issuerName>([^<]+)<',t)
    P=re.findall(r'<(?:\w+:)?(?:reportingPersonName|classPercent|percentOfClass|reportingPersonBeneficiallyOwnedAggregateNumberOfShares|aggregateAmountOwned)>[^<]*<',t); R=[]
    for x in P:
        k,v=re.match(r'<(?:\w+:)?(\w+)>([^<]*)<',x).groups()
        if k=='reportingPersonName': R.append([neat(v),None,None])
        elif R:
            try: v=float(re.sub(r'[^\d.]','',v))
            except ValueError: continue
            R[-1][1 if 'ercent' in k else 2]=round(v,2) if 'ercent' in k else int(v)
    R=[r for r in R if r[0] and r[1] is not None and 0<=r[1]<=100]
    if not R: return 0
    r=max(R,key=lambda r:r[1])
    if own: return {'o':[neat(name[1]),r[1],r[2]]} if name else 0      # the company tells what it holds in another one
    return {'h':r}
def main():
    show='--show' in sys.argv; T=[a for a in sys.argv[1:] if a!='--show']; os.makedirs(OUT,exist_ok=True); J=[]; KEEP={}; lock=threading.Lock(); stop=time.time()+LIMIT
    for p in glob.glob(os.path.join(D,'*.json')):
        n=os.path.basename(p)
        if T and n[:-5] not in T: continue
        d=json.load(open(p,encoding='utf8')); q=os.path.join(OUT,n); old={}
        if os.path.exists(q): old=json.load(open(q,encoding='utf8'))
        F=d.get('f') or []; cik=(d.get('b') or {}).get('cik'); now={f[2] for f in F}; KEEP[n]=[{a:v for a,v in old.items() if a in now},len(old)!=len([a for a in old if a in now])]
        for form,day,acc,doc,it in F:
            I=[x for x in str(it or '').split(',') if x in WANT]; b=form.replace('/A','')
            if acc in old or not doc or not (b=='8-K' and I or re.search(r'13[DG]$',b) and doc.endswith('.xml')): continue
            J.append((day,n,acc,re.sub(r'^xsl[^/]*/','',doc),I,cik))
    J.sort(reverse=True); print(len(J),'filings to read',flush=True); left=iter(J); nxt=[time.time()]; done=[0,0]
    def work():
        c=None
        while time.time()<stop:
            with lock:
                j=next(left,None); w=nxt[0]=max(time.time(),nxt[0]+1/RATE)
            if not j: return
            time.sleep(max(0,w-time.time())); day,n,acc,doc,I,cik=j; b=None
            for k in range(3):
                try:
                    c=c or http.client.HTTPSConnection('www.sec.gov',timeout=30); c.request('GET',f'/Archives/edgar/data/{cik or int(acc[:10])}/{acc}/{doc}',headers={'User-Agent':UA,'Accept-Encoding':'gzip'}); r=c.getresponse(); b=r.read()
                    if r.status==200: b=gzip.decompress(b) if r.getheader('Content-Encoding')=='gzip' else b; break
                    if r.status==404: b=b''; break
                    b=None; time.sleep(20 if r.status in(403,429) else 2)
                except Exception: c=None; b=None; time.sleep(1)
            if b is None: continue                  # not read: the next run tries again
            try: v=holder(b,cik) if doc.endswith('.xml') else report(b,I)
            except Exception as e: print(acc,type(e).__name__,str(e)[:80]); v=0
            with lock: KEEP[n][0][acc]=v; KEEP[n][1]=True; done[0]+=1; done[1]+=bool(v)
            if show: print(day,n[:-5],I or 'holder',json.dumps(v,ensure_ascii=False),flush=True)
    W=[threading.Thread(target=work) for _ in range(6)]; [w.start() for w in W]; [w.join() for w in W]; k=0
    for n,(v,new) in KEEP.items():
        if new: k+=1; q=os.path.join(OUT,n); open(q+'.t','w',encoding='utf8').write(json.dumps(v,ensure_ascii=False,separators=(',',':'))); os.replace(q+'.t',q)
    print('read',done[0],'with text',done[1],'files',k)
if __name__=='__main__':
    if UA: main()
    else: print('SEC_USER_AGENT is not set')
