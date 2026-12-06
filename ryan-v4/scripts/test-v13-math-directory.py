"""Check the public v1.3 math directory on both static-site mount paths."""

import argparse
from importlib import import_module
from pathlib import Path
import re
from urllib.parse import parse_qs, unquote

from playwright.sync_api import expect, sync_playwright


base = import_module('test-public-on-demand')
DOUBLE_INTEGRALS = '二重积分及其应用'
PROPERTIES = '二重积分的性质'
PROPERTIES_QUESTION = 'ZY:ZY2027-M1-A-14-001'
PARENT = '二重积分在直角坐标系下的计算'
CHILD = '积分次序交换'


def open_math(page, container, node):
    route = '#/math/' + node['id']
    container.locator(f'a[href="{route}"]').click()
    expect(page.locator('main')).to_have_attribute('data-route', route)
    expect(page.locator('main h1')).to_have_text(node['title'])


def section(page, title):
    return page.locator('main section').filter(
        has=page.get_by_role('heading', name=title, exact=True))


def directory_only(page, title, nodes):
    main = page.locator('main')
    expect(main.get_by_text('本章练习', exact=True)).to_have_count(0)
    expect(main.get_by_role('link', name='开始自练', exact=True)).to_have_count(0)
    expect(main.locator('a[href^="#/practice/"], a[href^="#/questions/"]')).to_have_count(0)
    links = section(page, title).locator('a.directory-row')
    assert links.evaluate_all('(links) => links.map(a => a.hash)') == [
        '#/math/' + node['id'] for node in nodes]
    for count in links.locator('.row-end').all_text_contents():
        assert count.rstrip('›').endswith(' 题'), count
    return links


def scoped_questions(page, topic, count):
    main = page.locator('main')
    expect(main.locator('header p')).to_have_text(f'{count:,} 道候选自练题')
    listing = section(page, '本知识点题目')
    expect(listing.locator('.list-summary')).to_have_text(f'{count:,} 题')
    expect(listing.get_by_role('link', name='开始自练', exact=True)).to_be_visible()
    visible = listing.locator('a.directory-row')
    assert 1 <= visible.count() <= count
    for href in visible.evaluate_all('(links) => links.map(a => a.hash)'):
        path, _, query = href.partition('?')
        assert path.startswith('#/practice/math/question/'), href
        assert parse_qs(query)['scope'] == [topic['id']], href
        assert parse_qs(query)['from'] == ['#/math/' + topic['id']], href
    return listing


def property_example(page, topic, listing, stage, chapter):
    search = listing.get_by_role('searchbox', name='搜索题目', exact=True)
    search.fill('no matching question v13 test')
    expect(listing.locator('.list-summary')).to_have_text('0 题')
    expect(listing.get_by_role('link', name='开始自练', exact=True)).to_have_count(0)
    search.clear()
    href = listing.locator('a.directory-row').first.get_attribute('href')
    listing.locator('a.directory-row').first.click()
    expect(page.locator('main')).to_have_attribute('data-route', href)
    base.submit(page, '1')
    main = page.locator('main')
    main.get_by_role('link', name='返回目录', exact=True).first.click()
    expect(main.locator('h1')).to_have_text(topic['title'])
    crumbs = main.get_by_role('navigation', name='当前位置')
    open_math(page, crumbs, chapter)
    open_math(page, crumbs, stage)
    question = unquote(href.split('?')[0].rsplit('/', 1)[1])
    assert question == PROPERTIES_QUESTION
    print('提交并显示解析', question, flush=True)


