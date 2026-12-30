"""The price of the SPY fund, which follows the S&P 500, at the end of each quarter. Writes alphalens/spy.json for the comparison on the portfolio page.

A 13F report gives the value and the number of shares of every holding on the last day of a quarter, so value / shares is that day's closing price. The reports are public.
Bridgewater has held the fund for many years; another filer is asked when a quarter is missing. The result is saved only when it agrees with closing prices that are already known.
"""
import json,os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','alphalens','spy.json'); SPY='78462F103'; SINCE='2015-01-01'
WHO=['1350694','850529','1029160']        # Bridgewater, Fisher, Soros
KNOWN={'2021-12-31':474.96,'2022-12-31':382.43,'2023-12-31':475.31,'2024-12-31':586.08}
def price(rows):
    """rows: the table of investors.table(); one row per CUSIP and kind, with value and shares."""
    r=(rows or {}).get((SPY,''))
    if not r or r[2]<1000: return None
    p=r[1]/r[2]; p=p*1000 if p<5 else p        # before 2023 values were written in thousands
    return round(p,2) if 100<p<5000 else None
def agrees(q): return all(abs(q[d]/p-1)<.004 for d,p in KNOWN.items() if d in q)
def smooth(q):
    A=sorted(q); return all(.6<q[b]/q[a]<1.6 for a,b in zip(A,A[1:]))
def main():
    import investors as I
    q=dict(json.load(open(OUT,encoding='utf8'))['q']) if os.path.exists(OUT) else {}; n0=dict(q)
    for cik in WHO:
        R=[]; j=json.loads(I.get('data.sec.gov',f'/submissions/CIK{int(cik):010d}.json')); R.append(j['filings']['recent'])
        for f in j['filings']['files']:
            if f['filingTo']>=SINCE: R.append(json.loads(I.get('data.sec.gov','/submissions/'+f['name'])))
        H=sorted({(f['reportDate'][i],f['accessionNumber'][i].replace('-','')) for f in R for i,t in enumerate(f['form']) if t=='13F-HR' and f['reportDate'][i]>=SINCE},reverse=True); left=60
        for d,acc in H:
            if d in q or not left: continue
            left-=1
            try: p=price(I.table(cik,acc))
            except Exception as e: print(cik,d,type(e).__name__,e); continue
            if p: q[d]=p
        print(cik,len(q),'quarters')
        if len(q)>=len({d for d,_ in H}): break
    if q==n0: return
    if not q or not agrees(q) or not smooth(q): sys.exit('The prices do not agree with known closing prices; keeping the previous file.')
    json.dump({'src':'SEC Form 13F','q':sorted(q.items())},open(OUT,'w',encoding='utf8'),separators=(',',':')); print('SPY',sorted(q.items())[-3:])
if __name__=='__main__': main()
