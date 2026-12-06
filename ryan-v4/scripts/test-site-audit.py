"""Isolated practice, search, backup and offline checks without touching user data."""
from importlib import import_module
from pathlib import Path
from sys import argv
from playwright.sync_api import expect,sync_playwright

base_suite=import_module('test-public-on-demand')
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--no-sandbox'])
    with base_suite.serve(Path(argv[1]),'/Ryan-OS/') as (url,_,_,_):
        ctx,page=base_suite.page_for(browser)
        page.goto(url)
        expect(page.locator('.subject-card.math')).to_contain_text('2,721 题')
        base_suite.quick_start(page)
        base_suite.submit(page)
        event_id=base_suite.seed(page)
        main=page.locator('main')
        base_suite.navigate(page,'#/math')
        # Stage summary must include the vetted read-only supplements as well.
        expect(main.locator('a[href="#/math/huali.math.stage01"] .row-end')).to_contain_text('题')
        assert int(main.locator('a[href="#/math/huali.math.stage01"] .row-end').inner_text().split(' 题')[0].replace(',',''))>653
        # Exact lookup of original and adapted supplements, rather than a silent empty result.
        for term,target in [('exam-2020-2-2','#/math-reviewed/exam-2020-2-2'),
                            ('exam-2023-1-1','#/math-reviewed/review117%3Aexam-2023-1-1')]:
            base_suite.navigate(page,'#/search')
            main.get_by_role('searchbox').fill(term)
            main.get_by_role('button',name='搜索题目').click()
            expect(main.get_by_role('status')).to_have_text('1 道匹配')
            main.locator(f'a[href="{target}"]').click()
            expect(main.get_by_role('button',name='查看复核解析')).to_be_visible()
            expect(main.get_by_role('button',name='提交答案')).to_have_count(0)
        for text,prefix in [('huali-econ-original-v1-01-opportunity-c01','#/practice/economics_choice/'),
                            ('all major economic powers have to address','#/practice/careful_reading/')]:
            base_suite.navigate(page,'#/search')
            main.get_by_role('searchbox').fill(text)
            main.get_by_role('button',name='搜索题目').click()
            hit=main.locator(f'a[href^="{prefix}"]').first
            expect(hit).to_be_visible(timeout=45000)
            hit.click()
            base_suite.submit(page)
        base_suite.verify_seed(page,event_id)
        assert page.evaluate("""async () => {
          const s=await import('./storage.mjs');
          const backup=await s.backupLearning('dark');
          const check=await s.previewBackup(new Blob([JSON.stringify(backup)]));
          return check.added===0 && check.repeated>=3 && check.appearance==='dark';
        }""")
        base_suite.navigate(page,base_suite.SETTINGS)
        main.get_by_role('button',name='下载完整题库供离线使用').click()
        expect(main.get_by_text('完整离线就绪',exact=True)).to_be_visible(timeout=70000)
        # Reproduce a retained older import alongside a newly verified download.
        # This is some synthetic state in the test's isolated database, never production user data.
        selected=page.evaluate("""async () => {
          const s=await import('./storage.mjs');
          const current=await s.activeResources();
          const db=await new Promise((ok,no)=>{const req=indexedDB.open('ryan-os-v4-browser-resources');req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);});
          await new Promise((ok,no)=>{
            const tx=db.transaction('manifest','readwrite');
            tx.objectStore('manifest').put({...current,hash:'a'.repeat(64),checkedAt:'2020-01-01T00:00:00Z',resourceSource:'file'},'active');
            tx.oncomplete=ok;tx.onerror=()=>no(tx.error);
          });
          const winner=await s.activeResources();
          return winner.resourceSource==='cloud' && winner.hash===current.hash && !!await s.offlineStatus();
        }""")
        assert selected, 'Older imported pack hid the newer complete public download'
        page.close()
        ctx.set_offline(True)
        fresh=ctx.new_page()
        fresh.goto(url+'#/math-reviewed/exam-2017-1-4')
        expect(fresh.locator('main').get_by_alt_text('原题资料图')).to_be_visible(timeout=30000)
        fresh.locator('main').get_by_role('button',name='查看复核解析').click()
        expect(fresh.locator('.answer-slot')).to_contain_text('25')
        base_suite.verify_seed(fresh,event_id)
        ctx.close()
    browser.close()
print('Three subjects, exact archived IDs, backup preview, newer offline pack and offline cold start passed.')
