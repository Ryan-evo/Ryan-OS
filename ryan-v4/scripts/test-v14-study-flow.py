"""Regression of interrupted practice and the filtered mistakes loop."""
import argparse
from importlib import import_module
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit
from playwright.sync_api import expect, sync_playwright

base = import_module('test-public-on-demand')
MATH_FIRST = 'ZY:ZY2027-M1-A-00-006'
MATH_OTHER = 'ZY:ZY2027-M1-A-00-015'
ECON = 'huali-econ-original-v1-01-opportunity-c01'
DRAFT = '弱网退出后继续的复练草稿'


def key(href):
    return unquote(urlsplit(href).fragment.split('?', 1)[0].rsplit('/', 1)[1])


def submit_history(page):
    return page.evaluate("""async () => {
      const s = await import('./storage.mjs');
      return (await s.getEvents()).filter(e => e.type.startsWith('submit'));
    }""")


def smoke(browser, build, mount):
    with base.serve(build, mount) as (url, _, _, _):
        with browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True) as ctx:
            page = ctx.new_page()
            page.goto(url)
            expect(page.get_by_role('link', name='快速开始', exact=True)).to_be_visible()
            page.evaluate("""async rows => {
                const {recordEvent} = await import('./storage.mjs');
                for (const [module,id] of rows) {
                  await recordEvent('submit',id,'初次独立错误的合成作答',
                    '#/practice/'+module+'/question/'+encodeURIComponent(id),undefined,'incorrect');
                  await new Promise(resolve=>setTimeout(resolve,2));
                }
              }""", [('math', MATH_OTHER),('economics_choice', ECON),('math', MATH_FIRST)])
            base.navigate(page, '#/mistakes')
            page.get_by_role('combobox', name='科目', exact=True).select_option('高等数学')
            items = page.locator('main a[href*="retry=1"]')
            expect(items).to_have_count(2)
            items.first.click()
            field = page.get_by_role('textbox', name='你的答案')
            expect(field).to_have_value('')
            back = page.get_by_role('link', name='返回错题回炉', exact=True)
            expect(back).to_have_attribute('href', '#/mistakes')
            next_link = page.get_by_role('link', name='下一道错题', exact=True)
            next_url = next_link.get_attribute('href')
            assert key(next_url) == MATH_OTHER
            assert parse_qs(urlsplit(next_url).fragment.split('?', 1)[1])['retry'] == ['1']
            field.fill(DRAFT)
            expect(page.get_by_text('草稿已保存。', exact=True)).to_be_visible()
            current = urlsplit(page.url).fragment
            page.reload()
            expect(field).to_have_value(DRAFT)
            base.navigate(page, '#/')
            expect(page.get_by_role('link', name='快速开始', exact=True)).to_be_visible()
            resume = page.get_by_role('link', name='继续上次学习', exact=True)
            expect(resume).to_have_attribute('href', '#'+current)
            resume.click()
            expect(field).to_have_value(DRAFT)
            page.get_by_role('button', name='查看答案', exact=True).click()
            expect(page.get_by_text('已记录为查看答案。', exact=True)).to_be_visible()
            page.reload()
            expect(field).to_have_value(DRAFT)
            page.get_by_role('button', name='提交答案', exact=True).click()
            expect(page.get_by_text('本次作答已保存。', exact=True)).to_be_visible()
            events = submit_history(page)
            old = [e for e in events if e.get('result') == 'incorrect' and e['value'].startswith('初次')]
            assert len(old) == 3
            saved = [e for e in events if e['target'] == MATH_FIRST and e['value'] == DRAFT]
            assert len(saved) == 1 and saved[0]['type'] == 'submit-assisted'
            assert page.locator('main article.study-card').evaluate("""node =>
                !!(node.querySelector('.answer-slot').compareDocumentPosition(node.querySelector('nav'))
                  & Node.DOCUMENT_POSITION_FOLLOWING)""")
            next_link.click()
            expect(page.get_by_role('link', name='返回错题回炉', exact=True)).to_be_visible()
            assert key(page.url) == MATH_OTHER and 'retry=1' in page.url
            expect(page.get_by_role('link', name='下一道错题', exact=True)).to_have_count(0)
            page.get_by_role('link', name='返回错题回炉', exact=True).click()
            expect(page.get_by_role('combobox', name='科目', exact=True)).to_have_value('高等数学')
            expect(items).to_have_count(2)
            items.and_(page.locator('a[href*="00-006?"]')).click()
            expect(field).to_have_value('')

            # New tabs and app restarts may not have a stored navigation queue.
            page.evaluate("""() => sessionStorage.removeItem('ryan-v4-order:#/mistakes')""")
            same = page.url
            page.close()
            page = ctx.new_page()
            page.goto(same)
            expect(page.get_by_role("textbox", name="你的答案")).to_be_visible()
            after = page.get_by_role('link', name='下一道错题', exact=True)
            before = page.get_by_role('link', name='上一道错题', exact=True)
            neighbor = after if after.count() else before
            expect(neighbor).to_be_visible()
            assert key(neighbor.get_attribute('href')) == MATH_OTHER

            # A passage retry restores this blank's draft without revealing its previous answer.
            wb = page.evaluate('''async () => {
              const s=await import('./storage.mjs');
              const bank=await s.activeResources();
              const rows=await s.readResource(bank,'catalog','word_bank');
              const row=rows.find(q=>q.kind==='question' && q.state==='candidate' && q.submit && q.passageId);
              const path='#/practice/word_bank/passage/'+encodeURIComponent(row.passageId);
              await s.recordEvent('submit',row.id,'B',path,undefined,'incorrect');
              return path+'?'+new URLSearchParams({retry:'1',focus:row.id,from:'#/mistakes'});
            }''')
            base.navigate(page, wb)
            option = page.locator('main .pool-option[data-label="A"]')
            expect(option).to_have_attribute('aria-pressed','false')
            option.click()
            expect(page.get_by_text('选词草稿已保存。',exact=True)).to_be_visible()
            page.reload()
            expect(option).to_have_attribute('aria-pressed','true')
            expect(page.get_by_role('link',name='返回错题回炉').first).to_have_attribute('href','#/mistakes')

            base.navigate(page, '#/settings')
            expect(page.get_by_text('网站版本 v1.4', exact=True)).to_be_visible()
        print(mount, 'mistake-only navigation; restored filter, draft, resume and assisted grading', flush=True)


if __name__ == '__main__':
    arg = argparse.ArgumentParser()
    arg.add_argument('build',type=Path)
    args=arg.parse_args()
    with sync_playwright() as p,p.chromium.launch() as browser:
        for mount in ('/', '/Ryan-OS/'):
            smoke(browser,args.build,mount)
