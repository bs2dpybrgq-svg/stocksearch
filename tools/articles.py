"""Articles about our companies from news sites. Writes alphalens/articles.json: headline, site, date and address only, so a click opens the article at its publisher.
The index is the open data of the GDELT Project (https://www.gdeltproject.org), free for any use with a credit and a link. Four files an hour, each read once."""
import concurrent.futures as cf,datetime as D,html,io,json,os,re,urllib.request,zipfile
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.environ.get('SITE') or os.path.join(HERE,'..','alphalens'); OUT=os.path.join(SITE,'articles.json')
NOW=D.datetime.now(D.timezone.utc); KEEP=45; MOST=1500; BACK=int(os.environ.get('BACK') or 24)   # days kept, articles kept, hours to look back on the first run
# Sites whose articles open without a subscription, checked on 2026-12-29, and the name shown
SITES={'reuters.com':'Reuters','apnews.com':'AP News','cnbc.com':'CNBC','cnn.com':'CNN','bbc.com':'BBC','bbc.co.uk':'BBC','theguardian.com':'The Guardian','npr.org':'NPR','marketplace.org':'Marketplace','cbsnews.com':'CBS News','nbcnews.com':'NBC News','abcnews.go.com':'ABC News','usatoday.com':'USA Today','foxbusiness.com':'Fox Business','yahoo.com':'Yahoo','finance.yahoo.com':'Yahoo Finance','forbes.com':'Forbes','time.com':'Time','semafor.com':'Semafor','independent.co.uk':'The Independent','cbc.ca':'CBC','dw.com':'DW','aljazeera.com':'Al Jazeera','euronews.com':'Euronews','channelnewsasia.com':'CNA','nasdaq.com':'Nasdaq','kiplinger.com':'Kiplinger','fool.com':'The Motley Fool',
'techcrunch.com':'TechCrunch','wired.com':'Wired','arstechnica.com':'Ars Technica','engadget.com':'Engadget','zdnet.com':'ZDNET','cnet.com':'CNET','gizmodo.com':'Gizmodo','pcmag.com':'PCMag','9to5mac.com':'9to5Mac','macrumors.com':'MacRumors','androidpolice.com':'Android Police','windowscentral.com':'Windows Central','tomshardware.com':'Tom’s Hardware','theregister.com':'The Register','siliconangle.com':'SiliconANGLE','geekwire.com':'GeekWire','space.com':'Space.com','spacenews.com':'SpaceNews',
'electrek.co':'Electrek','insideevs.com':'InsideEVs','motor1.com':'Motor1','caranddriver.com':'Car and Driver','motortrend.com':'MotorTrend','carscoops.com':'Carscoops','jalopnik.com':'Jalopnik','flightglobal.com':'FlightGlobal','breakingdefense.com':'Breaking Defense','defensenews.com':'Defense News','freightwaves.com':'FreightWaves','retaildive.com':'Retail Dive','fooddive.com':'Food Dive','supplychaindive.com':'Supply Chain Dive','biopharmadive.com':'BioPharma Dive','bankingdive.com':'Banking Dive','utilitydive.com':'Utility Dive','constructiondive.com':'Construction Dive','fiercepharma.com':'Fierce Pharma','fiercebiotech.com':'Fierce Biotech','pharmacytimes.com':'Pharmacy Times','insurancejournal.com':'Insurance Journal','oilprice.com':'OilPrice','rigzone.com':'Rigzone','worldoil.com':'World Oil','hydrocarbonprocessing.com':'Hydrocarbon Processing','mining.com':'Mining.com',
'prnewswire.com':'PR Newswire','globenewswire.com':'GlobeNewswire','businesswire.com':'Business Wire'}
WIRE={'prnewswire.com','globenewswire.com','businesswire.com'}   # announcements: kept only when the company itself speaks
# Names people use for large companies, next to the full name from the filings
ALSO={'META':['Meta','Instagram','WhatsApp'],'GOOGL':['Google','Waymo','YouTube'],'AMZN':['AWS'],'MSFT':['Xbox','LinkedIn'],'BRK-B':['Berkshire'],'JPM':['JPMorgan'],'DIS':['Disney','Walt Disney'],'XOM':['Exxon'],'LLY':['Lilly'],'JNJ':['J&J'],'PG':['P&G'],'PEP':['Pepsi'],'HD':['Home Depot'],'UNH':['UnitedHealth'],'TMUS':['T-Mobile'],'MU':['Micron'],'LMT':['Lockheed'],'NOC':['Northrop'],'F':['Ford'],'GM':['GM'],'DAL':['Delta Airlines'],'UAL':['United Airlines'],'AAL':['American Airlines'],'UPS':['UPS'],'HOOD':['Robinhood'],'PLTR':['Palantir'],'SMCI':['Super Micro'],'ANET':['Arista'],'DELL':['Dell'],'LULU':['Lululemon'],'PTON':['Peloton'],'MAR':['Marriott'],'HLT':['Hilton'],'EXPE':['Expedia'],'BKNG':['Booking.com'],'RCL':['Royal Caribbean'],'CCL':['Carnival Cruise'],'NCLH':['Norwegian Cruise'],'CVX':['Chevron'],'GS':['Goldman'],'BA':['Boeing'],'AMD':['AMD'],'KSS':["Kohl's"],'AAPL':['iPhone maker Apple'],'SNDK':['SanDisk'],'WMT':["Sam's Club"],'CMG':['Chipotle'],'KHC':['Kraft Heinz'],'GE':['GE Aerospace']}
# One-word names that mean the company wherever they stand in a headline. Every other one-word name needs a business word or its ticker beside it
SURE=set('Apple Microsoft Nvidia NVIDIA Google Alphabet Amazon AWS Meta Instagram WhatsApp YouTube Waymo Xbox LinkedIn Tesla Netflix Intel AMD Broadcom Qualcomm IBM Oracle Salesforce Adobe PayPal Uber Lyft Airbnb DoorDash Walmart Costco Starbucks Nike Disney Comcast Verizon AT&T T-Mobile Boeing Ford GM UPS FedEx ExxonMobil Exxon Chevron ConocoPhillips Pfizer Merck Moderna Lilly AbbVie Amgen Biogen Medtronic PepsiCo Pepsi Coca-Cola McDonald\'s Wendy\'s Chipotle Domino\'s Kroger Walgreens Macy\'s Lowe\'s Lululemon Mattel Peloton GoPro Roku Reddit Pinterest Coinbase Robinhood Mastercard JPMorgan Goldman BlackRock Blackstone Citigroup Caterpillar Honeywell Lockheed Northrop Palantir Micron SanDisk Sandisk Dell HP Cisco Marriott Hilton Expedia Micron Supermicro Qualcomm P&G J&J Kohl\'s Hershey Nordstrom Halliburton Nucor ServiceNow Snowflake Shopify Zillow Etsy eBay'.split())
BIZ=r"(?i:Inc|Corp|Corporation|Company|Co|Group|Holdings|Technologies|Pharmaceuticals|Therapeutics|shares|earnings|revenue|profit|sales|CEO|CFO|reports|announces|names|appoints|completes|acquires|buys|sells|raises|cuts|opens|closes|launches|posts|stores?|files|receives|wins|signs|expands|agrees|plans|unveils|introduces|secures|prices|declares|provides|enters|joins|hires|says|will|wants|is|has|faces|recalls|cancels|settles|pays|beats|misses|to (?:acquire|buy|sell|cut|close|open|build|pay|test|launch|invest|add|raise|merge))\b"
# Lawyers looking for clients, job ads, shopping offers, and headlines that tell people what to buy
NO=re.compile(r"(?i)class action|\blaw (firm|offices|group)|\bLLP\b|\bLLC (reminds|announces)|stockholders? who|shareholder alert|stock news:|investors? (who|with|should|to contact)|securities (fraud|law|litigation|class)|\bsued for\b.*(securities|discuss)|lead plaintiff|investigat\w+ (on behalf|claims|for)|encourages|contact (the|us|our)|your rights|insurance journal jobs|\bjobs? at\b|promo codes?|coupon|discount|\bdeals?\b.*\b(off|save|best|today)\b|\b(best|top|early|year-end|after-christmas)\b.*\b(deals?|sales?)\b|save (up to )?\$?\d|\d+% off|\bon sale\b|cheapest|lowest price|gift guide|stocks? to (buy|sell|own|watch|hold|avoid)|(should|would|could) (you|i)\b|\bi'd\b|\bi (bought|sold|own|tried|tested|replaced|switched|asked|used)\b|better (buy|stock)|(top|best|favorite)[\w -]* stocks?|\ba (strong |screaming |good |smart )?(buy|sell)\b|time to (buy|sell)|\bbuy (now|before|and hold|the dip|for|in|right)|prediction|price target|millionaire|retire(ment)? (rich|on|account)|\$1,?000\b|\$10,?000\b|\$3,?000\b|(could|will|to) (hit|soar|skyrocket|double|triple|surge|reach|be worth) |where [\w ]+ stock will be|if wall street is right|undervalued|overvalued|value trap|stock (forecast|picks?|split)|dividend (stocks?|king|aristocrat)|passive income|here'?s |here (are|is)|what to know|how to\b|wordle|horoscope|obituar|recap:|\breview\b|hands-on|\bvs\.? |to present at|to participate in|presents? at the|conference call|watch live|live updates|podcast|quiz|cheaper|record low|gives? away|clearance|near-zero|under \$\d|gadgets|hot rod|restomod|supercar|for sale\b|auction|cancell?ed by|streaming release|\bstar\b|season \d|trailer|\b(man|woman|teen|teens|couple|tourists?|pranksters?|police|arrested|robbery|stabb\w+|shooting)\b|class-action|draws .*crowds|nyt |hints?\b.*answers?|(great|bad|good) news for|history says|\bmy \w+|wallpapers?|alternatives|living with|credit card|reasonably reliable|rising in value|reputation for|readers:|stickers|winners\b|gift|smart tv|laptop|price tag|best picks|\bfree for everyone|ranked\b|explained|you (don't|need|can|want)|\byour\b")
# Shopping tips, gadget tests, curiosities, and headlines that quote an insult: none of them is news about a company
TIP=re.compile(r"(?i)\b(best|lowest|cheapest|record-low) (price|deal)s?\b|\bprice yet\b|\bon sale\b|\d% off\b|\bdeals? (of the|on|at)\b(?=.*\$)|^I (found|tried|tested|bought|used|spent)\b|\bhands-on\b|\bFPS\b|\bnuisance\b|\bclever trick|\b(free|new) (\w+ ){0,4}(tool|app|mod) (uses|lets)\b|\bhow to (get|watch|use|fix)\b|\bretards?\b|r\*tard|\br-word\b|\bslur\b|\bidiots?\b|\bstupid\b")
# What an investor would want to know. A headline without one of these words is a tip, a gadget or gossip
BUSY=re.compile(r"(?i)\b(sales?|sells?|sold|best-?selling|sluggish|revenue|profits?|margins?|earnings|quarter|guidance|forecasts?|outlook|results|dividend|buybacks?|repurchase|CEO|CFO|chief|chairman|board|appoints?|names|resigns?|steps down|layoffs?|lays? off|job cuts|jobs|hiring|workers|union|strikes?|lawsuits?|sues?|sued|court|judge|jury|trial|antitrust|monopoly|regulators?|FTC|DOJ|FCC|FDA|FAA|NHTSA|EU|SEC|probes?|investigat\w+|recalls?|bans?|banned|fine[ds]?|penalt\w+|settle\w*|approv\w+|clears|blocklist|tariffs?|export|acqui\w+|merger|merges?|takeover|buys|bid|stake|spin-?off|spins? off|IPO|invests?|investments?|billion|million|\$\d+[MB]|bn|factory|factories|plants?|production|produc\w+ (cut|line)|supply|suppliers?|supplier|shortage|chip business|market share|rivals?|compet\w+|contracts?|orders?|deliver(y|ies)|shipments?|stores?|openings?|closures?|closing|closes|expan\w+|enters|exits?|strategy|partners?|partnership|agreement|licensing|deal with|signs|raises?|hikes?|cuts?|price (cuts?|hikes?|increases?)|prices?|subscribers|hackers?|hacked|breach|outage|patents?|bankrupt\w*|debt|loan|bonds?|upgrades? to|data cent(er|re)s?|robotaxis?|driverless|drug|vaccine|launch(es|ed)?|satellites?|to test|shuts?|shutdown|electric vehicle|EV|gamble|moat|boom|risks?)\b")
BANKS={'GS','MS','JPM','BAC','WFC','C','JEF','EVR','SF','RJF'}; VIEW=re.compile(r"(?i)\b(says?|sees?|experts?|attractive|picks?|analysts?|upgrades?|downgrades?|S&P|stocks?|strategists?)\b")   # a bank quoted about others is not news about the bank
OPIN=re.compile(r"(?i)\bstocks?\b|\binvestors?\b|\bshares\b|\bthis is\b|\bforget\b|\breset\b|\bmaybe\b|\?")   # extra care with a site that mostly writes opinions
PATH=re.compile(r"(?i)/(pro|select|video|videos|shopping|deals|coupons|advisor|sponsored|personal-finance|jobs|horoscopes?|games?|puzzles?|recipes?)/")
NAMES='The Motley Fool|Nasdaq|CNBC|Reuters|AP News|Forbes|Fox Business|CBS News|NBC News|ABC News|BBC(?: News)?|The Guardian|The Independent|Independent|CBC(?: News)?|DW|Al Jazeera|Euronews|CNA|TechCrunch|WIRED|Engadget|CNET|ZDNET|Gizmodo|PCMag|Yahoo[\\w ]*|Rigzone|MINING\\.COM|OilPrice\\.com|Tom\'s Hardware|SiliconANGLE|Retail Dive|Food Dive|Kiplinger|Ars Technica|The Register|Business Wire|Insurance Journal|9to5Mac|InsideEVs(?: Photos)?|Carscoops|Jalopnik|Motor1\\.com|Car and Driver|MotorTrend|Space|Windows Central|Android Police|Breaking Defense|Defense News|FlightGlobal|TIME|Time|Semafor|Marketplace|World Oil|USA Today|NPR'
TAIL=re.compile(r"\s*(?:[|\-–—:]+\s*(?:"+NAMES+r")\s*)+$",re.I); LEAD=re.compile(r"^(?:"+NAMES+r")\s*[|]\s*",re.I)
def names():
    C=json.load(open(os.path.join(SITE,'companies.json'),encoding='utf8')); W={}
    for t,(n,*_) in C.items():
        n=re.sub(r"\s+(Class [A-C]|Inc\.?|Corp\.?|Holdings|Group)$",'',re.sub(r'^The ','',n)).strip()
        for x in [n,*ALSO.get(t,[])]:
            if len(x)>1: W.setdefault(x,t)
    for x in ('Nasdaq','Q2','Team'): W.pop(x,None)      # in a headline: the exchange, the quarter, any team
    return C,W
