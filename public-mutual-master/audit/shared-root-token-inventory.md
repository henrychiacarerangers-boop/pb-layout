# 四个平台共用 root token 盘点

日期：2026-11-27（Asia/Kuala_Lumpur）。本次只新增盘点文件，不修改 master-pmb-style.css、HTML 或各平台 CSS。

## 结论

不能只把展示用 master 的 66 个变量当成四个平台的完整基础。四个平台的本地设计文件已经有 85 个共同的 root 变量，Corporate Website 另有 2 个兼容名字。现有四平台 root 并集为 87；与 master 合并后共有 **116 个现有名字**，其中 **50 个平台名字尚未在 master 中定义**、**29 个仅 master 有**。同名也不保证同值或同语义。

本报告另列 **74 个建议角色 Token**，它们是待确认的规范草案，不是应一次性新增的变量，也没有被写入任何 CSS。

## 范围与证据口径

- 扫描 Corporate Website、PMO、PMO corporate、UTC 的全部本地 HTML，按 link 引用判断第一方 CSS 是否被至少一页直接加载；共 33 页、14 个直接加载的第一方 CSS 文件。
- 计数排除 Bootstrap、字体与图标供应商文件；另读页面内 style 块作范围提示。没有评估 JS 注入样式、外部 CSS、模板、所有行内 style 属性或所有运行时状态。
- root 是包含 :root 的规则中的变量声明；组件局部自定义属性单列。表格值为文件中最后观察到的 root 声明，不等于所有页面/媒体条件下的浏览器 computed value；本次未进行全平台运行时测试。
- “文件已加载”不代表其中每个 selector 在页面上都实际命中。UTC/Corporate 的共享 core 包含 table、PAC、status 规则，不据此宣称公开页面具有完整登录后业务。
- “缺少 Token”指没有统一的 root 名字；不等于缺少组件或无障碍行为。四个平台已有 focus-visible、disabled、status 和部分 reduced-motion 规则；展示 master 没有这些能力不能推断四平台也没有。
- 未加载的历史 CSS 不作为当前 token 规范的值来源，列表见 audit-manifest.json；主样式表 hash 和被读 CSS hash 均记录在该文件。

## 平台矩阵

| 平台 | HTML 页数 | 已加载第一方 CSS | root 名字数 | 页面 style 块 |
| --- | ---: | --- | ---: | ---: |
| Corporate Website | 1 | before-login.css、core.css、design.css | 87 | 0 |
| PMO | 3 | after-login.css、before-login.css、core.css、design.css | 85 | 2 |
| PMO Corporate | 28 | after-login.css、before-login.css、core.css、design.css | 85 | 0 |
| UTC Connect | 1 | before-login.css、core.css、design.css | 85 | 1 |

PMO 当前 checkout 只有 3 个 HTML 页面，PMO Corporate 为 28 个；不要把本次静态覆盖解释为两者业务页面已全面同步。

## P0：先决定冲突值，不自动统一

| Token | 展示 master | 四平台 root | 处理建议 | 来源 |
| --- | --- | --- | --- | --- |
| `--brand-navy` | `#293c4f` | `#1b2a4a` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:244](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:244>) |
| `--brand-primary` | `#ed1c24` | `#d3112b` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:242](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:242>) |
| `--success` | `#12a634` | `#15803d` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:259](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:259>) |
| `--radius-lg` | `16px` | `24px` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:276](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:276>) |
| `--radius-md` | `12px` | `16px` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:275](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:275>) |
| `--text-muted` | `#94a3b8` | `var(--ui-support)` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:256](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:256>) |
| `--text-primary` | `#293c4f` | `var(--brand-navy)` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:254](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:254>) |
| `--line-subtle` | `#e2e8f0` | `#e8eef5` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:252](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:252>) |
| `--surface-subtle` | `#f8fafc` | `#f8f9fa` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:251](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:251>) |
| `--shadow-md` | `0 10px 25px -5px rgba(27, 42, 74, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.02)` | `0 8px 24px color-mix(in srgb, var(--brand-navy) 8%, transparent)` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:279](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:279>) |
| `--shadow-sm` | `0 2px 6px rgba(41, 60, 79, 0.04)` | `0 4px 12px color-mix(in srgb, var(--brand-navy) 4%, transparent)` | 先决定品牌/视觉规范，不能自动以某文件覆盖其余平台 | [Corporate Website/css/design.css:278](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/design.css:278>) |

