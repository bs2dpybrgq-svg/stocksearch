"""US exchange of every company on the site, from Nasdaq's public symbol directory. Writes alphalens/ex.js.
TradingView needs it: a bare ticker can open a foreign company (CON is Continental in Germany, Concentra in New York).
The SEC's own list is not enough, because it calls NYSE American companies NYSE. If the directory cannot be read, the last file stays."""
import os,re,sys,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','alphalens'); OUT=os.path.join(SITE,'ex.js')
# directory code -> TradingView prefix. NYSE Arca (P) and the Texas Stock Exchange (F) are listed there under AMEX, like NYSE American (A).
TV={'Q':'NASDAQ','N':'NYSE','A':'AMEX','P':'AMEX','F':'AMEX','Z':'CBOE'}
def read(name):
    r=urllib.request.Request(f'https://www.nasdaqtrader.com/dynamic/SymDir/{name}.txt',headers={'User-Agent':'public-filings-client/1.0'})
    L=urllib.request.urlopen(r,timeout=40).read().decode('utf8').splitlines()
    if not L[-1].startswith('File Creation Time'): raise ValueError(name+' is cut short')
    return [l.split('|') for l in L[1:-1]],L[-1].split(':',1)[1].strip()[:8]
def main():
    try: q,d=read('nasdaqlisted'); o,_=read('otherlisted')
    except Exception as e: print('exchanges: not read,',type(e).__name__,str(e)[:80]); return
    code={p[0]:'Q' for p in q}; code.update({p[0]:p[2] for p in o})
    T=[l.split('|')[0] for l in open(os.path.join(SITE,'data.js'),encoding='utf8').read().split('`')[1].strip().split('\n')]
    by={}
    for t in sorted(T):
        if x:=TV.get(code.get(t.replace('-','.'))): by.setdefault(x,[]).append(t)
    n=sum(map(len,by.values())); print('exchanges:',{k:len(v) for k,v in by.items()},'| not listed:',len(T)-n)
    if n<len(T)*.9: sys.exit('Too few companies matched; keeping the previous exchanges.')
    body='const LISTED = {\n'+',\n'.join(f"{k}: '{' '.join(v)}'" for k,v in sorted(by.items()))+'\n};\n'
    old=open(OUT,encoding='utf8').read() if os.path.exists(OUT) else ''
    if old.split('\n',1)[-1]==body: return       # only the date would change
    with open(OUT+'.tmp','w',encoding='utf8',newline='\n') as f: f.write(f'// US exchange of each company, as TradingView names it. Source: Nasdaq symbol directory, {d[4:]}-{d[:2]}-{d[2:4]}. Written by tools/exchanges.py.\n'+body)
    os.replace(OUT+'.tmp',OUT)
if __name__=='__main__': main()
