"""Build a reviewed finals/standings candidate. Never publish from this script."""
from pathlib import Path
from bs4 import BeautifulSoup
from datetime import datetime
from zoneinfo import ZoneInfo
import argparse,json,urllib.request

def read(url):
    with urllib.request.urlopen(url,timeout=30) as r:return r.read()
def scores(raw):
    rows=[]
    for e in json.loads(raw)['events']:
        if not e['status']['type']['completed']:continue
        c=e['competitions'][0]
        teams={t['homeAway']:t for t in c['competitors']}
        line=' · '.join(f"{teams[k]['team']['abbreviation']} {int(teams[k]['score'])}" for k in ('away','home'))
        rows.append(dict(id=e['id'],date=e['date'],score=line))
    return sorted(rows,key=lambda r:r['date'],reverse=True)

def standings(raw,old):
    rows={}
    for r in BeautifulSoup(raw,'html.parser').select('table')[1].select('tbody tr'):
        name,w,l,t,rank=[' '.join(x.stripped_strings) for x in r.select('td')][:5]
        team,= [n for n,_ in old if name.startswith(n)]
        rows[int(rank)]=[team,'–'.join([w,l]+([t] if int(t) else []))]
    assert len(rows)==16 and len(set(n for n,_ in rows.values()))==16
    return [rows[i] for i in range(1,17)]

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--input',type=Path,help='Directory containing ESPN week and NFL standings files')
    p.add_argument('--season',type=int,required=True)
    p.add_argument('--week',type=int,required=True)
    p.add_argument('--phase',type=int,default=2)
    p.add_argument('--apply',action='store_true')
    a=p.parse_args()
    data=Path('data')
    path=data/'week.json'
    w=json.loads(path.read_text())
    url=f'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?seasontype={a.phase}&week={a.week}&dates={a.season}'
    raw=(a.input/'week').read_bytes() if a.input else read(url)
    event=json.loads(raw)
    assert event['week']['number']==a.week and event['season']['year']==a.season and event['season']['type']==a.phase
    finals=scores(raw)
    assert finals and len(set(x['id'] for x in finals))==len(finals)
    fp=data/'finals.json'
    snapshot=dict(season=a.season,phase=a.phase,week=a.week,finals=finals)
    if fp.exists():
        last=json.loads(fp.read_text())
        assert (a.season,a.phase,a.week)>=(last['season'],last['phase'],last['week'])
        if all(last[k]==snapshot[k] for k in ['season','phase','week']):
            assert {r['id'] for r in last['finals']} <= {r['id'] for r in finals}
            print('New or corrected:',[r['score']for r in finals if r not in last['finals']])
    if a.phase==2:
        nfl=json.loads((data/'edition-2026-12-25.json').read_text())['standings']
        seeds=standings((a.input/'standings').read_bytes() if a.input else read(nfl),w['seeds'])
        for name,record in seeds:
            assert sum(map(int,record.split('–')))>=sum(map(int,dict(w['seeds'])[name].split('–')))
        w['seeds']=seeds
        w['north']=[[name,*map(int,record.split('–'))]for name,record in seeds if name in {'Chicago','Green Bay','Detroit','Minnesota'}]
    print('Finals',len(finals),'NFC',w['seeds'])
    if a.apply:
        for f,value in [(fp,snapshot),(path,w)]:
            f.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
