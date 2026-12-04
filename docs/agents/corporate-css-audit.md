# Corporate PMO CSS 使用审查

> 2026-11-30 更新：Corporate 当前入口为 vendors → `css/master-pmb-style.css` → `css/before-login.css` 或 `css/after-login.css`。旧 design.css、core.css、table-system.css 已移除。所有基础 token 和表格组件由 Master 定义；以下多层结构均为历史记录。当前规范见 `PMO corporate/css/README.md`。

> 当前结构（按最新要求）：共用层只有 `css/design.css` 和 `css/core.css`；登录前／后文件只保留各自页面布局，不再重复包含完整公共层。base/developer 不再单独存在。28 页共 70 个状态已完成计算样式对比，当前文件职责见 `PMO corporate/css/README.md`。下列两份完整业务文件及多入口结构是历史记录。

> 最新结构：按用户要求进一步合并为 `css/before-login.css` 和 `css/after-login.css`，原 auth/app/shared 与独立业务样式共 15 份已删除。Bootstrap、Montserrat、Iconoir 和被其他门户引用的 table-system.css 保留。28 页、70 个状态的最终计算样式与合并前一致；四项入口及依赖检查通过。以下旧结构和数量是历史审查记录，当前分布以 `PMO corporate/css/README.md` 为准。

> 后续整理已落地（2026-10-26）：28 页改为显式 auth/app 入口，共同规则提取至 shared/base.css，递归重复引入已移除。当前目录和维护方式见 `PMO corporate/css/README.md`。原版与整理后在 1440px / 390px 下的 70 个页面及状态，最终计算样式和截图均一致；4 项入口与依赖检查通过。下文保留整理前的审查记录，不能作为当前 import 数量。跨门户根目录副本和旧背景图片问题按 README 所述保留兼容边界。

审查日期：2026-10-26。范围：Corporate PMO 的 28 个 HTML 页面，以及它们通过 `<link>`、递归 `@import` 使用的 11 个 CSS 文件。此次为依赖和结构审查，不是完整的未使用选择器删除或视觉回归测试。

## 结论

页面直接引用的 CSS 文件均存在，没有发现缺失的 CSS 文件。问题主要是重复引入、登录前后样式近乎复制、隐式依赖，以及根目录和 Corporate 本地版本不一致。没有直接写在 HTML 中的 CSS，可能已通过其他 CSS 的 `@import` 加载，不能直接认定为遗漏。

## 当前文件职责与实际情况

| 文件 | 当前用途 | 问题 |
| --- | --- | --- |
| `css/design-tokens.css` | 品牌、字体、间距等基础变量 | 与根目录同名文件有实质差异 |
| `css/pmo-core.css` | 共用按钮、表单、导航、状态、卡片等 | 被多条依赖链重复引入，与根目录版本不一致 |
| `css/pmo-developer.css` | 扩展组件入口 | 隐式引入 table-system，再间接引入 core |
| `css/auth/auth.css` | 四个登录前页面 | 约 4,100 行，包含大部分 styles.css 的相同内容，仍有多轮旧样式覆盖 |
| `css/styles.css` | 登录后基础与页面框架 | 仍包含登录卡片、登录背景、旧安全浮层等登录前规则 |
| `css/dashboard-styles.css` | Unit Trust 与部分分析页 | 同时含工具类、页面规则及组件覆盖 |
| `css/eop-dashboard.css` | EOP 布局 | 再次引入 tokens 和 core |
| `css/table-system.css` | 表格 | 同时引入 tokens 和 core，导致调用方难以判断覆盖顺序 |
| `css/bootstrap.min.css`、`css/montserrat.css`、`css/iconoir.css` | 第三方基础、字体、图标 | 所有页面均有直接引入 |

## 主要发现

### 1. 登录前与登录后并未真正分开

对 `auth/auth.css` 和 `styles.css` 做逐行匹配，得到 3,808 行相同内容。审查时两者分别约 4,143 行和 3,868 行。二者不是独立、清晰的登录前／后样式，而是大段复制后各自追加修改。

例如，`styles.css` 中仍有 `.inline-login-card`、`.widescreen-main-panel`、`.security-popover-box` 和 `.index-hero-layout`。`auth/auth.css` 中同一个登录卡片和背景也被多次定义。这些不是都能直接删除的无用规则，必须先追踪页面与脚本的动态状态。