另一个语义冲突：--font-size-body=0.875rem，而 --type-body=1rem；两者四平台都存在，不能仅因为名字像 body 就合并。master 的 --fs-base=14px 与 --type-body 也不应未经角色确认直接互换。

营销红色 CTA 与门户主要操作按钮需要不同 role：master .btn-primary-red 采用红色，平台 .pmo-button--primary 使用 navy、hover 转 brand red。品牌主色不应直接等同所有 primary action 的背景。

## 共用 root 的建议边界

1. 基础层：品牌色、字体、字号尺度、间距、圆角、阴影、时长和层级，统一名字与角色；目前值冲突待定。
2. 语义层：surface、text、border、action、focus、disabled、selected、validation、status、financial direction。基础层变量通过 var() 引用到角色，避免复制相同字面值。
3. 组件层：button、form/PAC、table、card、navigation、overlay 的可重复角色；需要跨多组件共用才提升到 root，组件细节应留局部。
4. 平台层：营销 hero、门户导航高度、sidebar 宽度、内容密度、UTC 特定宣传卡等采用 product modifier，不把所有高度强行统一。

现有独立 CSS 所有权保持不变：统一的是 Token 契约，各站继续拥有自己的 design.css/core.css，不跨文件夹引用。依据 CONTEXT.md 与 ADR 0001 的 2026-11-02 修订。

## 完整现有清单（116 个名字）

CSV 包含 master 及四平台每个值与来源，此处按族列出是否存在。M=master；C=Corporate Website；P=PMO；PC=PMO Corporate；U=UTC Connect。✓=存在，—=未定义。

| 分类 | Token | 状态 | M | C | P | PC | U |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 动效 | `--duration-medium` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 动效 | `--duration-short` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 动效 | `--ease-default` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 动效 | `--motion-emphasis` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 动效 | `--motion-fast` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 动效 | `--motion-standard` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 动效 | `--transition-fast` | 仅 master 已有 | ✓ | — | — | — | — |
| 动效 | `--transition-smooth` | 仅 master 已有 | ✓ | — | — | — | — |
| 品牌与语义颜色 | `--accent-primary` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--action-primary` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--brand-navy` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--brand-navy-deep` | 仅 master 已有 | ✓ | — | — | — | — |
| 品牌与语义颜色 | `--brand-navy-rgb` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--brand-primary` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--brand-primary-hover` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--brand-primary-rgb` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--chart-blue` | 仅 master 已有 | ✓ | — | — | — | — |
| 品牌与语义颜色 | `--danger` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--highlight-red` | 仅 master 已有 | ✓ | — | — | — | — |
| 品牌与语义颜色 | `--highlight-search-bg` | 仅 master 已有 | ✓ | — | — | — | — |
| 品牌与语义颜色 | `--interactive-hover` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--light-blue` | 仅 master 已有 | ✓ | — | — | — | — |
| 品牌与语义颜色 | `--navy-hover` | 平台已有，master 缺少 | — | ✓ | — | — | — |
| 品牌与语义颜色 | `--primary-navy` | 仅 master 已有 | ✓ | — | — | — | — |
| 品牌与语义颜色 | `--shadow-action` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--success` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 品牌与语义颜色 | `--text-navy` | 平台已有，master 缺少 | — | ✓ | — | — | — |
| 品牌与语义颜色 | `--warning` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-card` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-circle` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-control` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-lg` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-md` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-pill` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-sm` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 圆角 | `--radius-xs` | 仅 master 已有 | ✓ | — | — | — | — |
| 容器 | `--container-content` | 仅 master 已有 | ✓ | — | — | — | — |
| 容器 | `--container-max` | 仅 master 已有 | ✓ | — | — | — | — |
| 容器 | `--container-narrow` | 仅 master 已有 | ✓ | — | — | — | — |
| 层级 | `--layer-dropdown` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 层级 | `--layer-navigation` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 层级 | `--layer-overlay` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 控件尺寸 | `--control-height` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 控件尺寸 | `--control-height-lg` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 控件尺寸 | `--control-height-sm` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--font-family-base` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--font-size-body` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--font-size-meta` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--font-size-tab` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--fs-2xl` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-3xl` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-4xl` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-base` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-hero` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-lg` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-md` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-sm` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-xl` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--fs-xs` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--line-height-body` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--line-height-caption` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--line-height-meta` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--line-height-relaxed` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--line-height-tight` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--text-dark` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--text-heading` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--text-light` | 仅 master 已有 | ✓ | — | — | — | — |
| 文字与字体 | `--text-muted` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--text-placeholder` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--text-primary` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--text-secondary` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--text-tab` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--text-tab-active` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-body` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-caption` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-display` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-lead` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-meta` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-section` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-table` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-title` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--type-xs` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--ui-support` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--weight-bold` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--weight-extrabold` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--weight-medium` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--weight-normal` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文字与字体 | `--weight-semibold` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--bg-container` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--bg-main` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--border-light` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--line-border` | 仅 master 已有 | ✓ | — | — | — | — |
| 表面与边框 | `--line-subtle` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--surface` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--surface-bar` | 仅 master 已有 | ✓ | — | — | — | — |
| 表面与边框 | `--surface-card` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--surface-card-border` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 表面与边框 | `--surface-muted` | 仅 master 已有 | ✓ | — | — | — | — |
| 表面与边框 | `--surface-subtle` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-1` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-2` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-3` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-4` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-5` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-6` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-7` | master 与平台一致 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 间距 | `--space-8` | 仅 master 已有 | ✓ | — | — | — | — |
| 阴影与焦点 | `--focus-ring` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 阴影与焦点 | `--focus-ring-subtle` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 阴影与焦点 | `--shadow-card` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 阴影与焦点 | `--shadow-lg` | 仅 master 已有 | ✓ | — | — | — | — |
| 阴影与焦点 | `--shadow-md` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 阴影与焦点 | `--shadow-popover` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 阴影与焦点 | `--shadow-raised` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |
| 阴影与焦点 | `--shadow-sm` | 值或引用关系冲突 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 阴影与焦点 | `--shadow-soft` | 平台已有，master 缺少 | — | ✓ | ✓ | ✓ | ✓ |

