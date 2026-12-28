"""Run after playwright install --with-deps webkit."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.webkit.launch()
    ctx=browser.new_context(**p.devices['iPhone 13'])
    page=ctx.new_page()
    page.set_default_timeout(6000)
    page.on('pageerror',lambda e:print(e))
    page.goto('http://127.0.0.1:4200/-midway-manifesto/')
    page.wait_for_selector('.hero')
    page.wait_for_timeout(850)
    page.screenshot(path='/tmp/iphone.png')
    page.tap('.actions a')
    page.wait_for_selector('#clock')
    page.tap('#menu')
    page.tap('#drawer a[href="#hall"]')
    page.fill('input[type=search]','Odunze')
    assert page.get_by_text('Rome Odunze',exact=True).last.is_visible()
    page.tap('#menu')
    page.tap('#drawer a[href="#arcade"]')
    page.tap('a[href="#arcade/hail"]')
    page.tap('#game button')
    assert page.locator('#game button').text_content()=='Throw'
    print('WebKit iPhone controls passed')
    browser.close()