def matcher(C,W):
    L=sorted(W,key=len,reverse=True); rx=re.compile(r"(?<![\w’'&.-])("+'|'.join(re.escape(n) for n in L)+r")(?![\w&]|-\w|\.\w)")
    tick=re.compile(r'\((?:(?:NYSE|NASDAQ|Nasdaq|NYSE American): ?)?([A-Z]{2,5})\)')
    def f(title,orgs,wire):
        o=[]
        for m in tick.finditer(title):
            if m[1] in C and C[m[1]][0].split()[0].lower() in title.lower(): o.append(m[1])
        for m in rx.finditer(title):
            n,t=m[1],W[m[1]]
            if n=='HP' and re.search(r'[\d,]+ $',title[:m.start()]): continue      # horsepower
            near=re.match(r"(?:['’]s?)?,? "+BIZ,title[m.end():]) or f'({t})' in title
            if ' ' not in n and n not in SURE and not near: continue
            if ' ' in n and n.lower() not in orgs and not near: continue
            o.append(t)
        if wire: o=[t for t in o if title.startswith(C[t][0].split()[0]) or any(title.startswith(x) for x in ALSO.get(t,[]))][:1]
        return list(dict.fromkeys(o))[:3]
    return f
def read(stamp):
    try:
        if os.environ.get('GKG'): b=open(os.path.join(os.environ['GKG'],stamp+'.zip'),'rb').read()
        else:
            with urllib.request.urlopen(urllib.request.Request(f'https://data.gdeltproject.org/gdeltv2/{stamp}.gkg.csv.zip',headers={'User-Agent':'public-filings-client/1.0'}),timeout=40) as r: b=r.read()
        z=zipfile.ZipFile(io.BytesIO(b)); return stamp,[x for x in rows(z.read(z.namelist()[0]).decode('utf8','replace'))]
    except Exception: return stamp,None
