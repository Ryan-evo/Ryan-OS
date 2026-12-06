"""Check the persistent Math header, per-tier ordinals and the actual parent route."""
from importlib import import_module
from pathlib import Path
from sys import argv
from playwright.sync_api import expect, sync_playwright

r=import_module('test-public-on-demand')
scope='huali.math.c10.s02.t02'
topic='全微分的概念'

def run(browser, base, device, screenshot=None, release="v1.1.7.3"):
    streamlined = release == "v1.1.7.4"
    ctx=browser.new_context(**device)
    page=ctx.new_page()
    main=page.locator('main')
    header=main.locator('.math-hub > header')
    up=main.locator('.math-up-link')
    for band, size in [('core',7),('applied',6),('stretch',10)]:
        path=f'#/math/{scope}?band={band}'
        page.goto(base+path)
        expect(main).to_have_attribute('data-route',path)
        expect(page.locator('html')).to_have_attribute('data-release',release)
        expect(header.get_by_role('heading',name='高等数学')).to_be_visible()
        expect(header.get_by_role('link',name='开始自练')).to_have_attribute('aria-current','page')
        header.evaluate("e=>e.dataset.testRetained='yes'")
        entries=main.locator(f'[data-math-band="{band}"] .directory-row')
        expect(entries).to_have_count(size)
        assert [s.split('\n',1)[0] for s in entries.locator('.row-title').all_inner_texts()] == [f'第 {n} 题' for n in range(1,size+1)]
        hrefs=[entries.nth(i).get_attribute('href') for i in range(size)]
        assert len(set(hrefs))==size
        entries.nth(0).click()
        expect(main).to_have_attribute('data-route',hrefs[0])
        if streamlined:
            expect(header).to_have_count(0)
            for label in ('开始自练','公式卡','二轮清单','历年真题','返回知识点'):
                expect(main.get_by_role('link',name=label,exact=True)).to_have_count(0)
            expect(main.get_by_role('heading',level=1,name='第 1 题',exact=True)).to_be_visible()
            expect(main.get_by_role('button',name='提交答案',exact=True)).to_be_visible()
        else:
            expect(header).to_have_attribute('data-test-retained','yes')
        expect(main.get_by_role('heading',name='第 1 题',exact=True)).to_be_visible()
        expect(main.get_by_role('navigation',name='当前位置')).to_contain_text(topic)
        expect(up).to_have_attribute('href',path)
        if screenshot and band=='core':
            workspace=main.locator('.math-question-focus' if streamlined else '.math-hub').bounding_box()
            question=main.locator('.question-page > header').bounding_box()
            page.screenshot(path=screenshot, scale='css', clip={
                'x': workspace['x'], 'y': workspace['y'], 'width': workspace['width'],
                'height': question['y']+question['height']-workspace['y']})

        main.get_by_role('link',name='下一题',exact=True).click()
        expect(main.get_by_role('heading',name='第 2 题',exact=True)).to_be_visible()
        assert page.url.split('?',1)[0].endswith(hrefs[1].split('?',1)[0])
        up.click()
        expect(main).to_have_attribute('data-route',path)
        expect(header.get_by_role('heading',name='高等数学')).to_be_visible()
        assert [entries.nth(i).get_attribute('href') for i in range(size)]==hrefs
        # A cold direct link must not depend on the in-memory queue.
        direct=browser.new_context(**device)
        fresh=direct.new_page()
        fresh.goto(base+hrefs[-1])
        expect(fresh.get_by_role('heading',name=f'第 {size} 题',exact=True)).to_be_visible()
        expect(fresh.get_by_role('link',name='下一题',exact=True)).to_have_count(0)
        expect(fresh.locator('.math-up-link')).to_have_attribute('href',path)
        direct.close()
    ctx.close()

if __name__=='__main__':
    release = argv[3] if len(argv)>3 else 'v1.1.7.3'
    with r.serve(Path(argv[1]),'/Ryan-OS/') as (base,*_), sync_playwright() as p:
        with p.chromium.launch() as b:
            run(b,base,{'viewport':{'width':1280,'height':900}},release=release)
        with p.webkit.launch() as b:
            run(b,base,p.devices['iPhone 13'],argv[2] if len(argv)>2 else None,release=release)
        print('All three bands: stable numbering, real parents, same header and cold direct links passed.')
