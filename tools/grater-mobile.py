"""Check rendered motion under real-time touch input on a phone viewport."""
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.webkit.launch()
    page=b.new_page(**p.devices['iPhone 13'])
    page.goto(sys.argv[1]+'#arcade/grate')
    page.wait_for_selector('.grater button:enabled')
    page.tap('.grater button')
    page.wait_for_timeout(400)
    page.tap('.ice canvas')
    page.wait_for_timeout(100)
    page.screenshot(path='/tmp/grating.png')
    assert page.inner_text('#quarter')=='Q1 • 2/4'
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.tap('.backGames')
    page.wait_for_selector('.games')
    assert page.locator('.games a').count()==3
    print('iPhone touch, quarter progression and game picker passed')
    b.close()
