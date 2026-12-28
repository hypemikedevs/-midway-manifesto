from playwright.sync_api import sync_playwright
import sys,os
from pathlib import Path
out=Path('/tmp/shots')
out.mkdir(exist_ok=True)
url='http://127.0.0.1:4200/-midway-manifesto/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 ctx=b.new_context(reduced_motion='reduce')
 page=ctx.new_page()
 page.on('pageerror',lambda e:print('error',e))
 page.on('response',lambda r:print('broken',r.url) if r.status>=400 else None)
 page.goto(url)
 page.wait_for_selector('h1',timeout=5000)
 page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 page.add_script_tag(path='node_modules/axe-core/axe.min.js')
 print('load',page.evaluate('performance.getEntriesByType("navigation")[0].loadEventEnd'))
 for width,height in [(1440,900),(390,844)]:
  page.set_viewport_size(dict(width=width,height=height))
  for route in 'tunnel field hall war lake huddle vault arcade manifesto'.split():
   page.goto(url+'#'+route)
   page.wait_for_timeout(150)
   page.screenshot(path=out/f'{route}{width}.png')
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(route,width)
   if width==390:
    print(route,page.evaluate("axe.run().then(r=>r.violations.map(v=>[v.id,v.nodes[0].target]))"))
  page.locator('.book button').last.click()
  assert page.locator('output').inner_text()=='Page 1 of 6'
 page.goto(url+'#hall')
 page.fill('input[type=search]','Williams')
 assert 'Caleb' in page.locator('table').first.inner_text()
 for tab in ['Injuries','Statistics','Depth chart']:page.get_by_text(tab,exact=True).first.click()
 ctx.set_offline(True)
 page.reload()
 page.wait_for_selector('input[type=search]',timeout=5000)
 print('offline',page.evaluate('navigator.onLine'),page.evaluate('caches.keys().then(async k=>(await (await caches.open(k[0])).keys()).length)'))
 page.goto(url+'#arcade/hail')
 page.wait_for_selector('#game button')
 page.evaluate('Math.random=()=>.5')
 page.evaluate("""()=>{
 const press=()=>document.querySelector('#game button').click()
 let t=0
 Object.defineProperty(performance,'now',{value:()=>t,configurable:true})
 press()
 t=1532
 press()
 t+=1425
 press()
 delete performance.now
 }""")
 print(page.locator('output').inner_text())
 assert 'Touchdown' in page.locator('output').inner_text()
 page.reload()
 page.wait_for_selector('#game button')
 assert 'Best 200' in page.locator('output').inner_text()
 for n in range(3):
  page.evaluate('''()=>{Math.random=()=>.99;let b=document.querySelector('#game button');b.click();b.click()}''')
 assert page.locator('#game button').inner_text().lower()=='play again'
 page.emulate_media(reduced_motion='no-preference')
 page.goto(url+'#field')
 page.wait_for_function("document.querySelector('video')?.currentTime>0",timeout=4000)
 page.goto(url+'#tunnel')
 page.wait_for_selector('.hero')
 print('Frame interval ms',page.evaluate("""async()=>{const t=performance.now(); for(let i=0;i<60;i++)await new Promise(requestAnimationFrame);return (performance.now()-t)/60}"""))
 ctx.set_offline(False)
 b.close()
