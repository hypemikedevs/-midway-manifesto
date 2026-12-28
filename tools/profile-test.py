"""Compare active roster to official club profiles and exercise the cached injury feature."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
profiles=json.loads(Path('data/profiles.json').read_text())
active=json.loads(Path('data/club.json').read_text())['roster']['Active'][1:]
assert set(profiles)=={r[0] for r in active}
assert len(set(p['photo'] for p in profiles.values()))==len(active)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844})
    t=ctx.new_page()
    t.goto(sys.argv[1]+'#hall')
    t.wait_for_function('!!navigator.serviceWorker.controller')
    t.reload()
    t.wait_for_selector('.portraits img')
    t.eval_on_selector_all('.portraits img','imgs=>imgs.forEach(i=>i.loading="eager")')
    t.wait_for_function("Array.from(document.querySelectorAll('.portraits img')).every(i=>i.complete)")
    names=t.locator('.portraits img').evaluate_all('imgs=>imgs.map(i=>i.alt)')
    assert set(names)==set(profiles),set(profiles)-set(names)
    print(len(names),'profile photos loaded')
    t.locator('.portraits').screenshot(path='/tmp/cinema.png')
    ctx.set_offline(True)
    t.goto(sys.argv[1]+'#huddle')
    t.wait_for_function("document.querySelector('.feature img')?.naturalWidth>0")
    assert t.locator('.feature img').first.get_attribute('src')==profiles['Kyle Monangai']['photo']
    t.wait_for_timeout(600)
    t.locator('.feature').first.screenshot(path='/tmp/kyle-feature.png')
    print('Kyle verified offline')
    b.close()
