"""Logos: the icon each company uses on its own website, saved once to alphalens/logos/TICKER.png so that visitors load nothing from elsewhere.
The address comes from tools/held.json (F- and a CIK is an investment firm, N- and a name is a held company that no longer has a ticker, W- a company outside the SEC), or else from the company's own report: every report names the company's site as the address of its data (xmlns:msft="http://www.microsoft.com/20260930").
Addresses found that way are kept in tools/sites.json. A company without an icon gets its first letter on the site. To replace a logo, write a better address in held.json and delete the file."""
import concurrent.futures as cf,gzip,json,os,re,struct,sys,threading,time,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__)); DIR=os.path.join(HERE,'..','alphalens','logos'); SITES=os.path.join(HERE,'sites.json'); UA=os.environ.get('SEC_USER_AGENT'); LIMIT=int(os.environ.get('LOGO_SECONDS','420'))
def path(t): return os.path.join(DIR,re.sub(r'^(CON|PRN|AUX|NUL|COM\d|LPT\d)$',r'\1_',t)+'.png')      # names Windows cannot store
def read(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (compatible; StockSearch logos)'}),timeout=12) as r: b=r.read(400000)
        return b if b[:8]==b'\x89PNG\r\n\x1a\n' or b[:3]==b'\xff\xd8\xff' else None
    except Exception: return None
width=lambda b:0 if not b else 128 if b[:3]==b'\xff\xd8\xff' else struct.unpack('>I',b[16:20])[0]      # some icons come as JPEG, which browsers show under the same name
def logo(d):
    a=read(f'https://www.google.com/s2/favicons?domain={d}&sz=128')      # answers 404 when the site has no icon
    if a and width(a)>=48: return a
    for h in dict.fromkeys(('www.'+d.removeprefix('www.'),d)):      # a sharper one, when the site keeps it at the usual address
        b=read(f'https://{h}/apple-touch-icon.png')
        if b and width(b)>=57 and len(b)<120000: return b
    return a
lock=threading.Lock(); last=[0.0]
def site(row):
    """The company's web address, from the first lines of its latest report. The SEC allows ten requests a second."""
    _,_,acc,doc=row[17].split(','); 
    with lock:
        w=last[0]+.15-time.time(); last[0]=max(time.time(),last[0]+.15)
    if w>0: time.sleep(w)
    with urllib.request.urlopen(urllib.request.Request(f'https://www.sec.gov/Archives/edgar/data/{row[2]}/{acc}/{doc}',headers={'User-Agent':UA,'Accept-Encoding':'gzip'}),timeout=20) as r:
        f=gzip.GzipFile(fileobj=r) if r.headers.get('Content-Encoding')=='gzip' else r; t=f.read(90000).decode('utf8','replace')
    return host(t)
def host(t):
    for h in re.findall(r'''xmlns:[\w.-]+\s*=\s*["']https?://([^/"'\s]+)/(?:[^"'\s]*/)?\d{8}/?["']''',t):
        h=h.lower().split(':')[0].removeprefix('www.')
        if '.' in h and not re.search(r'xbrl|fasb|w3\.org|sec\.gov|iso\.org|rdgfilings|workiva|toppan|donnelley|dfinsolutions|edgar',h): return h
    return ''
def main():
    os.makedirs(DIR,exist_ok=True); t0=time.time(); left=lambda:LIMIT-(time.time()-t0)
    known=json.load(open(os.path.join(HERE,'held.json'),encoding='utf8'))['logos']; saved=json.load(open(SITES,encoding='utf8')) if os.path.exists(SITES) else {'site':{},'none':{}}; S,none=saved['site'],saved['none']
    rows=[l.split('|') for l in open(os.path.join(HERE,'..','alphalens','data.js'),encoding='utf8').read().split('`')[1].strip().split('\n')]; month=time.strftime('%Y-%m')
    def one(t,row):
        if left()<20: return None
        d=known.get(t) or S.get(t)
        if not d:
            if not UA or row is None: return None
            d=site(row)
            if d: S[t]=d
        b=logo(d) if d else None
        if b:
            with open(path(t),'wb') as f: f.write(b)
            none.pop(t,None); return True
        none[t]=month; return False      # asked again next month
    todo=[(t,None) for t in known if not os.path.exists(path(t)) and none.get(t)!=month]+[(r[0],r) for r in rows if r[0] not in known and not os.path.exists(path(r[0])) and none.get(r[0])!=month]; n=bad=0
    with cf.ThreadPoolExecutor(10) as X:
        for f in cf.as_completed([X.submit(one,*x) for x in todo]):
            try: n+=f.result() is True
            except Exception as e: bad+=1; e0=e
    if bad: print('failed',bad,type(e0).__name__,e0)
    with open(SITES,'w',encoding='utf8') as f: json.dump({'site':dict(sorted(S.items())),'none':dict(sorted(none.items()))},f,ensure_ascii=False,separators=(',',':'))
    print('logos: added',n,'of',len(todo),'missing;',len(none),'have no icon')
if __name__=='__main__': main()
