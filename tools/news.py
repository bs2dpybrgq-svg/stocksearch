"""Economic news and release dates from US government sources. Writes alphalens/news.json. A source that cannot be read keeps its last items."""
import concurrent.futures as cf,datetime as D,email.utils,html,json,os,re,urllib.request,xml.etree.ElementTree as ET
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','alphalens','news.json'); NOW=D.datetime.now(D.timezone.utc); TODAY=NOW.date().isoformat()
FEEDS=[('fed','https://www.federalreserve.gov/feeds/press_all.xml'),('sec','https://www.sec.gov/news/pressreleases.rss'),('bea','https://apps.bea.gov/rss/rss.xml')]
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'public-filings-client/1.0'}),timeout=30) as r: return r.read()
clean=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',html.unescape(s or '')))).strip()
def cut(s,n=280):
    if len(s)<=n: return s
    a=s[:n]; i=max(a.rfind('. '),a.rfind('? ')); return a[:i+1] if i>90 else a[:a.rfind(' ')]+'…'
def feed(f):
    o=[]
    for x in ET.fromstring(get(f[1]).lstrip(b'\xef\xbb\xbf')).iter('item'):
        g=lambda t:clean(x.findtext(t)); 
        try: d=email.utils.parsedate_to_datetime(g('pubDate')).date().isoformat()
        except (TypeError,ValueError): continue
        t,s,u=g('title'),g('description'),g('link').strip()
        if f[0]=='bea': u=u.replace('http://','https://')
        if t and re.match(r'https://[\w.]+\.gov/',u) and d<=TODAY: o.append([f[0],d,t[:260],'' if s[:60]==t[:60] else cut(s),u])
    return sorted(o,key=lambda x:x[1],reverse=True)[:25]
M={m:i+1 for i,m in enumerate('January February March April May June July August September October November December'.split())}
def fomc():
    t=get('https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm').decode('utf8','replace'); o=[]
    for y,b in re.findall(r'(?s)>(20\d\d) FOMC Meetings(.*?)(?=>20\d\d FOMC Meetings|$)',t):
        for m,d in re.findall(r'(?s)fomc-meeting__month[^>]*>\s*(?:<strong>)?([A-Za-z/]+).*?fomc-meeting__date[^>]*>\s*([\d\-–]+)',b):
            m=m.split('/')[-1]; m=M.get(m) or next((v for k,v in M.items() if k[:3]==m[:3]),None); e=re.split('[-–]',d)[-1]
            if m and e: o.append([f'{y}-{m:02d}-{int(e):02d}','fomc','',''])
    return o
def bea():
    o=year('full')
    try: o+=year('next-year')              # published in the autumn; absent earlier in the year
    except Exception as e: print('bea next year',type(e).__name__)
    return o
def year(page):
    t=get('https://www.bea.gov/news/schedule/'+page).decode('utf8','replace'); o=[]; y=int(re.search(r'Year (20\d\d)',clean(t)).group(1)) if re.search(r'Year (20\d\d)',clean(t)) else NOW.year
    for r in re.findall(r'(?s)<tr[^>]*>(.*?)</tr>',t):
        m=re.search(r'release-date[^>]*>\s*([A-Z][a-z]+) (\d+)',r); n=re.search(r'(?s)release-title[^>]*>(.*?)</td>',r)
        if m and n and m[1] in M:
            n=clean(n[1]); k='pce' if 'Personal Income and Outlays' in n else 'gdp' if n.startswith(('GDP','Gross Domestic Product')) and 'State' not in n and 'County' not in n and 'Industry' not in n[:25] else 'trade' if 'Trade in Goods and Services' in n else ''
            if k: o.append([f'{y}-{M[m[1]]:02d}-{int(m[2]):02d}',k,n,re.search(r'\d+:\d+ [AP]M',clean(r))[0] if re.search(r'\d+:\d+ [AP]M',clean(r)) else ''])
    return o
def census():
    t=get('https://www.census.gov/economic-indicators/calendar-listview.html').decode('utf8','replace'); o=[]
    for r in re.findall(r'(?s)<tr.*?</tr>',t):
        c=[clean(x) for x in re.findall(r'(?s)<td.*?</td>',r)]
        if len(c)<4: continue
        k='retail' if c[0].startswith('Advance Monthly Sales') else 'housing' if c[0].startswith('New Residential Construction') else 'durable' if c[0].startswith('Advance Report on Durable') else ''; m=re.match(r'([A-Z][a-z]+) (\d+), (\d{4})',c[1])
        if k and m: o.append([f'{m[3]}-{M[m[1]]:02d}-{int(m[2]):02d}',k,c[3],c[2]])
    return o
def main():
    try: old=json.load(open(OUT,encoding='utf8'))
    except (OSError,ValueError): old={'n':[],'c':[]}
    def safe(f,*a):
        try: return f(*a) or None
        except Exception as e: print(getattr(f,'__name__',''),a,type(e).__name__,str(e)[:80]); return None
    with cf.ThreadPoolExecutor(7) as ex:
        F=[(f[0],ex.submit(safe,feed,f)) for f in FEEDS]; C=[(k,ex.submit(safe,f)) for k,f in((('fomc',),fomc),(('pce','gdp','trade'),bea),(('retail','housing','durable'),census))]
    n=[y for k,f in F for y in (f.result() or [x for x in old['n'] if x[0]==k])]; c=[y for k,f in C for y in (f.result() or [x for x in old['c'] if x[1] in k])]
    o={'n':sorted(n,key=lambda x:x[1],reverse=True),'c':sorted(x for x in {tuple(x) for x in c} if x[0]>=(NOW.date()-D.timedelta(30)).isoformat())}
    print(len(o['n']),'items,',len(o['c']),'dates')
    if o['n']!=old['n'] or [list(x) for x in o['c']]!=old['c']:
        with open(OUT,'w',encoding='utf8') as f: json.dump(o,f,ensure_ascii=False,separators=(',',':'))
main()
