"""Ensure each study stage opens all of its leaf topics, without a chapter interstitial."""
from importlib import import_module
from pathlib import Path
from os import environ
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
            page.goto(base+'#/math')
            main=page.locator('main')
            expect(main.get_by_role('heading',name='学习阶段')).to_be_visible(timeout=30000)
            expect(main.get_by_role('searchbox')).to_have_count(0)
            expect(main.get_by_role('link',name='复核总档')).to_have_count(0)
            for i,count in enumerate((40,22,18,8,9,11),1):
                stage_id=f'huali.math.stage0{i}'
                main.locator(f'a[href="#/math/{stage_id}"]').click()
                stage=main.locator('.math-stage-directory')
                expect(stage).to_be_visible()
                expect(stage.locator('a.directory-row')).to_have_count(count)
                assert all(re.search(r'[0-9,]+ 题',s) for s in stage.locator('.row-end').all_text_contents())
                expect(main.locator('h1,h2,[data-math-view-link]')).to_have_count(0)
                expect(main.get_by_role('link',name=re.compile('^返回：'))).to_have_count(1)
                sample=stage.locator('a.directory-row').first
                title=sample.locator('.row-title').inner_text()
                number=sample.locator('.row-end').inner_text().split(' 题')[0]
                sample.click()
                expect(main.locator('.math-topic-directory').get_by_role('heading',name=title,exact=True)).to_be_visible()
                expect(main.locator('.math-topic-directory').get_by_text(number+' 道题',exact=True)).to_be_visible()
                expect(main.locator('[data-math-view-link]')).to_have_count(0)
                main.get_by_role('link',name=re.compile('^返回：')).click()
                expect(stage.locator('a.directory-row')).to_have_count(count)
                main.get_by_role('link',name=re.compile('^返回：')).click()
                expect(main.get_by_role('heading',name='学习阶段')).to_be_visible()
            page.goto(base+'#/math/huali.math.c11')
            expect(main.locator('.math-stage-directory a.directory-row')).to_have_count(8)
            expect(page.locator('html')).to_have_attribute('data-release',environ.get('REVIEWED_RELEASE','v1.1.8.20'))
            ctx.close()
    browser.close()
