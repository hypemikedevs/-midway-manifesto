"""Run with saved ChicagoBears.com roster HTML. Check output before promotion."""
import json
import sys
from pathlib import Path
from bs4 import BeautifulSoup

html = BeautifulSoup(Path(sys.argv[1]).read_bytes(), 'html.parser')
photos = {}
for link in html.select_one('table').select('figure a'):
    name = link['title']
    photo = link.img['src'].replace('t_thumb_squared/t_lazy/', '')
    assert photo.startswith('https://static.clubs.nfl.com/image/upload/')
    assert link['href'].startswith('/team/players-roster/')
    photos[name] = dict(profile='https://www.chicagobears.com'+link['href'], photo=photo)
active = json.loads(Path('data/club.json').read_text())['roster']['Active'][1:]
assert set(photos) == {row[0] for row in active}
assert len(set(p['photo'] for p in photos.values())) == len(active)
print(json.dumps(photos, indent=2))
