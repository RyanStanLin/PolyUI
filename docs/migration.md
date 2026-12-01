# 本次整理的兼容性与升级说明

包版本仍为 0.1.0，本次没有执行发布。

## 现有用法

保留原有根导出和 CSS 入口 `polyui/styles.css`。组件颜色、字号、尺寸、布局及动效参数保持现有设计基础；圆角与阴影缺陷按以下规则修复。

- `CapsulePill`、CapsuleFilterBar 活动项和其他 max radius 表面使用圆弧胶囊／圆形。依赖错误 squircle 轮廓的自定义 CSS 可以移除。
- 连续圆角表面不再使用与内容轮廓不同的 bounding-box 阴影。阴影层级仍使用原 shadow 名称，轮廓修正属于预期视觉变化。
- 可移除 Token 的主动作和移除按钮变为并列原生控件，避免 button 嵌套导致 hydration 错误。依赖内部 DOM 的选择器需要改为组件 props 或外部布局类。
- CapsulePill 新增原生按钮 ref 转发；原有 button 属性与 type 覆盖继续有效。
- SmoothSurface 新增可选 shape，默认 auto；现有有限 radius 仍使用连续轮廓。
- 新增 `polyui/tokens.css`，供只需要设计变量的集成使用。

## 维护代码的变动

CapsuleFilterBar 拆到独立目录。旧的 `src/components/CapsulePill/CapsulePill` 仍重新导出它以兼容现有源码调用；新代码使用明确的所属模块，应用代码使用包根入口。

圆角测量移动到 SmoothSurface/useSmoothCorners；useSmoothCorners 及原类型仍从原 SmoothSurface 源模块和包根重新导出。筛选栏、Tabs 和 SegmentedControl 使用内部共用测量 hook。

ESM／CommonJS 条件导出分别指向对应类型文件。消费端无需修改原 import 或 require 写法。根入口之外的 src 深层路径不属于稳定包 API。
