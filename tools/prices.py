"""The last price of each company on the IEX exchange on the last trading day. Writes alphalens/px.json, which fills in the share price in Valuation and, with the price of the day before (q, and its day in e), colors the Maps page.

IEX gives away its historical data on the morning after each trading day. The terms allow showing it with a fixed credit and a link, which the site shows wherever it fills in a price:
https://www.iex.io/legal/hist-data-terms
The daily file is 7 to 8 GB, so it is unpacked and read as it arrives (tools/prices.c) and is never saved. A run that finds no new day ends at once.
Prices are trades on IEX only, in regular hours. They can differ a little from the official closing price. A company whose last trade was more than half an hour before the close gets no price: for a small company it can be far from the close, and an empty field is better than a wrong number.
"""
import datetime,json,os,re,subprocess,sys,tempfile,urllib.request,zoneinfo
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','alphalens'); OUT=os.path.join(SITE,'px.json')
LIST='https://marketdata.iex.io/equities/pcaps/'; NEAR=1800; NY=zoneinfo.ZoneInfo('America/New_York')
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
    """{symbol: price}, only trades of that day in New York, in the last half hour of trading. The close is the last trade of all, so a short day before a holiday is right too."""
    R=[(s,int(p)/1e4,int(t)/1e9) for s,p,t in (l.split() for l in text.splitlines())]
    R=[x for x in R if datetime.datetime.fromtimestamp(x[2],NY).date().isoformat()==day]; end=max((x[2] for x in R),default=0)
    return {s:round(v,2 if v>=1 else 4) for s,v,t in R if v and end-t<=NEAR}
def merge(T,tickers): return {t:v for t in tickers if (v:=T.get(t.replace('-','.')))}
def main():
    old=json.load(open(OUT,encoding='utf8')) if os.path.exists(OUT) else {}
    req=urllib.request.Request(LIST+'index.html',headers={'User-Agent':'Mozilla/5.0'})
    day,url,size=newest(urllib.request.urlopen(req,timeout=60).read().decode('utf8'))
    if old.get('d','')>=day and not os.environ.get('AGAIN'): print('Already have',day); return
    tickers=list(json.load(open(os.path.join(SITE,'companies.json'),encoding='utf8')))
    try: extra=[t for t in json.load(open(os.path.join(SITE,'maps.json'),encoding='utf8'))['x'] if t not in tickers]     # in an index, without a page on the site
    except (OSError,ValueError,KeyError): extra=[]
    T=table(read(url,size),day); P=merge(T,tickers); fresh=len(P)
    print(day,len(T),'symbols on IEX,',fresh,'of',len(tickers),'companies')
    both=[t for t in P if isinstance((old.get('p') or {}).get(t),(int,float))]
    far=[t for t in both if not .5<P[t]/old['p'][t]<2]
    if fresh<len(tickers)*.5 or len(far)>max(20,len(both)*.02): sys.exit(f'The prices do not look right ({fresh} companies, {len(far)} far from the day before); keeping the previous file.')
    if far: print('Moved a lot:',far)
    P.update(merge(T,extra))
    # the day before: the prices of the previous file, or, when the same day is read again, the ones it already had
    e,q=(old.get('e'),old.get('q')) if old.get('d')==day else (old.get('d'),old.get('p'))
    json.dump({'d':day,'src':'IEX','p':dict(sorted(P.items())),'e':e,'q':q or {}},open(OUT,'w',encoding='utf8'),separators=(',',':'))
if __name__=='__main__': main()
