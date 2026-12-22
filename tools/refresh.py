"""python -m pip install beautifulsoup4. Review generated candidate before promotion."""
import json, sys, re, urllib.request
from pathlib import Path
from bs4 import BeautifulSoup
from datetime import date

club='https://www.chicagobears.com/'
urls={k:club+v for k,v in dict(roster='team/players-roster/',stats='team/stats',schedule='schedule/',depth='team/depth-chart',injury='team/injury-report',moves='team/transactions',news='news/').items()}
def read(k):
    raw=(Path(sys.argv[1])/k).read_bytes() if len(sys.argv)>1 else urllib.request.urlopen(urls[k],timeout=25).read()
    return BeautifulSoup(raw,'html.parser')
def text(e):return ' '.join(e.stripped_strings)
def rows(t):return [[text(c) for c in r.select('th,td')] for r in t.select('tr')]
def sections(k):return {text(t.caption):rows(t) for t in read(k).select('table')}
stats=read('stats').select('table')[6:]
labels='Passing Rushing Receiving Tackles Interceptions Kicking Punting Punt-returns Kick-returns'.split()
assert len(stats)==len(labels)
games=[]
for g in text(read('schedule')).split('REGULAR SEASON')[1].split('PRESEASON')[0].split('WEEK ')[1:]:
    games.append(re.split('Stats/Box|Box Score|Buy Tickets|Fly With',g)[0].strip())
assert len(games)==18
s=read('news')
news=[[text(a)[:160],club.rstrip('/')+a['href']] for a in s.select('a[href^="/news/"]') if len(text(a))>32][:8]
data=dict(date=date.today().isoformat(),urls=urls,roster=sections('roster'),depth=sections('depth'),
          stats=dict(zip(labels,map(rows,stats))),games=games,injury=[rows(t) for t in read('injury').select('table')],
          moves=rows(read('moves').table)[:10],news=news)
assert len(data['roster']['Active'])>40 and news
Path('candidate.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
