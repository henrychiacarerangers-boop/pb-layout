# PMO Corporate — Master Style Guide 复查

> 后续实施已完成：Corporate 使用未修改的本地 Master CSS，加一份 before/after-login 业务文件。颜色与基础 class 已迁移，69 张表的 HTML 已统一；custom table 与 tooltip 适配留在业务 CSS。以下内容保留为修改前的审查记录。当前入口与维护规范见 `PMO corporate/css/README.md`。

日期：2026-11-30。基准：`Master style/master-style-guide.html` 与 `Master style/css/master-pmb-style.css`。

## 结论

当前未完全遵循 Master 的颜色和 class 合约。覆盖全部 35 个 HTML、5 个项目 CSS（包含兼容用 table-system.css）和项目 JavaScript 的静态扫描。此轮为审查，未修改 portal。没有运行浏览器逐状态视觉与计算样式验证，以下明确区分源码差异与候选问题。

## 已确认的 token 差异

以下对变量别名展开后比较，等值别名不算问题；RGB 通道、圆角与阴影也列出以便核对。

| Token | Master | Corporate |
|---|---|---|
| `--action-primary` | `#293c4f` | `#1b2a4a` |
| `--bg-container` | `#f8fafc` | `#f8f9fa` |
| `--bg-main` | `#f8fafc` | `#f8f9fa` |
| `--border-light` | `1px solid color-mix(in srgb, #293c4f 4%, transparent)` | `1px solid color-mix(in srgb, #1b2a4a 4%, transparent)` |
| `--brand-navy` | `#293c4f` | `#1b2a4a` |
| `--brand-navy-rgb` | `41, 60, 79` | `27, 42, 74` |
| `--brand-primary` | `#ed1c24` | `#d3112b` |
| `--brand-primary-rgb` | `237, 28, 36` | `211, 17, 43` |
| `--focus-ring` | `0 0 0 3px color-mix(in srgb, #ed1c24 24%, transparent)` | `0 0 0 3px color-mix(in srgb, #d3112b 24%, transparent)` |
| `--interactive-hover` | `#6b7280` | `#58595b` |
| `--line-subtle` | `#e2e8f0` | `#e8eef5` |
| `--radius-lg` | `16px` | `24px` |
| `--radius-md` | `12px` | `16px` |
| `--shadow-action` | `0 4px 10px color-mix(in srgb, #ed1c24 35%, transparent)` | `0 4px 10px color-mix(in srgb, #d3112b 35%, transparent)` |
| `--shadow-md` | `0 10px 25px -5px rgba(27, 42, 74, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.02)` | `0 8px 24px color-mix(in srgb, #1b2a4a 8%, transparent)` |
| `--shadow-sm` | `0 2px 6px rgba(41, 60, 79, 0.04)` | `0 4px 12px color-mix(in srgb, #1b2a4a 4%, transparent)` |
| `--success` | `#12a634` | `#15803d` |
| `--surface-card-border` | `color-mix(in srgb, #293c4f 6%, transparent)` | `color-mix(in srgb, #1b2a4a 6%, transparent)` |
| `--surface-subtle` | `#f8fafc` | `#f8f9fa` |
| `--text-muted` | `#94a3b8` | `#5f6f86` |
| `--text-placeholder` | `#94a3b8` | `#a0aec0` |
| `--text-primary` | `#293c4f` | `#1b2a4a` |
| `--text-tab` | `#6b7280` | `#58595b` |
| `--text-tab-active` | `#ed1c24` | `#d3112b` |
| `--ui-support` | `#6b7280` | `#5f6f86` |

Corporate token 主要位于 `PMO corporate/css/design.css:1028`；Master 位于 `Master style/css/master-pmb-style.css:9`。所有页面加载本地 design.css，因此差异属于全站基础层。独立本地 CSS 符合 CONTEXT.md 的文件归属要求；问题在数值与合约，而非没有跨目录 link Master 文件。

## Class 与状态问题

