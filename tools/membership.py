import json,re,collections
S=[r for r in json.load(open('/home/claude/book/schedule.json'))['rows'] if r['kind']=='ch']
B=json.load(open('/home/claude/book/data/pyq.json'))
land=collections.defaultdict(list)
for r in S:
    paper="I" if r["sec"].startswith("1") else "II"
    kw=re.compile(r["pyq_kw"]) if r.get("pyq_kw") else None
    others=[o for o in S if o['ch']!=r['ch'] and o.get('pyq_kw') and set(o['pyq_tags'])&set(r['pyq_tags'])]
    for i,p in enumerate(B):
        if p['p']!=paper or p['t'] not in r['pyq_tags']: continue
        if kw:
            if not kw.search(p['x']): continue
        elif any(re.search(o['pyq_kw'],p['x']) for o in others): continue
        land[i].append(r['ch'])
orph=[i for i in range(len(B)) if i not in land]
dup={i:v for i,v in land.items() if len(v)>1}
print('orphans',len(orph)); [print(' ',B[i]['y'],B[i]['p'],B[i]['q'],B[i]['t'],B[i]['x'][:80]) for i in orph]
print('multi',len(dup)); [print(' ',B[i]['y'],B[i]['p'],B[i]['q'],v,B[i]['x'][:80]) for i,v in dup.items()]
