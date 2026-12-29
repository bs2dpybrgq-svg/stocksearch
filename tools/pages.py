"""Write alphalens/companies.json: ticker -> [name, sector, date of the latest report], largest revenue first. worker/index.mjs reads it for the company pages and the site map."""
import json
raw=open('alphalens/data.js',encoding='utf8').read()
rows=[r.split('|') for r in raw[raw.index('const RAW = `')+13:raw.rindex('`')].strip().split('\n')]
out={r[0]:[r[1],r[3],r[17].split(',')[1]] for r in rows}
assert len(out)>1000 and all(len(v[2])==10 for v in out.values()),'data.js could not be read'
with open('alphalens/companies.json','w',encoding='utf8') as f: f.write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in out.items())+'\n}\n')
print(len(out),'companies')
