"""Check tap-driven playback and the finish screen in mobile WebKit."""
from playwright.sync_api import sync_playwright
import sys

with sync_playwright() as p:
    browser=p.webkit.launch()
    ctx=browser.new_context(**p.devices["iPhone 13"])
    page=ctx.new_page()
    page.set_default_timeout(10000)
    page.on('pageerror',lambda error:print(error))
    page.goto(sys.argv[1]+'#lake/chug')
    page.wait_for_selector('#tap')
    page.wait_for_timeout(500)
    assert page.locator('#tap').bounding_box()['y']<page.viewport_size['height']
    page.tap('#tap')
    page.wait_for_function("Array.from(document.querySelectorAll('.duel video')).every(v=>v.currentTime>0)")
    page.wait_for_timeout(700)
    assert page.evaluate("Array.from(document.querySelectorAll('.duel video')).map(v=>v.paused)")==[True,False]
    for i in range(23):
        page.tap('#tap')
    page.wait_for_selector('.win')
    print('iPhone emulation',page.locator('#result').inner_text())
    page.wait_for_timeout(750)
    page.emulate_media(reduced_motion='reduce')
    page.tap('#tap')
    assert page.evaluate("Array.from(document.querySelectorAll('.duel video')).every(v=>v.paused)")
    print("Reduced motion passed")
    browser.close()
