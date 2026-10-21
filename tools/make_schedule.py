import json, datetime as dt

# (num, section, title, pyq topic tags, keyword rule) ; kw = list of regex that pull a question from a shared tag into this chapter
CH = [
(1,"1A","Political Theory: Meaning and Approaches",["01 Political Theory: meaning & approaches"],None),
(2,"1A","Theories of the State I: Liberal, Neoliberal, Pluralist",["02 Theories of State"],None),
(3,"1A","Theories of the State II: Marxist, Post-colonial, Feminist",["02 Theories of State"],r"Marx|post-colonial|Eurocentr|feminist"),
(4,"1A","Justice I: Conceptions of Justice and Rawls",["03 Justice"],None),
(5,"1A","Justice II: Libertarian and Communitarian Critiques",["03 Justice"],r"communitarian|entitlement|Nozick"),
(6,"1A","Equality",["04 Equality"],None),
(7,"1A","Rights: Meaning, Theories and Kinds",["05 Rights"],None),
(8,"1A","Human Rights",["05 Rights"],r"[Hh]uman [Rr]ights|[Cc]ultural [Rr]elativism|universal"),
(9,"1A","Democracy I: Classical and Contemporary Theories",["06 Democracy"],None),
(10,"1A","Democracy II: Representative, Participatory, Deliberative",["06 Democracy"],r"[Dd]eliberat|[Pp]articipat|[Rr]epresentative"),
(11,"1A","Power, Hegemony, Ideology, Legitimacy",["07 Power, hegemony, ideology, legitimacy"],None),
(12,"1A","Liberalism",["08 Ideologies – Liberalism"],None),
(13,"1A","Socialism",["08 Ideologies – Socialism"],None),
(14,"1A","Marxism",["08 Ideologies – Marxism"],None),
(15,"1A","Fascism",["08 Ideologies – Fascism"],None),
(16,"1A","Gandhism",["09 IPT – Gandhi"],r"Gandhism"),
(17,"1A","Feminism",["08 Ideologies – Feminism"],None),
(18,"1A","End of Ideology, End of History, Post-modernism",["08 Ideologies – Postmodernism / End of ideology"],None),
(19,"1A","Dharmashastra",["09 IPT – Dharmashastra"],None),
(20,"1A","Arthashastra (Kautilya)",["09 IPT – Arthashastra"],None),
(21,"1A","Buddhist Traditions",["09 IPT – Buddhist tradition"],None),
(22,"1A","Sir Syed Ahmed Khan",["09 IPT – Sir Syed Ahmed Khan"],None),
(23,"1A","Sri Aurobindo",["09 IPT – Sri Aurobindo"],None),
(24,"1A","M.K. Gandhi",["09 IPT – Gandhi"],None),
(25,"1A","B.R. Ambedkar",["09 IPT – Ambedkar"],None),
(26,"1A","M.N. Roy",["09 IPT – M.N. Roy"],None),
(27,"1A","Plato",["10 WPT – Plato"],None),
(28,"1A","Aristotle",["10 WPT – Aristotle"],None),
(29,"1A","Machiavelli",["10 WPT – Machiavelli"],None),
(30,"1A","Hobbes",["10 WPT – Hobbes"],None),
(31,"1A","Locke",["10 WPT – Locke"],None),
(32,"1A","John Stuart Mill",["10 WPT – J.S. Mill"],None),
(33,"1A","Karl Marx",["10 WPT – Marx"],None),
(34,"1A","Antonio Gramsci",["10 WPT – Gramsci"],None),
(35,"1A","Hannah Arendt",["10 WPT – Arendt"],None),
(36,"1B","Indian Nationalism I: Strategies of the Freedom Struggle",["01 Nationalism – strategies of freedom struggle"],None),
(37,"1B","Indian Nationalism II: Perspectives on the National Movement",["01 Nationalism – perspectives"],None),
(38,"1B","Making of the Indian Constitution",["02 Making of the Constitution"],None),
(39,"1B","Salient Features I: Preamble, Fundamental Rights and Duties",["03 Constitution – Preamble","03 Constitution – FRs & Duties"],None),
(40,"1B","Salient Features II: DPSP, Parliamentary System, Amendment",["03 Constitution – DPSP","03 Constitution – Parliamentary system"],None),
(41,"1B","Salient Features III: Judicial Review and Basic Structure",["03 Constitution – Amendment, judicial review, basic structure"],None),
(42,"1B","Union Executive: Envisaged Role and Actual Working",["04 Organs – Executive"],None),
(43,"1B","Parliament: Envisaged Role and Actual Working",["04 Organs – Legislature"],None),
(44,"1B","The Supreme Court: Envisaged Role and Actual Working",["04 Organs – Judiciary"],None),
(45,"1B","State Government: Governor, Chief Minister, Legislature, High Courts",["04 Organs – Executive","04 Organs – Legislature","04 Organs – Judiciary"],r"Governor|Chief Minister|High Court|State [Ll]egislat|Legislative Council"),
(46,"1B","Grassroots Democracy",["05 Grassroots democracy"],None),
(47,"1B","Statutory Institutions I: ECI, CAG, Finance Commission, UPSC",["06 Statutory institutions / commissions"],None),
(48,"1B","Statutory Institutions II: NCSC, NCST, NCW, NHRC, NCM, NCBC",["06 Statutory institutions / commissions"],r"Scheduled|Women|Human Rights|NHRC|Minorit|Backward|NCW|NCSC|NCST"),
(49,"1B","Federalism",["07 Federalism"],None),
(50,"1B","Planning I: Nehruvian and Gandhian Perspectives, Planning and Public Sector",["08 Planning & economic development"],None),
(51,"1B","Planning II: Green Revolution, Land Reforms, Liberalisation",["08 Planning & economic development"],r"Green Revolution|[Ll]and|[Aa]grar|[Ll]iberali|[Rr]eform"),
(52,"1B","Caste, Religion and Ethnicity in Indian Politics",["09 Caste, religion, ethnicity"],None),
(53,"1B","Party System and Coalition Politics",["10 Party system"],None),
(54,"1B","Pressure Groups, Electoral Behaviour, Legislators' Profile",["10 Party system – electoral behaviour","10 Party system – pressure groups"],r"[Ll]egislator|[Pp]ressure group|[Vv]oting|[Ee]lectoral behaviour"),
(55,"1B","Social Movements",["11 Social movements"],None),
(56,"2A","Comparative Politics: Nature, Approaches, Limits",["01 Comparative politics: nature & approaches"],None),
(57,"2A","The State in Comparative Perspective",["02 State in comparative perspective"],None),
(58,"2A","Politics of Representation and Participation",["03 Representation & participation"],None),
(59,"2A","Globalisation",["04 Globalisation"],None),
(60,"2A","IR Approaches I: Idealist and Realist",["05 IR approaches – Realist","05 IR approaches – Idealist/Liberal"],None),
(61,"2A","IR Approaches II: Marxist, Functionalist, Systems",["05 IR approaches – Marxist","05 IR approaches – Functionalist/Systems"],None),
(62,"2A","Key Concepts I: National Interest, Security, Power, Balance of Power, Deterrence",["06 Key concepts – National interest","06 Key concepts – Security & power","06 Key concepts – Balance of power","06 Key concepts – Deterrence"],None),
(63,"2A","Key Concepts II: Transnational Actors, Collective Security, World Capitalist Economy",["06 Key concepts – Transnational actors","06 Key concepts – Collective security","06 Key concepts – World capitalist economy"],None),
(64,"2A","Changing International Order I: Superpowers, Cold War, Nuclear Threat",["07 Changing intl order – superpowers, Cold War, hegemony"],None),
(65,"2A","Changing International Order II: NAM, Soviet Collapse, Unipolarity",["07 Changing intl order – NAM","07 Changing intl order – superpowers, Cold War, hegemony"],r"NAM|[Nn]on-?[Aa]lign|[Uu]nipolar|hegemon|[Cc]ollapse|Soviet [Uu]nion|[Pp]ower transition|post-Cold"),
(66,"2A","Evolution of the International Economic System",["08 Intl economic system (Bretton Woods→WTO, NIEO)"],None),
(67,"2A","The United Nations",["09 United Nations"],None),
(68,"2A","Regionalisation of World Politics",["10 Regionalisation (EU, ASEAN, APEC, SAARC, NAFTA)"],None),
(69,"2A","Global Concerns I: Democracy, Human Rights, Gender Justice",["11 Global concerns – Human rights","11 Global concerns – Gender justice"],None),
(70,"2A","Global Concerns II: Environment, Terrorism, Nuclear Proliferation",["11 Global concerns – Environment","11 Global concerns – Terrorism","11 Global concerns – Nuclear proliferation"],None),
(71,"2B","Indian Foreign Policy I: Determinants and Institutions",["01 Foreign policy – determinants","01 Foreign policy – institutions"],None),
(72,"2B","Indian Foreign Policy II: Continuity and Change",["01 Foreign policy – continuity & change"],None),
(73,"2B","India and the Non-Aligned Movement",["02 India & NAM"],None),
(74,"2B","SAARC and South Asia as a Free Trade Area",["03 South Asia – regional cooperation/SAARC/SAFTA"],None),
(75,"2B","Look East to Act East",["03 South Asia – Look/Act East, NE, migration"],None),
(76,"2B","Impediments to Regional Cooperation",["03 South Asia – Look/Act East, NE, migration"],r"[Mm]igra|[Ii]nsurgen|[Ee]thnic|[Bb]order|[Ww]ater"),
(77,"2B","India and Its Neighbours",["03 South Asia – Pakistan","03 South Asia – Bangladesh","03 South Asia – Nepal","03 South Asia – Bhutan","03 South Asia – Sri Lanka","03 South Asia – Maldives"],None),
(78,"2B","India and the Global South",["04 Global South – Africa","04 Global South – Latin America","04 Global South – NIEO, WTO, South-South"],None),
(79,"2B","India and the USA",["05 Major powers – USA"],None),
(80,"2B","India and China",["05 Major powers – China"],None),
(81,"2B","India and Russia",["05 Major powers – Russia"],None),
(82,"2B","India, the EU and Japan",["05 Major powers – EU","05 Major powers – Japan"],None),
(83,"2B","India and the UN System",["06 India & UN system"],None),
(84,"2B","India and the Nuclear Question",["07 India & the nuclear question"],None),
(85,"2B","Recent Developments in Indian Foreign Policy",["08 Recent developments (West Asia, Afghanistan, Israel, world order)","03 South Asia – Afghanistan"],None),
]
assert [c[0] for c in CH]==list(range(1,86))

