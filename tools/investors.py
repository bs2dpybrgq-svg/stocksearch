"""Holdings of well-known investors, from the Form 13F reports they file with the SEC. Writes alphalens/investors.json.

A 13F lists US-listed long positions at the end of a quarter and may be filed up to 45 days later. It shows no cash, shorts, bonds or most foreign shares.
"""
import bisect,collections,gzip,html,http.client,json,os,re,sys,time,xml.etree.ElementTree as ET
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','alphalens','investors.json'); UA=os.environ.get('SEC_USER_AGENT') or 'public-filings-client/1.0'
WHO=[('1067983','Greg Abel','Berkshire Hathaway'),('1061768','Seth Klarman','Baupost Group'),('949509','Howard Marks','Oaktree Capital'),('2026053','Bill Ackman','Pershing Square'),('1709323','Li Lu','Himalaya Capital'),('1569205','Terry Smith','Fundsmith'),
 ('1040273','Daniel Loeb','Third Point'),('1656456','David Tepper','Appaloosa'),('1536411','Stanley Druckenmiller','Duquesne Family Office'),('1167483','Chase Coleman','Tiger Global'),('1489933','David Einhorn','DME Capital (Greenlight)'),('1647251','Chris Hohn','TCI Fund Management'),('1112520','Chuck Akre','Akre Capital'),
 ('921669','Carl Icahn','Icahn Enterprises'),('1549575','Mohnish Pabrai','Dalal Street'),('1096343','Tom Gayner','Markel Group'),('860643','Thomas Russo','Gardner Russo & Quinn'),('813917','Bill Nygren','Harris Associates (Oakmark)'),('936753','John Rogers','Ariel Investments'),('1056831','Bruce Berkowitz','Fairholme Capital'),('1345471','Nelson Peltz','Trian Partners'),('1791786','Paul Singer','Elliott Management'),('915191','Prem Watsa','Fairfax Financial'),('1697748','Cathie Wood','ARK Invest'),('1103804','Andreas Halvorsen','Viking Global'),('1135730','Philippe Laffont','Coatue Management'),('1035674','John Paulson','Paulson & Co.')]
def get(host,q):
    for i in range(3):
        time.sleep(.13); c=http.client.HTTPSConnection(host,timeout=40); c.request('GET',q,headers={'User-Agent':UA,'Accept-Encoding':'gzip'}); r=c.getresponse(); b=r.read()
        if r.status==200: return gzip.decompress(b) if r.getheader('Content-Encoding')=='gzip' else b
        if r.status==404: return None
        time.sleep(2+i*5)
    raise RuntimeError(f'{r.status} {q}')
SHORT={'PETE':'PETROLEUM','MATLS':'MATERIALS','INSTRS':'INSTRUMENTS','LABS':'LABORATORIES','LAB':'LABORATORIES','FINL':'FINANCIAL','MGMT':'MANAGEMENT','RLTY':'REALTY','INDS':'INDUSTRIES','INDL':'INDUSTRIAL','ENTMT':'ENTERTAINMENT','SVCS':'SERVICES','SYS':'SYSTEMS','PHARMACEUTICAL':'PHARMACEUTICALS','PPTYS':'PROPERTIES','NATL':'NATIONAL','SEC':'SECURITY','MFG':'MANUFACTURING','SIRIUSXM':'SIRIUS XM','AMER':'AMERICA','PAC':'PACIFIC','INS':'INSURANCE','GEN':'GENERAL','STA':'STATION','ALUM':'ALUMINUM','HLDNGS':'HOLDINGS'}
def key(n):
    n=re.sub(r'[^A-Z0-9 ]','',n.upper().replace('&',' ').replace('-',' ').replace('/',' ')); n=' '.join(SHORT.get(w,w) for w in n.split()); n=re.sub(r'\b(INC|CORP|CORPORATION|CO|COMPANY|COMPANIES|COS|LTD|LIMITED|INCORPORATED|PLC|PL|LLC|LP|NV|SA|AG|SE|NEW|DEL|DE|THE|CLASS|CL|A|B|C|L|P|N|V|COM|HOLDINGS?|HLDGS?|GROUP|GRP|INTL|INTERNATIONAL|TRUST|TR)\b',' ',n); return ' '.join(n.split())
