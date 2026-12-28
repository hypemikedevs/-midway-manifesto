"""Run both outcomes of the cheese game offline, one frame at a time."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4200/-midway-manifesto/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True)
    t=ctx.new_page()
    t.set_default_timeout(15000)
    t.on('pageerror',lambda e:print(e))
    t.goto(url+'#arcade')
    t.wait_for_function('!!navigator.serviceWorker.controller')
    assert t.locator('.games a').count()==3
    ctx.set_offline(True)
    t.reload()
    t.tap('a[href="#arcade/grate"]')
    t.wait_for_selector('.grater button:enabled')
    t.wait_for_timeout(550)
    t.screenshot(path='/tmp/grate390.png')
    t.evaluate("""()=>{
      const btn=document.querySelector('.grater button'),zone=document.querySelector('.slicer span')
      let now=performance.now()+1000,frame
      performance.now=()=>now
      window.requestAnimationFrame=fn=>frame=fn
      window.round=win=>{
        now+=500
        btn.click()
        for(let i=0;i<16;i++){
          const target=parseFloat(zone.style.left)+parseFloat(zone.style.width)/2
          now+=(i?280:0)+(1050-Math.floor(i/4)*155)*(win?target/100:1)
          frame(now)
          btn.click()
        }
        return document.querySelector('.grater output').textContent
      }
    }""")
    assert 'Chicago wins!' in t.evaluate('round(true)')
    assert 'Green Bay escapes' in t.evaluate('round(false)')
    assert t.evaluate("localStorage.getItem('midway-grate-best')")=='53'
    t.reload()
    t.wait_for_selector('.grater button:enabled')
    assert t.inner_text('#record')=='53'
    t.goto(url+'#lake/chug')
    t.wait_for_selector('#tap')
    assert t.url.endswith('#arcade/chug')
    for _ in range(24):t.tap('#tap')
    assert 'Chicago wins' in t.inner_text('#result')
    print('Offline Arcade, win, loss, replay, best, old link, Big Chug passed')
    b.close()