SLOTS=[("06:00",(0,30),"23:50Z prev day"),("13:30",(8,0),"07:20Z"),("21:00",(15,30),"14:50Z")]
IST=dt.timedelta(hours=5,minutes=30)
def row_time(d,slot):
    h,m=map(int,slot.split(':'))
    ist=dt.datetime(d.year,d.month,d.day,h,m)
    utc=ist-IST
    send=utc-dt.timedelta(minutes=40)
    return utc.strftime('%Y-%m-%dT%H:%MZ'), send.strftime('%Y-%m-%dT%H:%M:00Z')

rows=[]
def add(d,slot,kind,**kw):
    utc,send=row_time(d,slot)
    r={"ed":len(rows)+1,"date":d.isoformat(),"day":d.strftime('%a'),"slot_ist":slot,"slot_utc":utc,"send_later_at":send,"kind":kind}
    r.update(kw); rows.append(r)

# Phase 1: core, 20 Oct 21:00 -> 20 Nov 21:00
start=dt.date(2026,10,20); end=dt.date(2026,11,20)
slots=[]
d=start
while d<=end:
    for s,_,_ in SLOTS:
        if d==start and s!="21:00": continue
        slots.append((d,s))
    d+=dt.timedelta(days=1)
assert len(slots)==94
nextch=0; week=[]
mocks=[("I","Paper I: Political Theory and Indian Politics"),("II","Paper II: Comparative Politics and International Relations; India and the World"),("I","Paper I: Political Theory and Indian Politics"),("II","Paper II: Comparative Politics and International Relations; India and the World")]
mi=0
for i,(d,s) in enumerate(slots):
    if d.weekday()==6 and s=="21:00":
        add(d,s,"rev",title=f"Weekly revision: chapters {week[0]:02d}–{week[-1]:02d}",chapters=week[:]); week=[]; continue
    if nextch<85:
        n,sec,t,tags,kw=CH[nextch]; nextch+=1; week.append(n)
        add(d,s,"ch",ch=n,sec=sec,title=t,pyq_tags=tags,pyq_kw=("(?i)"+kw) if kw else None); continue
    if mi<4:
        p,name=mocks[mi]; mi+=1
        add(d,s,"mock",paper=p,title=f"Mock {mi}: {name}"); continue
    add(d,s,"audit",title="Audit: every syllabus subtopic and every PYQ 2013–2026 against the book",scope="core")
