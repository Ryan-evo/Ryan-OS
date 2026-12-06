"""Verify the clean textbook directories and exact parent navigation."""
from importlib import import_module
from pathlib import Path
from sys import argv
import re
from playwright.sync_api import expect, sync_playwright

serve=import_module('test-public-on-demand').serve
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--no-sandbox'])
    for mount,viewport in [('/Ryan-OS/',{'width':390,'height':844}),('/',{'width':1100,'height':800})]:
        with serve(Path(argv[1]),mount) as (base,*_):
            ctx=browser.new_context(viewport=viewport)
            page=ctx.new_page()
            page.goto(base+'#/econ')
            main=page.locator('main')
            def concise():
                expect(main.get_by_role('searchbox')).to_have_count(0)
                expect(main.get_by_text('检索全书',exact=True)).to_have_count(0)
                expect(main.get_by_text('连续阅读本节',exact=True)).to_have_count(0)
                expect(main.get_by_text(re.compile(r'V0\.(47|87)\.0'))).to_have_count(0)
            back=main.locator('.math-up-link')
            concise()
            expect(main.get_by_role('link',name='经济学选择题',exact=False)).to_be_visible()
            for domain, book, chapter, title_text, section, section_title in [
                ('micro','微观经济学','ghy.micro.e8.c01','引论','ghy.micro.e8.c01.s01','人类经济活动与经济学的由来和演变'),
                ('macro','宏观经济学','ghy.macro.e8.c12','宏观经济的基本指标及其衡量','ghy.macro.e8.c12.s02','国内生产总值及其核算方法'),
            ]:
                main.get_by_role('link',name=book,exact=True).click()
                expect(main.get_by_role('heading',name='章节目录')).to_be_visible(timeout=25000)
                concise()
                expect(back).to_have_text('返回')
                expect(back).to_have_attribute('href','#/econ')
                main.locator(f'a[href="#/book/{domain}/{chapter}"]').click()
                expect(main.get_by_role('heading',name=title_text,exact=True)).to_be_visible()
                expect(main.get_by_role('heading',name='本章目录')).to_be_visible()
                concise()
                expect(back).to_have_attribute('href',f'#/book/{domain}')
                main.locator(f'a[href="#/book/{domain}/{section}"]').click()
                expect(main.get_by_role('heading',name=section_title,exact=True)).to_be_visible()
                expect(main.get_by_role('heading',name='本节目录')).to_be_visible()
                concise()
                expect(back).to_have_attribute('href',f'#/book/{domain}/{chapter}')
                item=main.locator('.book-directory a.directory-row').first
                if not item.count():
                    item=main.locator('a.directory-row').first
                item.click()
                expect(back).to_have_attribute('href',f'#/book/{domain}/{section}')
                back.click()
                expect(main.get_by_role('heading',name=section_title,exact=True)).to_be_visible()
                back.click()
                expect(main.get_by_role('heading',name='本章目录')).to_be_visible()
                back.click()
                expect(main.get_by_role('heading',name='章节目录')).to_be_visible()
                back.click()
                expect(main.get_by_role('heading',name='经济学',exact=True)).to_be_visible()
            page.goto(base+'#/math/huali.math.stage02')
            expect(back).to_have_text('返回')
            expect(back.locator('.math-up-chevron')).to_be_visible()
            expect(back).to_have_attribute('href','#/math')
            ctx.close()
    browser.close()
