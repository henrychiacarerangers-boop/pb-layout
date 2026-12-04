# PMO Corporate — 仍未完全套用 Master 的样式清单

日期：2026-11-30。范围：全部 35 个 HTML、登录前／后业务 CSS、Bootstrap／Iconoir class 定义及项目 JavaScript。此轮审查只输出清单；同一轮另完成用户明确要求的 23 页 header 复制。未修改 Master CSS。

## 结论

仍有未完全统一的地方。Master 文件与本地副本一致，现有基础 utility 的核对通过，不代表所有业务组件的视觉声明都已转为 Master token。以下区分确定的量表差异、同值硬编码，以及用户允许保留的业务布局。

共发现 **704 条基础样式待核对声明**，其中 **168 条数值已经匹配 Master、只是没有引用 token**。这不是 704 个独立设计错误。一个共享选择器可能影响多个页面；同一业务组件在互斥的 before／after 中各出现一份也会分别计数。

## 优先处理的项目

| 优先项 | 当前发现 | 参考位置／处理方向 |
|---|---|---|
| 缺失 responsive utility | `px-md-5`、`gap-md-4` 各在 25 个页面使用，但所有实际加载 CSS 都没有对应选择器；另有 `ps-lg-5`、`me-md-2`、`p-md-7` 等 | 基础 Master 没有这些 responsive variant；应在业务 CSS 适配，或替换为已定义的响应式布局。此次 header 按用户选定 Dashboard 原样复制，未顺便更改这些值。 |
| 仍有纯黑文字 | Unit Trust Dashboard 两个 `.text-black` 金额区域最终为 `rgb(0,0,0)`；两尺寸共 4 条记录 | [PMO corporate/unit-trust/dashboard.html:245](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/unit-trust/dashboard.html:245>)、[PMO corporate/unit-trust/dashboard.html:266](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/unit-trust/dashboard.html:266>)；Master 正文／深色是 `--text-primary`／`--text-dark`。 |
| 字号量表 | 130 条字号声明不在 Master 离散字号／角色 token 中，例如 `0.85rem`、`0.95rem`、`0.72rem` | [PMO corporate/css/after-login.css:60](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:60>)、[PMO corporate/css/before-login.css:42](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/before-login.css:42>)；按 body／meta／caption／标题用途选择 Master token，不能整站一律替换成同一字号。 |
| 字重量表 | 10 条 `750` 声明；浏览器中另有 `strong#txHeaderTotalUnits` 计算为 `900` | [PMO corporate/css/after-login.css:2558](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:2558>)、[PMO corporate/css/before-login.css:1792](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/before-login.css:1792>)；Master weight 为 400／500／600／700／800。 |
| 圆角量表 | 31 条圆角包含量表外数值，例如 `.btn` 的 `25px`、dropdown item 的 `0.65rem`、sidebar 的 `15px` | [PMO corporate/css/after-login.css:28](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:28>)、[PMO corporate/css/after-login.css:563](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:563>)；与 Master radius token 对齐，异形角和圆形组件需按用途保留。 |
| 阴影／focus | 45 条自定义阴影几何，虽然色源多已引用 Master | [PMO corporate/css/after-login.css:128](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:128>)、[PMO corporate/css/after-login.css:556](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:556>)；优先复用 `--shadow-*`、`--focus-ring*`。 |
| 动效 | 23 条自定义 duration／easing，包括 `0.25s`、`0.35s`、`badge-pulse 2s` | [PMO corporate/css/after-login.css:414](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:414>)、[PMO corporate/css/after-login.css:836](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/after-login.css:836>)；需区分一次性过渡和业务脉冲动画。 |
| 无定义的视觉 class | 44 种、合计 248 次静态使用 | 完整见下表与 missing-visual-classes.csv；这些 class 自身不提供其名称所暗示的 CSS，组件可能仍由其他选择器支撑。 |

## 各类完整计数

