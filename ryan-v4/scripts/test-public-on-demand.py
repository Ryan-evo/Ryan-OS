"""Browser regression for two prebuilt public releases. Requires Playwright Chromium."""

import argparse
from collections import Counter
from contextlib import contextmanager
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from threading import Thread
from time import monotonic, sleep

from playwright.sync_api import expect, sync_playwright


RESOURCE = '/study-resources/'
SETTINGS = '#/settings'
SEED = 'EC:classic-on-demand-test-only'
FIRST_MATH = 'ZY%3AZY2027-M1-A-00-006'
UNVISITED = '#/practice/math/question/ZY%3AZY2027-M1-A-00-008'
WITH_IMAGE = '#/practice/math/question/ZY%3AZY2027-M1-A-00-015'

INJECT_QUOTA = """
window.testQuota = {resources:false, learning:false, attempts:0, committedBytes:0, maxBytes:Infinity};
for (const method of ['put','add']) {
  const original = IDBObjectStore.prototype[method];
  IDBObjectStore.prototype[method] = function(value, ...args) {
    const quota = window.testQuota;
    const resource = this.transaction.db.name === 'ryan-os-v4-browser-resources' && this.name === 'blobs';
    if (resource && value instanceof ArrayBuffer) {
      quota.attempts++;
      if (quota.resources || quota.committedBytes + value.byteLength > quota.maxBytes)
        throw new DOMException('test resource quota', 'QuotaExceededError');
      this.transaction.addEventListener('complete', () => quota.committedBytes += value.byteLength);
    }
    if (quota.learning && this.transaction.db.name === 'ryan-os-v4-public-learning')
      throw new DOMException('test learning quota', 'QuotaExceededError');
    return original.call(this, value, ...args);
  };
}
"""


@contextmanager
def serve(build, mount):
    build = build.resolve()
    counts = []
    state = {'build': build, 'delay': 0, 'fail_update': False, 'break_part': False}
    bank = build / 'study-resources'
    descriptor = json.loads((bank / 'install.json').read_bytes())
    first_part = descriptor['chunks'][0]['sha256']
    update_part = 'f' * 64

    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def translate_path(self, raw_path):
            path = raw_path.partition('?')[0]
            relative = path.removeprefix(mount).lstrip('/')
            root = state['build']
            target = (root / relative).resolve()
            return str(target if target.is_relative_to(root) else root / 'missing')

        def do_GET(self):
            stats = [self.path, 0]
            counts.append(stats)
            self.stats = stats
            if not self.path.startswith(mount):
                self.send_error(404)
                return
            if '/parts/' in self.path:
                sleep(state['delay'])
            if state['fail_update'] and self.path.endswith('/install.json'):
                changed = {**descriptor, 'hash': 'e' * 64,
                           'chunks': [{**descriptor['chunks'][0], 'sha256': update_part}, *descriptor['chunks'][1:]]}
                self.send_bytes(json.dumps(changed).encode())
            elif self.path.endswith(update_part + '.bin') or (state['break_part'] and '/parts/' in self.path):
                self.send_bytes(b'invalid test part')
            else:
                super().do_GET()

        def end_headers(self):
            if '/parts/' in self.path and not (state['break_part'] or self.path.endswith(update_part + '.bin')):
                self.send_header('Cache-Control', 'public, max-age=600')
            else:
                self.send_header('Cache-Control', 'no-store')
            super().end_headers()

        def send_bytes(self, content):
            self.send_response(200)
            self.send_header('Content-Length', str(len(content)))
            self.end_headers()
            self.wfile.write(content)
            self.stats[1] = len(content)

        def copyfile(self, source, output):
            if RESOURCE in self.path:
                data = source.read()
                output.write(data)
                self.stats[1] = len(data)
            else:
                shutil.copyfileobj(source, output)

    class Server(ThreadingHTTPServer):
        request_queue_size = 128

    with Server(('127.0.0.1', 0), Handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}{mount}', counts, state, first_part
        finally:
            server.shutdown()
            thread.join()


def page_for(browser):
    context = browser.new_context()
    context.add_init_script(INJECT_QUOTA)
    page = context.new_page()
    page.set_default_timeout(25_000)
    return context, page


def measure(start, counts):
    elapsed = monotonic() - start
    resources = [(url, size) for url, size in counts if RESOURCE in url]
    shards = [url for url, _ in resources if '/parts/' in url]
    return {'seconds': round(elapsed, 3), 'requests': len(counts), 'resource_requests': len(resources),
            'resource_bytes': sum(size for _, size in resources), 'part_requests': len(shards),
            'distinct_parts': len(set(shards))}