HELD=json.load(open(os.path.join(HERE,'held.json'),encoding='utf8')); ALIAS={key(n):t for n,t in HELD['names'].items()}
# index funds and other baskets are not companies, so they are counted and left out of the list
FUND=re.compile(r'\b(ISHARES|SPDR|VANGUARD|PROSHARES|DIREXION|WISDOMTREE|VANECK|ETFS?|INVESCO (QQQ|EXCHANGE|EXCH|DB)|SELECT SECTOR|GLOBAL X|FIRST TR(UST)? EXCH|INDEX F(UN)?DS?|S&P 500|GRAYSCALE)\b|^SPDR|GOLD TR(UST)?$')
# What is an investor's own is not an investment it chose, and would make every other holding look small: its own firm, a fund it manages, and companies it controls (more than half of the shares).
# Pershing Square: the firm and its fund. Icahn: Icahn Enterprises, and CVR Energy with CVR Partners, which it controls. Oaktree: the lender it manages. Elliott: Triple Flag, 64.8% (Form 6-K, March 2026).
OWN={'2026053':{'PS','PSUS'},'921669':{'IEP','CVI','UAN'},'949509':{'OCSL'},'1791786':{'TFPM'}}
OWNN={'921669':r'^ICAHN ENTERPRISES|^CVR (ENERGY|PARTNERS)','2026053':r'^PERSHING SQUARE','949509':r'^OAKTREE SPECIALTY','1791786':r'^TRIPLE FLAG','1697748':r'\bARK\b','813917':r'\bOAKMARK\b','1112520':r'^AKRE FOCUS'}
# a warrant or a preferred share has its own price, so it is never added to the ordinary shares of the company
def kind(d):
    c=d.get('titleOfClass','').upper()
    return d.get('putCall','') or ('Note' if d.get('sshPrnamtType')=='PRN' else 'Warrant' if re.search(r'\*W EXP|\bWTS?\b|WARRANT',c) else 'Pref' if re.search(r'\bPFD\b|\bPREF|DEP SHS RP|DEPOSITARY SH.*(PFD|PREF)|%.*(CONV|CUM)',c) else '')
def own(i):
    """Takes what is the investor's own, and the options, out of the list and out of the total the percentages are worked out from.
    An option is reported at the value of the shares behind it, which nobody paid, so it gets a list of its own (p). o: number, value and names of what is left out."""
    T=OWN.get(i['cik'],()); O=[x for x in i['h'] if x[1] in T or i['cik'] in OWNN and re.search(OWNN[i['cik']],x[0].upper())]; P=[x for x in i['h'] if x[5] in ('Put','Call') and x not in O]
    i['h']=[x for x in i['h'] if x not in O and x not in P]
    if O: a=i.get('o') or [0,0,[]]; i['o']=[a[0]+len(O),round(a[1]+sum(x[2] for x in O),1),(a[2] if len(a)>2 else [])+[x[1] or x[0] for x in O]]
    if P: i['p']=P
    i['v']=round(i['v']-sum(x[2] for x in O+P),1); i['n']-=len(O)+len(P)
    return i
def fund(n,cu=''): return cu=='78462F103' or bool(FUND.search(n.upper()))
def table(cik,acc):
    base=f'/Archives/edgar/data/{cik}/{acc}/'; ix=json.loads(get('www.sec.gov',base+'index.json'))['directory']['item']
    for f in ix:
        if f['name'].lower().endswith('.xml') and f['name']!='primary_doc.xml':
            b=get('www.sec.gov',base+f['name'])
            if b and b'infoTable' in b: break
    else: return None
    o=collections.OrderedDict()
    for t in ET.fromstring(b).iter():
        if t.tag.split('}')[-1]!='infoTable': continue
        d={x.tag.split('}')[-1]:(x.text or '').strip() for x in t.iter()}
        k=(d['cusip'].upper(),kind(d));   # bonds that can become shares are listed by their face amount, so they get a row of their own
        r=o.setdefault(k,[html.unescape(d['nameOfIssuer']),0,0,d.get('titleOfClass','')]); r[1]+=float(d['value']); r[2]+=float(d['sshPrnamt'])
    return o
