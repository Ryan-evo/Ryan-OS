"""Acceptance test for the archive and revised questions before deploying Pages."""
from importlib import import_module
from pathlib import Path
from sys import argv
from playwright.sync_api import expect, sync_playwright

serve=import_module('test-public-on-demand').serve
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--no-sandbox'])
    for mount, viewport in [('/Ryan-OS/',{'width':390,'height':844}),('/',{'width':1100,'height':800})]:
        with serve(Path(argv[1]),mount) as (base,*_):
            ctx=browser.new_context(viewport=viewport)
            page=ctx.new_page()
            page.goto(base)
            main=page.locator('main')
            math=main.get_by_role('link',name='高等数学',exact=False)
            expect(math).to_contain_text('2,721 题',timeout=20000)
            expect(main.get_by_role('link',name='经济学',exact=False)).to_contain_text('607 题')
            expect(main.get_by_role('link',name='英语',exact=False)).to_contain_text('1,365 题')
            expect(main.locator('[data-subject-totals]')).to_have_text('4,693 道题 · 206 篇文章')
            cards=main.locator('.subject-card small').all_text_contents()
            assert sum(int(c.split(' ')[0].replace(',','')) for c in cards)==4693
            math.click()
            expect(main.get_by_role('heading',name='高等数学',exact=True)).to_be_visible(timeout=30000)
            page.goto(base+'#/math-audit-archive') # Archived bookmarks remain valid.
            expect(main.get_by_role('heading',name='高数复核总档')).to_be_visible()
            expect(main.get_by_role('status')).to_contain_text('1733 道')
            picker=main.get_by_role('combobox',name='归档分类')
            for group,count in [('outside',641),('scope-example',51),('duplicate',191),('extension',14),('held',6),('placed',830)]:
                picker.select_option(group)
                expect(main.get_by_role('status')).to_contain_text(f'{count} 道')
                if group in ('held','outside','scope-example','extension'):
                    expect(main.get_by_role('link',name='打开分层题目')).to_have_count(0)
            search=main.get_by_role('searchbox',name='按题号或考点查找')
            search.fill('exam-2020-2-2')
            expect(main.get_by_role('status')).to_contain_text('1 道')
            main.get_by_role('link',name='打开分层题目').click()
            expect(main.get_by_text('原题题面保留 · 独立复核解析 · 只读')).to_be_visible(timeout=12000)
            expect(main.get_by_role('button',name='提交答案')).to_have_count(0)
            main.get_by_role('button',name='查看复核解析').click()
            expect(main.locator('.answer-slot')).to_contain_text('右极限')
            main.get_by_role('link',name='返回知识点').click()
            expect(main.get_by_role('heading',name='函数的间断点和分类',exact=True)).to_be_visible(timeout=12000)
            page.goto(base+'#/math-reviewed/review117%3Aexam-2023-1-1')
            expect(main.get_by_text('考纲内改编 · 不是原题原文 · 只读')).to_be_visible(timeout=12000)
            main.get_by_role('button',name='查看复核解析').click()
            expect(main.locator('.answer-slot')).to_contain_text('斜渐近线')
            page.goto(base+'#/math-reviewed/exam-2017-1-4')
            expect(main.get_by_alt_text('原题资料图')).to_be_visible(timeout=12000)
            main.get_by_role('button',name='查看复核解析').click()
            expect(main.locator('.answer-slot')).to_contain_text('25')
            ctx.close()
    browser.close()
