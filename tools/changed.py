"""Exit 0 when the data differs from the last commit in more than its time stamps, or the last commit of it is a day old. Used by the hourly run."""
import json,re,subprocess,sys,time
def old(p): return subprocess.run(['git','show','HEAD:'+p],capture_output=True,text=True,encoding='utf8').stdout
def now(p):
    try: return open(p,encoding='utf8').read()
    except OSError: return ''
strip=lambda s:re.sub(r"(SNAPSHOT|UPDATED|MORE_AT) = '[^']*'",'',s)
if strip(old('alphalens/data.js'))!=strip(now('alphalens/data.js')): sys.exit(0)
if strip(old('alphalens/more.js'))!=strip(now('alphalens/more.js')): sys.exit(0)
def body(s):
    try: d=json.loads(s); d.pop('u',None); return d
    except ValueError: return s
if any(body(old(p))!=body(now(p)) for p in('alphalens/feed.json','alphalens/news.json','alphalens/investors.json','alphalens/ex.js','alphalens/articles.json','alphalens/finder.json','alphalens/spy.json')): sys.exit(0)
if subprocess.run(['git','status','--porcelain','alphalens/d','alphalens/f','alphalens/logos'],capture_output=True,text=True).stdout.strip(): sys.exit(0)
last=int(subprocess.run(['git','log','-1','--format=%ct','--','alphalens/meta.json'],capture_output=True,text=True).stdout or 0)
sys.exit(0 if time.time()-last>72000 else 1)
