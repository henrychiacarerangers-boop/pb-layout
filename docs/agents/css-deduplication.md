# 独立 CSS 职责与去重说明

整理日期：2026-11-02。范围为 PMO Corporate、PMO、UTC、PMO Plus、Corporate Website 当前加载的 design/core/页面 CSS；保留每个网站自己的文件和原加载顺序。

## 职责

| 文件 | 所有权 |
| --- | --- |
| design.css | 本站设计变量、产品变量、文字基础、语义工具类和基础 reset |
| core.css | 本站按钮、表单、导航、卡片、表格、footer、组件状态与页面限定组件变体 |
| before-login.css / after-login.css | 页面布局、区块尺寸、背景图片及页面专属动画时间线 |

HTML 类名、ID、脚本状态标记、链接和业务逻辑均保持原样。组件迁移在同一个 css 目录内完成，图片相对路径不变。没有新增公共 CSS 入口、跨网站 import 或自动同步生成器；开发检查工具只读 CSS。

## 为什么仍有条件选择器

原先 before/after 文件天然只作用于对应页面。把其中的组件移到 core 后，使用原有 body 标记限定适用页面：`:where(.pmo-auth-shell,.pmo-auth-shell *)` 和 `:where([data-pmo-shell],[data-pmo-shell] *)`。`:where()` 不增加选择器优先级，不需要修改 HTML，也不需要新加 !important。只有一个页面层的网站不增加这种 auth/app 隔离条件。

设计工具类原先部分出现在组件定义之后。为了防止移动组件后反向覆盖原先生效的字号、颜色、圆角等，core 保留针对组件的零优先级工具类修饰，例如 `.text-muted:where(.input-group-text,...)`。这类有条件的组件修饰是保留原层叠语义的例外，不是再次定义全局工具类。

同名选择器如果位于不同媒体查询、不同状态或不同页面范围，不视为无条件重复。简写与长写属性、不同重要级别，以及 display/position 和新颜色语法的能力回退也不强行合并。删除的是解析后可以证明永远被后续有效声明替代的属性；var() 无效计算值不会恢复前一条声明，这一语义已加入工具自测。

## 维护检查

先安装仅用于开发检查的锁定依赖：

```sh
npm --prefix tools ci --ignore-scripts
```

日常静态检查：

```sh
npm --prefix tools run test:css-parser
npm --prefix tools run check:css
node --test tests/css-ownership.test.mjs tests/portal-css-entrypoints.test.mjs tests/corporate-css-entrypoints.test.mjs
```

CSS AST 检查验证 design 不含组件、页面层不含组件定义，并按每个实际加载链检查可证明冗余的声明。不会根据静态 HTML 出现次数删除选择器。

## 整理前后验证

`tests/corporate-css-visual.mjs` 已扩展为动态扫描五个网站。保留原 capture/compare 调用方式，并支持 `--portal`、`--pages`、`--widths`、`--states`、`--breakpoints`、`--reference` 与临时预览参数 `--css-root`。前后基准必须使用同一版本的工具。

```sh
PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-css-visual.mjs capture /tmp/css-before --breakpoints
PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-css-visual.mjs capture /tmp/css-after --breakpoints --reference /tmp/css-before
node tests/corporate-css-visual.mjs compare /tmp/css-before /tmp/css-after
```

默认宽度为 1440、768、390px，额外记录媒体查询断点两侧。覆盖默认页、注册／找回步骤、错误、PAC 无效、安全弹窗、下拉、折叠、模态框、抽屉、标签、聊天窗口与按钮状态。比较计算样式、元素位置尺寸、伪元素和动画声明，并保存整页截图。

时间、随机数、字体加载、轮播、动画和鼠标初始位置均受控；本地聊天组件在字体就绪后归一化滚动位置，避免启动时自动滚动与字体加载竞争。截图使用 pixelmatch 排除抗锯齿，至多允许 0.01% 像素的浏览器重采样噪声；所有计算样式、几何和动画声明仍要求完全一致。此噪声已用未修改 CSS 的重复截图确认，相关记录单独保存在 rendering-noise.json。

原有字体／组件一致性和按钮状态检查继续使用。完整旧测试在整理前已有 4 项失败，涉及已删除页面、旧 developer 入口及旧页面数量／字号约定；它们不作为本次整理的通过项。

## 最终结果

| 网站 | 整理前声明数 | 整理后声明数 | 净减少 |
| --- | ---: | ---: | ---: |
| PMO corporate | 4774 | 4667 | 107 |
| PMO | 6657 | 6446 | 211 |
| UTC | 3618 | 3518 | 100 |
| pmo plus | 3956 | 3855 | 101 |
| Corporate Website | 4090 | 3927 | 163 |

总声明数从 23,095 降至 22,413，净减少 682 条。静态 AST 检查在五个网站均没有发现职责错误或可证明冗余声明。组件集中后 core 会变大，必要的页面限定和层叠修饰会增加选择器长度，因此不以每个文件字节都变小作为验收标准。

- 34 个现有页面，共 726 个页面／状态／断点记录，最终前后比较通过；计算样式、位置、伪元素和动画声明没有变化。
- 字体、控件、footer 的 102 次一致性检查，以及 420 次按钮状态检查通过。
- 14 项 CSS 职责／入口检查和 10 项解析器／层叠安全自测通过。
- 完整旧测试为 23 通过、4 失败；四项失败与整理前一致，没有新增失败。

Logo 的四个截图噪声案例另用保存的原始 CSS 和实际整理后 CSS，在固定图像重采样状态下重跑对应页面的 24 个状态，全部严格通过。最终对比保留 0.01% 的原阈值，没有提高截图容差，也没有放宽逐状态资源失败检查。原始捕获、失败差异和确定性重跑均保留在临时验证目录，最终参考对只替换这些已验证的重跑记录。

UTC 原有旧资讯区块始终由 `.old-whats-new-section { display:none }` 隐藏，其三个内联背景引用的文件已在本轮前不存在。整理后样式加载时序使浏览器可能提前请求它们。保留全部原背景地址、类名、内容及尺寸，仅在该已隐藏 section 上增加原生 hidden 属性，避免 CSS 加载前的请求；25 个 UTC 状态的计算样式、截图和逐状态失败资源检查全部通过。没有修改 JavaScript 或恢复被删除的旧图片。

验证环境的参考截图保存在 `/tmp/portal-css-cleanup-20261102/`；可重复执行的检查工具与规则保存在仓库中，不依赖这份临时目录。