def merge(L,cik=lambda t:t):
    """Share classes of one company become one row, under the ticker of the largest one. Ownership of Berkshire's A shares was turned into B shares before this (1 to 1,500)."""
    M={}
    for x in L:
        k=(cik(x[1]),x[5]) if x[1] else len(M); y=M.get(k)
        if y: y[2]=round(y[2]+x[2],1); y[3]+=x[3]; y[4]+=x[4]
        else: M[k]=x
    return sorted(M.values(),key=lambda x:-x[2])
def matcher(tick):
    """How a name in a 13F becomes a ticker. Gives find(name), same(ticker) for the company behind a share class, the tickers the site knows, and the SEC number of each ticker. Also used by filers.py."""
    rows=open(os.path.join(HERE,'..','alphalens','data.js'),encoding='utf8').read().split('`')[1].strip().split('\n')
    ours={l.split('|')[0] for l in rows}; known=ours|set(HELD['more']); cik_of={x['ticker']:[x['cik_str'],x['title']] for x in tick.values()}; names={}
    for x in tick.values(): names.setdefault(key(x['title']),x['ticker'])
    for t,(_,n) in HELD['more'].items(): names[key(n)]=t
    for l in rows: p=l.split('|'); names[key(p[1])]=p[0]
    names.update(ALIAS); sec={l.split('|')[0]:l.split('|')[2].lstrip('0') for l in rows}; sec.setdefault('GOOG',sec.get('GOOGL'))
    same=lambda t:sec.get(t) or (str(cik_of[t][0]) if t in cik_of else t)      # one company, whatever the class of its shares
    keys=sorted(names)
    def find(n):
        k=key(n)
        if k in names or len(k)<5: return names.get(k)
        a=key(re.split(r'\b(?:INC|CORP|CO)\b',n.upper())[0])      # "ELEVANCE HEALTH INC FORMERLY"
        if len(a)>4 and a in names: return names[a]
        if len(n)>=26 and len(b:=' '.join(k.split()[:-1]))>6 and b in names: return names[b]      # the last word was cut: "INTERCONTINENTAL EXCHANGE IN"
        i=bisect.bisect_left(keys,k); c=[x for x in keys[i:i+2] if x.startswith(k)] if len(n)>=26 else []; return names[c[0]] if len(c)==1 else None      # 13F names are cut at 28 letters; anything looser confuses related companies
    return find,same,known,cik_of
