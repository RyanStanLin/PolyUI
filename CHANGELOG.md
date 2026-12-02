# Changelog

## Unreleased

### Removed

- 移除 GameDay、Sparkline、CountdownRing、PriceChart 和 LivePriceChart。MarketCard 通过 `visual` 接入应用自带的内容。

### Fixed

- 卡片交易动作停用选中轮廓压缩。CurrencyInput 聚焦时共用原生数字、选区和光标。

- CapsulePill、筛选胶囊与 YES/NO 切换保留连续压扁和回弹，快速切换从当前轮廓接续。
- CurrencyInput 用动画呈现光标与数字，零值禁止选中并为删除提供轻微横向反馈。
- DropdownMenu 支持双向子菜单滑动。成交预估复用可在外部点击时关闭的 Popover。
- ActionList 支持同菜单的单选、多选和普通命令，普通命令的尾部视觉不预留勾选位。

- 胶囊指示器用同一层连续滑动，输入框恢复焦点描边，搜索只显示一个清空按钮并在离开输入与结果区域后收起。
- Stepper 滚动数字、Switch 描边、Accordion 渐变揭示、Sidebar 整行开合、Tooltip 暗色和 Token 插槽间距。
- 表格动画不会改变滚动区域布局，倒计时线条以 Spring 过渡，Secondary 深度按钮的底板跟随边框颜色。
- 全局连续圆角默认改为 60%。AutoLayout 开关改名为 `withoutAnimation`，界面交互使用 Spring 动效。

- CapsulePill、筛选栏活动项与 max radius 表面恢复真正的圆弧胶囊／圆形。
- 连续表面的内容、描边和阴影使用同一轮廓，避免双重裁切和不匹配的方形阴影。
- 筛选栏为阴影保留空间；指示器在标签、字体、选项和容器尺寸变化时重新测量。
- 可移除 Token 分离主按钮和移除按钮，消除嵌套按钮 hydration 报错。
- 主题回调稳定并正确声明依赖；文档级主题副作用卸载时恢复。
- 修复 Storybook 示例 Hooks 命名、菜单焦点与货币输入 label；补齐 SegmentedControl 键盘操作。
- Tooltip 保留触发控件的描述和键盘处理。
- 动态数字提供完整的可访问文本，避免读屏按分离的数字位逐个朗读。

### Added

- AutoLayout 支持溢出边缘渐隐、隐藏滚动条、对齐吸附、贴边跟随和溢出子项的 Spring 进出动画。

- 新增 `UnderlineNav`，为导航项及关联面板提供双向 Spring 滑动。Navbar 和 CategoryNav 共用这一机制。
- OrderBook 使用 DataTable 呈现买卖盘与价差，保留报价选择。

- SettingsView 增加可组合的文本输入、选择、抽屉和小标题行，以及自定义控件插槽。

- `AutoLayout` 默认平滑过渡 Frame 与子项几何和裁切边界，可用 `withoutAnimation` 关闭。

- 新增 `AutoLayout` 与 `AutoLayout.Item`，支持 Figma 新版 Frame 的尺寸、间距、换行、网格与子项约束。

- Git 基线与分支维护流程、组件族入口及共享 hooks。
- 完整生成式 API 文档与导出清单、架构、组件、升级和贡献文档。
- ESLint／Prettier／EditorConfig、统一 check 命令及 CI。
- ESM／CommonJS 独立汇总类型、CSS sideEffects 和设计 tokens 独立入口。
- 安装包文件、运行时导出、消费项目类型与浏览器回归检查。

### Compatibility

- 图表和 GameDay 的导出按上述记录移除。包版本保持 0.1.0，未发布。
- 新增 SmoothSurface.shape 与 CapsulePill 原生 ref。
- 预期视觉变化限于修正轮廓和阴影；不重新设计现有页面。

## Live market and page layouts

- 新增胶囊倒计时与实时价格区，并接入 `LivePriceChart`。
- 为 `Button`、`OutcomeButton` 和交易票据提供自定义色板。YES/NO 切换时为底色、描边、底板及文字应用过渡。
- 新增 `HeroHeading` 的图片边缘取色、分层插画与滚动遮罩，以及响应式 `SettingsView`。