## 缺少的角色 Token 草案

下表是命名候选，不是批准值。不同组件若不应该一起变化，必须分开角色。详细候选值/决策与文件证据见 proposed-root-tokens.csv。只有未来明确进入样式修改阶段，才写入 :root 与消费者规则。

| 分类 | Token | 优先级 | 现状与处理 |
| --- | --- | --- | --- |
| 操作状态 | `--action-primary-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 操作状态 | `--action-primary-hover-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 操作状态 | `--action-primary-active-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 操作状态 | `--action-secondary-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 操作状态 | `--action-secondary-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 操作状态 | `--action-secondary-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 操作状态 | `--action-secondary-hover-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 禁用状态 | `--opacity-disabled` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 禁用状态 | `--control-disabled-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 禁用状态 | `--control-disabled-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 禁用状态 | `--control-disabled-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 选中与链接 | `--surface-selected` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 选中与链接 | `--text-selected` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 选中与链接 | `--border-selected` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 选中与链接 | `--link-color` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 选中与链接 | `--link-hover-color` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--control-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--control-border-hover` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--control-border-focus` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--control-border-error` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--control-border-valid` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--focus-ring-width` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--focus-ring-offset` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 校验与焦点 | `--focus-ring-color` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-success-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-success-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-success-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-warning-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-warning-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-warning-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-danger-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-danger-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-danger-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-neutral-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-neutral-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-neutral-border` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-pending-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 状态提示 | `--status-pending-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表单尺寸 | `--control-padding-x` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表单尺寸 | `--control-padding-y` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表单尺寸 | `--control-icon-size` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表单尺寸 | `--control-label-gap` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表单尺寸 | `--control-feedback-gap` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表单尺寸 | `--pac-cell-size` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表单尺寸 | `--pac-cell-gap` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-head-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-head-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-row-hover-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-row-selected-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-total-bg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-total-fg` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-border-color` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-cell-padding-x` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-cell-padding-y` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 表格与金额 | `--table-row-min-height` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 金融方向 | `--financial-positive` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 金融方向 | `--financial-negative` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 金融方向 | `--financial-neutral` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 数字排版 | `--font-numeric-variant` | P2 | 建议预留；无直接静态证据 |
| 浮层 | `--surface-overlay` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 浮层 | `--surface-scrim` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 浮层 | `--surface-tooltip` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 浮层 | `--text-tooltip` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 浮层 | `--layer-modal` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 浮层 | `--layer-tooltip` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 浮层 | `--layer-toast` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 浮层 | `--layer-drawer` | P1 | 缺少命名 Token；已有规则或需求待归一 |
| 边框与图标 | `--border-width-default` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 边框与图标 | `--border-width-emphasis` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 边框与图标 | `--icon-size-sm` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 边框与图标 | `--icon-size-md` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 边框与图标 | `--icon-size-lg` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 动效参数 | `--ease-emphasized` | P2 | 缺少命名 Token；已有规则或需求待归一 |
| 动效参数 | `--duration-reduced` | P2 | 缺少命名 Token；已有规则或需求待归一 |

