"""Verify the Dec 25 edition offline, comparing results, standings and individual totals."""
import json
from pathlib import Path
import re

def read(name):
    return json.loads(Path('data', name+'.json').read_text())

c, w, game = map(read, ['club','week','edition-2026-12-25'])
assert c['date']==game['date']==w['date']=='2026-12-25'
results=[re.search(r'FINAL ([WL]) (\d+) - (\d+)',g) for g in c['games']]
games=[r for r in results if r]
assert len(games)==15 and sum(r[1]=='W' for r in games)==12
assert (sum(int(r[2]) for r in games),sum(int(r[3]) for r in games))==(406,317)
assert results[15].groups()==('W','21','19')
assert len(w['seeds'])==16 and w['seeds'][1]==['Chicago','12–3']
for name,wins,losses in game['north']:
    assert [name,f'{wins}–{losses}'] in w['seeds']
assert w['opponent'] in c['games'][w['week']-1]
for row in game['quarters'][1:]:
    assert sum(map(int,row[1:5]))==int(row[-1])
assert game['plays'][-1][2]=='21–19'
assert sum(int(row[2]) for row in game['box']['receiving'][1:])==120
assert sum(int(row[2]) for row in game['box']['rushing'][1:])==123
assert sum(int(row[2]) for row in c['stats']['Rushing'][1:])==2013
assert c['stats']['Passing'][1][3]=='3039'
assert c['stats']['Receiving'][2][2]=='970'
assert c['stats']['Rushing'][1][2]=='815'
assert all(name in read('portraits') for name,*_ in game['stars'])
assert len(c['injury'])==2 and len(c['games'])==18
print('Christmas standings, totals, box score, roster art and schedule verified')
