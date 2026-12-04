# PMO Corporate CSS

加载顺序：`bootstrap.min.css → montserrat.css → iconoir.css → master-pmb-style.css → before-login.css 或 after-login.css`。

`master-pmb-style.css` 是 `Master style/css/master-pmb-style.css` 的原始副本。两个文件均不得为 portal customisation 而修改。基础颜色、字号、间距、圆角、阴影与 Master utility class 以该文件为准。

登录前页面（含 general 与 logout）只加载 before-login.css；Unit Trust、EOP、Analytics 只加载 after-login.css。业务组件、页面布局和 custom table 样式放在这两个文件中；不要重新定义 Master token。旧 design.css、core.css、table-system.css 已删除。

Bootstrap 保留本地 grid、组件与 JavaScript 行为；与 Master 同名并冲突的基础 utility 已从本地 vendor CSS 移除。不要直接覆盖此文件为完整 Bootstrap 版本，否则同名 utility 的 `!important` 会再次覆盖 Master。

## 表格

固定结构为 `.pmo-table-frame.table-responsive > table.pmo-data-table`。列表使用同一表头、字体、padding、边线与 hover 规则；明细表添加 `pmo-data-table--details`，label 使用 `th[scope="row"]`。

单元格明确采用同一套列角色：

- `pmo-table-text`、`pmo-table-date`：靠左。
- `pmo-table-number`：靠右，使用等宽数字。
- `pmo-table-status`、`pmo-table-actions`、`pmo-table-center`：居中。
- `pmo-table-value`：明细值，靠右。
- `pmo-table-empty`：空结果提示。

不要在 th/td 上叠加各页不同的 padding、字号或对齐 utility。手机端保留可读字号，并在 frame 内横向滚动。before/after 的 `PORTAL TABLE COMPONENT` 区块必须一致；每个页面只会加载其中一份。

## Tooltip / mouse popover

所有页面统一加载 `js/pmo-tooltips.js`。使用 `data-pmo-tooltip` 与 `data-pmo-tooltip-text`；较长说明可使用 `data-pmo-tooltip-content`。包含受信任 HTML 的原有说明添加 `data-pmo-tooltip-html="true"`，控制器仍会通过 Bootstrap sanitizer 处理内容。

提示框直接使用 Master 的 `.info-tooltip-box`，info icon 使用 `.info-tooltip-wrapper > .info-icon-btn`。业务 CSS 只适配 Bootstrap 的状态、内部容器及 viewport 定位，不另设提示框颜色、字号、padding、圆角或阴影。不要重新引入原生 title 或每页各自初始化 Tooltip/Popover。

## 检查

```sh
node --test tests/corporate-master-style.test.mjs tests/corporate-css-entrypoints.test.mjs tests/eop-authorise-detail.test.mjs tests/eop-payment-confirm.test.mjs
node tools/css-audit.cjs --portal 'PMO corporate'
PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-master-style-browser.cjs
PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-tooltips-browser.cjs
```