| 类别 | 待核对声明数 | 说明 |
|---|---:|---|
| 字号 | 167 | 含 130 条量表外声明；其余可能数值正确但未使用 token。 |
| 行高 | 78 | 自定义数字／px 行高，需按组件复用角色。 |
| 间距 | 292 | 包括已同值与非量表间距；布局、图像容器与 icon offset 不可机械当成错误。 |
| 圆角 | 56 | 含 31 条量表外声明；其余是同值硬编码。 |
| 阴影／focus | 45 | 颜色源可合规，但没有完整复用 Master shadow/focus token。 |
| 字体族 | 10 | 9 条 Montserrat 字面重复；1 条 CAPTCHA monospace 属功能性字体，不能直接判错。 |
| 动效 | 23 | 固定时长与缓动，需要逐项核对用途。 |
| 字重 | 33 | 含 10 条 750；其余原值已在 Master weight 中。 |

此外有 56 个 inline style 属性、83 行动态 style 相关代码，已分别列出。它们包含显隐、Popper 定位、滚动、宽度等功能逻辑，不应全部删除。公告横幅使用 Master 颜色变量，但仍通过 HTML／JS inline style 设置，属于尚未 class 化的部分。

## 全部无定义视觉 class

| Class | 使用次数 | 页面范围 |
|---|---:|---|
| `animate` | 25 | `analytics/eop.html`, `analytics/unit-trust.html`, `eop/abort_payment.html`, `eop/authorise.html`, `eop/authorise_detail.html`, `eop/contribution.html`, `eop/dashboard.html`, `eop/payment.html`, `eop/payment_detail.html`, `eop/statements.html`, `eop/transaction_detail.html`, `eop/transactions.html`, `eop/upload.html`, `unit-trust/authorise.html`, `unit-trust/authorise_redemption.html`, `unit-trust/authorise_topup.html`, `unit-trust/dashboard.html`, `unit-trust/online_activity.html`, `unit-trust/redemption.html`, `unit-trust/settings.html`, `unit-trust/statements.html`, `unit-trust/top_up.html`, `unit-trust/transactions.html`, `unit-trust/view_account.html`, `unit-trust/view_account_detail.html` |
| `gap-md-4` | 25 | `analytics/eop.html`, `analytics/unit-trust.html`, `eop/abort_payment.html`, `eop/authorise.html`, `eop/authorise_detail.html`, `eop/contribution.html`, `eop/dashboard.html`, `eop/payment.html`, `eop/payment_detail.html`, `eop/statements.html`, `eop/transaction_detail.html`, `eop/transactions.html`, `eop/upload.html`, `unit-trust/authorise.html`, `unit-trust/authorise_redemption.html`, `unit-trust/authorise_topup.html`, `unit-trust/dashboard.html`, `unit-trust/online_activity.html`, `unit-trust/redemption.html`, `unit-trust/settings.html`, `unit-trust/statements.html`, `unit-trust/top_up.html`, `unit-trust/transactions.html`, `unit-trust/view_account.html`, `unit-trust/view_account_detail.html` |
| `px-md-5` | 25 | `analytics/eop.html`, `analytics/unit-trust.html`, `eop/abort_payment.html`, `eop/authorise.html`, `eop/authorise_detail.html`, `eop/contribution.html`, `eop/dashboard.html`, `eop/payment.html`, `eop/payment_detail.html`, `eop/statements.html`, `eop/transaction_detail.html`, `eop/transactions.html`, `eop/upload.html`, `unit-trust/authorise.html`, `unit-trust/authorise_redemption.html`, `unit-trust/authorise_topup.html`, `unit-trust/dashboard.html`, `unit-trust/online_activity.html`, `unit-trust/redemption.html`, `unit-trust/settings.html`, `unit-trust/statements.html`, `unit-trust/top_up.html`, `unit-trust/transactions.html`, `unit-trust/view_account.html`, `unit-trust/view_account_detail.html` |
| `slideIn` | 25 | `analytics/eop.html`, `analytics/unit-trust.html`, `eop/abort_payment.html`, `eop/authorise.html`, `eop/authorise_detail.html`, `eop/contribution.html`, `eop/dashboard.html`, `eop/payment.html`, `eop/payment_detail.html`, `eop/statements.html`, `eop/transaction_detail.html`, `eop/transactions.html`, `eop/upload.html`, `unit-trust/authorise.html`, `unit-trust/authorise_redemption.html`, `unit-trust/authorise_topup.html`, `unit-trust/dashboard.html`, `unit-trust/online_activity.html`, `unit-trust/redemption.html`, `unit-trust/settings.html`, `unit-trust/statements.html`, `unit-trust/top_up.html`, `unit-trust/transactions.html`, `unit-trust/view_account.html`, `unit-trust/view_account_detail.html` |
| `letter-spacing-1` | 20 | `eop/abort_payment.html`, `eop/authorise_detail.html`, `eop/payment_detail.html`, `eop/transaction_detail.html`, `eop/upload.html`, `unit-trust/authorise_redemption.html`, `unit-trust/redemption.html`, `unit-trust/top_up.html`, `unit-trust/view_account.html` |
| `pmo-width-40pct` | 15 | `eop/abort_payment.html`, `eop/authorise_detail.html`, `eop/payment_detail.html`, `eop/transaction_detail.html`, `eop/upload.html`, `unit-trust/authorise_redemption.html`, `unit-trust/redemption.html`, `unit-trust/top_up.html` |
| `ps-lg-5` | 11 | `forgot.html`, `index.html`, `internet_risk.html`, `logout.html`, `register.html`, `unit-trust/view_account_detail.html` |
| `pmo-cursor-help` | 8 | `unit-trust/view_account.html` |
| `pmo-max-width-820px` | 8 | `eop/abort_payment.html`, `eop/authorise_detail.html`, `eop/payment_detail.html`, `eop/transaction_detail.html`, `eop/upload.html`, `unit-trust/authorise_redemption.html`, `unit-trust/redemption.html`, `unit-trust/top_up.html` |
| `pmo-vertical-align-middle` | 8 | `eop/contribution.html` |
| `pmo-size-32px-by-32px-height` | 7 | `unit-trust/settings.html`, `unit-trust/view_account.html` |
| `pmo-width-18px` | 6 | `unit-trust/authorise_redemption.html`, `unit-trust/redemption.html`, `unit-trust/top_up.html` |
| `gap-md-1` | 5 | `forgot.html`, `index.html`, `internet_risk.html`, `logout.html`, `register.html` |
| `opacity-10` | 5 | `forgot.html`, `index.html`, `internet_risk.html`, `logout.html`, `register.html` |
| `pmo-max-width-380px` | 5 | `eop/authorise_detail.html`, `unit-trust/authorise_redemption.html`, `unit-trust/redemption.html`, `unit-trust/settings.html`, `unit-trust/top_up.html` |
| `me-md-2` | 4 | `eop/statements.html`, `unit-trust/statements.html` |
| `pmo-border-top-left-radius-0px` | 3 | `unit-trust/settings.html` |
| `pmo-border-top-left-radius-8px` | 3 | `unit-trust/settings.html` |
| `pmo-size-28px-by-28px` | 3 | `analytics/eop.html`, `analytics/unit-trust.html`, `unit-trust/view_account.html` |
| `border-dashed` | 2 | `eop/upload.html`, `unit-trust/settings.html` |
| `border-end-lg` | 2 | `unit-trust/view_account_detail.html` |
| `pmo-letter-spacing-0-3px` | 2 | `unit-trust/settings.html` |
| `pmo-letter-spacing-0-5px` | 2 | `unit-trust/settings.html` |
| `pmo-max-width-240px` | 2 | `unit-trust/redemption.html`, `unit-trust/top_up.html` |
| `pmo-opacity-0-5` | 2 | `unit-trust/view_account.html` |
| `pmo-size-16px-by-16px` | 2 | `unit-trust/redemption.html`, `unit-trust/top_up.html` |
| `pmo-size-32px-by-32px` | 2 | `eop/transactions.html`, `unit-trust/transactions.html` |
| `pmo-text-align-justify` | 2 | `analytics/eop.html`, `analytics/unit-trust.html` |
| `pmo-top-20px` | 2 | `eop/transactions.html`, `unit-trust/transactions.html` |
| `pmo-width-35pct` | 2 | `unit-trust/redemption.html`, `unit-trust/top_up.html` |
| `pmo-width-38pct` | 2 | `unit-trust/authorise_topup.html` |
| `bg-opacity-15` | 1 | `unit-trust/view_account.html` |
| `p-md-7` | 1 | `eop/upload.html` |
| `pe-lg-5` | 1 | `unit-trust/view_account_detail.html` |
| `pmo-height-20px` | 1 | `unit-trust/authorise_topup.html` |
| `pmo-height-50px` | 1 | `analytics/eop.html` |
| `pmo-left-100pct` | 1 | `analytics/eop.html` |
| `pmo-min-width-140px` | 1 | `unit-trust/view_account_detail.html` |
| `pmo-min-width-28px` | 1 | `analytics/eop.html` |
| `pmo-shadow-0-8px-28px-rgba-0-0-0-0-04` | 1 | `unit-trust/view_account.html` |
| `pmo-top-20px-z-index-box-shadow` | 1 | `unit-trust/view_account.html` |
| `pmo-transition-all-0-3s-ease` | 1 | `eop/upload.html` |
| `pmo-width-0` | 1 | `analytics/eop.html` |
| `px-lg-5` | 1 | `unit-trust/view_account_detail.html` |

