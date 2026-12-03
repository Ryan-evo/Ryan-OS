# Ryan-OS 云端接续

GitHub 私有仓库为 Ryan-evo/Ryan-OS，默认分支为 main。已验证网站源码基线为 0b7aa319f3b7ca1caa85e848c719acff517ea513。原有 ChatGPT Sites 项目继续提供网站服务。

## 构建与发布

在仓库根目录依次运行 `python3 ryan-v4/deploy/hydrate-katex.py`、`python3 ryan-v4/scripts/build.py --public --out dist`。开发预览可运行 `python3 -m http.server --directory dist 8080`。公式库仅在构建时从官方包获取，通过校验后随成品打包。GitHub Actions 第 47112439689 次运行已构建并上传 Pages 产物，发布任务按工作流条件跳过。确认仓库的 Pages 发布来源为 GitHub Actions 后，手动运行 “Build Ryan-OS public site”，再用工作流提供的页面地址验收。维持仓库私有及现有计费设置。

验证 Pages 时检查根页面、深层路由刷新、本地公式、资源安装入口、Service Worker 和断网启动。应使用构建生成的公开程序目录发布。若构建失败，先修复工作流，再发布，并保留最后一个可用版本。程序更新后验证 V4 学习记录保留。

## 资源与测试边界

公开程序含三科示例及经过摘要校验的本机资源安装入口。完整学习资源由所有者通过设备上的文件选择器安装；可经 iCloud Drive 转移。私人资源、账号凭据及正式学习记录留在所有者控制的环境中。云端工作区仅持有网站程序，完整资源回归由可访问文件的本地隔离浏览器完成。正式学习记录与测试数据库分开，备份和恢复走系统文件选择器。

待验收事项包括 GitHub Pages 上线后的路由与离线测试、已登录非所有者账号访问原站的受控资源接口、iPhone 和 iPad 主屏幕飞行模式冷启动、Mac 原生 Safari 断网刷新与恢复。七选五候选继续隔离，源数据缺失项目以真实材料核对。

## 接续指令

在本仓库 main 分支继续 Ryan-OS，先阅读 CLOUD_HANDOFF.md 并核对最新 Pages 运行记录。保留现有网站与 V4 学习记录，确认发布权限后验证 Pages 状态，继续处理尚未通过的离线与设备验收。保留测试证据和检查点，未经真实设备或独立账号验证的项目继续标为待验。
