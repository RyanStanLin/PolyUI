# AutoLayout

`AutoLayout` 是 PolyUI 的布局 Frame，采用 Figma 新建 Frame 默认的 Auto Layout 行为。把 Frame 写成 `<AutoLayout>`，把需要设置尺寸、网格位置或约束的直接子项写成 `<AutoLayout.Item>`。嵌套 Frame 自身也是一个子项。[Figma 新版 Auto Layout 规则](https://help.figma.com/hc/en-us/articles/42031586813719-Use-auto-layout-with-CSS-Flexbox-in-mind)

```tsx
import { AutoLayout, Button } from 'polyui';
import 'polyui/styles.css';

<AutoLayout as="section" aria-label="报价" direction="vertical" width={360} padding={12} gap={8}>
  <AutoLayout width="fill" gap="auto" verticalAlignment="center">
    <strong>BTC</strong>
    <span>5 min</span>
  </AutoLayout>

  <AutoLayout width="fill" gap={8}>
    <AutoLayout.Item as={Button} width="fill">
      YES
    </AutoLayout.Item>
    <AutoLayout.Item as={Button} width="fill">
      NO
    </AutoLayout.Item>
  </AutoLayout>
</AutoLayout>;
```

这里按钮行的内容宽度是 336px。扣除 8px 间距后，两个按钮各分得 164px。不同内边距或计入布局的描边会先扣除，再平分剩余空间，因此 Fill 子项的外框可能不同宽。需要等宽外框时，使用等权重的 Grid 列。

## Frame

| Figma 属性              | React 属性                                 | 默认值与行为                                                                                                                       |
| ----------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Flow                    | `direction`                                | `horizontal`，也可设 `vertical` 或 `grid`                                                                                          |
| Padding                 | `padding`                                  | `0`，可传统一长度、`horizontal`／`vertical` 或单独的 `top`／`right`／`bottom`／`left`                                              |
| Gap                     | `gap`                                      | `0`。在横向或纵向可传负值实现重叠，或传 `"auto"` 分配剩余空间                                                                      |
| Auto spacing            | `autoSpacing`                              | `between` 只分配到项之间，`around` 的边缘间距为项间距的一半，`evenly` 的每个空隙相等                                               |
| Alignment               | `horizontalAlignment`、`verticalAlignment` | `leading`／`center`／`trailing` 及 `top`／`center`／`bottom`，默认 `leading` 和 `top`                                              |
| Wrap                    | `wrap`、`crossGap`                         | 默认不换行。启用后，横向溢出开新行、纵向溢出开新列。跨行／列间距默认沿用主间距的非负数值。`crossGap="auto"` 平分轨道之间的剩余空间 |
| Text baseline alignment | `alignTextBaseline`                        | `false`，用于横向流                                                                                                                |
| Clip content            | `clipContent`                              | `false`，启用后限制内容显示在 Frame 内                                                                                             |
| Canvas stacking         | `canvasStacking`                           | `last-on-top`，可设为 `first-on-top`。DOM、读屏和键盘顺序仍按子项顺序排列                                                          |

`gap="auto"` 在其分配轴上接管对齐。当剩余空间为负，间距降至零、子项从起点向后排列。单个子项使用 Between 时贴起点，使用 Around 或 Evenly 时居中。横向使用浏览器的文档方向，`dir="rtl"` 会令起点在右侧。[Figma 横向和纵向布局](https://help.figma.com/hc/en-us/articles/31289464393751-Use-the-horizontal-and-vertical-flows-in-auto-layout)

Wrap 使用数值跨距时，交叉轴上全部流内子项都是 Fill 会让各行或各列拉伸，共同填满 Frame。使用 Auto 跨距时，行列按内容定尺寸，再均分剩余跨距。[Figma Wrap 跨轴行为](https://developers.figma.com/docs/plugins/api/properties/nodes-counteraxisaligncontent/)

## 布局动画

`withoutAnimation` 的默认值为 `false`。更新尺寸、padding、gap、对齐、方向、换行、网格位置或子项时，Frame 和子项会在当前屏幕位置与新布局之间过渡。插入的子项淡入，移除子项时其余层和 Frame 会过渡到新位置。切换 `clipContent` 也会过渡裁切边界。

溢出的单轨横向或纵向布局会额外播放子项进出动画。末尾新增项从末尾方向滑入。头部插入时，既有子项依次移动腾出位置，新项从头部滑入。删除时，离场层从相应方向滑出，其他子项回填。依赖插入或删除动效的动态列表应给子项提供稳定的 React `key`。

布局动画默认使用 `--pk-duration-morph`（380ms）和 `--pk-ease-spring-settle`。初次挂载直接显示当前布局。上一次过渡尚未完成时，新的过渡从当前画面接续。浏览器先计算最终布局，再对显示位置和大小插值，因此布局读数（如 `offsetWidth`）可立即用于下一次计算，屏幕上的动画位置可通过 `getBoundingClientRect()` 读取。

```tsx
<AutoLayout withoutAnimation width={320} gap="auto">
  <AutoLayout.Item>当前价格</AutoLayout.Item>
  <AutoLayout.Item>实时数据</AutoLayout.Item>
</AutoLayout>
```

设置 `withoutAnimation` 会关闭该 Frame 和嵌套 Frame 的布局过渡。外部父级的动画仍可带动整块内容。系统的 `prefers-reduced-motion: reduce` 也会关闭布局过渡。Storybook 的 **Layout Motion** 示例可切换方向、内容和裁切，并在过程中关闭动画。

## 溢出、滚动与吸附

| 属性               | 默认值                                 | 行为                                                                  |
| ------------------ | -------------------------------------- | --------------------------------------------------------------------- |
| `overflowAlpha`    | `true`                                 | 与 `clipContent` 一起使用，仅在对应该边缘还有溢出内容时启用透明度渐变 |
| `scrollable`       | 随 `clipContent`，或随启用的吸附和跟随 | 使用原生滚动，隐藏滚动条。显式设为 `false` 可保留静态裁切             |
| `scrollSnapping`   | `false`                                | 无换行的横向、纵向布局发生溢出时，自由滚动后吸附到最近的流内子项      |
| `autoScrollToEdge` | `false`                                | 无换行的横向、纵向布局跟随对齐边。滚开暂停，回到边缘恢复              |

吸附以主轴对齐为基准：横向的 `leading`、`center`、`trailing` 分别对齐子项的起点、中点、终点，纵向对应 `top`、`center`、`bottom`。吸附位置计入 Frame 内边距，横向遵循文字方向。系统减少动态效果或 `withoutAnimation` 开启时，吸附和自动跟随直接到达目标位置。

贴边跟随在 `leading`／`top` 时锁定起点，在 `trailing`／`bottom` 时锁定终点。居中对齐时跟随终点。滚开后若列表在阅读位置之前插入或删除项目，Frame 会补偿滚动偏移，使仍在视口内的项目保持原位。

```tsx
<AutoLayout
  as="section"
  aria-label="实时消息"
  direction="vertical"
  width={320}
  height={240}
  gap={8}
  padding={12}
  verticalAlignment="bottom"
  clipContent
  autoScrollToEdge
>
  {messages.map((message) => (
    <AutoLayout.Item key={message.id} width="fill">
      {message.text}
    </AutoLayout.Item>
  ))}
</AutoLayout>
```

可在 Storybook 的 **Overflow And Scroll** 示例中切换方向、对齐、溢出渐隐、吸附和跟随，并从两端增删项目。

## Frame 与子项尺寸

| 设置               | 用法                                                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fixed              | `width={120}`、`height={32}`，数值单位为 CSS px。CSS 长度用 `width={{ fixed: '100%' }}`                                                                            |
| Hug contents       | `width="hug"`、`height="hug"`，两轴的默认值。尺寸根据实际子项内容和 Frame 的 padding 计算                                                                          |
| Fill container     | `width="fill"`、`height="fill"`，作用于直接位于 `AutoLayout` 中的层。主轴分配可用空间，交叉轴拉伸到所在行或列，Grid 则拉伸到所在单元格                             |
| Min / Max          | `minWidth`、`maxWidth`、`minHeight`、`maxHeight`，可与三种尺寸模式组合                                                                                             |
| Ignore auto layout | `absolute={{ top: 8, right: 8 }}` 从尺寸与间距计算中移除这层。可设置对边约束，也可用 `centerX: true` 或 `centerY: true` 居中；该属性传长度时表示居中后的偏移       |
| Stroke             | `stroke={{ width: 1, color: 'currentColor' }}`。默认 inside 且计入空间。用 `includeInLayout: false` 忽略 inside 描边的占位，或用 `position: 'center'`／`'outside'` |

直接子项改成 Fill，而父 Frame 在同一轴是 Hug 时，父 Frame 会将该轴固定在之前的 Hug 尺寸。初次渲染就遇到这个组合时，取子项按内容计算出的初始尺寸。需要人为恢复 Hug 时，先移除同轴 Fill，再将 Frame 切回 Hug。为页面根节点设置响应宽度可以用 `width={{ fixed: '100%' }}`。[Figma 的尺寸模式与 Ignore auto layout](https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma)

两种组件都用 `as` 渲染实际 DOM 节点，并转发 `ref`、普通 HTML 属性和事件。自定义组件需要把 `ref`、`style`、`className` 和 `data-*` 转发给同一个根节点。普通元素可直接放进 Frame。需要让一段直接文本参与叠放或负间距时，把它包在 `<AutoLayout.Item as="span">` 中。

## Grid

```tsx
<AutoLayout direction="grid" width={360} columns={[72, 'fill', { fr: 2 }]} gap={8}>
  <AutoLayout.Item>标签</AutoLayout.Item>
  <AutoLayout.Item width="fill" cell={{ column: 2, row: 1, columnSpan: 2 }}>
    跨两列
  </AutoLayout.Item>
</AutoLayout>
```

`columns` 和 `rows` 接收轨道数量或轨道列表。列表中的 `'hug'` 取内容尺寸，数值表示 Fixed，`'fill'` 等于一个 `fr`，`{ fr: 2 }` 表示两份空间。`rows="auto"` 会随内容增减行。用 `columnGap`、`rowGap` 分别设置网格间距。子项的 `cell` 可声明从 1 开始的行列、跨度和单元格内对齐。未声明位置时按行自动放置，显式位置适合保留空格或跨格。[Figma 网格布局](https://help.figma.com/hc/en-us/articles/31289469907863-Use-the-grid-auto-layout-flow)

在 Storybook 的 **Playgrounds & Docs / AutoLayout** 中可切换布局设置，查看组合例子。布局通过浏览器的 Flexbox 与 Grid 计算。Hug 的文字尺寸取决于页面实际加载的字体和换行规则，浏览器亚像素舍入也会影响最终坐标。
