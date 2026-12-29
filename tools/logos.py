"""Logos of the companies in the investor portfolios: the icon each company uses on its own website, saved once to alphalens/logos/TICKER.png so that visitors load nothing from elsewhere.
The addresses are in tools/held.json. A company without an icon gets its first letter on the site. To replace a logo, delete its file."""
import json,os,re,struct,sys,time,urllib.request
HERE=os.path.dirname(os.path.abspath(__file__)); DIR=os.path.join(HERE,'..','alphalens','logos')
def path(t): return os.path.join(DIR,re.sub(r'^(CON|PRN|AUX|NUL|COM\d|LPT\d)$',r'\1_',t)+'.png')      # names Windows cannot store
def read(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (compatible; StockSearch logos)'}),timeout=15) as r: b=r.read(400000)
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
def main():
    os.makedirs(DIR,exist_ok=True); L=json.load(open(os.path.join(HERE,'held.json'),encoding='utf8'))['logos']; todo=[t for t in L if not os.path.exists(path(t))]; n=0; t0=time.time()
    for t in todo:
        if time.time()-t0>400: break
        if b:=logo(L[t]):
            with open(path(t),'wb') as f: f.write(b)
            n+=1
    print('logos: added',n,'of',len(todo),'missing. Still without one:',*[t for t in L if not os.path.exists(path(t))])
if __name__=='__main__': main()
