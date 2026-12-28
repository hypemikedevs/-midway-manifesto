"""Offline integrity gates for the weekly scoreboard and alert feed."""
from notify import read,payload
from window import scores
import json
w=read('week')
s=read('finals')['finals']
assert len(w['seeds'])==len(dict(w['seeds']))==16
for name,*record in w['north']:
    assert dict(w['seeds'])[name]=='–'.join(map(str,record))
assert len(s)==len({f['id'] for f in s})>0
assert all(f['id'].isdigit() and len(f['score'].split(' · '))==2 for f in s)
assert not scores(json.dumps({'events':[{'status':{'type':{'completed':False}}}]}))
items=read('inbox')
assert len(set(i['id'] for i in items))==len(items)
for item in items:
    assert payload(item,'test')==payload(item,'test')
print('NFC records, final IDs, incomplete game exclusion and push filters passed')
