"""Verify the visible Math parent link in direct and nested navigation."""
from importlib import import_module
from pathlib import Path
from sys import argv
from playwright.sync_api import expect, sync_playwright

r = import_module('test-public-on-demand')
ROOT = '/math'
STAGE = '/math/huali.math.stage02'
CHAPTER = '/math/huali.math.c06'
TOPIC = '/math/huali.math.c06.s02.t01'
LEAF = '/math/huali.math.c06.s02.t01.n01'
DIRECT_CHAPTER = '/math/huali.math.c05'
DIRECT_LEAF = '/math/huali.math.c05.s01.t01'


def check(page, url):
    main = page.locator('main')
    page.goto(url+'#'+LEAF)
    expect(page.locator('html')).to_have_attribute('data-release','v1.7.1')
    expect(main.get_by_role('heading',name='第一类换元法',exact=True)).to_be_visible()
    for child, parent, name in [(LEAF,TOPIC,'不定积分的换元法'),(TOPIC,CHAPTER,'积分法'),
                               (CHAPTER,STAGE,'第2阶段：一元积分学'),(STAGE,ROOT,'高等数学')]:
        expect(main).to_have_attribute('data-route','#'+child)
        up = main.get_by_role('link',name='返回上一层：'+name,exact=False)
        expect(up).to_be_visible()
        expect(up).to_have_attribute('href','#'+parent)
        assert up.bounding_box()['height']>=44
        up.focus()
        page.keyboard.press('Enter')
        expect(main).to_have_attribute('data-route','#'+parent)
    expect(main.get_by_role('link',name='返回上一层',exact=False)).to_have_count(0)
    expect(main.get_by_role('link',name='公式卡',exact=True)).to_be_visible()
    page.goto(url+'#'+DIRECT_LEAF+'?band=applied')
    expect(main.get_by_role('heading',name='定积分的定义及几何意义',exact=True)).to_be_visible()
    expect(main.get_by_role('link',name='返回上一层：积分',exact=True)).to_have_attribute('href','#'+DIRECT_CHAPTER)
    expect(main.locator('[data-math-band="applied"]')).to_be_visible()


if __name__ == '__main__':
    with r.serve(Path(argv[1]),'/Ryan-OS/') as (url,_,_,_), sync_playwright() as p:
        with p.chromium.launch() as b:
            check(b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True),url)
            check(b.new_page(viewport={'width':1280,'height':900}),url)
        if '--webkit' in argv:
            with p.webkit.launch() as b:
                check(b.new_page(**p.devices['iPhone 13']),url)
        print('Math parent link passes structural, keyboard, target size, and direct-link checks.')
