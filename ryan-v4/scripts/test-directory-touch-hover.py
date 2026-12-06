"""One tap opens one math level, without inheriting a dark hover row."""
from importlib import import_module
from pathlib import Path
from sys import argv

from playwright.sync_api import expect, sync_playwright

serve = import_module('test-public-on-demand').serve
CLEAR = 'rgba(0, 0, 0, 0)'


def unhighlighted(rows):
    assert set(rows.evaluate_all('(rows) => rows.map(row => getComputedStyle(row).backgroundColor)')) == {CLEAR}


def verify_tablet(browser, pw, base):
    ctx = browser.new_context(**pw.devices['iPad Pro 11 landscape'])
    page = ctx.new_page()
    page.goto(base + '#/math')
    main = page.locator('main')
    main.locator('a[href="#/math/huali.math.stage02"]').tap(timeout=25000)
    stage = main.locator('.math-stage-directory')
    expect(stage.locator('a.directory-row')).to_have_count(22)
    expect(page).to_have_url(base + '#/math/huali.math.stage02')
    unhighlighted(stage.locator('a.directory-row'))
    stage.get_by_text('原函数', exact=True).tap()
    topic = main.locator('.math-topic-directory')
    expect(topic.get_by_role('heading',name='原函数',exact=True)).to_be_visible()
    first = topic.locator('[data-math-band] a.directory-row').first
    expect(first).to_be_visible()
    unhighlighted(topic.locator('a.directory-row'))
    expect(page.locator('html')).to_have_attribute('data-directory-pointer','touch')
    first.tap()
    expect(main.locator('.math-question-focus')).to_be_visible()
    expect(main.get_by_role('link',name='返回：原函数')).to_be_visible()
    ctx.close()


def verify_mouse(browser, base):
    ctx = browser.new_context(viewport={'width':1180,'height':820})
    page = ctx.new_page()
    page.goto(base + '#/math/huali.math.stage02')
    row = page.locator('main .math-stage-directory a.directory-row').first
    row.hover(timeout=25000)
    expect(page.locator('html')).to_have_attribute('data-directory-pointer','mouse')
    assert row.evaluate('(el) => getComputedStyle(el).backgroundColor') != CLEAR
    row.dispatch_event('pointerdown', {'pointerType':'touch','bubbles':True})
    expect(row).to_have_css('background-color',CLEAR)
    assert row.evaluate("(el) => el.matches(':hover')")
    page.mouse.move(0,0)
    row.hover()
    assert row.evaluate('(el) => getComputedStyle(el).backgroundColor') != CLEAR
    row.focus()
    page.keyboard.press('Tab')
    expect(page.locator('.math-stage-directory a.directory-row:focus-visible')).to_have_count(1)
    ctx.close()


with serve(Path(argv[1]), '/Ryan-OS/') as (base, *_), sync_playwright() as pw:
    for engine in argv[2:] or ['chromium']:
        browser = getattr(pw, engine).launch()
        verify_tablet(browser, pw, base)
        verify_mouse(browser, base)
        browser.close()