def quick_start(page):
    page.get_by_role('link', name='快速开始').click()
    page.get_by_role('link', name='开始自练').click()
    expect(page.get_by_role('button', name='提交答案', exact=True)).to_be_enabled()
    assert FIRST_MATH in page.url


def submit(page, value='仅用于测试'):
    main = page.locator('main')
    assert main.locator('.answer-details').count() == 0
    expect(main.get_by_role('button', name='提交答案', exact=True).first).to_be_enabled()
    radios = main.locator('input[type=radio]')
    if radios.count():
        radios.first.check()
    else:
        main.locator('textarea').first.fill(value)
    main.get_by_role('button', name='提交答案', exact=True).first.click()
    expect(main.locator('.answer-details').first).to_be_visible()


def navigate(page, route):
    page.evaluate('(route) => { location.hash = route; }', route)
    expect(page.locator('main')).to_have_attribute('data-route', route)


def seed(page):
    return page.evaluate("""async target => {
      const storage = await import(new URL('storage.mjs', document.baseURI));
      const event = await storage.recordEvent('submit', target, 'seed', '#/mistakes', undefined, 'incorrect');
      localStorage.setItem('ryan-os-v4-public-appearance', 'dark');
      return event.id;
    }""", SEED)


def verify_seed(page, event_id):
    assert page.evaluate("""async id => {
      const storage = await import(new URL('storage.mjs', document.baseURI));
      return (await storage.getEvents()).some(e => e.id === id && e.result === 'incorrect') &&
        localStorage.getItem('ryan-os-v4-public-appearance') === 'dark';
    }""", event_id)


def online_checks(browser, old, new):
    for build, label in [(old, 'baseline'), (new, 'candidate')]:
        with serve(build, '/Ryan-OS/') as (url, counts, _, _):
            context, page = page_for(browser)
            start = monotonic()
            page.goto(url)
            quick_start(page)
            metrics = measure(start, counts)
            print(label, metrics, flush=True)
            if label == 'candidate':
                assert metrics['part_requests'] < 16
                assert metrics['resource_bytes'] < 130_977_203
            context.close()
    with serve(old, '/Ryan-OS/') as (url, counts, _, _):
        context, page = page_for(browser)
        context.add_init_script('testQuota.maxBytes = 72 * 1024 * 1024;')
        start = monotonic()
        page.goto(url)
        expect(page.get_by_text('本机存储空间不足', exact=False).first).to_be_visible()
        expect(page.locator('main')).to_have_attribute('data-route', '#/')
        print('baseline quota failure', measure(start, counts), flush=True)
        assert page.evaluate('testQuota.attempts') == 10
        context.close()

    with serve(new, '/Ryan-OS/') as (url, counts, state, _):
        context, page = page_for(browser)
        page.goto(url)
        expect(page.get_by_role('link', name='快速开始')).to_be_visible()
        assert not [path for path, _ in counts if RESOURCE in path]
        event_id = seed(page)
        page.evaluate('testQuota.resources = true')
        navigate(page, SETTINGS)
        page.get_by_role('button', name='下载完整题库供离线使用').click()
        expect(page.locator('main .install-result').first).to_contain_text('继续在线做题')
        assert page.evaluate('testQuota.attempts') == 1
        verify_seed(page, event_id)
        navigate(page, '#/search')
        search = page.get_by_role('searchbox', name='搜题关键词')
        for term, module in [('huali-econ-original-v1-01-opportunity-c01','economics_choice'),
                             ('all major economic powers have to address','careful_reading'), ('M1-A-00-006','math')]:
            search.fill(term)
            page.get_by_role('button', name='搜索题目').click()
            result = page.locator(f'main a[href^="#/practice/{module}/"]').first
            expect(result).to_be_visible()
            result.click()
            submit(page)
            navigate(page, '#/search')
        assert page.evaluate('testQuota.attempts') == 1
        verify_seed(page, event_id)
        navigate(page, '#/practice/math/question/' + FIRST_MATH)
        page.evaluate('testQuota.learning = true')
        submit(page, '未保存的测试作答')
        expect(page.locator('main').get_by_text('本次结果未保存', exact=False)).to_be_visible()
        verify_seed(page, event_id)
        context.close()

        context, page = page_for(browser)
        page.goto(url)
        state['break_part'] = True
        context.route('**/quick/*.bin', lambda route: route.abort('internetdisconnected'))
        page.get_by_role('link', name='快速开始').click()
        expect(page.get_by_text('下载摘要不符', exact=False)).to_be_visible()
        state['break_part'] = False
        context.unroute('**/quick/*.bin')
        page.get_by_role('button', name='重试', exact=True).click()
        page.get_by_role('link', name='开始自练').click()
        expect(page.get_by_role('button', name='提交答案', exact=True)).to_be_enabled()
        context.close()

    with serve(new, '/Ryan-OS/') as (url, counts, _, _):
        context, page = page_for(browser)
        page.goto(url)
        quick_start(page)
        for _ in range(3):
            previous = page.url
            page.get_by_role('link', name='下一题').click()
            expect(page.locator('main')).not_to_have_attribute('data-route', '#' + previous.split('#', 1)[1])
        navigate(page, WITH_IMAGE)
        image = page.locator('main img[alt="原题资料图"]').first
        expect(image).to_be_visible()
        expect(image).to_have_js_property('complete', True)
        assert image.evaluate('img => img.naturalWidth') > 0
        part_counts = Counter(path for path, _ in counts if '/parts/' in path)
        assert part_counts and max(part_counts.values()) == 1, part_counts
        context.close()

        context, page = page_for(browser)
        page.goto(url)
        context.route('**/parts/*.bin', lambda route: route.abort('internetdisconnected'))
        context.route('**/quick/*.bin', lambda route: route.abort('internetdisconnected'))
        page.get_by_role('link', name='快速开始').click()
        expect(page.get_by_role('heading', name='学习工作区暂不可用')).to_be_visible()
        context.unroute('**/parts/*.bin')
        context.unroute('**/quick/*.bin')
        page.get_by_role('button', name='重试', exact=True).click()
        expect(page.get_by_role('link', name='开始自练')).to_be_visible()
        context.close()
    print('online quota, three subjects, search, image, deduplication, and retry passed', flush=True)