### 2. 引入次数与先后顺序不一致

当前主要依赖链：

```text
auth/auth.css 或 styles.css
├── design-tokens.css
└── pmo-developer.css
    ├── design-tokens.css
    └── table-system.css
        ├── design-tokens.css
        └── pmo-core.css
            └── design-tokens.css
```

此外，部分 HTML 又直接引入 table-system、tokens、core；EOP 页面还通过 eop-dashboard 再次引入 core。

| 页面示例 | tokens 出现次数 | core 出现次数 | table-system 出现次数 |
| --- | --- | --- | --- |
| 登录页 index.html | 8 | 3 | 2 |
| 激活／找回／协议页 | 6 | 2 | 1 |
| Unit Trust Dashboard | 11 | 4 | 2 |
| Unit Trust Settings | 7 | 2 | 2 |
| EOP Dashboard | 9 | 3 | 2 |
| EOP Upload | 7 | 2 | 1 |

这些是按链接和 import 展开的样式表出现次数，不代表实际下载次数；浏览器可以缓存资源，但重复插入的样式仍参与层叠。加载顺序变化会改变相同优先级规则的结果。

### 3. 不能根据 HTML 缺少直接 link 就补加文件

例如 Settings 未直接写 tokens/core，Upload 未直接写 table-system，但它们已经通过上面的依赖链获得这些文件。简单补 link 会继续增加重复层叠。

### 4. 缺少的是部分旧背景资源

发现 8 处 CSS URL 指向不存在的旧图片，对应 auth/auth.css 和 styles.css 中的 banner1.jpg、banner2.jpg、banner3.jpg。其中 banner1 各重复两次。

登录页当前用后续规则覆盖为新的照片，所以这些坏路径不一定体现在当前截图里。需要先确认旧背景选择器是否仍被页面或动态内容使用，再删除规则或替换资源。

### 5. 根目录与 Corporate 本地共享文件已经分叉

`design-tokens.css`、`pmo-core.css` 和 `table-system.css` 都有根目录版及 Corporate 本地版，且不是只有格式差异。例如背景色、占位文本变量、圆角／阴影变量、tab 间距及表格样式均有差异。

Corporate 页面目前使用本地版。只修改根目录不一定会影响 Corporate；只修改 Corporate 也不会自动同步其他门户。这与 CONTEXT.md 和 ADR 0001 要求的一个 shared core 不一致。不能直接把本地版改成引用根目录，否则本地新增变量和样式会丢失。

### 6. 大量覆盖规则增加维护难度

审查时 auth/auth.css 有约 641 个 `!important`，styles.css 约 583 个，dashboard-styles.css 约 401 个。数字不是缺陷判定，但与多次重复选择器结合，会使简单修改需要继续追加覆盖。近期登录页面调整也追加了 scoped 修正规则，应在后续整理时归并，而不是再复制一份。

## 建议整理顺序

1. 保存登录前四页和登录后代表页的桌面／手机基准，以及弹窗、表单错误、步骤切换、授权和 PAC 状态。
2. 先统一 CSS 的依赖入口和加载顺序：基础库 → tokens → shared core → 扩展组件／表格 → 登录前或登录后布局 → 必要的 EOP 页面布局。每个文件在一条页面依赖中只出现一次。
3. 对比并合并根目录与 Corporate 的真实差异，确定共享发布方式，再处理本地副本。不能直接覆盖现有版本。
4. 提取 auth 与 styles 的共同规则，将登录前布局移回 auth、登录后框架放到 app 布局，公共组件仍归 shared core；不建立两份组件系统。
5. 逐个归并重复选择器、旧背景规则和 obsolete popover 规则，检查脚本生成的 class 和动态状态后才删除。
6. 增加静态检查：本地资源必须存在、CSS import 不重复、不成环、页面入口一致、共享文件版本有校验；再配合代表页视觉回归。

## 本轮检查边界

- 已检查 28 个 HTML 页面的本地 CSS 引用和递归 import。
- 已检查被引用 CSS 中本地 URL 资源是否存在。
- 已对比根目录与 Corporate 本地共享文件。
- 没有发现未定义且无 fallback 的项目自定义变量；Bootstrap 自带的可选变量不作为缺陷报告。
- 本轮没有批量重排生产 CSS；此类操作会改变层叠，需要按上述顺序配合视觉验证。
