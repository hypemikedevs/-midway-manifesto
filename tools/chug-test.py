"""Test an installed 3.1.3 client against a local release candidate."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory
import subprocess
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        self.directory = str(self.server.build)
        super().do_GET()

    def log_message(self, *args):
        pass

def check(page, ctx, server, base, offline):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(14000)
    page.goto(base+"#lake")
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    assert not page.locator(".duel video").count()
    page.evaluate("localStorage.setItem('chug-best','1.25')")
    server.build = root
    if offline:
        ctx.set_offline(True)
        page.reload()
        page.wait_for_selector('#tap')
        assert not page.locator(".duel video").count()
        ctx.set_offline(False)
    else:
        # Background and resume via another tab when running headless.
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_selector('a[href="#arcade/chug"]')
    page.goto(base+"#arcade/chug")
    page.wait_for_selector(".faceoff video")
    print("Automatic upgrade passed", "reconnect" if offline else "resume",flush=True)
    ctx.set_offline(True)
    page.reload()
    page.wait_for_selector("#tap")
    page.locator(".duel").scroll_into_view_if_needed()
    stem = "/tmp/chug-"+("mobile" if offline else "desktop")
    page.wait_for_timeout(350)
    page.screenshot(path=stem+"-start.png")
    page.tap("#tap")
    page.wait_for_function("Array.from(document.querySelectorAll('.duel video')).every(v=>v.currentTime>0)")
    page.wait_for_timeout(600)
    assert page.evaluate("Array.from(document.querySelectorAll('.duel video')).map(v=>v.paused)")==[True,False]
    for _ in range(6):
        page.tap("#tap")
    page.wait_for_timeout(130)
    page.screenshot(path=stem+"-race.png")
    page.wait_for_function("document.querySelectorAll('.duel progress')[1].value===23")
    assert page.locator(".win").is_hidden()
    for _ in range(17):
        page.tap("#tap")
    page.tap("#tap")
    assert page.locator(".win").is_visible()
    assert '24–23' in page.locator("#result").inner_text()
    assert '1.25' in page.locator("#result").inner_text()
    page.wait_for_timeout(700)
    page.screenshot(path=stem+"-won.png")
    page.tap("#tap")
    assert page.locator(".win").is_hidden()
    assert page.locator(".duel progress").first.evaluate("p=>p.value")==1
    assert not errors,errors
    print("Offline playback, pause, score, best and replay passed",flush=True)

with TemporaryDirectory() as tmp, sync_playwright() as p, ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    archive=subprocess.check_output(['git','archive','c262c17'],cwd=root)
    subprocess.run(['tar','xf','-','-C',tmp],input=archive,check=True)
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for offline,width,height in [(False,1280,900),(True,390,844)]:
        ctx=browser.new_context(has_touch=True, viewport=dict(width=width,height=height))
        server.build=tmp
        check(ctx.new_page(),ctx,server,base,offline)
        ctx.close()
    browser.close()
    server.shutdown()
