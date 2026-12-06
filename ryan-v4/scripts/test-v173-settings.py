"""Verify that routine Settings actions are simple and old backups still restore."""
from importlib import import_module
from pathlib import Path
from sys import argv
import json
from playwright.sync_api import expect,sync_playwright

r=import_module('test-public-on-demand')
old,new=map(Path,argv[1:3])
with sync_playwright() as playwright, playwright.chromium.launch() as b:
    with r.serve(old,'/Ryan-OS/') as (url,_,_,_):
        oldctx,oldpage=r.page_for(b)
        oldpage.goto(url+'#/settings')
        expect(oldpage.locator('html')).to_have_attribute('data-release','v1.7.1')
        event_id=r.seed(oldpage)
        with oldpage.expect_download() as download:
            oldpage.get_by_role('button',name='导出学习备份').click()
        legacy_json=download.value.path().read_bytes()

    with r.serve(new,'/Ryan-OS/') as (url,counts,state,_):
        ctx,page=r.page_for(b)
        ctx.add_init_script("""
          Object.defineProperty(navigator.storage,'persisted',{value:async()=>false});
          Object.defineProperty(navigator.storage,'persist',{value:async()=>false});
        """)
        page.goto(url+'#/settings')
        main=page.locator('main')
        expect(page.locator('html')).to_have_attribute('data-release','v1.1.7.3')
        expect(main.get_by_role('heading',name='离线题库')).to_be_visible()
        expect(main.get_by_role('link',name='打开学习中心',exact=True)).to_have_count(0)
        expect(main.get_by_role('heading',name='本机保存')).to_have_count(0)
        expect(main.get_by_text('恢复学习备份',exact=True)).to_be_visible()
        expect(main.get_by_text('恢复 V4 学习备份',exact=True)).to_have_count(0)
        expect(main.get_by_role('button',name='申请保留本机数据')).to_have_count(0)
        expect(main.get_by_role('button',name='下载完整题库供离线使用')).to_be_visible()
        expect(main.get_by_text('检查与修复',exact=True)).to_have_count(0)
        main.get_by_role('button',name='备用恢复').click()
        tools=main.get_by_role('dialog',name='离线题库恢复')
        expect(tools.get_by_text('选择完整学习资源文件',exact=True)).to_be_visible()
        tools.get_by_role('button',name='申请保留本机数据').click()
        expect(tools.get_by_text('浏览器未同意长期保留',exact=False)).to_be_visible()
        tools.get_by_role('button',name='关闭',exact=True).click()
        page.on('dialog',lambda dialog:dialog.accept())
        main.locator('input[type=file][accept*="application/json"]').set_input_files({
            'name':'Ryan-OS-V4-学习备份.json','mimeType':'application/json','buffer':legacy_json})
        expect(main.get_by_text('已合并',exact=False).first).to_be_visible()
        r.verify_seed(page,event_id)
        with page.expect_download() as exported:
            main.get_by_role('button',name='导出学习备份').click()
        assert 'V4' not in exported.value.suggested_filename
        restored=json.loads(exported.value.path().read_bytes())
        assert any(x['id']==event_id for x in restored['events'])
        main.get_by_role('button',name='下载完整题库供离线使用').click()
        expect(main.get_by_text('完整离线就绪',exact=True)).to_be_visible(timeout=45000)
        expect(main.get_by_role('button',name='下载完整题库供离线使用')).to_have_count(0)
        card=main.locator('.offline-card')
        expect(card.get_by_role('button',name='检查离线题库',exact=True)).to_be_visible()
        expect(card.locator('button:visible')).to_have_count(1)
        expect(tools).to_be_hidden()
        for width in (390,768,1280):
            page.set_viewport_size({'width':width,'height':900})
            rect=card.bounding_box()
            assert rect and rect['x'] >= 0 and rect['x'] + rect['width'] <= width
            assert rect['height'] < 140, rect
            if len(argv)>3 and width==390:
                card.screenshot(path=argv[3])
        card.get_by_role('button',name='检查离线题库',exact=True).click()
        expect(card.get_by_text('离线题库和网页已通过检查。',exact=True)).to_be_visible()
        before=len([x for x,_ in counts if '/parts/' in x])
        assert before==16
        page.reload()
        expect(main.get_by_text('完整离线就绪',exact=True)).to_be_visible(timeout=20000)
        assert len([x for x,_ in counts if '/parts/' in x])==before
        state['fail_update']=True
        card.get_by_role('button',name='检查离线题库',exact=True).click()
        card.get_by_role('button',name='更新离线题库',exact=True).click()
        expect(card.locator('.install-result').first).to_contain_text('下载摘要不符')
        expect(card.get_by_text('完整离线就绪',exact=True)).to_be_visible(timeout=45000)
        r.verify_seed(page,event_id)
        r.check_cold_offline(b,ctx,page,url,event_id)
    print('Public settings: compact ready card, preview layouts, legacy backup and safe offline update passed.')
