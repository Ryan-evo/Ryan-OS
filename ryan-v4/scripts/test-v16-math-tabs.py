"""Verify the same Math header survives navigation, history, and drill entry."""
from pathlib import Path
from importlib import import_module
from sys import argv

from playwright.sync_api import expect, sync_playwright

regression = import_module('test-public-on-demand')


def check(page, base):
    page.goto(base+'#/math')
    header = page.locator('main .math-hub > header')
    nav = header.get_by_role('navigation',name='高数工作区')
    panel = page.locator('main [data-math-panel]')
    original = header.element_handle()
    left = header.get_by_role('heading',name='高等数学',exact=True)
    expect(left).to_be_visible()
    position = left.bounding_box()
    subtitle = header.locator('p').inner_text()
    expect(nav.get_by_role('link')).to_have_count(4)

    def current(name, content):
        expect(nav.locator('.primary[aria-current="page"]')).to_have_count(1)
        expect(nav.get_by_role('link',name=name,exact=True)).to_have_class('button primary')
        expect(panel.get_by_role('heading',name=content,exact=True)).to_be_visible()
        assert header.evaluate('(current, original) => current === original', original)
        assert left.bounding_box() == position
        assert header.locator('p').inner_text() == subtitle
        expect(page.locator('[data-nav="math"]')).to_have_attribute('aria-current','page')
        colors = nav.locator('a').evaluate_all('(links) => links.map(link => getComputedStyle(link).backgroundColor)')
        assert sorted(colors.count(color) for color in set(colors)) == [1,3], colors

    current('开始自练','学习阶段')
    nav.get_by_role('link',name='公式卡',exact=True).click()
    current('公式卡','公式卡')
    expect(panel.get_by_role('searchbox',name='搜索公式')).to_be_visible()
    panel.locator('a[href^="#/formula/"]').first.click()
    current('公式卡','公式卡')
    nav.get_by_role('link',name='二轮清单',exact=True).click()
    current('二轮清单','高数二轮清单')
    expect(panel.get_by_role('checkbox').first).to_be_visible()
    nav.get_by_role('link',name='历年真题',exact=True).click()
    current('历年真题','上海插班生历年真题')
    expect(panel.locator('a[href^="#/past-papers/"]').first).to_be_visible()
    page.go_back()
    current('二轮清单','高数二轮清单')
    nav.get_by_role('link',name='开始自练',exact=True).click()
    current('开始自练','学习阶段')
    expect(panel.get_by_role('searchbox',name='搜索数学知识点')).to_be_visible()


if __name__ == '__main__':
    with regression.serve(Path(argv[1]),'/Ryan-OS/') as (base, _, _, _), sync_playwright() as p:
        browser = p.chromium.launch()
        for viewport in [{'width':390,'height':844},{'width':1280,'height':900}]:
            check(browser.new_page(viewport=viewport),base)
        browser.close()
        print('All four Math views retained the same header, selection, and title position.')
