"""Send one topic notification after publication, or preview without credentials."""
import datetime as dt, hashlib, json, os, sys, time, urllib.request, uuid
from pathlib import Path

BASE='https://hypemikedevs.github.io/-midway-manifesto/'
def read(name):
    return json.loads(Path('data',name+'.json').read_text())

def payload(item,app):
    topic=item['topic']
    assert topic in ('news','playoffs','kickoff','injuries','games','updates')
    assert item['route'] in ('war','hall','field','huddle','arcade','tunnel','vault','lake','manifesto')
    token=uuid.UUID(bytes=hashlib.sha256((app+':'+item['id']).encode()).digest()[:16],version=4)
    return dict(app_id=app,headings={'en':item['title']},contents={'en':item['body']},
                url=BASE+'#'+item['route'],target_channel='push',ttl=3600 if topic=='kickoff' else 21600,
                filters=[dict(field='tag',key=topic,relation='=',value='1')],idempotency_key=str(token))

def main():
    now=dt.datetime.now(dt.timezone.utc)
    if '--kickoff' in sys.argv:
        week=read('week')
        kick=dt.datetime.fromisoformat(week['kickoff'])
        if not 0 < (kick-now).total_seconds() <= 3600:return
        item=dict(id='kickoff-'+kick.date().isoformat(),title='Bears kickoff within the hour',
                  body='Chicago vs '+week['opponent']+' • '+week['broadcast'],topic='kickoff',route='field')
    else:item=read('inbox')[0]
    app=read('services')['oneSignalAppId']
    body=payload(item,app)
    if '--send' not in sys.argv:
        print(json.dumps(body));return
    key=os.environ.get('ONESIGNAL_REST_API_KEY')
    if not app or not key:
        print('Push not configured. No messages sent.');return
    def matches(path):
        req=urllib.request.Request(BASE+path+'?release='+body['idempotency_key'])
        with urllib.request.urlopen(req,timeout=15) as r:return r.read()==Path(path).read_bytes()
    for _ in range(20):
        if all(matches(p) for p in ('sw.js','data/inbox.json','data/week.json','data/finals.json','data/services.json')):break
        time.sleep(10)
    else:raise SystemExit('Live edition not confirmed. No push.')
    req=urllib.request.Request('https://api.onesignal.com/notifications?c=push',
        data=json.dumps(body).encode(),headers={'Authorization':'Key '+key,'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=25) as r:response=json.load(r)
    if response.get('errors'):raise SystemExit('OneSignal rejected notification. Check provider dashboard.')
    print('Accepted by OneSignal' if response.get('id') else 'No eligible subscriptions')
if __name__=='__main__':main()
