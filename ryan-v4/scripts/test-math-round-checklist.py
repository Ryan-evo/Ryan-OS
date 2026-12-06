"""Check stage expansion, progress, and previous chapter marks."""
from importlib import import_module
from pathlib import Path
from sys import argv
import re

from playwright.sync_api import expect, sync_playwright

serve = import_module('test-public-on-demand').serve

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--no-sandbox'])
    for mount, viewport in [('/Ryan-OS/', {'width': 390, 'height': 844}), ('/', {'width': 1180, 'height': 800})]:
        with serve(Path(argv[1]), mount) as (base, *_):
            ctx = browser.new_context(viewport=viewport)
            page = ctx.new_page()
            page.goto(base + '#/math')
            tab = page.get_by_role('link', name='二轮清单', exact=True)
            tab.click()
            panel = page.locator('.round-checklist')
            title = panel.get_by_role('heading', name='数学二轮清单')
            progress = panel.get_by_role('progressbar')
            stages = panel.locator('.round-stage')
            count = panel.locator('.round-count')
            expect(stages).to_have_count(6)
            expect(panel.locator('.round-stage[open]')).to_have_count(0)
            expect(count).to_have_text('已勾选 0 / 108 个知识点')
            expect(progress).to_have_attribute('max', '108')
            expect(panel.locator('.round-percent')).to_have_text('0%')
            assert progress.bounding_box()['x'] > title.bounding_box()['x']
            assert panel.evaluate('(p) => p.scrollWidth <= p.clientWidth')
            stage = stages.nth(2)
            expand = stage.locator('summary')
            expect(expand).to_contain_text(re.compile(r'多元.*微分学'))
            expect(expand).to_contain_text('0 / 18')
            expand.click()
            topics = stage.locator('.round-topic input')
            expect(topics).to_have_count(18)
            item = topics.first
            item.check()
            expect(count).to_have_text('已勾选 1 / 108 个知识点')
            expect(progress).to_have_js_property('value', 1)
            expect(panel.locator('.round-percent')).to_have_text('0.9%')
            expect(expand).to_contain_text('1 / 18')
            expect(expand).to_be_visible()
            expand.click()
            expect(item).not_to_be_visible()
            page.reload()
            expect(stages).to_have_count(6)
            expand.click()
            expect(item).to_be_checked()
            item.uncheck()
            expect(count).to_have_text('已勾选 0 / 108 个知识点')

            # Seed a real record of the shape written by the older checklist.
            chapter = stage.locator('.round-chapter').first
            chapter_id = chapter.get_attribute('data-round-chapter')
            n = chapter.locator('.round-topic input').count()
            page.evaluate("""async id => {
                const {recordEvent}=await import('./storage.mjs');
                await recordEvent('settings',id,'checked','#/round');
            }""", chapter_id)
            assert n > 1
            page.reload()
            expect(count).to_have_text(f'已勾选 {n} / 108 个知识点')
            expand.click()
            chapter = stage.locator('.round-chapter').first
            master = chapter.locator('.round-chapter-toggle input')
            expect(master).to_be_checked()
            item.uncheck()
            expect(master).to_have_js_property('indeterminate', True)
            expect(expand).to_contain_text(f'{n-1} / 18')
            page.reload()
            expect(count).to_have_text(f'已勾选 {n-1} / 108 个知识点')
            expand.click()
            expect(item).not_to_be_checked()
            master.click()
            expect(count).to_have_text(f'已勾选 {n} / 108 个知识点')
            master.click()
            expect(count).to_have_text('已勾选 0 / 108 个知识点')
            ctx.close()
    browser.close()