def run(browser, build, mount, viewport, expected_release):
    with base.serve(build, mount) as (url, _, _, _):
        mobile = viewport['width'] < 600
        context = browser.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile)
        page = context.new_page()
        main = page.locator('main')
        page.goto(url)
        base.quick_start(page)
        base.navigate(page, '#/math')
        stages = page.evaluate("""async () => {
          const storage = await import('./storage.mjs');
          return await storage.readResource(await storage.activeResources(), 'directory', 'math');
        }""")
        assert len(stages) == 6
        empty_checked = False
        nested_checked = False
        chapters = 0
        for stage in stages:
            open_math(page, section(page, '学习阶段'), stage)
            directory_only(page, '章节', stage['chapters'])
            for chapter in stage['chapters']:
                open_math(page, section(page, '章节'), chapter)
                topics = [topic for topic in chapter['topics'] if topic['parent_id'] == chapter['id']]
                links = directory_only(page, '知识点', topics)
                counts = [int(text.rstrip('›').split()[0].replace(',', ''))
                          for text in links.locator('.row-end').all_text_contents()]
                if chapter['title'] == DOUBLE_INTEGRALS:
                    parent = next(topic for topic in topics if topic['title'] == PARENT)
                    open_math(page, section(page, '知识点'), parent)
                    children = [topic for topic in chapter['topics'] if topic['parent_id'] == parent['id']]
                    seen = section(page, '子知识点').locator('a.directory-row')
                    assert seen.evaluate_all('(links) => links.map(a => a.hash)') == [
                        '#/math/' + topic['id'] for topic in children]
                    child = next(topic for topic in children if topic['title'] == CHILD)
                    open_math(page, section(page, '子知识点'), child)
                    crumbs = main.get_by_role('navigation', name='当前位置')
                    open_math(page, crumbs, parent)
                    open_math(page, crumbs, chapter)
                    nested_checked = True
                if 0 in counts and not empty_checked:
                    empty = topics[counts.index(0)]
                    open_math(page, section(page, '知识点'), empty)
                    expect(main.get_by_text('该知识点暂无已归类的候选自练题。', exact=True)).to_be_visible()
                    expect(main.locator('a[href^="#/practice/"], a[href^="#/questions/"]')).to_have_count(0)
                    open_math(page, main.get_by_role('navigation', name='当前位置'), chapter)
                    empty_checked = True
                candidate = next((index for index, item in enumerate(topics)
                                  if item['title'] == PROPERTIES), None)
                if candidate is None:
                    candidate = next(index for index, count in enumerate(counts) if count)
                topic = topics[candidate]
                open_math(page, section(page, '知识点'), topic)
                listing = scoped_questions(page, topic, counts[candidate])
                if topic['title'] == PROPERTIES:
                    property_example(page, topic, listing, stage, chapter)
                else:
                    open_math(page, main.get_by_role('navigation', name='当前位置'), stage)
                chapters += 1
            main.get_by_role('navigation', name='当前位置').get_by_role('link', name='高等数学', exact=True).click()
            expect(main).to_have_attribute('data-route', '#/math')
        assert chapters == 11 and empty_checked and nested_checked

        base.navigate(page, '#/search')
        main.get_by_role('searchbox', name='搜题关键词').fill(PROPERTIES_QUESTION)
        main.get_by_role('button', name='搜索题目', exact=True).click()
        question = '#/practice/math/question/' + PROPERTIES_QUESTION.replace(':', '%3A')
        expect(main.locator(f'a[href^="{question}"]')).to_be_visible()
        expect(main.get_by_role('status')).to_have_text(re.compile(r'^\d+ 道匹配$'))
        page.evaluate("""async ([id, route]) => {
          const {recordEvent} = await import('./storage.mjs');
          await recordEvent('submit', id, '测试错题', route, undefined, 'incorrect');
        }""", [PROPERTIES_QUESTION, question])
        base.navigate(page, '#/mistakes')
        expect(main.get_by_role('heading', name='错题回炉', exact=True)).to_be_visible()
        expect(main.locator(f'a[href^="{question}?retry=1"]')).to_be_visible()
        base.navigate(page, '#/settings')
        expect(main.get_by_text(f'网站版本 {expected_release}', exact=True)).to_be_visible()
        context.close()
        print(mount, viewport['width'], 'px · 6 阶段、11 章节、11 知识点与子知识点/空状态通过', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('build', type=Path)
    parser.add_argument('--expected-release', default='v1.3')
    args = parser.parse_args()
    with sync_playwright() as playwright, playwright.chromium.launch(channel='chromium') as browser:
        run(browser, args.build, '/', {'width': 1280, 'height': 900}, args.expected_release)
        phone = {'width': 390, 'height': 844}
        run(browser, args.build, '/', phone, args.expected_release)
        run(browser, args.build, '/Ryan-OS/', phone, args.expected_release)


if __name__ == '__main__':
    main()