assert nextch==85 and mi==4 and rows[-1]["kind"]=="audit", (nextch,mi,rows[-1])

# Phase 2: revision cycles to Aug 2027
cyc=[0]
def nextpair():
    a=cyc[0]%85+1; b=(cyc[0]+1)%85+1; cyc[0]+=2
    return [a,b]
fmn=[4]; fmp=["I"]
def add_fm(d,s):
    fmn[0]+=1; p=fmp[0]; fmp[0]="II" if p=="I" else "I"
    add(d,s,"fm",paper=p,title=f"Full mock {fmn[0]}: Paper {p}")
def ca_due(d): return d.day==1
CA_MONTH=lambda d:(d.replace(day=1)-dt.timedelta(days=1)).strftime('%B %Y')

d=dt.date(2026,11,21); last=dt.date(2027,8,19)
saturday_count=0
while d<=last:
    phaseA = d<=dt.date(2027,2,17)
    phaseB = dt.date(2027,2,18)<=d<=dt.date(2027,5,23)
    phaseC = d>=dt.date(2027,5,24)
    # 06:00 revision sheet
    if phaseA or phaseC or (phaseB and d.weekday() in (0,2,4)):
        ch=nextpair(); add(d,"06:00","rv",chapters=ch,title=f"Revision sheet: chapters {ch[0]:02d} and {ch[1]:02d}")
    # 13:30 monthly current affairs
    if ca_due(d):
        add(d,"13:30","ca",month=CA_MONTH(d),title=f"PSIR current affairs: {CA_MONTH(d)}")
    # 21:00 mocks / audits
    if d in (dt.date(2027,2,17),dt.date(2027,5,23),dt.date(2027,8,15)):
        add(d,"21:00","audit",title="Audit: every syllabus subtopic and every PYQ 2013–2026 against the book",scope="full")
    elif phaseA and d.weekday()==5:
        add_fm(d,"21:00")
    elif phaseB and d.weekday()==5:
        saturday_count+=1
        if saturday_count%2==1: add_fm(d,"21:00")
    elif phaseC and d.weekday() in (2,5):
        add_fm(d,"21:00")
    d+=dt.timedelta(days=1)

# Monthly cumulative tests (6:00 PM IST): Day 15 of the core month, then the 15th of each month
mt_dates=[dt.date(2026,11,4)]+[dt.date(y,m,15) for y,m in [(2026,12),(2027,1),(2027,2),(2027,3),(2027,4),(2027,5),(2027,6),(2027,7),(2027,8)]]
for i,d in enumerate(mt_dates,1):
    add(d,"18:00","mt",title=f"Monthly cumulative test {i}: all chapters to date")
rows.sort(key=lambda r:r["slot_utc"])
for i,r in enumerate(rows,1): r["ed"]=i
meta={"title":"PSIR Optional — The Complete Book","started":"2026-10-20","rebuilt":"2026-10-20 (fresh build from zero, user choice)","mains_from":"2027-08-20","rows":rows}
json.dump(meta,open('/home/claude/book/schedule.json','w'),ensure_ascii=False,indent=1)
from collections import Counter
print(len(rows),Counter(r['kind'] for r in rows))
print(rows[0]); print([ (r['ed'],r['date'],r['slot_ist'],r['kind'],r.get('ch')) for r in rows[85:100]])
print(rows[-1])
