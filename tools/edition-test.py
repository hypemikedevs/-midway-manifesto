from playwright.sync_api import sync_playwright
import sys, json
from pathlib import Path
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4200/-midway-manifesto/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True)
 page=ctx.new_page()
 page.set_default_timeout(6000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url)
 page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 page.wait_for_selector('.hero')
 page.evaluate("window.tracks=[];document.addEventListener('playing',e=>{if(e.target.tagName==='AUDIO')tracks.push(e.target.src)},true)")
 ctx.set_offline(True)
 for n in range(3):
  page.tap('#sound')
  page.wait_for_function(f'tracks.length==={n+1}')
 page.tap('#sound')
 print('Audio modes passed')
 page.goto(url+'#lake')
 page.tap('[data-lot="2"]')
 assert 'Adler' in page.locator('#lot').text_content()
 page.goto(url+'#arcade/chug')
 for i in range(24):page.tap('#tap')
 assert 'Chicago wins' in page.locator('#result').inner_text()
 print('Map & duel passed')
 page.goto(url+'#hall')
 page.wait_for_selector('figure')
 data=Path(__file__).resolve().parents[1]/'data'
 active={row[0] for row in json.loads((data/'club.json').read_text())['roster']['Active'][1:]}
 expected=[name for name in json.loads((data/'portraits.json').read_text()) if name in active]
 actual=page.locator('.portraits figcaption').evaluate_all('els=>els.map(e=>e.firstChild.textContent)')
 assert expected and actual==expected
 print('Active portraits',len(actual))
 page.goto(url+'#manifesto')
 page.wait_for_selector('.turn')
 page.wait_for_timeout(600)
 for n in range(7):
  if n:
   page.tap('.turn button:last-child')
   page.wait_for_timeout(980)
  print(page.locator('.turn output').inner_text())
  assert page.locator(".turn output").inner_text()==(f"Page {n} of 6" if n else "Cover")
  page.screenshot(path=f'/tmp/reader{n}.png')
 page.goto(url+'#field')
 page.wait_for_function("document.querySelector('video')?.currentTime>0")
 print('Film playing offline', errors)
 assert not errors
 b.close()