def rows(text):
    for l in text.split('\n'):
        c=l.split('\t')
        if len(c)<27 or c[3] not in SITES: continue
        m=re.search(r'<PAGE_TITLE>(.*?)</PAGE_TITLE>',c[26])
        if m and re.match(r'https?://[\w.-]+/[^\s"<>]+$',c[4]) and ('.'+c[4].split('/')[2].lower()).endswith('.'+c[3]) and not PATH.search(c[4]): yield c[1],c[3],(lambda t:re.sub(r'\s*\|[^|]*$','',t) if c[3]=='theguardian.com' else t)(LEAD.sub('',TAIL.sub('',re.sub(r'\s+',' ',html.unescape(html.unescape(m[1])).replace('\xa0',' ')).strip())).strip()),c[4],c[13].lower()
def alike(a,b):
    a,b=(set(re.findall(r'[a-z0-9]{2,}',x.lower()))-{'the','and','for','of','to','in','as','its','is','on','with','at'} for x in (a,b)); return len(a&b)/max(1,len(a|b))>=.4
def main():
    try: old=json.load(open(OUT,encoding='utf8'))
    except (OSError,ValueError): old={'to':'','a':[]}
    C,W=names(); f=matcher(C,W); q=NOW.replace(minute=NOW.minute//15*15,second=0,microsecond=0); key=lambda s:re.sub(r'\W+','',s.lower())[:48]
    S=[x for x in ((q-D.timedelta(minutes=15*i)).strftime('%Y%m%d%H%M%S') for i in range(1,BACK*4+1)) if x>old['to']]
    old['a']=[x for x in old['a'] if not TIP.search(x[2]) and not (x[4]==['TISI'] and 'TEAM' not in x[2])]      # a rule added later also cleans what is already in the list
    A={x[3]:x for x in old['a']}; T={key(x[2]) for x in old['a']}; got=[]
    with cf.ThreadPoolExecutor(4) as ex:
        for s,R in ex.map(read,S):
            if R is None: continue
            got.append(s)
            for d,site,title,u,orgs in R:
                k=key(title); u=re.sub(r'^http:','https:',u)
                if u in A or k in T or not 24<=len(title)<=150 or NO.search(title) or TIP.search(title) or '\u00e2\u20ac' in title or site not in WIRE and not BUSY.search(title) or site=='fool.com' and OPIN.search(title): continue
                t=f(title,orgs,site in WIRE)
                if not t or t[0] in BANKS and VIEW.search(title) or any(x[4][0]==t[0] and alike(x[2],title) for x in A.values()): continue
                A[u]=[f'{d[:4]}-{d[4:6]}-{d[6:8]}T{d[8:10]}:{d[10:12]}Z',SITES[site],title,u,t]; T.add(k)
    since=(NOW-D.timedelta(KEEP)).strftime('%Y-%m-%d'); a=sorted((x for x in A.values() if x[0]>=since),key=lambda x:x[0],reverse=True)[:MOST]
    print(len(got),'files of',len(S),',',len(a),'articles about',len({t for x in a for t in x[4]}),'companies')
    if got and (a!=old['a'] or not old['to']):
        with open(OUT,'w',encoding='utf8') as h: json.dump({'to':max(got),'a':a},h,ensure_ascii=False,separators=(',',':'))
if __name__=='__main__': main()
