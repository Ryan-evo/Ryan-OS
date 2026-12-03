# Ryan-OS 公开版

三科原创示例、学习计划、星光、备份及恢复。作答与偏好保存在当前浏览器。

需要 Python 3.11+ 和 Node.js 24。从源码根目录构建：

    python3 ryan-v4/scripts/build.py --public --out dist

在 8080 端口本机预览：

    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

如需使用 GitHub Pages，将源码导入自己的仓库。在 Settings → Pages 中把发布来源设为 GitHub Actions，然后在 Actions 手动运行 Build Ryan-OS public site。每次推送 main 会自动构建，手动运行时才会发布。应用支持仓库子路径。私有仓库的 Pages 可用性取决于账户方案。精简的 GitHub 工作树需先运行 python3 ryan-v4/deploy/hydrate-katex.py 安装并校验公开 KaTeX 依赖。本下载包已含字体，可离线构建。

私人安装包、原站历史、教材、题库、个人记录和访问凭据由所有者另行保存，不能一并导入公开仓库。