def main():
    local='--rematch' in sys.argv       # match names in the saved file again, without asking the SEC
    tick={} if local else json.loads(get('www.sec.gov','/files/company_tickers.json')); find,same,known,cik_of=matcher(tick); need={}; out=[]

    if local:
        d=json.load(open(OUT,encoding='utf8'))
        for i in d['i']:
            for x in i['h']+i['x']:
                t=find(x[0]) if not x[1] else ''
                if t in known: x[1]=t; print(x[0],'->',t)
            F=[x for x in i['h'] if fund(x[0])]; i['h']=[x for x in i['h'] if not fund(x[0])]; i['x']=[x for x in i['x'] if not fund(x[0])]
            if F: i['f']=[len(F),round(sum(x[2] for x in F),1)]; i['n']-=len(F)
            n=len(i['h']); i['h']=merge(i['h'],same)[:]; i['n']-=n-len(i['h']);
            for x in i['h']: x[1]='GOOGL' if x[1]=='GOOG' else x[1]
            held={x[1] for x in i['h']}; i['x']=[x for x in i['x'] if not x[1] or x[1] not in held]; own(i)
        json.dump(d,open(OUT,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); return
    saved=json.load(open(OUT,encoding='utf8')) if os.path.exists(OUT) else {}; fresh=saved.get('m')==7 and '--all' not in sys.argv      # m: version of the matching rules; an older file is read again in full
    old={x['cik']:x for x in saved.get('i',[])}
    for cik,who,firm in WHO:
        try:
            r=json.loads(get('data.sec.gov',f'/submissions/CIK{int(cik):010d}.json')); f=r['filings']['recent']
            H=[(f['reportDate'][i],f['filingDate'][i],f['accessionNumber'][i].replace('-','')) for i,t in enumerate(f['form']) if t=='13F-HR']
            if not H: print(who,'no 13F'); continue
            if fresh and old.get(cik,{}).get('acc')==H[0][2]: out.append(old[cik]); continue
            now=table(cik,H[0][2]); prev=table(cik,H[1][2]) if len(H)>1 else {}
            if now is None: raise ValueError('no table')
            for T in(now,prev or {}):            # a few filers still write values in thousands: no portfolio has a median share price under a dollar
                u=sorted(v[1]/v[2] for v in T.values() if v[2]); 
                if u and u[len(u)//2]<1:
                    for v in T.values(): v[1]*=1000
            for T in(now,prev or {}):            # one A share of Berkshire is 1,500 B shares
                for (cu,_),v in T.items():
                    if cu=='084670108': v[2]*=1500
            opt=[v[1] for (cu,pc),v in now.items() if fund(v[0],cu) and pc in('Put','Call')]; tot=sum(v[1] for v in now.values())-sum(opt); L=[]; was={}; F=[v[1] for (cu,pc),v in now.items() if fund(v[0],cu) and pc not in('Put','Call')]
            for (cu,pc),v in (prev or {}).items():       # a company whose CUSIP changed was still held before
                if (cu,pc) not in now and find(v[0]): was.setdefault((find(v[0]),pc),v)
            for (cu,pc),(n,v,s,cl) in sorted(now.items(),key=lambda x:-x[1][1]):
                if fund(n,cu): continue
                t='BRK-B' if cu in('084670702','084670108') else 'GOOGL' if cu in('02079K305','02079K107') or find(n)=='GOOG' else find(n)
                if t and t not in known and t in cik_of: need[t]=cik_of[t]      # tools/more.py reads these next
                a=(prev or {}).get((cu,pc)) or was.get((t,pc)); L.append([n,t or '',round(v/1e6,1),round(s),round(a[2]) if a else 0,pc])
            gone=[[a[0],find(a[0]) if find(a[0]) in known else ''] for k,a in (prev or {}).items() if k not in now and not fund(a[0],k[0])]; L=merge(L,same); held={x[1] for x in L}; gone=[x for x in gone if not x[1] or x[1] not in held]
            other=sum(t in('13F-NT',) and d>H[0][1] for t,d in zip(f['form'],f['filingDate']))
            out.append(own({'cik':cik,'who':who,'firm':firm,'sec':r['name'],'acc':H[0][2],'q':H[0][0],'d':H[0][1],'pq':H[1][0] if len(H)>1 else '','v':round(tot/1e6,1),'n':len(L),'h':L[:400],'x':gone[:60],'nt':bool(other),**({'f':[len(F),round(sum(F)/1e6,1)]} if F else {}),**({'fo':[len(opt),round(sum(opt)/1e6,1)]} if opt else {})}))
            print(who,'|',r['name'],H[0],len(L),round(tot/1e9,1),'B matched',sum(bool(x[1]) for x in L[:20]),'/20',[x[0] for x in L[:5]])
        except Exception as e:
            print(who,'failed',type(e).__name__,e)
            if cik in old: out.append(old[cik])
    if len(out)<len(WHO)*.6: sys.exit('Too few investors could be read; keeping the previous file.')
    with open(OUT,'w',encoding='utf8') as f: json.dump({'m':7,'need':need or saved.get('need',{}),'i':out},f,ensure_ascii=False,separators=(',',':'))
if __name__=='__main__': main()
