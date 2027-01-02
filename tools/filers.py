"""Every investor that reports its US shares to the SEC (Form 13F), for the search on the investors page. Writes alphalens/iv/.

The SEC puts all the reports of three months in one file (Form 13F Data Sets). The newest file holds the latest quarter and the one before it the quarter to compare with.
iv/all.json: the list for the search. iv/0.json to iv/199.json: the portfolios, by the SEC number of the investor modulo 200. The rows are those of investors.json, without the name when the site knows the ticker.
The well-known investors of investors.py keep their own file, which is read every hour. This one changes four times a year, so a run that finds no new file ends at once.
"""
import collections,csv,io,json,os,re,statistics,sys,time,zipfile
import investors as I
OUT=os.path.join(I.HERE,'..','alphalens','iv'); PARTS=200; ROWS=100; RULES=1      # RULES: version of this tool; a higher number reads the same file again
PAGE='/data-research/sec-markets-data/form-13f-data-sets'
# People who are looked up by name. f: founded the firm (alone or with others), a: only leads to it in the search. The firm is found by its name in the SEC file, never by a number written here.
PEOPLE=[('f','Ray Dalio','^BRIDGEWATER ASSOCIATES'),('f','Ken Griffin','^CITADEL ADVISORS'),('f','Jim Simons','^RENAISSANCE TECHNOLOGIES'),('f','Steve Cohen','^POINT72 ASSET MANAGEMENT'),('f','Israel Englander','^MILLENNIUM MANAGEMENT'),('f','David Shaw','^D\\.? ?E\\.? ?SHAW & CO'),('f','George Soros','^SOROS FUND'),
 ('f','Bill Gates','GATES FOUNDATION TRUST'),('f','Ken Fisher','^FISHER ASSET MANAGEMENT'),('f','Joel Greenblatt','^GOTHAM ASSET MANAGEMENT'),('f','Mario Gabelli','^GAMCO INVESTORS|^GABELLI FUNDS'),('f','Leon Cooperman','^COOPERMAN LEON|^OMEGA ADVISORS'),('f','Paul Tudor Jones','^TUDOR INVESTMENT'),('f','Jeremy Grantham','^GRANTHAM,? MAYO'),
 ('f','Ron Baron','^BAMCO'),('f','Larry Fink','^BLACKROCK,? INC'),('a','Abigail Johnson','^FMR LLC'),('a','Fidelity','^FMR LLC'),('f','Cliff Asness','^AQR CAPITAL'),('f','Louis Bacon','^MOORE CAPITAL'),('f','Stephen Mandel','^LONE PINE CAPITAL'),('f','John Armitage','^EGERTON CAPITAL'),('f','Dan Sundheim','^D1 CAPITAL'),('f','Gavin Baker','^ATREIDES'),
 ('f','Brad Gerstner','^ALTIMETER CAPITAL'),('f','David Abrams','^ABRAMS CAPITAL'),('a','Chris Davis','^DAVIS SELECTED'),('f','François Rochon','^GIVERNY CAPITAL'),('f','Dev Kantesaria','^VALLEY FORGE CAPITAL'),('f','Pat Dorsey','^DORSEY ASSET'),('f','Richard Pzena','^PZENA INVESTMENT'),('f','Keith Meister','^CORVEX'),('f','Barry Rosenstein','^JANA PARTNERS'),
 ('f','Jeff Smith','^STARBOARD VALUE'),('f','Jeffrey Ubben','^VALUEACT'),('f','Larry Robbins','^GLENVIEW CAPITAL'),('f','Lee Ainslie','^MAVERICK CAPITAL'),('f','Julian and Felix Baker','^BAKER BROS'),('f','Joseph Edelman','^PERCEPTIVE ADVISORS'),('f','Michael Burry','^SCION ASSET'),('f','Guy Spier','^AQUAMARINE'),('f','Alex Sacerdote','^WHALE ROCK'),
 ('f','Leopold Aschenbrenner','^SITUATIONAL AWARENESS'),('f','Glen Kacher','^LIGHT STREET'),('f','Paul Marshall and Ian Wace','^MARSHALL WACE'),('f','John Overdeck and David Siegel','^TWO SIGMA INVESTMENTS'),('f','Dmitry Balyasny','^BALYASNY'),('f','Tom Steyer','^FARALLON'),('f','Alan Howard','^BREVAN HOWARD'),('f','Chris Rokos','^ROKOS'),('f','John Bogle','^VANGUARD GROUP'),
 ('f','David Booth','^DIMENSIONAL FUND'),('f','Donald Yacktman','^YACKTMAN'),('f','Chris Bloomstran','^SEMPER AUGUSTUS'),('f','Mason Hawkins','^SOUTHEASTERN ASSET'),('f','Ed Wachenheim','^GREENHAVEN ASSOCIATES'),('f','William von Mueffling','^CANTILLON'),('a','Warren Buffett','^BERKSHIRE HATHAWAY'),('a','Charlie Munger','^BERKSHIRE HATHAWAY'),('a','Norway','^NORGES BANK')]
