"""Candidate regressions for the public fast path and upgrade from v1.1."""
from importlib import import_module
from hashlib import sha256
import json
from statistics import median
from time import monotonic
from urllib.parse import unquote
from playwright.sync_api import expect

base = import_module('test-public-on-demand')


def snapshot(browser, build, mount):
    results = []
    with base.serve(build, mount) as (url, counts, _, _):
        for _ in range(3):
            counts.clear()
            context, page = base.page_for(browser)
            start = monotonic()
            page.goto(url)
            base.quick_start(page)
            first = base.measure(start, counts)
            start = monotonic()
            base.submit(page, '测试')
            results.append((first, base.measure(start, counts)))
            context.close()
    return results


def check(browser, old, new, log=print):
    for mount in ('/', '/Ryan-OS/'):
        old_measures, new_measures = snapshot(browser, old, mount), snapshot(browser, new, mount)
        old_bytes = median(m[0]['resource_bytes'] for m in old_measures)
        new_bytes = median(m[0]['resource_bytes'] for m in new_measures)
        assert new_bytes < old_bytes * .7, (old_bytes, new_bytes)
        assert all(first['part_requests'] == after['part_requests'] == 0 for first, after in new_measures)
        log(mount, 'median first question bytes', old_bytes, '=>', new_bytes,
            'median submit incremental bytes', median(q[1]['resource_bytes']-q[0]['resource_bytes'] for q in old_measures),
            '=>', median(q[1]['resource_bytes']-q[0]['resource_bytes'] for q in new_measures), flush=True)

    with base.serve(new, '/Ryan-OS/') as (url, counts, _, first_hash):
        # Tampered derived bytes must fall back to canonical shards, not render.
        ctx, page = base.page_for(browser)
        ctx.route('**/quick/*.bin', lambda route: route.fulfill(body=b'bad derived bytes'))
        page.goto(url)
        base.quick_start(page)
        assert any('/parts/' in path for path, _ in counts)
        ctx.close()
        counts.clear()

        # Hold the first answer response long enough to see immediate feedback.
        # Then simulate failure of both the fast and canonical answer paths.
        ctx, page = base.page_for(browser)
        page.goto(url)
        base.quick_start(page)
        question = unquote(base.FIRST_MATH)
        manifest = json.loads(next((new/'study-resources').glob('entry-*.json')).read_bytes())
        index_pointer = manifest['routes'][sha256(('answer:'+question).encode()).hexdigest()[:2]]
        index = json.loads((new/'study-resources/quick'/f'{index_pointer[3]}.bin').read_bytes())
        answer = index['answer:'+question]
        descriptor = json.loads((new/'study-resources/install.json').read_bytes())
        full_part = descriptor['chunks'][answer[0]]['sha256']
        quick_url = '**/quick/'+answer[3]+'.bin'
        part_url = '**/parts/'+full_part+'.bin'
        held = []
        ctx.route(quick_url, lambda route: held.append(route))
        ctx.route(part_url, lambda route: route.abort('internetdisconnected'))
        page.locator('main textarea').first.fill('断网后重试的合成作答')
        submit = page.get_by_role('button', name='提交答案', exact=True)
        with page.expect_request(lambda request: request.url.endswith('/quick/'+answer[3]+'.bin')):
            submit.click()
        expect(page.get_by_text('正在获取解析…', exact=True)).to_be_visible()
        expect(submit).to_be_disabled()
        expect(page.locator('main .answer-details')).to_have_count(0)
        assert len(held) == 1
        held[0].abort('internetdisconnected')
        retry = page.get_by_role('button', name='重试获取解析', exact=True)
        expect(retry).to_be_visible()
        expect(page.locator('main textarea').first).to_have_value('断网后重试的合成作答')
        expect(page.get_by_text('本次提交尚未保存。', exact=False)).to_be_visible()
        ctx.unroute(quick_url)
        ctx.unroute(part_url)
        page.evaluate("window.dispatchEvent(new Event('online'))")
        expect(retry).to_be_visible()
        retry.click()
        expect(page.locator('.answer-details').first).to_be_visible()
        expect(page.get_by_text('本次作答已保存。', exact=True)).to_be_visible()
        assert page.evaluate("""async () => (await (await import('./storage.mjs')).getEvents())
            .filter(x=>x.type==='submit' && x.value==='断网后重试的合成作答').length""") == 1
        base.navigate(page, base.SETTINGS)
        expect(page.get_by_text('网站版本 v1.2', exact=True)).to_be_visible()
        ctx.close()

    with base.serve(old, '/Ryan-OS/') as (url, _, state, _):
        ctx, page = base.page_for(browser)
        page.goto(url + base.SETTINGS)
        page.get_by_role('button', name='下载完整题库供离线使用').click()
        expect(page.get_by_text('完整离线就绪', exact=True)).to_be_visible(timeout=60_000)
        event = base.seed(page)
        base.navigate(page, '#/practice/math/question/' + base.FIRST_MATH)
        page.locator('main textarea').first.fill('v1.1 升级前草稿')
        expect(page.get_by_text('草稿已保存。', exact=True)).to_be_visible()

        # Same origin and data: switch served assets, but leave the old worker,
        # IndexedDB, dataset and user preferences in place.
        state['build'] = new
        page.evaluate('navigator.serviceWorker.getRegistration().then(reg => reg?.update())')
        page.goto(url + base.SETTINGS)
        for _ in range(5):
            try:
                expect(page.get_by_text('网站版本 v1.2', exact=True)).to_be_visible(timeout=2500)
                break
            except AssertionError:
                page.reload()
        expect(page.get_by_text('网站版本 v1.2', exact=True)).to_be_visible()
        expect(page.get_by_text('完整离线就绪', exact=True)).to_be_visible()
        base.verify_seed(page, event)
        base.navigate(page, '#/practice/math/question/' + base.FIRST_MATH)
        expect(page.locator('main textarea').first).to_have_value('v1.1 升级前草稿')
        base.check_cold_offline(browser, ctx, page, url, event)
        ctx.close()
    log('v1.2: fast-path corruption fallback, explicit retry/no duplicate, and real v1.1-to-v1.2 offline migration passed', flush=True)
