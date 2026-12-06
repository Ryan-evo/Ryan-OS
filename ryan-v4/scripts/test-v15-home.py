"""Exercise the public v1.5 homepage and relocated links in isolated Chromium."""

from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

from importlib import import_module

regression = import_module("test-public-on-demand")
serve = regression.serve


def main():
    build = Path(sys.argv[1])
    with serve(build, "/Ryan-OS/") as server, sync_playwright() as playwright:
        base = server[0]
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        page.goto(base)
        main = page.locator("main")
        expect(page.locator("html")).to_have_attribute("data-release", "v1.5")
        expect(main.get_by_role("heading", name="Ryan-OS", exact=True)).to_be_visible()
        for label in ["快速开始", "搜题", "高等数学", "经济学", "英语", "错题回炉",
                      "专项训练与模拟考试", "学习记录", "学习伙伴", "离线资料与备份"]:
            expect(main.get_by_role("link", name=label)).to_be_visible()
        for label in ["安排学习", "经济学教材", "高数二轮清单", "考研原卷", "计划进度"]:
            expect(main.get_by_text(label, exact=True)).to_have_count(0)
        main.get_by_role("link", name="快速开始", exact=True).click()
        expect(main.get_by_role("link", name="开始自练").first).to_be_visible(timeout=20000)
        main.get_by_role("link", name="开始自练").first.click()
        expect(main.get_by_role("button", name="提交答案", exact=True)).to_be_visible(timeout=20000)
        regression.submit(page)
        page.get_by_role("link", name="首页", exact=True).click()
        expect(main.get_by_role("link", name="继续上次学习")).to_be_visible()
        main.get_by_role("link", name="学习记录", exact=True).click()
        expect(main.get_by_role("link", name="安排学习", exact=True)).to_be_visible()
        expect(main.get_by_role("link", name="进度看板", exact=True)).to_be_visible()
        main.get_by_role("link", name="安排学习", exact=True).click()
        expect(main.get_by_role("heading", name="安排学习", exact=True)).to_be_visible()
        page.get_by_role("link", name="高等数学", exact=True).click()
        expect(main.get_by_role("link", name="二轮清单", exact=True)).to_be_visible()
        expect(main.get_by_role("link", name="历年真题", exact=True)).to_be_visible()
        for route, label in [("mistakes", "错题回炉"), ("rewards", "星光奖励"), ("settings", "设置")]:
            page.evaluate("(route) => { location.hash = '/' + route; }", route)
            expect(main.get_by_role("heading", name=label, exact=True)).to_be_visible()
        browser.close()
    print("v1.5 homepage and preserved study routes passed in Chromium mobile viewport")


if __name__ == "__main__":
    main()
