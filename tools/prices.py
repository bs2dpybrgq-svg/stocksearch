"""The last price of each company on the IEX exchange on the last trading day. Writes alphalens/px.json, which fills in the share price in Valuation.

IEX gives away its historical data on the morning after each trading day. The terms allow showing it with a fixed credit and a link, which the site shows wherever it fills in a price:
https://www.iex.io/legal/hist-data-terms
The daily file is 7 to 8 GB, so it is unpacked and read as it arrives (tools/prices.c) and is never saved. A run that finds no new day ends at once.
Prices are trades on IEX only, in regular hours. They can differ a little from the official closing price. A company with no trade that day keeps its last one, with its own date, for up to a week.
"""
import datetime,json,os,re,subprocess,sys,tempfile,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','alphalens'); OUT=os.path.join(SITE,'px.json')
LIST='https://marketdata.iex.io/equities/pcaps/'; KEEP=7
def newest(html):
    """The newest day in the list: (2026-12-29, address, size in bytes)."""
    A=re.findall(r'href="\./(\d{4}/\d\d/(\d{8})_IEXTP1_TOPS1\.6\.pcap\.gz)">[\s\S]*?title="([\d,]+) bytes"',html)
    if not A: sys.exit('No TOPS file in the list of IEX.')
    p,d,n=max(A,key=lambda a:a[1]); return f'{d[:4]}-{d[4:6]}-{d[6:]}',LIST+p,int(n.replace(',',''))
def read(url,size):
    """Runs download | unpack | read, and accepts the result only when all three ended well."""
    with tempfile.TemporaryDirectory() as tmp:
        exe=os.path.join(tmp,'prices'); subprocess.run(['cc','-O2','-o',exe,os.path.join(HERE,'prices.c')],check=True)
        get=subprocess.Popen(['curl','-sSf','--proto','=https','--max-time','2400','-w','%{stderr}%{size_download}',url],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=False)
        gz=subprocess.Popen(['gzip','-dc'],stdin=get.stdout,stdout=subprocess.PIPE); get.stdout.close()
        out=subprocess.run([exe],stdin=gz.stdout,stdout=subprocess.PIPE,text=True); gz.stdout.close()
        said=get.stderr.read().decode(); codes=(get.wait(),gz.wait(),out.returncode)
    if any(codes) or not said.strip().endswith(str(size)): sys.exit(f'The file was not read to its end: {codes} {said[-200:]}')
    return out.stdout
def table(text,day):
    """{symbol: price}, only trades of that day in New York."""
    T={}
    for l in text.splitlines():
        s,p,t=l.split(); at=datetime.datetime.fromtimestamp(int(t)/1e9,datetime.timezone.utc)
        if (at-datetime.timedelta(hours=5)).date().isoformat()==day: v=int(p)/1e4; T[s]=round(v,2 if v>=1 else 4)
    return T
def merge(T,day,tickers,old):
    P={}; first=(datetime.date.fromisoformat(day)-datetime.timedelta(days=KEEP)).isoformat()
    for t in tickers:
        v=T.get(t.replace('-','.'))
        if v: P[t]=v; continue
        w=(old.get('p') or {}).get(t)
        if w is None: continue
        p,d=w if isinstance(w,list) else (w,old['d'])
        if d>=first: P[t]=[p,d]
    return P
def main():
    old=json.load(open(OUT,encoding='utf8')) if os.path.exists(OUT) else {}
    req=urllib.request.Request(LIST+'index.html',headers={'User-Agent':'Mozilla/5.0'})
    day,url,size=newest(urllib.request.urlopen(req,timeout=60).read().decode('utf8'))
    if old.get('d','')>=day: print('Already have',day); return
    tickers=list(json.load(open(os.path.join(SITE,'companies.json'),encoding='utf8')))
    T=table(read(url,size),day); P=merge(T,day,tickers,old); fresh=sum(not isinstance(v,list) for v in P.values())
    print(day,len(T),'symbols on IEX,',fresh,'of',len(tickers),'companies')
    both=[t for t,v in P.items() if not isinstance(v,list) and isinstance((old.get('p') or {}).get(t),(int,float))]
    far=[t for t in both if not .5<P[t]/old['p'][t]<2]
    if fresh<len(tickers)*.6 or len(far)>max(20,len(both)*.02): sys.exit(f'The prices do not look right ({fresh} companies, {len(far)} far from the day before); keeping the previous file.')
    if far: print('Moved a lot:',far)
    json.dump({'d':day,'src':'IEX','p':dict(sorted(P.items()))},open(OUT,'w',encoding='utf8'),separators=(',',':'))
if __name__=='__main__': main()
