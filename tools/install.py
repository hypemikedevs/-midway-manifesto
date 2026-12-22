"""Install in an isolated Chromium profile and verify standalone display."""
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

url='http://127.0.0.1:4200/-midway-manifesto/'
with TemporaryDirectory() as tmp, sync_playwright() as p:
    ctx=p.chromium.launch_persistent_context(tmp,headless=False, executable_path='/usr/bin/chromium',args=['--no-sandbox','--ozone-platform=headless'])
    page=ctx.pages[0]
    page.goto(url)
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    dev=ctx.new_cdp_session(page)
    dev.send('Page.enable')
    print(dev.send('Page.getInstallabilityErrors'))
    cdp=dev
    print(cdp.send('PWA.install',dict(manifestId=url)))
    print(cdp.send('PWA.launch',dict(manifestId=url)))
    page.wait_for_timeout(1500)
    print([t.url for t in ctx.pages])
    assert any(t.evaluate("matchMedia('(display-mode: standalone)').matches") for t in ctx.pages)
    ctx.close()
