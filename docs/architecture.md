# 架构与样式规范

## 目录与依赖

```text
src/
  tokens/           TypeScript token 类型及 CSS 变量映射
  styles/           原始值、语义 tokens、基础样式
  hooks/            内部共用的浏览器测量与生命周期逻辑
  providers/        主题及赔率格式上下文
  utils/            类名、赔率和连续圆角等纯函数
  components/       按组件族组织的实现、CSS、测试与 index.ts
  stories/          文档示例和完整页面模板，不能被生产代码依赖
  index.ts          唯一公共 JavaScript／TypeScript 包入口
api/                可审查的公共导出清单
docs/               使用、架构、升级及自动生成的 API 文档
scripts/            API 生成、设计约束、打包检查与测试服务器
tests/browser/      在实际浏览器中运行的 Storybook 回归
```

依赖方向为 `tokens / utils → hooks / providers → primitives → composite components`。组件不能依赖 stories、test 或构建脚本。组件族 `index.ts` 负责导出；生产组件之间可以使用拥有该实现的明确路径，避免通过包根入口形成循环。

一个组件族可以包含共享同一语义的多个小组件，例如 `Button` 与 `IconButton`。独立布局或生命周期应拆到单独文件：`CapsuleFilterBar` 已从 `CapsulePill` 分离，圆角测量已从 `SmoothSurface` 分离。不要仅为减少行数把代码拆成没有明确所有者的小碎片。

### 组件布局

组件内的横向、纵向和网格容器统一复用 AutoLayout 的布局层。用内部的 `AutoLayoutFlow` 直接渲染原有的 HTML 元素。尺寸、换行和响应式分支来自组件 CSS 时，通过 `--pk-flow-*` 变量提交给同一个布局层。内部 Flow 保留浏览器的伸缩规则和组件自身的交互动效。

对外的 `AutoLayout` 在这层之上提供 Figma 尺寸约束、Spring 布局动画和滚动行为。原生表格结构、输入元素、文字排版和绝对定位的视觉层由各组件持有。

Storybook 的预览容器、示例行列和页面模板使用同一布局层。用 `AutoLayoutFlow` 保留模板的原生标签与断点。演示 Figma 尺寸约束、动画或滚动时，使用公开的 `AutoLayout`。

## 公共 API 与兼容性

- 应用只从 `polyui` 导入组件、hooks、工具与类型。
- 公开 CSS 入口是 `polyui/styles.css` 与 `polyui/tokens.css`。
- `src/*` 路径和组件内部 DOM／CSS 类不是承诺稳定的包 API。
- 已有根导出、`Counter` 别名和旧的 `CapsulePill` 源模块中的筛选栏导出保留。
- `api/public-api.json` 记录每个公共符号的种类及所有者；`docs/api.md` 记录实际声明。检查会拒绝未更新的文档。
- `api/compatibility-baseline.json` 从原始 Git 基线生成；包检查会拒绝删除原有导出或改变其种类。它不替代 props 声明 diff 的人工兼容性审查。
- 现有组件可继续使用原 props；新增能力优先可选 props。删除符号、更改默认行为、修改值域或回调语义，都必须记录升级说明并按语义版本发布。

## 形状是底层能力

`SmoothSurface` 是背景、裁切、边框、深度和阴影的唯一共享表面。组件通过 props 与 CSS 变量使用它，不自行叠加第二套裁切规则。

| 形状           | 选择方式                            | 内容与边框                        | 阴影                                |
| -------------- | ----------------------------------- | --------------------------------- | ----------------------------------- |
| 胶囊／圆形     | `radius="max"`，默认 `shape="auto"` | 原生圆弧及同半径内描边            | 原生同轮廓 box-shadow               |
| 有限圆角的圆弧 | `shape="round"`                     | 原生 border-radius                | 原生同轮廓 box-shadow               |
| 连续圆角       | 有限 radius，默认 `shape="auto"`    | 共享测量结果生成 SVG 路径与内描边 | 对同一路径应用语义 elevation filter |
| 显式连续轮廓   | `shape="smooth"`                    | `smoothing` 或主题的 0–1 平滑度   | 同上                                |

连续轮廓与 CSS 原生 `corner-shape: squircle` 不是同一套几何计算。已经用 SVG 路径裁切的表面不再叠加原生 squircle 裁切，也不在另一个轮廓上绘制阴影。胶囊不能继承 squircle。

连续表面的阴影使用 `--pk-shadow-filter-*`；圆弧表面继续使用 `--pk-shadow-*`。filter 的 blur 参数是标准差，与 box-shadow 的 blur 数值不同；原来的 spread 不能直接复制。不同几何渲染方式保持语义层级，通过视觉回归确认最终表现。所有颜色和长度都留在 tokens 中。

3D 按钮仍保留独立的底板和面层；不要给整颗按钮再套一个会切掉底板的 clip-path。没有测量结果时，表面保留原生圆角回退；胶囊无需等待 JavaScript 测量。

## 测量与滚动

`useActiveIndicator` 为筛选栏、Tabs 与 SegmentedControl 共用。它观察轨道与选项的尺寸，处理字体加载、标签变长、父容器变化和选项移除。无选中项时指示器清空，不保留上一个选中项的位置。

筛选栏的滚动视口与轨道分开，给阴影和焦点环保留垂直空间。只有内容需要裁切；表面的外阴影不能放到裁切层内部。

`useSmoothCorners` 在 ResizeObserver 中同步更新内容及描边，随后同步 React 状态。尺寸、半径或平滑度变化均重新计算；观察器卸载时断开。

## 样式、主题与交互

- 类名前缀统一 `pk-`，CSS 变量统一 `--pk-`；原始色值与尺寸归属 `src/styles/tokens.css`。
- 保留原有 CSS 文件以控制此次视觉变更范围。不要在维护过程中混用新的 CSS 框架或新的组件皮肤。
- 全局几何规则只面向库的类，不改变宿主应用中普通按钮、输入框的形状。
- 不使用通配选择器给所有库元素套 squircle。普通 CSS 元素在定义 border-radius 时一并明确 corner-shape：max 使用 round、有限连续圆角使用 squircle；SmoothSurface 的实际轮廓由共享几何实现负责。
- `PolyThemeProvider` 默认只影响自己的子树；文档级属性在卸载时恢复。
- 优先原生 button、input、label、dialog。一个按钮不能包含另一个按钮；有主操作与移除操作的 Token 使用并列动作。
- 保留可见键盘焦点、禁用态、可访问名称与减少动态效果偏好。动画只是增强，不作为完成选择或关闭操作的前提。

### 触屏和窄屏

常用交互控件在主指针为触控时使用 `--pk-control-touch` 作为最小点按尺寸。输入框保留原生键盘行为，并提供至少 16px 的文字。窄屏布局用独立断点处理，让触屏平板也能获得更大的目标尺寸。

菜单和搜索结果根据浏览器可见区域限制高度，内容在弹层内滚动。Storybook 的固定尺寸示例在窄屏内单独横向滚动。

## 构建边界

Vite 生成 ESM、CommonJS 和完整样式；依赖按 package.json 外置。TypeScript 声明汇总为独立 `.d.ts` 与 `.d.cts`，供 import 和 require 对应的类型解析使用。CSS 标记为 side effect，避免被消费端 tree shaking 删除。

包检查同时验证运行时导出、实际打包文件清单，以及临时消费项目中 NodeNext 的 ESM／CommonJS 类型解析。Storybook 不进入发布包。
