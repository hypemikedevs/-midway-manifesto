"""Exercise NFC scenarios from a cached installation at phone width."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4200/-midway-manifesto/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
    page=ctx.new_page()
    page.goto(url+'#war')
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    ctx.set_offline(True)
    page.reload()
    page.wait_for_selector('#verdict')
    for game,chi,sf in [(1,1,1),(14,11,13),(15,12,13)]:
        page.locator('#gameIndex').fill(str(game))
        assert page.inner_text('#homeWins')==str(chi)
        assert page.inner_text('#awayWins')==str(sf)
    for team,expected in [(None,'No. 2'),('Eagles','No. 1'),('Cardinals','No. 1'),('49ers','Tiebreak')]:
        if team:
            page.locator('.sim label').filter(has_text=team).first.tap()
        assert expected in page.text_content('#verdict'), page.text_content('#verdict')
        print(page.inner_text('#verdict').splitlines()[:2])
    page.locator('.sim').screenshot(path='/tmp/simulator.png')
    page.goto(url+'#huddle')
    page.get_by_text('Kyle Monangai • MRI update').wait_for()
    page.goto(url+'#hall')
    page.get_by_text('Injuries',exact=True).click()
    assert 'MCL' in page.inner_text('#panel')
    browser.close()