1. **同名 utility 合约不同。** Master `.p-4`、`.gap-4` 使用 `--space-4`（16px），Corporate 使用 Bootstrap 的 1.5rem（默认 24px）；直接引入 Master 会影响现有布局。Master `.text-muted` 使用 `--text-muted: #94a3b8`，Corporate design.css:27 使用 `--ui-support: #5f6f86 !important`。
2. **两套 class API 混用。** Master 提供 `fs-xs/fs-sm/fs-base`、`font-semibold`、`radius-md`、`btn-primary-red`；Corporate 主要使用 `fs-8/fs-9`、`fw-semibold`、`rounded-3/rounded-4` 和 `pmo-button`。例如 unit-trust/dashboard.html:61、:88、:158。Bootstrap 与业务扩展 class 并不天然错误，但当前不能称为直接遵循 Master class；指南还缺少 portal 表格、PAC、授权等组件的完整对应关系，不应强行用营销按钮替换所有业务按钮。
3. **动态状态仍写死颜色。** js/auth/login.js:128 与 js/app/layout-active.js:433 的公告横幅写入 `#d3112b !important`；js/auth/internet-risk.js:212 将按钮背景设为 `#198754`，均与 Master 对应红色／成功色不同。只修改 token 无法覆盖这些 inline 状态。
4. **存在没有找到 CSS 定义的视觉 utility。** `pmo-shadow-none`（例如 unit-trust/dashboard.html:78）、`pmo-color-d3112b`（unit-trust/authorise_redemption.html:273）、`pmo-color-d3112b-variant`（同页:234）、`hover-opacity-100`、`transition-all`、`duration-200`（register.html:418）。这些名字未在本地 CSS 中找到；部分元素依靠其他 class 仍有外观，但这些 class 本身不能提供所命名的效果。脚本 hook 与结构标记不能仅凭没有 CSS 就判为错误。

## 全页面扫描清单

“Master 同名”仅表示名字存在于 Master，并不证明最终样式一致；其余含 Bootstrap、Iconoir、业务布局及脚本 hook，不直接计为违规。inline 数包括布局或显隐，不等于颜色问题数。

| 页面 | class 种类 | Master 同名 | inline style 数 |
|---|---:|---:|---:|
| `analytics/eop.html` | 230 | 44 | 1 |
| `analytics/unit-trust.html` | 221 | 44 | 1 |
| `eop/abort_payment.html` | 210 | 40 | 1 |
| `eop/authorise.html` | 187 | 38 | 1 |
| `eop/authorise_detail.html` | 240 | 46 | 1 |
| `eop/contribution.html` | 194 | 40 | 1 |
| `eop/dashboard.html` | 211 | 40 | 1 |
| `eop/payment.html` | 190 | 36 | 1 |
| `eop/payment_detail.html` | 248 | 41 | 1 |
| `eop/statements.html` | 198 | 39 | 1 |
| `eop/transaction_detail.html` | 214 | 43 | 1 |
| `eop/transactions.html` | 224 | 42 | 1 |
| `eop/upload.html` | 235 | 44 | 1 |
| `forgot.html` | 199 | 35 | 1 |
| `general/PMOinvdis.html` | 22 | 2 | 0 |
| `general/PrivacyPolicy.html` | 14 | 0 | 1 |
| `general/faq.html` | 26 | 1 | 6 |
| `general/risk.html` | 14 | 0 | 1 |
| `general/termofuse.html` | 22 | 2 | 0 |
| `index.html` | 198 | 28 | 19 |
| `internet_risk.html` | 168 | 33 | 1 |
| `logout.html` | 111 | 21 | 1 |
| `register.html` | 193 | 34 | 1 |
| `unit-trust/authorise.html` | 199 | 39 | 1 |
| `unit-trust/authorise_redemption.html` | 246 | 45 | 1 |
| `unit-trust/authorise_topup.html` | 213 | 41 | 1 |
| `unit-trust/dashboard.html` | 246 | 46 | 1 |
| `unit-trust/online_activity.html` | 173 | 34 | 1 |
| `unit-trust/redemption.html` | 275 | 49 | 1 |
| `unit-trust/settings.html` | 290 | 51 | 1 |
| `unit-trust/statements.html` | 207 | 40 | 1 |
| `unit-trust/top_up.html` | 276 | 47 | 1 |
| `unit-trust/transactions.html` | 240 | 48 | 1 |
| `unit-trust/view_account.html` | 271 | 46 | 1 |
| `unit-trust/view_account_detail.html` | 225 | 41 | 1 |

全部 HTML 共 783 种 class，其中 67 种在 Master CSS 有同名选择器。

## 验证与限制

`node --test tests/corporate-css-entrypoints.test.mjs`：3 项通过，1 项失败。失败为 general/PMOinvdis.html 使用 before-login.css，而测试预期 after-login.css。该结果说明测试的页面分类与当前实现不一致，尚不能据此认定页面应切换登录后外壳。原有结构测试也不验证 Master token 值一致性。

源码硬编码颜色需考虑最终层叠、交互状态和用途，不能把所有非 palette 字面值一律算成违规；白色简写、透明度与图表风险色尤其需要单独判断。此轮未声称全部 35 页所有状态在桌面／手机视觉验收通过。

## 建议处理顺序

1. 先对齐基础颜色 token 与 RGB 通道，再检查动态 inline 色值。
2. 建立 portal class 到 Master 的对应表，统一同名 utility 的尺寸与颜色语义；保留必要业务组件及既有 header/footer。
3. 清理确认失效的视觉 utility，避免继续使用没有定义的 class。
4. 修正测试对新增页面的分类后，补充 token/class 合约检查，并在 1440px 与 390px 验证主要页面和授权、错误、PAC、完成状态。
