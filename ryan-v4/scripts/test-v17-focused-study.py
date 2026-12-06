"""Check that the selected Math tier, question identities, and simple labels agree."""
from importlib import import_module
from pathlib import Path
from sys import argv
from urllib.parse import unquote
import re

from playwright.sync_api import expect, sync_playwright

regression = import_module('test-public-on-demand')
BANDS = {'core':'方法打底', 'applied':'标准应用', 'stretch':'综合突破'}
TOPICS = {'huali.math.c06.s03.t01.n01':'有理函数积分',
          'huali.math.c10.s02.t02':'全微分的概念',
          'huali.math.c11.s01.t02':'二重积分的性质'}


def id_from(url):
    return unquote(url.split('/question/',1)[1].split('?',1)[0])


def study_links(main):
    return main.locator('[data-math-band] a[href^="#/practice/math/question/"]')


def verify(page, base, release='v1.7'):
    page.goto(base)
    expect(page.locator('html')).to_have_attribute('data-release',release)
    main = page.locator('main')
    for key, title in TOPICS.items():
        for band, label in BANDS.items():
            path = f'#/math/{key}?band={band}'
            page.goto(base+path)
            expect(main).to_have_attribute('data-route',path)
            expect(main.get_by_role('heading',name=title,exact=True)).to_be_visible()
            tier = main.get_by_role('link',name=label,exact=False)
            size = int(tier.inner_text().rsplit('·',1)[-1])
            entries = study_links(main)
            expect(entries).to_have_count(size)
            hrefs = [entries.nth(i).get_attribute('href') for i in range(size)]
            ids = {id_from(h) for h in hrefs}
            assert len(ids)==size
            assert all(text.lstrip().startswith('第 ') for text in entries.all_inner_texts())
            assert all(not any(term in text for term in ('参考答案','独立推导','解析册','泰勒展开','三角代换'))
                       for text in entries.all_inner_texts())
            expect(main.get_by_role('searchbox')).to_have_count(0)
            if release == 'v1.7':
                expect(main.get_by_text('开始自练',exact=True)).to_have_count(0)
            else:
                panel = main.locator('[data-math-panel]')
                expect(panel.get_by_text('开始自练',exact=True)).to_have_count(0)
                assert [t.split('\n',1)[0] for t in entries.locator('.row-title').all_inner_texts()] == [
                    f'第 {i} 题' for i in range(1,size+1)]
            page.goto(base+'#/training')
            expect(main).to_have_attribute('data-route','#/training')
            main.get_by_role('combobox',name='知识点').select_option(label=title)
            main.get_by_role('combobox',name='难度').select_option(band)
            main.get_by_role('combobox',name='出题顺序').select_option('ascending')
            expect(main.get_by_role('status').first).to_contain_text(f'符合条件 {size} 题')
            if size:
                main.get_by_role('button',name='开始训练').click()
                expect(main).to_have_attribute('data-route',re.compile('^#/training/.+'))
                config=page.evaluate("""async () => {
                  const {getEvents} = await import('./storage.mjs');
                  const event = (await getEvents()).find(e=>e.type==='session' && e.route===location.hash);
                  return JSON.parse(event.value);
                }""")
                assert config['mathBand']==band and set(config['ids'])<=ids and len(config['ids'])==min(3,size)
            else:
                expect(main.get_by_role('button',name='开始训练')).to_be_disabled()

    path = '#/math/huali.math.c10.s02.t02?band=stretch'
    page.goto(base+path)
    expect(main).to_have_attribute('data-route',path)
    entries = study_links(main)
    expect(entries).to_have_count(10)
    draft, wrong, last = [entries.nth(i).get_attribute('href') for i in (0,1,9)]
    d,w = [id_from(x) for x in (draft,wrong)]
    page.evaluate("""async ([draft, d, wrong, w]) => {
      const {recordEvent} = await import('./storage.mjs');
      await recordEvent('draft',d,'仅供浏览器回归测试的草稿',draft);
      await recordEvent('submit',w,'仅供浏览器回归测试的错答',wrong,null,'incorrect');
      await recordEvent('submit-assisted',w,'仅供浏览器回归测试的订正',wrong,null,'correct');
    }""",[draft,d,wrong,w])
    page.reload()
    expect(main).to_have_attribute('data-route',path)
    expect(study_links(main).nth(0)).to_contain_text('有草稿')
    expect(study_links(main).nth(1)).to_contain_text('待重练')
    page.goto(base+last)
    expect(main.get_by_role('link',name='返回知识点')).to_be_visible()
    expect(main.get_by_role('link',name='下一题',exact=True)).to_have_count(0)
    main.get_by_role('link',name='返回知识点').click()
    expect(main).to_have_attribute('data-route',path)
    print('three topics × all tiers; chosen task IDs, neutral titles, draft and review badges, and same-tier ending passed',flush=True)


if __name__ == '__main__':
    with regression.serve(Path(argv[1]),'/Ryan-OS/') as (base,_,_,_), sync_playwright() as p:
        with p.chromium.launch() as browser:
            verify(browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True),base,argv[2] if len(argv)>2 else 'v1.7')
