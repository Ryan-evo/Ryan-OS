"""Verify the compact English list, return paths and unchanged passage rendering."""
from importlib import import_module
from pathlib import Path
from sys import argv

from playwright.sync_api import expect, sync_playwright

serve = import_module('test-public-on-demand').serve

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--no-sandbox'])
    for mount, viewport in [('/Ryan-OS/', {'width': 390, 'height': 844}), ('/', {'width': 1180, 'height': 800})]:
        with serve(Path(argv[1]), mount) as (base, *_):
            context = browser.new_context(viewport=viewport)
            # An old saved search/state must not hide articles after the controls are removed.
            context.add_init_script("""for (const domain of ['word_bank','careful_reading'])
                sessionStorage.setItem('ryan-v4-list:#/questions/'+domain,
                '{"page":0,"search":"no_such_passage","status":"done","全部题源":"2024年6月"}');""")
            page = context.new_page()
            page.goto(base + '#/english')
            main = page.locator('main')
            back = main.locator('.math-up-link')
            expect(main.get_by_role('heading', name='英语', exact=True)).to_be_visible()
            expect(back).to_have_count(0)
            for module, count in [('word_bank', 67), ('careful_reading', 139)]:
                path = '#/questions/' + module
                main.locator(f'a[href="{path}"]').click()
                expect(back).to_have_attribute('href', '#/english')
                expect(back.locator('.math-up-chevron')).to_be_visible()
                expect(main.get_by_role('searchbox')).to_have_count(0)
                expect(main.get_by_role('combobox', name='完成状态')).to_have_count(0)
                expect(main.get_by_role('combobox', name='全部题源')).to_have_count(0)
                expect(main.get_by_role('link', name='开始自练', exact=True)).to_have_count(0)
                expect(main.locator('.list-summary')).to_have_text(f'{count} 篇文章')
                main.get_by_role('button', name='下一页').click()
                expect(main.locator('.pager')).to_contain_text('2 /')
                main.locator('.directory-row').first.click()
                expect(main.locator('.passage-grid')).to_be_visible(timeout=25000)
                expect(back).to_have_count(1)
                expect(back).to_have_text('返回')
                expect(back).to_have_attribute('href', path)
                back.click()
                expect(main.locator('.pager')).to_contain_text('2 /')
                back.click()
                expect(main.get_by_role('heading', name='英语', exact=True)).to_be_visible()
            expect(back).to_have_count(0)
            page.goto(base + '#/questions/economics_choice')
            expect(main.get_by_role('searchbox', name='搜索题目')).to_be_visible()
            expect(main.get_by_role('combobox', name='完成状态')).to_be_visible()
            expect(main.get_by_role('link', name='开始自练', exact=True)).to_be_visible()
            context.close()
    browser.close()
