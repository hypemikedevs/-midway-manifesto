from playwright.sync_api import sync_playwright
import sys,json
from pathlib import Path
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4200/-midway-manifesto/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True)
 t=ctx.new_page()
 t.set_default_timeout(60000)
 calls=[]
 t.on('request',lambda r:calls.append(r.url) if any(x in r.url for x in ['googletagmanager','google-analytics','onesignal.com'])else None)
 t.goto(url)
 t.wait_for_function('!!navigator.serviceWorker.controller')
 t.tap('#whatsNew')
 t.tap('#closeInbox')
 assert t.is_visible('#whatsNew')
 t.reload()
 t.tap('#whatsNew')
 t.tap('#inbox summary')
 assert t.is_disabled('#enableAlerts')
 t.tap('#topics input[value=injuries]')
 t.screenshot(path='/tmp/inbox.png')
 t.add_script_tag(path='node_modules/axe-core/axe.min.js')
 print('Inbox axe',t.evaluate("axe.run().then(x=>x.violations.map(v=>[v.id,v.nodes[0].target]))"))
 t.tap('#stories a:first-child')
 t.wait_for_selector('#finals')
 ctx.set_offline(True)
 t.reload()
 t.tap('#finals summary')
 assert t.locator('#finals a').count()==len(json.loads(Path('data/finals.json').read_text())['finals'])
 t.tap('#bell')
 assert t.is_checked('#topics input[value=injuries]')
 assert not calls,calls
 print('Offline inbox, saved preferences, finals and provider isolation passed')
 b.close()