所有 HTML 共 753 种 class，105 种没有独立 CSS ClassSelector。以上仅挑出 44 种有明确视觉含义的名称。其余包含 `pmo-table-value`（由明细 td 规则支撑）、表格变体、filter／panel／profile script hook 等，不能直接认定为缺失样式；完整 class 清单保留其所有页面位置。

## 浏览器实测

在 1440px 与 390px 下读取全部 35 页的默认可见内容，共 70 次检查，无 JavaScript 错误。

- 非量表字号：440 条元素／尺寸记录，包括 `11.52px`、`13.6px`、`15.2px` 等。
- 非量表字重：94 条记录，主要为 750，另有 2 条 900。
- 非 Master 实色：4 条记录，全部来自 Dashboard 两个 `.text-black` 区域。

这些是实例次数，不是独立缺陷数。响应式 clamp／浏览器 bolder 也会产生离散量表外值，应结合源声明判断。此轮未逐一展开全部 hover、disabled、modal 或 tab 状态；静态清单覆盖业务 CSS 中这些状态的声明，隐藏态仍需实际交互核对。SVG／PNG 品牌图片本身的颜色不列为 CSS 违规。

## 所有逐项文件

- [全部基础样式声明（文件、行号、选择器、断点、值、判断）](all-foundation-findings.csv)
- [全部 class 及其定义来源／页面](all-classes.csv)
- [全部无独立选择器 class](unresolved-classes.csv)
- [无定义视觉 class](missing-visual-classes.csv)
- [全部 inline style](inline-styles.csv)
- [全部动态 style 代码](dynamic-styles.csv)
- [默认可见状态的计算样式差异](runtime-findings.csv)
- [原始审查数据](audit.json)

## 已确认合规或按要求保留

- Master CSS 与副本 SHA-256 均为 `a46c22106162db1ea650f54a094dcfcf439e993fbf71b0e891de30f71db9e574`，没有修改。
- Custom table 与 tooltip 定位适配保留在 before／after-login CSS，符合用户的文件归属要求；引用 Master token 的业务组件不因 class 名称不同就判错。
- 23 页 header 已复用用户指定 Dashboard 结构与现有 SVG，完成 69 次宽度检查；这属于本轮明确授权的参考复制，未在审查中擅自修改其他样式。