## 现有规则证据摘录

以下是缺少命名角色但已有实现的例子，不表示应以所有当前值直接建立全局常量。

| 当前规则 | 观察值 / 意义 | 来源 |
| --- | --- | --- |
| 按钮禁用 / Corporate Website | `0.52` · `.pmo-button:disabled,.pmo-button[aria-disabled="true"]` | [Corporate Website/css/core.css:3225](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/core.css:3225>) |
| 按钮禁用 / PMO | `0.52` · `.pmo-button:disabled,.pmo-button[aria-disabled="true"]` | [PMO/css/core.css:5540](</Users/henrychia/Desktop/PB design/Public Mutual/PMO/css/core.css:5540>) |
| 按钮禁用 / PMO Corporate | `0.52` · `.pmo-button:disabled,.pmo-button[aria-disabled="true"]` | [PMO corporate/css/core.css:4307](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/core.css:4307>) |
| 按钮禁用 / UTC Connect | `0.52` · `.pmo-button:disabled,.pmo-button[aria-disabled="true"]` | [UTC/css/core.css:3006](</Users/henrychia/Desktop/PB design/Public Mutual/UTC/css/core.css:3006>) |
| 表单内边距 / Corporate Website | `10px 12px` · `.pmo-field__control` | [Corporate Website/css/core.css:3731](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/core.css:3731>) |
| 表单内边距 / PMO | `10px 12px` · `.pmo-field__control` | [PMO/css/core.css:6046](</Users/henrychia/Desktop/PB design/Public Mutual/PMO/css/core.css:6046>) |
| 表单内边距 / PMO Corporate | `10px 12px` · `.pmo-field__control` | [PMO corporate/css/core.css:4813](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/core.css:4813>) |
| 表单内边距 / UTC Connect | `10px 12px` · `.pmo-field__control` | [UTC/css/core.css:3512](</Users/henrychia/Desktop/PB design/Public Mutual/UTC/css/core.css:3512>) |
| 表格单元格 / Corporate Website | `12px 14px` · `.pmo-data-table tbody :is(td,th)` | [Corporate Website/css/core.css:1881](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/core.css:1881>) |
| 状态提示 / Corporate Website | `rgb(220,252,231)` · `.pmo-status--success` | [Corporate Website/css/core.css:4152](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/core.css:4152>) |
| 状态提示 / PMO | `rgb(220,252,231)` · `.pmo-status--success` | [PMO/css/core.css:6467](</Users/henrychia/Desktop/PB design/Public Mutual/PMO/css/core.css:6467>) |
| 状态提示 / PMO Corporate | `rgb(220,252,231)` · `.pmo-status--success` | [PMO corporate/css/core.css:5234](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/core.css:5234>) |
| 状态提示 / UTC Connect | `rgb(220,252,231)` · `.pmo-status--success` | [UTC/css/core.css:3933](</Users/henrychia/Desktop/PB design/Public Mutual/UTC/css/core.css:3933>) |
| 导航高度 / Corporate Website | `105px` · `.widescreen-header` | [Corporate Website/css/before-login.css:1412](</Users/henrychia/Desktop/PB design/Public Mutual/Corporate Website/css/before-login.css:1412>) |
| 导航高度 / PMO | `105px` · `.widescreen-header` | [PMO/css/after-login.css:516](</Users/henrychia/Desktop/PB design/Public Mutual/PMO/css/after-login.css:516>) |
| 导航高度 / PMO Corporate | `105px` · `.widescreen-header` | [PMO corporate/css/before-login.css:163](</Users/henrychia/Desktop/PB design/Public Mutual/PMO corporate/css/before-login.css:163>) |
| 导航高度 / UTC Connect | `105px` · `.widescreen-header` | [UTC/css/before-login.css:268](</Users/henrychia/Desktop/PB design/Public Mutual/UTC/css/before-login.css:268>) |
| 浮层层级 / PMO | `9999` · `.chat-bubble` | [PMO/css/after-login.css:193](</Users/henrychia/Desktop/PB design/Public Mutual/PMO/css/after-login.css:193>) |
| 浮层层级 / UTC Connect | `9999` · `.chat-bubble` | [UTC/css/before-login.css:193](</Users/henrychia/Desktop/PB design/Public Mutual/UTC/css/before-login.css:193>) |

