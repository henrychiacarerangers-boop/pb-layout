# PMO Corporate 样式统一与验证

日期：2026-11-30。

## Master 保持不变

`Master style/css/master-pmb-style.css` 与 Corporate 本地副本都已恢复并保持原始内容。SHA-256 均为 `a46c22106162db1ea650f54a094dcfcf439e993fbf71b0e891de30f71db9e574`。

页面只加载本地 vendors → master-pmb-style.css → before-login.css 或 after-login.css。旧 design.css、core.css、table-system.css 已移除。业务组件与 custom table、tooltip 定位适配均留在 before/after，不改 Master token 或 Master CSS。

## 已统一的内容

- 颜色与基础 class 使用 Master 的 token、字号、圆角、阴影与间距 API；间距 class 按原有尺寸迁移，保留页面结构和 header/footer。
- 69 张 HTML 表格采用统一 frame、table、列角色和明细 label/value 结构。文字／日期靠左、金额／数量靠右、状态／操作居中。两份互斥业务入口使用一致的 table 组件区块。
- 182 个 tooltip、mouse popover 和原生 title 提示采用同一控制器；52 个 info icon 使用 Master 的 wrapper／icon class。提示框直接采用 `.info-tooltip-box`，保留原有内容，适配表格滚动、header 层级、键盘与手机触控。

## 验证结果

| 检查 | 结果 |
|---|---|
| 35 页 × 1440px / 390px | 70 次页面检查通过，无页面横向溢出 |
| Master 基础 utility 的计算样式 | 1,470 次比较通过 |
| 浏览器中的表格实例 | 136 次通过，覆盖 padding、字号、表头颜色、对齐与语义角色 |
| 业务流程状态 | 30 次通过，包含付款、上传、取消、收据、top-up、redemption、批准及拒绝 |
| 182 个提示 × desktop/mobile | 364 次通过，覆盖内容、Master 样式、viewport 和层级遮挡 |
| 实际交互 | Mouse hover、focus、Escape、手机首次点按打开／再次点按关闭通过 |
| 运行错误 | 0 |
| 针对本次改动的静态／行为测试 | 15 项通过，另有 Corporate 入口检查通过 |
| Corporate CSS AST 审查 | 0 职责问题，0 可证明冗余声明 |

69 张静态表中，旧交易页的 online activity 表会按原有脚本移除，因此浏览器每个尺寸实际检查 68 张表。数据、业务动作和该原有行为均保留。

完整数据：[页面与流程](portal-checks.json)、[表格清单](table-inventory.json)、[提示清单](tooltip-inventory.json)、[提示检查](tooltip-checks.json)。

截图：[桌面表格](table-desktop.png)、[手机收据](receipt-mobile.png)、[桌面 tooltip](tooltip-desktop.png)、[手机 tooltip](tooltip-mobile.png)。

## 复现

```sh
node --test tests/corporate-master-style.test.mjs tests/corporate-css-entrypoints.test.mjs tests/eop-authorise-detail.test.mjs tests/eop-payment-confirm.test.mjs
node tools/css-audit.cjs --portal 'PMO corporate'
PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-master-style-browser.cjs
PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-tooltips-browser.cjs
```

旧 `eop-detail-layout.cjs` 的收据 subtitle 结构断言和 `eop-static-demo.cjs` 的已不存在文件操作控件，在修改前副本上已不符合当前页面。此次保留现有内容与功能，使用上列回归检查验证实际流程；未声称整个历史测试集合全部通过。