MON={m:i for i,m in enumerate('JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(),1)}
def day(s):
    """31-DEC-2026 or 2026-12-31 or 12/31/2026"""
    s=s.strip().upper(); m=re.match(r'(\d{1,2})-([A-Z]{3})-(\d{4})',s)
    if m: return f'{m[3]}-{MON[m[2]]:02d}-{int(m[1]):02d}'
    m=re.match(r'(\d{1,2})/(\d{1,2})/(\d{4})',s); return f'{m[3]}-{int(m[1]):02d}-{int(m[2]):02d}' if m else s[:10]
def before(q):
    """the quarter before this one"""
    y,m=int(q[:4]),int(q[5:7]); return f'{y-1}-12-31' if m==3 else f'{y}-'+{6:'03-31',9:'06-30',12:'09-30'}[m]
def links():
    """addresses of the SEC files, newest first: the page lists them in that order"""
    b=I.get('www.sec.gov',PAGE).decode('utf8','replace'); L=[]
    for h in re.findall(r'href="([^"]+\.zip)"',b):
        h=re.sub(r'^https?://www\.sec\.gov','',h)
        if h.startswith('/') and '13f' in h.lower() and h not in L: L.append(h)
    def end(h): m=re.search(r'-(\d{2})([a-z]{3})(\d{4})',h.lower()); return f'{m[3]}{MON[m[2].upper()]:02d}' if m else ''
    return sorted(L,key=end,reverse=True) if sum(bool(end(h)) for h in L)>1 else L
def rows(z,name,cols):
    n=next(x for x in z.namelist() if x.upper().split('/')[-1]==name+'.TSV'); r=csv.reader(io.TextIOWrapper(z.open(n),encoding='utf8',errors='replace',newline=''),delimiter='\t',quoting=csv.QUOTE_NONE)
    H=[x.strip().strip('\ufeff').upper() for x in next(r)]; ix=[H.index(c) for c in cols]; top=max(ix)      # a column that is gone stops the run, and the old files stay
    for x in r:
        if len(x)>top: yield [x[i].strip() for i in ix]
def reports(Z):
    """what to read for each investor: its latest report and the one of the quarter before, with their amendments. A restatement takes the place of the report; new holdings are added to it."""
    S={}; C={}
    for z in Z:
        for a,c,d,t,p in rows(z,'SUBMISSION',['ACCESSION_NUMBER','CIK','FILING_DATE','SUBMISSIONTYPE','PERIODOFREPORT']):
            if t.upper() in('13F-HR','13F-HR/A'): S[a]=(c.lstrip('0'),day(d),t.upper(),day(p))
        for a,n,ci,st,am in rows(z,'COVERPAGE',['ACCESSION_NUMBER','FILINGMANAGER_NAME','FILINGMANAGER_CITY','FILINGMANAGER_STATEORCOUNTRY','AMENDMENTTYPE']): C[a]=(n,ci,st,am.upper())
    Q=collections.Counter(s[3] for s in S.values() if s[2]=='13F-HR').most_common(2); Q=max(q for q,_ in Q); P=before(Q); by={}
    for a,(c,d,t,q) in sorted(S.items(),key=lambda x:(x[1][1],x[0])):
        if a not in C or q not in(Q,P,before(P)): continue
        L=by.setdefault(c,{})
        if t=='13F-HR' or 'RESTATE' in C[a][3]: L[q]=[a]
        elif 'NEW' in C[a][3] and q in L: L[q].append(a)
    return Q,S,C,by
def main():
    was=json.load(open(os.path.join(OUT,'all.json'),encoding='utf8')) if os.path.exists(os.path.join(OUT,'all.json')) else {}
    L=sys.argv[1:] or links()
    if len(L)<2: sys.exit('The list of the SEC files could not be read; keeping the files as they are.')
    mark=f"{RULES} {L[0].split('/')[-1]}"
    if was.get('s')==mark and not sys.argv[1:]: print('nothing new:',mark); return
    Z=[zipfile.ZipFile(f if os.path.exists(f) else io.BytesIO(I.get('www.sec.gov',f))) for f in L[:2]]; print('read',L[:2])
    Q,S,C,by=reports(Z); P=before(Q); pick={}
    for c,q in by.items():
        now=Q if Q in q else P if P in q else None
        if now: pick[c]=(now,before(now) if before(now) in q else '')
    need={a for c,(n,p) in pick.items() for k in(n,p) if k for a in by[c][k]}; T={a:{} for a in need}; names=collections.defaultdict(collections.Counter); CL={}
    for z in Z:
        for a,n,cl,cu,v,s,ty,pc in rows(z,'INFOTABLE',['ACCESSION_NUMBER','NAMEOFISSUER','TITLEOFCLASS','CUSIP','VALUE','SSHPRNAMT','SSHPRNAMTTYPE','PUTCALL']):
            if a not in need: continue
            k=(cl,ty,pc); kd=CL.get(k)
            if kd is None: kd=CL[k]=I.kind({'titleOfClass':cl,'sshPrnamtType':ty.upper(),'putCall':pc.strip().title()})
            try: v,s=float(v),float(s)
            except ValueError: continue
            cu=sys.intern(cu.upper().zfill(9)); names[cu][n]+=1
            if cu=='084670108': s*=1500                 # one A share of Berkshire is 1,500 B shares
            r=T[a].setdefault((cu,kd),[0,0]); r[0]+=v; r[1]+=s
    print('reports',len(need),'securities',len(names))
    def whole(c,q):
        o={}
        for a in by[c][q]:
            for k,(v,s) in T[a].items(): r=o.setdefault(k,[0,0]); r[0]+=v; r[1]+=s
        return o
    # the price of each security, as most investors reported it, shows who wrote values in the wrong unit
    pr={q:collections.defaultdict(list) for q in(Q,P,before(P))}
    for c,(n,p) in pick.items():
        for q in(n,p):
            if q:
                for (cu,kd),(v,s) in whole(c,q).items():
                    if s>0 and v>0 and kd!='Note': pr[q][cu,kd].append(v/s)
    pr={q:{k:statistics.median(x) for k,x in d.items() if len(x)>=5} for q,d in pr.items()}
    def fix(o,q):
        """puts values that were written in thousands right. None when the numbers still do not agree with everyone else's"""
        R=[v/s/pr[q][k] for k,(v,s) in o.items() if s>0 and v>0 and k in pr[q]]
        if R:
            m=statistics.median(R); f=1000 if 1/2000<m<1/500 else 1/1000 if 500<m<2000 else 1
            if not .5<m*f<2: return None
        else: u=sorted(v/s for v,s in o.values() if s>0); f=1000 if u and u[len(u)//2]<1 else 1
        if f!=1:
            for r in o.values(): r[0]*=f
        odd=sum(v for k,(v,s) in o.items() if k in pr[q] and not .1<(v/s if s else 0)/pr[q][k]<10); return None if odd>.05*(sum(v for v,_ in o.values()) or 1) else o
    find,same,known,_=I.matcher(json.loads(I.get('www.sec.gov','/files/company_tickers.json')) if not sys.argv[1:] else {})
    more=json.loads(open(os.path.join(I.HERE,'..','alphalens','more.js'),encoding='utf8').read().split('const MORE = ')[1].strip().rstrip(';')); known=known|set(more)
    NM={}; TK={}; FU={}
    for cu,n in names.items():
        nm=NM[cu]=n.most_common(1)[0][0]; FU[cu]=I.fund(nm,cu); t='BRK-B' if cu in('084670702','084670108') else 'GOOGL' if cu in('02079K305','02079K107') or find(nm)=='GOOG' else find(nm); TK[cu]=t if t in known else ''
    part=[{} for _ in range(PARTS)]; A=[]; left=collections.Counter()
    for c,(q,pq) in pick.items():
        now=whole(c,q)
        if not now: left['empty']+=1; continue
        now=fix(now,q)
        if now is None: left['numbers that do not agree']+=1; continue
        prev=fix(whole(c,pq),pq) if pq else None
        if prev is None: pq=''; prev={}
        was2={}
        for (cu,kd),r in prev.items():                   # a company whose CUSIP changed was still held before
            if (cu,kd) not in now and TK[cu]: was2.setdefault((TK[cu],kd),r)
        opt=[r[0] for (cu,kd),r in now.items() if FU[cu] and kd in('Put','Call')]; F=[r[0] for (cu,kd),r in now.items() if FU[cu] and kd not in('Put','Call')]; tot=sum(r[0] for r in now.values())-sum(opt); H=[]
        for (cu,kd),(v,s) in sorted(now.items(),key=lambda x:-x[1][0]):
            if FU[cu]: continue
            b=prev.get((cu,kd)) or was2.get((TK[cu],kd)); H.append([NM[cu],TK[cu],round(v/1e6,1),round(s),round(b[1]) if b else 0,kd])
        H=I.merge(H,same); held={x[1] for x in H}; gone=[[NM[cu],TK[cu]] for (cu,kd),r in sorted(prev.items(),key=lambda x:-x[1][0]) if (cu,kd) not in now and not FU[cu] and kd not in('Put','Call') and not(TK[cu] and TK[cu] in held)]
        a=by[c][q][0]; n,ci,st,_=C[by[c][q][-1]]; i=I.own({'cik':c,'firm':n,'acc':a.replace('-',''),'q':q,'d':S[by[c][q][-1]][1],'pq':pq,'v':round(tot/1e6,1),'n':len(H),'h':H,'x':gone[:40],**({'f':[len(F),round(sum(F)/1e6,1)]} if F else {}),**({'fo':[len(opt),round(sum(opt)/1e6,1)]} if opt else {})})
        if i['v']<=0: left['nothing but options']+=1; continue
        short=lambda L:[['' if x[1] else x[0],*x[1:5],*([x[5]] if x[5] else [])] for x in L]
        i['h']=short(i['h'][:ROWS])
        if i.get('p'): i['p']=short(i['p'][:40])
        i['x']=[['' if x[1] else x[0],x[1]] for x in i['x']]
        place=', '.join(x for x in(ci.title(),st if re.fullmatch('[A-Z]{2}',st) else '') if x); part[int(c)%PARTS][c]=i; A.append([int(c),n,place,i['v'],i['n'],*([q] if q!=Q else [])])
    A.sort(key=lambda x:-x[3]); who=collections.defaultdict(list)
    for k,p,rx in PEOPLE:
        m=next((a for a in A if re.search(rx,a[1].upper())),None); print(f'{p}: {m[1]} {m[3]}' if m else f'{p}: no report')
        if m: who[m[0]].append([p,k])
    print('investors',len(A),'left out',dict(left),'quarter',Q)
    if len(A)<(4000 if not sys.argv[1:] else 1): sys.exit('Too few investors could be read; keeping the files as they are.')
    os.makedirs(OUT,exist_ok=True); w=lambda n,d:open(os.path.join(OUT,n),'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
    for k,d in enumerate(part): w(f'{k}.json',d)
    w('all.json',{'s':mark,'q':Q,'u':time.strftime('%Y-%m-%d'),'w':who,'i':A})
if __name__=='__main__': main()
