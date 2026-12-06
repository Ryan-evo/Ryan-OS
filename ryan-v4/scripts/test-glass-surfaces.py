"""Responsive visual checks on solid study surfaces and translucent controls."""
from importlib import import_module
from pathlib import Path
from sys import argv
from os import environ

from playwright.sync_api import expect, sync_playwright

serve = import_module('test-public-on-demand').serve
release = environ.get('REVIEWED_RELEASE', 'v1.1.8.26')
shots = environ.get('RYAN_VISUAL_DIR')


def css(item, prop):
    return item.evaluate('(el, key) => getComputedStyle(el).getPropertyValue(key)', prop).strip()


def layout(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), page.url
    assert page.locator('main').bounding_box()['width'] > 0


def shot(page, name):
    if shots:
        page.screenshot(path=str(Path(shots) / (name + '.png')), animations='disabled')


def visit(page, base, route, ready):
    page.goto(base + '#/' + route)
    expect(page.locator(ready).first).to_be_visible(timeout=30000)
    layout(page)


with sync_playwright() as pw, serve(Path(argv[1]), '/Ryan-OS/') as (base, *_):
    exe = environ.get('RYAN_TEST_CHROMIUM')
    browser = pw.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for width, height, dark in [(390,844,False),(834,1194,False),(1440,900,True),(1440,900,False)]:
        ctx=browser.new_context(viewport={'width':width,'height':height},
            color_scheme='dark' if dark else 'light', reduced_motion='reduce', has_touch=width < 1000)
        page=ctx.new_page()
        visit(page, base, '', '.desk-home .subject-card')
        expect(page.locator('html')).to_have_attribute('data-release', release)
        expect(page.locator('.subject-card')).to_have_count(3)
        sidebar=page.locator('.sidebar')
        assert float(css(sidebar,'border-top-left-radius').removesuffix('px')) >= 20
        assert 'blur(' in css(sidebar,'backdrop-filter')
        assert css(page.locator('.desk-home .subject-card').first,'backdrop-filter') == 'none'
        assert css(page.locator('.desk-home .subject-card').first,'background-color') == (
            'rgb(34, 34, 37)' if dark else 'rgb(255, 254, 250)')
        assert css(page.locator('html'), 'background-color') == (
            'rgb(26, 26, 27)' if dark else 'rgb(248, 247, 244)')
        assert css(page.locator('body'), 'background-image') == 'none'
        assert sidebar.get_by_role('link', name='高等数学').bounding_box()['height'] >= 44
        shot(page, f'home-{width}-{dark}')
        sidebar.get_by_role('link',name='高等数学').click()
        main=page.locator('main')
        main.locator('a[href="#/math/huali.math.stage02"]').click()
        main.get_by_text('原函数',exact=True).click()
        expect(main.get_by_role('heading',name='原函数',exact=True)).to_be_visible(timeout=20000)
        layout(page)
        shot(page,f'topic-{width}-{dark}')
        main.locator('[data-math-band] a.directory-row').first.click()
        question=main.locator('.math-question-focus .study-card').first
        expect(question).to_be_visible(timeout=20000)
        assert css(question,'backdrop-filter') == 'none'
        layout(page)
        visit(page,base,'round','.round-head')
        visit(page,base,'book/micro','.econ-book-directory a.directory-row')
        visit(page,base,'english','.english-hub')
        expect(main.locator('.math-up-link')).to_have_count(0)
        main.locator('a[href="#/questions/careful_reading"]').click()
        main.locator('a.directory-row').first.click()
        article=main.locator('.article-reading')
        expect(article).to_be_visible(timeout=20000)
        assert css(article,'backdrop-filter') == 'none'
        layout(page)
        shot(page,f'passage-{width}-{dark}')
        visit(page,base,'settings','.settings-card')
        ctx.close()
    ctx=browser.new_context(viewport={'width':320,'height':660}, forced_colors='active')
    page=ctx.new_page()
    visit(page,base,'','.desk-home .subject-card')
    assert css(page.locator('.sidebar'),'backdrop-filter') == 'none'
    expect(page.locator('.sidebar').get_by_role('link',name='设置')).to_be_visible()
    browser.close()
