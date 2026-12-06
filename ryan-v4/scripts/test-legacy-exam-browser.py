"""Validate original-paper navigation and storage isolation against a real public build."""
from importlib import import_module
from pathlib import Path
from sys import argv
from playwright.sync_api import expect, sync_playwright

serve = import_module('test-public-on-demand').serve

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=__import__('os').environ.get('RYAN_CHROMIUM') or None, args=['--no-sandbox'])
    for mount, viewport in [('/Ryan-OS/',{'width':390,'height':844}),('/',{'width':1100,'height':800})]:
        with serve(Path(argv[1]),mount) as (base,*_):
            context = browser.new_context(viewport=viewport)
            page = context.new_page()
            page.goto(base+'#/legacy-exams')
            main = page.locator('main')
            expect(main.get_by_role('heading',name='考研原卷')).to_be_visible(timeout=25000)
            expect(main.get_by_role('status')).to_contain_text('60 套 · 1357 题')
            main.get_by_role('combobox',name='原卷年份').select_option('2026')
            main.get_by_role('combobox',name='原卷科目').select_option('数学一')
            expect(main.get_by_role('status')).to_contain_text('1 套 · 22 题')
            main.get_by_role('link',name='2026 年 · 数学一',exact=False).click()
            row=main.get_by_role('link',name='第 1 题',exact=False).first
            expect(row).to_contain_text('待验收 · 只读')
            row.click()
            expect(main.get_by_role('heading',name='2026 年 · 数学一 · 第 1 题')).to_be_visible()
            expect(main.get_by_role('button',name='提交答案')).to_have_count(0)
            expect(main.get_by_role('radio')).to_have_count(0)
            main.get_by_role('button',name='查看原卷解析').click()
            expect(main.get_by_text('以下为原始资料，不作为本站判分依据。')).to_be_visible()
            main.get_by_role('link',name='返回本卷目录').click()
            main.get_by_role('link',name='考研原卷',exact=True).click()
            expect(main.get_by_role('combobox',name='原卷年份')).to_have_value('2026')
            expect(main.get_by_role('combobox',name='原卷科目')).to_have_value('数学一')
            page.goto(base+'#/legacy-exams/2026-2/4')
            expect(main.get_by_text('这道题不在当前版本',exact=False)).to_be_visible()
            expect(main.get_by_role('link',name='第 4 题',exact=False)).to_have_count(0)
            expect(main.get_by_role('link',name='第 5 题',exact=False)).to_be_visible()
            expect(page.locator('html')).to_have_attribute('data-release','v1.1.8.1')
            page.goto(base+'#/math')
            expect(main.get_by_role('heading',name='高等数学')).to_be_visible()
            shelf=main.locator('details.book-shelf').filter(has=page.get_by_text('考研原卷',exact=True))
            expect(shelf).to_have_count(1)
            expect(shelf.get_by_role('link',name='数学二',exact=False)).not_to_be_visible()
            shelf.get_by_text('考研原卷',exact=True).click()
            expect(shelf.get_by_role('link',name='数学二',exact=False)).to_be_visible()
            expect(main.get_by_role('link',name='超纲归档',exact=False)).to_have_count(0)
            expect(main.get_by_role('link',name='质量待核',exact=False)).to_have_count(0)
            shelf.get_by_role('link',name='数学二',exact=False).click()
            expect(main.get_by_role('combobox',name='原卷科目')).to_have_value('数学二')
            expect(main.get_by_role('status')).to_contain_text('20 套')
            page.goto(base+'#/questions/math?scope=outside-syllabus&title=超纲归档&archive=1')
            expect(main.get_by_role('heading',name='超纲归档')).to_be_visible()
            expect(main.get_by_role('link',name='打开首项',exact=True)).to_be_visible()
            page.goto(base+'#/practice/math/question/ZY%3AZY2027-M1-A-02-007')
            expect(main.get_by_role('button',name='查看答案',exact=True)).to_be_visible()
            expect(main.get_by_role('button',name='提交答案')).to_have_count(0)
            page.goto(base+'#/practice/math/question/ZY%3AZY2027-M1-A-00-006')
            expect(main.get_by_role('button',name='提交答案')).to_be_visible()
            context.close()
    browser.close()
print('archive filter, reading, scoring isolation, and back navigation passed at both mounts')