def offline_checks(browser, old, new):
    with serve(new, '/') as (url, counts, state, first_part):
        context, page = page_for(browser)
        page.goto(url + SETTINGS)
        expect(page.get_by_text('完整题库约 124.9 MiB')).to_be_visible()
        state['delay'] = .15
        page.get_by_role('button', name='下载完整题库供离线使用').click()
        expect(page.get_by_text('准备资源分段 2 / 16', exact=True)).to_be_visible()
        page.get_by_role('button', name='暂停下载').click()
        expect(page.get_by_text('离线下载已暂停', exact=True)).to_be_visible()
        first_url = next(path for path, _ in counts if first_part in path)
        assert Counter(path for path, _ in counts)[first_url] == 1
        expect(page.get_by_text('完整离线就绪', exact=True)).to_have_count(0)
        page.close()
        page = context.new_page()
        page.goto(url + SETTINGS)
        page.get_by_role('button', name='继续下载完整题库').click()
        expect(page.get_by_text('完整离线就绪', exact=True)).to_be_visible(timeout=45_000)
        assert Counter(path for path, _ in counts)[first_url] == 1

        event_id = seed(page)
        state['fail_update'] = True
        offline_tools = page.locator('details[data-offline-tools]')
        check_inline = page.get_by_role('button', name='检查离线题库', exact=True)
        if check_inline.count():
            check_inline.click()
            page.get_by_role('button', name='更新离线题库', exact=True).click()
        elif offline_tools.count():
            offline_tools.locator(':scope > summary').click()
            offline_tools.get_by_role('button', name='修复或更新离线题库').click()
        else:
            page.get_by_role('button', name='下载完整题库供离线使用').click()
        expect(page.locator('main .install-result').first).to_contain_text('下载摘要不符')
        expect(page.get_by_text('完整离线就绪', exact=True)).to_be_visible(timeout=45_000)
        verify_seed(page, event_id)
        check_cold_offline(browser, context, page, url, event_id)
        context.close()

    with serve(old, '/Ryan-OS/') as (url, _, state, _):
        context, page = page_for(browser)
        page.goto(url)
        expect(page.get_by_role('link', name='快速开始')).to_be_visible(timeout=45_000)
        event_id = seed(page)
        initial = page.evaluate("""async () => (await (await import('./storage.mjs')).activeResources()).checkedAt""")
        state['build'] = new
        page.evaluate('navigator.serviceWorker.getRegistration().then(async reg => { if (reg) await reg.unregister(); })')
        page.close()
        upgraded = context.new_page()
        upgraded.goto(url + SETTINGS)
        expect(upgraded.get_by_text('完整离线就绪', exact=True)).to_be_visible(timeout=45_000)
        assert upgraded.evaluate("""async () => (await (await import('./storage.mjs')).activeResources()).checkedAt""") == initial
        verify_seed(upgraded, event_id)
        context.close()

    with TemporaryDirectory() as scratch, serve(old, '/Ryan-OS/') as (url, _, state, _):
        pack = Path(scratch) / 'classic.ryanstudy'
        bank = old / 'study-resources'
        descriptor = json.loads((bank / 'install.json').read_bytes())
        with pack.open('wb') as output:
            for part in descriptor['chunks']:
                with (bank / 'parts' / (part['sha256'] + '.bin')).open('rb') as source:
                    shutil.copyfileobj(source, output)
        context, page = page_for(browser)
        page.goto(url + SETTINGS)
        page.locator('input[type=file][accept*=".ryanstudy"]').set_input_files(pack)
        expect(page.get_by_text('完整资料已安装', exact=False).first).to_be_visible(timeout=45_000)
        assert page.evaluate("""async () => (await (await import('./storage.mjs')).activeResources()).resourceSource""") == 'file'
        state['build'] = new
        page.evaluate('navigator.serviceWorker.getRegistration().then(async reg => { if (reg) await reg.unregister(); })')
        page.close()
        upgraded = context.new_page()
        upgraded.goto(url + SETTINGS)
        expect(upgraded.get_by_text('完整离线就绪', exact=True)).to_be_visible(timeout=45_000)
        assert upgraded.evaluate("""async () => (await (await import('./storage.mjs')).activeResources()).resourceSource""") == 'file'
        context.close()
    print('pause, resume, failed update, cold offline, backup and legacy upgrade passed', flush=True)