## 不提升到 root 的平台或组件值

| 现有对象 | 建议归属 | 理由 |
| --- | --- | --- |
| Corporate Website 的 .chatbot-container 下 --color-*、--radius、--shadow-window、--shadow-fab | chatbot 局部 | 它们通过 root 品牌变量建立局部主题；--radius 这种泛名不可提升为四平台全局。 |
| --bs-accordion-* | accordion 的局部 Bootstrap adapter | 已在四平台 core 内观察到，组件配置不是品牌 root。 |
| --bs-popover-*、--bs-tooltip-* | PMO / PMO Corporate 的局部 adapter | 保留局部用途，不要求公开网站强行具备同一业务弹层。 |
| --pmo-component | 组件识别标记 | data-table 等值不是设计尺度，不纳入 root token。 |
| 营销 hero 高度、背景图、动画时间线 | before-login / 平台布局 | 网站内容不同，不能机械合并。 |
| Dashboard 64px 导航、公开 shell 105px / 小屏68px、sidebar 尺寸 | 平台布局或 product modifier | 对应不同 shell 与断点，不能抽一个 --header-height 覆盖全部。 |
| PAC 单元格、表格 compact 密度 | 组件角色 / 产品密度 modifier | 四平台共享命名契约，但不是每个平台都需要消费该角色。 |

## Bootstrap 与 Master CSS 参考如何采用

- 不复制整个 Bootstrap :root 到主样式表。Bootstrap 继续拥有 --bs-*；品牌与业务语义由项目 Token 管理。
- 需要时做组件局部 adapter，例如 --bs-accordion-color 引用 --text-primary。映射颜色时核对 rgb 派生值，不能只改 --bs-primary 便声称 bg-primary、button 等全部同步。
- 当前展示页用 bootstrap-display.css；真实四平台加载完整本地 Bootstrap，不能拿展示页的隔离结论代替各站运行时验证。
- 参考 Master CSS 的“Token family → 语义角色 → consumer”关系，不导入它的 @theme/class 编译语法；本项目未安装该框架。
- Breakpoint 在 Sass / 构建配置统一；原生 @media 不能直接使用 var(--breakpoint-*)。断点记录不等于可运行媒体查询。
- 数字 tabular-nums、字体加载、键盘行为和 reduced-motion 媒体规则都需要实际消费者，单加 root 变量不会自动产生能力。

参考：[Master CSS Theme](https://css.master.co/guide/theme)、[Token families](https://css.master.co/reference/tokens/families)、[Bootstrap CSS variables](https://getbootstrap.com/docs/5.3/customize/css-variables/)。

## 后续实施顺序（尚未执行）

1. P0：确认品牌红、navy、成功色、背景/边框色和圆角/阴影等冲突，以契约记录最终决策。
2. P1：评估把四平台已存在而 master 缺少的变量纳入共同规范；实际组件先引用已有 Token，避免再造新名字。
3. P1：补状态、表单、表格、层级语义角色，依据引用关系迁移消费者；不能只加声明。
4. P2：数字排版、动效参数、图标与边框细分按消费者需要引入。Dark mode 未在本次需求中，不作为必须新增的主题。
5. 分别验证四站的 1440px / 390px、focus、disabled、error、selected、PAC、table 和弹层叠放；不改变交易、权限或业务文案。

## 交付文件

- existing-root-tokens.csv：116 个现有名字、master/四平台值、差异状态、来源。
- proposed-root-tokens.csv：建议新增的角色清单、优先级、候选决策、静态证据。
- scoped-component-tokens.csv：所有第一方已加载文件中的局部自定义属性声明，保留平台、selector 和来源。
- audit-manifest.json：页面及 CSS 覆盖范围、未加载文件清单、各来源 CSS 校验值。

主样式表 SHA-256：`fd953090db1421480bdecc231fb6241a02e7db8125376f1d943f32b477d121a0`。
