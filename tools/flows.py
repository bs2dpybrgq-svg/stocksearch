"""What each company spent on buying other companies and on research, and its goodwill, by year. Writes tools/flows.json for tools/finder.py.

One request to the SEC's public "frames" service answers for every company at once, so ten years take about forty requests. Old years rarely change: they are read again once a month, the last two years once a week.
"""
import gzip,json,os,re,sys,time,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'flows.json'); UA=os.environ.get('SEC_USER_AGENT') or 'public-filings-client/1.0'
TAGS={'acq':['PaymentsToAcquireBusinessesNetOfCashAcquired','PaymentsToAcquireBusinessesAndInterestInAffiliates','PaymentsToAcquireBusinessesGross'],'rd':['ResearchAndDevelopmentExpense','ResearchAndDevelopmentExpenseExcludingAcquiredInProcessCost'],'gw':['Goodwill']}
def get(tag,frame):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(f'https://data.sec.gov/api/xbrl/frames/us-gaap/{tag}/USD/{frame}.json',headers={'User-Agent':UA,'Accept-Encoding':'gzip'}),timeout=60) as r:
                b=r.read(); return json.loads(gzip.decompress(b) if r.headers.get('Content-Encoding')=='gzip' else b)['data']
        except urllib.error.HTTPError as e:
            if e.code==404: return []
            time.sleep(3+i*5)
        except OSError: time.sleep(3+i*5)
    raise RuntimeError(tag+' '+frame)
def main():
    now=time.gmtime(); year=now.tm_year; rows=open(os.path.join(HERE,'..','alphalens','data.js'),encoding='utf8').read().split('`')[1].strip().split('\n'); ours={int(l.split('|')[2]) for l in rows}
    old=json.load(open(OUT,encoding='utf8')) if os.path.exists(OUT) else {'at':{},'c':{}}; at,C=old['at'],old['c']; today=int(time.time()//86400); n=0
    for y in range(year-10,year+1):
        if today-at.get(str(y),0)<(7 if y>=year-1 else 30) and '--all' not in sys.argv: continue
        for k,T in TAGS.items():
            for t in reversed(T):               # the first name wins where a company uses both
                for x in get(t,f'CY{y}Q4I' if k=='gw' else f'CY{y}'):
                    if x['cik'] in ours: C.setdefault(str(x['cik']),{}).setdefault(k,{})[str(y)]=round(x['val']/1e6,1)
                time.sleep(.15); n+=1
        at[str(y)]=today
    if n: json.dump({'at':at,'c':dict(sorted(C.items(),key=lambda x:int(x[0])))},open(OUT,'w',encoding='utf8'),separators=(',',':')); print(n,'requests,',len(C),'companies')
if __name__=='__main__': main()
