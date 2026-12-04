# 各网站独立 CSS 结构

> 2026-11-30：PMO Corporate 改用本地原始 `master-pmb-style.css` → before-login.css 或 after-login.css。Master CSS 不允许修改；custom table 与 tooltip 定位适配均在业务文件内。原 Corporate design/core/table-system 已移除，其他网站不在本轮修改范围。详见 [Corporate 当前规范](../../PMO%20corporate/css/README.md)。以下原有加载结构为历史记录。

更新日期：2026-11-02。按用户最新要求，每个网站都有自己的 design.css 和 core.css，采用 PMO Corporate 的加载结构，不跨网站引用 CSS。

## 当前入口

`Bootstrap → Montserrat → Iconoir → design.css → before-login.css 或 after-login.css → core.css`

| 网站 | 变量与组件 | 页面布局 |
| --- | --- | --- |
| PMO Corporate | PMO corporate/css/design.css、core.css | 同目录 before-login.css、after-login.css |
| PMO | PMO/css/design.css、core.css | 同目录 before-login.css、after-login.css |
| UTC | UTC/css/design.css、core.css | 同目录 before-login.css |
| PMO Plus | pmo plus/css/design.css、core.css | 同目录 before-login.css |
| Corporate Website | Corporate Website/css/design.css、core.css | 同目录 before-login.css |

UTC、PMO Plus 和 Corporate Website 目前各只有一个公开首页，没有建立空的 after-login.css。各网站的 Bootstrap、Montserrat、Iconoir 也在各自 css 目录内。

## 维护与发布

所有网站的 design/core 初始内容与 PMO Corporate 对齐，之后各自独立维护，不自动同步。修改某个网站的 design.css 调整该网站的变量与基础视觉；修改 core.css 调整该网站的公共组件；修改 before/after-login 调整该网站的页面布局。单独发布网站不再需要带上 PMO Corporate 的 CSS 目录。

Corporate Website 原先分散在 styles、landing-pro、table-system、chatbot、pmo-header 的页面样式已合入 before-login.css，并移除重复公共组件与根目录 token/developer import。原文件保留为未加载的旧样式，当前页面只加载上述六份 CSS。

## 根目录 token 为什么之前仍有作用

旧 PMO Dashboard 和 PMO Plus 通过嵌套 import 加载根目录 design-tokens.css，覆盖了新的变量。Corporate Website 也使用根目录 token，并有指向已删除 pmo-developer.css 的引用。这些网站的活动 CSS 链现在都使用本地 design/core，不再使用根目录 token/core/developer。

根目录 design-tokens.css、pmo-core.css、table-system.css 仍为旧组件展示页保留，不是这五个网站的当前 CSS 入口。public-mutual-design-brief.html 的历史 developer 引用不在本次网站迁移范围内。

## 验证

`node --test tests/portal-css-entrypoints.test.mjs tests/corporate-css-entrypoints.test.mjs`

9 项检查动态覆盖五个网站所有现有 HTML 页面的本地入口、文件存在、加载顺序、重复公共变量与嵌套 import。PMO、UTC、PMO Plus 的本地 design/core 与改动前引用的 Corporate 文件字节相同；Corporate Website 新增本地组件层与相同入口契约。桌面／手机共捕获 92 个页面与状态；原四个门户的 90 个状态与切换本地文件前计算样式完全一致，另检查 Corporate Website 的桌面与手机截图。

完整旧测试之前有 4 项历史失败，涉及已不存在的 PMO 页面、已删除的 pmo-developer.css，以及旧页面数量／字号约定；本次没有将这些历史检查改写成新入口测试。


## 2026-11-02 — 字体、按钮与 footer 遗漏复查

以 PMO Corporate 为基准，进一步检查实际渲染结果；文件内容相同不代表相同选择器在不同页面上都会生效。

| 问题 | 修正 |
| --- | --- |
| Plus、Corporate Website 没有 auth-shell，公共按钮／表单规则未生效 | 本地 core 的通用控件规则同时支持公开网站的 platform 标记；不引入登录页布局 |
| PMO、UTC、Plus、Corporate Website 页头按钮默认或悬停颜色仍使用旧值 | 对齐 Corporate 的 navy 默认、red 悬停及阴影 |
| Plus 仍有独立的正文颜色，inline 登录按钮旧颜色；Website 缺少 inline 按钮规则 | 对齐正文语义色，inline 控件移入每个网站本地 core，移除页面层重复规则 |
| footer 段落继承与 padding 依赖 before-login，登录后及 Website 会漏掉 | 将 footer 通用文字规则归入每个本地 core，对所有页面生效 |
| Plus copyright／social 字号、Website footer 标题／链接／copyright 与 Corporate 不同 | 按对应角色统一字号；Website footer 链接恢复浅色，与背景保持清晰对比 |
| PMO after-login 残留未使用的登录前 clear／header CTA 定义 | 移除这两类旧规则，避免污染后续组件 |

每个网站继续独立拥有 design.css、core.css 和页面 CSS，无跨网站 CSS 引用。网站内容、链接和产品专属页面布局保持原有结构，商店下载徽章保留其品牌样式。

复查工具：

- `PLAYWRIGHT_MODULE=/path/to/playwright node tests/portal-style-consistency.cjs [report.json]`：动态扫描并实际加载所有现有页面，在 1440px／768px／390px 比较通用字号、控件与标准 footer，并检查首页实际 footer 的文字角色。
- `PLAYWRIGHT_MODULE=/path/to/playwright node tests/portal-button-states.cjs [report.json]`：比较五个网站的七种按钮，在默认、悬停、键盘焦点、禁用四种状态及三个屏幕尺寸下的表现，共 420 次检查。
- 原有 9 项 CSS 入口检查继续验证本地文件归属、加载顺序与无嵌套 import。

公共按钮样式扩展到公开页后，Corporate Website 的手机菜单图标显式采用现有 text-title 字号；All Funds 使用标准小号 outline 按钮并禁止换行，避免字号对齐后挤压控件。

本轮最终结果：当前 34 个页面 × 3 个尺寸，共 102 次字体／控件／footer 对比通过；420 次按钮状态对比通过；9 项本地 CSS 入口检查通过。已检查五个网站桌面与手机的首页及 footer 截图，共 20 张。页面扫描数量随仓库现有 HTML 文件变化，不再依赖固定页数。


## 内部去重与职责整理已完成

五个网站仍独立维护自己的 CSS。design 归集变量、基础文字与语义工具类；core 归集组件、状态和页面限定变体；before/after 保留页面布局。净减少 682 条声明，726 个页面／状态／断点对比通过。完整结果、必要的层叠例外、UTC 原生隐藏标记和开发检查命令见 [独立 CSS 去重说明](css-deduplication.md)。
