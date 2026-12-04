# Unit Trust／EOP Header 统一

参考：用户指定的 `PMO corporate/unit-trust/dashboard.html` 和截图。

- 12 个 Unit Trust 页面、11 个 EOP 页面已采用同一 header 结构、导航 link class、背景、字号、间距与选中状态。
- 每项菜单旁都有现有 SVG icon；保持参考页的 20px 图标尺寸。EOP 保留其 7 个菜单及原有链接／ID。
- 顶部品牌、portal switcher、用户菜单及 mobile offcanvas 功能保留。
- 没有修改 Master CSS，也没有新增 header CSS 设计。

验证：1440px、1024px、390px 共 69 次页面检查通过，包含 icon 加载、参考计算样式、active／aria-current、一致的响应式显示和手机菜单；无横向页面溢出或 JavaScript 错误。

[完整结果](report.json) · [Unit Trust desktop](unit-trust-desktop.png) · [EOP desktop](eop-desktop.png) · [EOP mobile menu](eop-mobile-menu.png)

复现：`PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-header-browser.cjs`。