def check_cold_offline(browser, context, page, url, event_id):
    page.close()
    context.set_offline(True)
    page = context.new_page()
    page.goto(url + UNVISITED)
    expect(page.get_by_role('button', name='提交答案', exact=True)).to_be_enabled()
    submit(page, '离线测试作答')
    expect(page.get_by_text('本次作答已保存。', exact=True)).to_be_visible()
    page.reload()
    expect(page.get_by_role('button', name='提交答案', exact=True)).to_be_enabled()
    saved = page.evaluate("""async () => {
      const {getEvents} = await import('./storage.mjs');
      return (await getEvents()).some(
        event => event.route === location.hash && event.value === '离线测试作答' &&
          event.type === 'submit');
    }""")
    assert saved
    page.locator('main textarea').first.fill('离线草稿测试')
    expect(page.get_by_text('草稿已保存。', exact=True)).to_be_visible()
    page.reload()
    expect(page.locator('main textarea').first).to_have_value('离线草稿测试')
    verify_seed(page, event_id)
    navigate(page, SETTINGS)
    with page.expect_download() as pending:
        page.get_by_role('button', name='导出学习备份').click()
    backup = pending.value.path()
    data = json.loads(backup.read_bytes())
    assert any(event['id'] == event_id for event in data['events'])
    context.set_offline(False)
    restored, target = page_for(browser)
    target.goto(url + SETTINGS)
    target.on('dialog', lambda dialog: dialog.accept())
    target.locator('input[type=file][accept*="application/json"]').set_input_files(backup)
    expect(target.get_by_text('已合并', exact=False).first).to_be_visible()
    verify_seed(target, event_id)
    restored.close()


def webkit_smoke(browser, candidate):
    for mount in ('/Ryan-OS/', '/'):
        with serve(candidate, mount) as (url, _, _, _):
            context, page = page_for(browser)
            page.goto(url)
            quick_start(page)
            submit(page)
            expect(page.locator('main .katex').first).to_be_visible()
            navigate(page, '#/search')
            expect(page.get_by_role('searchbox', name='搜题关键词')).to_be_visible()
            context.close()
            print('Playwright WebKit', browser.version, mount, 'practice and search passed', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline', type=Path)
    parser.add_argument('candidate', type=Path)
    parser.add_argument('--v11', type=Path, help='compare against and migrate the v1.1 public deployment')
    parser.add_argument('--webkit-smoke', action='store_true', help='also run both mounts in Playwright WebKit')
    args = parser.parse_args()
    for name in ('baseline', 'candidate'):
        setattr(args, name, getattr(args, name).resolve())
    for part in json.loads((args.baseline / 'study-resources/install.json').read_bytes())['chunks']:
        part_path = Path('study-resources/parts') / (part['sha256']+'.bin')
        assert sha256((args.candidate / part_path).read_bytes()).hexdigest() == part['sha256']
    with sync_playwright() as playwright:
        with playwright.chromium.launch(channel='chromium') as browser:
            online_checks(browser, args.baseline, args.candidate)
            offline_checks(browser, args.baseline, args.candidate)
            if args.v11:
                from importlib import import_module
                import_module('test-v12-quick-start').check(browser, args.v11.resolve(), args.candidate)
        if args.webkit_smoke:
            with playwright.webkit.launch() as browser:
                webkit_smoke(browser, args.candidate)


if __name__ == '__main__':
    main()
