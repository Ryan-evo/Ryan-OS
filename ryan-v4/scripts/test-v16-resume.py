"""Verify a clean home and a working, understated resume link in History."""
from pathlib import Path
from importlib import import_module
from sys import argv

from playwright.sync_api import expect, sync_playwright

regression = import_module('test-public-on-demand')


def main():
    with regression.serve(Path(argv[1]), '/Ryan-OS/') as (base, _, _, _), sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        page.goto(base + '#/')
        main = page.locator('main')
        expect(main.get_by_role('link',name='快速开始')).to_be_visible()
        expect(main.get_by_role('link',name='继续上次学习')).to_have_count(0)
        main.locator('a[href="#/history"]').click()
        expect(main.get_by_role('heading', name='学习记录', exact=True)).to_be_visible()
        expect(main.get_by_role('link',name='继续上次学习')).to_have_count(0)
        page.locator('[data-nav="home"]').click()
        regression.quick_start(page)
        answer = main.locator('textarea').first
        expect(answer).to_be_visible()
        answer.fill('仅供验收的未提交草稿')
        expect(main.get_by_text('草稿已保存', exact=False)).to_be_visible()
        prior = page.url.partition('#')[2]
        page.locator('[data-nav="home"]').click()
        expect(main.get_by_role('link',name='快速开始')).to_be_visible()
        expect(main.get_by_role('link',name='继续上次学习')).to_have_count(0)
        main.locator('a[href="#/history"]').click()
        resume = main.get_by_role('link',name='继续上次学习',exact=True)
        expect(resume).to_have_attribute('href','#'+prior)
        expect(resume).to_have_attribute('class','text-action')
        resume.click()
        expect(main.locator('textarea').first).to_have_value('仅供验收的未提交草稿')
        page.reload()
        expect(main.locator('textarea').first).to_have_value('仅供验收的未提交草稿')
        browser.close()
        print('Home stays uncluttered, and History resumes the exact saved draft.')


if __name__ == '__main__':
    main()
