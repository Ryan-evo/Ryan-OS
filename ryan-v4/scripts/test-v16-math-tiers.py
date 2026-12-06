"""Check three-band navigation against every actual leaf of the public math directory."""
from collections import Counter
from hashlib import sha256
from importlib import import_module
from pathlib import Path
from sys import argv
import json
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

regression = import_module('test-public-on-demand')
BANDS = ('core', 'applied', 'stretch')
LABELS = ('方法打底', '标准应用', '综合突破')
SAMPLE = 'huali.math.c10.s02.t02'


def open_bank(build):
    root = build / 'study-resources'
    descriptor = json.loads((root / 'install.json').read_bytes())

    def read(pointer):
        part, offset, count, sha, *_ = pointer
        name = descriptor['chunks'][part]['sha256'] + '.bin'
        with (root / 'parts' / name).open('rb') as source:
            source.seek(offset)
            data = source.read(count)
        assert sha256(data).hexdigest() == sha
        return json.loads(data)

    manifest = read(descriptor['manifest'])

    def get(resource):
        index = sha256(resource.encode()).hexdigest()[:2]
        directory = read(manifest['routes'][index])
        return next(v for kind, key, v in read(directory[resource]) if kind + ':' + key == resource)

    return get, descriptor


def main():
    build = Path(argv[1])
    get, descriptor = open_bank(build)
    stages = get('directory:math')
    catalog = get('catalog:math')
    classification = get('classification:math')
    test_input = [catalog, stages, classification]
    leaves = [(topic['id'], topic['title']) for stage in stages for chap in stage['chapters']
              for topic in chap['topics'] if not any(c['parent_id'] == topic['id'] for c in chap['topics'])]
    assert len(stages) == 6 and sum(len(s['chapters']) for s in stages) == 11
    with regression.serve(build, '/Ryan-OS/') as (base, _, _, _), sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        page = context.new_page()
        page.goto(base)
        expect(page.locator('html')).to_have_attribute('data-release','v1.6')
        expect(page.locator('main').get_by_role('link', name='快速开始')).to_be_visible()
        eligible = page.evaluate("""async ([catalog, stages, classification]) => {
          const [{mathTier}, {withMathScopes}] = await Promise.all([
            import('./math-tiers.mjs'),import('./courses.mjs')]);
          return withMathScopes(catalog, stages, classification)
            .filter(row=>row.kind==='question' && row.state==='candidate' && row.syllabusScopeIds.length)
            .map(row=>[row.id,row.mathTaskId,row.syllabusScopeIds,mathTier(row)]);
        }""", test_input)
        assert all(row[3]['tier'] in BANDS for row in eligible)
        tier_basis = Counter((row[3]['tier'], row[3]['basis']) for row in eligible)
        results = {}
        main = page.locator('main')
        for key, title in leaves:
            page.evaluate("(key) => { location.hash='/math/'+key; }", key)
            expect(main).to_have_attribute('data-route','#/math/'+key)
            controls = main.get_by_role('navigation',name='选择练习层级')
            expect(controls.get_by_role('link')).to_have_count(3)
            expect(main.get_by_role('searchbox')).to_have_count(0)
            expect(main.get_by_text('开始自练',exact=True)).to_have_count(0)
            tasks = {}
            for record, task, scopes, level in eligible:
                if key in scopes and ((task or record) not in tasks or record == task):
                    tasks[task or record] = level['tier']
            counts = Counter(tasks.values())
            for band, label in zip(BANDS,LABELS):
                expect(controls.locator(f'a[href="#/math/{key}?band={band}"]')).to_have_text(
                    f'{label} · {counts[band]}')
            results[key] = {band:counts[band] for band in BANDS}

        # Use the user's exact route and inspect the actual first visible tier.
        key = SAMPLE
        page.evaluate("(key) => { location.hash='/math/'+key; }", key)
        expect(main).to_have_attribute('data-route','#/math/'+key)
        expect(main.get_by_role('heading',name='全微分的概念',exact=True)).to_be_visible()
        assert sum(results[key].values()) > 0, results[key]
        if max(results[key].values()) < 2:
            key = next(k for k,v in results.items() if max(v.values()) >= 2)
            page.evaluate("(key) => { location.hash='/math/'+key; }",key)
            expect(main).to_have_attribute('data-route','#/math/'+key)
        for tier in BANDS:
            main.locator(f'a[href="#/math/{key}?band={tier}"]').click()
            expect(main.locator(f'[data-math-band="{tier}"]')).to_be_visible()
            expect(main.locator('[data-math-band] a[href^="#/practice/"]')).to_have_count(results[key][tier])
        band = next(b for b in reversed(BANDS) if results[key][b]>=2)
        main.locator(f'a[href="#/math/{key}?band={band}"]').click()
        expect(main.locator(f'[data-math-band="{band}"]')).to_be_visible()
        entries = main.locator('[data-math-band] a[href^="#/practice/"]')
        expect(entries).to_have_count(results[key][band])
        second = entries.nth(1).get_attribute('href')
        entries.first.click()
        expect(main.get_by_role('link',name='返回知识点')).to_be_visible()
        url = page.url
        # A fresh same-origin session has no sessionStorage queue; URL must still enforce the tier.
        fresh = browser.new_page()
        fresh.goto(url)
        nxt = fresh.locator('main').get_by_role('link',name='下一题',exact=True).first
        expect(nxt).to_be_visible()
        assert urlsplit(nxt.get_attribute('href')).fragment.split('?')[0] == urlsplit(second).fragment.split('?')[0]
        fresh.locator('main').get_by_role('link',name='返回知识点').first.click()
        expect(fresh.locator(f'[data-math-band="{band}"]')).to_be_visible()

        quick = context.new_page()
        quick.goto(base)
        regression.quick_start(quick)
        browser.close()
        print(json.dumps({'leaves':len(leaves),'eligible_source_records':len(eligible),
                          'tiers':{basis+'/'+tier: n for (tier,basis),n in tier_basis.items()},
                          'sample':results[SAMPLE], 'bank_hash':descriptor['hash']},ensure_ascii=False))


if __name__ == '__main__':
    main()
