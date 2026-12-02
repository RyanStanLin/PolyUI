# 组件使用与状态契约

完整 props、类型与函数签名见自动生成的 [公共 API](api.md)。交互和视觉组合在 Storybook 查看。

## 组件目录

| 组件族           | 主要用途与导出                                                           |
| ---------------- | ------------------------------------------------------------------------ |
| Typography       | Text、Heading，语义文字、数值格式与动态内容                              |
| Icon             | Icon、VisualSlot、Octicon 尺寸映射                                       |
| DynamicContent   | DynamicText、AnimatedNumber、MorphText、NumberFlow                       |
| AutoLayout       | [Figma 布局 Frame、尺寸、间距与子项约束](auto-layout.md)                 |
| SmoothSurface    | 共享表面、形状、边框、阴影、深度与圆角测量                               |
| Button           | Button、IconButton，语义变体、尺寸、视觉插槽和加载状态                   |
| OutcomeButton    | 二元市场方向、赔率、变化状态与交易反馈                                   |
| Badge            | Badge、CounterLabel／Counter、Token、LiveBadge、StreakPills 等           |
| Avatar           | Avatar、AvatarStack，头像、回退内容与圆形／方形轮廓                      |
| CapsulePill      | 单个可选择的胶囊按钮                                                     |
| CapsuleFilterBar | 带受控选中值和移动指示器的筛选栏                                         |
| ProgressBar      | 概率／进度及语义色彩                                                     |
| Input            | FormField、TextInput、Textarea、SearchInput、CurrencyInput、StepperInput |
| FormControls     | Checkbox、RadioGroup、Switch、Slider                                     |
| Select           | Select、DropdownMenu、ActionMenu、ActionList、AnchoredOverlay            |
| Tabs             | Tabs、SegmentedControl                                                   |
| Accordion        | Accordion、ResolutionTimeline                                            |
| Navigation       | UnderlineNav、顶栏、侧栏、面包屑、事件头、移动底栏                       |
| OrderBook        | 基于 DataTable 的买卖盘与价格选择                                        |
| MarketCard       | MarketCard、OutcomeRow、MatchupScorebug、PredictionHubCard               |
| TradeTicket      | TradeTicket、ChatPanel                                                   |
| Overlays         | Modal、Drawer、Popover、Tooltip、SearchPopover、AuthModal、ComboModal    |
| Feedback         | Banner、ToastStack、Skeleton、Spinner、EmptyState                        |
| DataTable        | 带排序、对齐、密度和动态行更新的数据表                                   |

目录是组件族索引；准确导出名单以 API 清单为准。

## CapsulePill

`CapsulePill` 继承原生 button 属性，默认 `type="button"`，ref 指向 HTMLButtonElement。

| Prop                                        | 类型             | 默认值／语义               |
| ------------------------------------------- | ---------------- | -------------------------- |
| selected                                    | boolean          | false，映射到 aria-pressed |
| count                                       | number 或 string | 可选，显示在标签后         |
| leadingVisual / trailingVisual              | VisualSlot       | 可选图标或 React 内容      |
| animate                                     | boolean          | true，控制动态标签／数字   |
| children                                    | ReactNode        | 按钮标签                   |
| disabled / onClick / type / name / value 等 | 原生 button 属性 | 原样转交                   |

轮廓始终为胶囊；选中时显示同轮廓描边与轻阴影。无需通过 `className` 修复圆角。

```tsx
const ref = useRef<HTMLButtonElement>(null);
<CapsulePill ref={ref} selected={selected} onClick={() => setSelected(!selected)}>
  已关注
</CapsulePill>;
```

## CapsuleFilterBar

`value` 与 `onChange` 是受控 API：点击只请求变更，父组件决定何时传回新值。它是筛选按钮组，使用原生按钮的 Tab、Enter 和 Space 行为；它不承担 tabpanel 的语义。

| Prop      | 类型                  | 默认值／语义                           |
| --------- | --------------------- | -------------------------------------- |
| options   | CapsuleFilterOption[] | 必填；每项有稳定、唯一的 id 和 label   |
| value     | string                | 必填；当前选中 id                      |
| onChange  | (id: string) => void  | 必填；禁用项不会触发                   |
| ariaLabel | string                | "Filter options"，应用应提供本地化名称 |
| className | string                | 可选布局类                             |

选项还支持 count、leadingVisual、trailingVisual、disabled。空 options 或不存在的 value 不显示活动指示器，也不擅自选择其他项。选项布局变化会重新测量；窄屏横向滚动。

## SmoothSurface

默认是 div、`radius="md"`、`shape="auto"`、`shadow="none"`、`border={false}`。默认背景是 `--pk-color-elevated`。`as` 可以指定标签；默认 ref 指向实际根元素。

- `radius`、`padding`、`gap` 使用库的 token 类型。
- `shape="auto"` 将 max radius 解释为圆形／胶囊，其余为连续圆角；显式 round／smooth 可覆盖自动判断。
- `smoothing` 覆盖主题默认的 60% 平滑度，作用范围 0–1；它不把胶囊变成 squircle。
- `border`、`borderColor`、`borderWidth` 控制内描边，不增加外部布局尺寸。
- `shadow` 使用 none、flat、minimal-soft、minimal、middle、strong、dialog。
- `depth`、`depthColor`、`depthHeight` 用于现有 3D 按钮。
- `clipClassName` 属于高级布局入口；避免依赖更深层的内部 class 选择器。

## 状态与组合

`PolyThemeProvider` 的 theme／oddsFormat 是受控值，defaultTheme／defaultOddsFormat 是非受控初始值。`onThemeChange`／`onOddsFormatChange` 是变更通知。受控模式下调用 setter 不会覆盖父组件提供的值。

Tabs 支持 value／defaultValue；CapsuleFilterBar、SegmentedControl、Select 等以各自 props 中声明的 value／onChange 为准，不自动引入未声明的 defaultValue。不要给同一组件同时建立两份状态。

Button 的 leadingVisual／trailingVisual／trailingAction 和元信息组件的 VisualSlot 可以接受 Octicon 组件或 React 内容。嵌在按钮里的视觉内容应保持非交互；需要两个动作时使用并列原生控件。Token 的选择与移除已经分为独立动作。

## 键盘与可访问性

- IconButton 需要 aria-label；表单控件通过 label、FormField 或 ariaLabel 命名。
- 筛选按钮使用 Tab／Enter／Space。Tabs 和 SegmentedControl 支持方向键及 Home／End，跳过 disabled 项。
- 菜单保留可聚焦容器和选项键盘导航；关闭弹层后由触发控件收回焦点。
- Tooltip 沿用触发元素已有的 aria-describedby 与键盘处理，并支持 Escape 关闭。
- 横向滚动的数据表区域可通过 Tab 聚焦后用键盘滚动。
- 用 prefers-reduced-motion 验证无动画环境，选择、关闭和焦点行为仍须有效。

## 实时报价与倒计时

参考参数及像素差异见 [实时报价和页面组件的参考核对](reference-components.md)。

`LivePriceMetrics` 接收阈值和最新现价。更新这两个数值即可驱动滚动数字、涨跌方向和金额、百分比动画。默认差值相对于阈值计算。已有格式化数据可以分别传入 `deltaAmount` 和 `deltaPercent`。数值形式的 `deltaPercent` 使用百分点，例如 `0.02` 显示为 0.02%。`description`、`priceToBeatLabel` 和 `currentPriceLabel` 接受应用文案，字符串更新时可过渡。组件由调用方提供行情数据。

`CountdownCapsule` 支持受控的 `remainingSeconds`，也支持 Unix 毫秒形式的 `endTime`，两种模式都需要 `totalSeconds`。使用绝对截止时间时，可以传入 `initialNow` 让服务端和客户端以同一个时间渲染。默认进度按剩余比例在 50% 和 25% 时切换警示色。传入 `color` 可以覆盖它。轨道、文字和底色分别由 `trackColor`、`textColor`、`background` 设置。

```tsx
<LivePriceMetrics
  priceToBeat={60748.54}
  currentPrice={quote.price}
  description={market.description}
/>
<CountdownCapsule
  endTime={market.closesAtMs}
  totalSeconds={300}
  color="var(--pk-color-purple-500)"
/>
<OutcomeButton
  label="Yes"
  tone="yes"
  selected={selected}
  priceCents={quote.yesCents}
  colors={{ background: '#2468be', foreground: '#fff', depth: '#174b8e' }}
/>
```

`Button.colors` 可覆盖背景、文字、描边、底板、悬停和焦点色。`OutcomeButton.colors` 用于选中或 `alwaysColored` 的状态。`TradeTicket` 的 `binary-split` 模式通过 `yesColors` 和 `noColors` 向下传递两套色板。卡片内的赔率按钮可用 `squishOnSelection={false}` 禁用轮廓压缩，同时保留数字和颜色动效。

## CurrencyInput

`CurrencyInput` 使用受控的数值 `value` 和 `onChange`，保留原生输入、粘贴、光标和非零文本选区。失焦时数字使用 NumberFlow。聚焦后由原生输入框同步绘制文字、选区和光标。单独的零值不可选中，按 Backspace 或 Delete 时给出短暂横向反馈。用户可以直接键入数字或小数替换零值。

## UnderlineNav

传入有序的 `items`、受控的 `activeId` 与 `onSelect`。提供 `renderPanel(id)` 后，控件用标签页语义连接导航和内容。切到右侧标签时新内容从右侧进入，切到左侧标签时反向进入。隐藏的面板保留自身状态。支持方向键、Home、End 和系统的减少动态效果设置。

`CategoryNav.renderPanel` 使用相同的面板机制。通过 `Navbar.renderCategoryPanel` 提供面板时，面板位于吸顶导航下方。只传导航项时使用页面导航语义。

```tsx
<UnderlineNav
  items={[
    { id: 'recent', label: 'Recent' },
    { id: 'saved', label: 'Saved' },
  ]}
  activeId={section}
  onSelect={setSection}
  renderPanel={(id) => (id === 'recent' ? <RecentItems /> : <SavedItems />)}
/>
```

## OrderBook

`OrderBook` 使用 DataTable 的价格、份数和金额三列呈现买卖盘。使用 `onSelectPrice` 可通过点击一行或键盘激活价格按钮选择报价。DataTable 的 `renderFullWidthRow` 允许在数据中插入横跨全部列的内容，例如 Last / Spread 分隔行，并保留普通行的列布局。

## 下拉菜单与成交预估

`DropdownMenu` 的 `children` 定义子菜单，进入和返回时向相反方向滑动。键盘支持方向键与 Escape。`ActionList.Item` 传入布尔 `selected` 即为可选项，省略则为普通命令，`trailingVisual` 靠尾端对齐。把 `selectionVariant="multiple"` 放在 `ActionList` 或 `ActionList.Group` 上，可以在同一弹层内独立勾选多个选项。普通命令与单选项执行后关闭弹层。

`TradeTicket` 的 **Odds 35%** 是使用 `Popover` 显示的成交预估。弹层包含赔率、合约数量、预估费用、预估成本和派彩。点击弹层外或按 Escape 可关闭。设置 `defaultAmountUsd` 可以为示例预填金额。

## HeroHeading 与 SettingsView

`HeroHeading` 接受标题、眉题、图片、纹理和分层插画。`image` 或 `colorSource` 的不透明边缘用于提取底色。图片可渲染但无法读取像素时，使用 `fallbackColor`。`backgroundColor` 适合配置已知的品牌色。在带吸顶栏的页面里用 `stickyOffset` 指定遮罩开始的位置，用 `bleedTop` 将背景延伸到页头后面。

`SettingsView` 可组合任意数量的 `SettingsGroup`。桌面以分组卡片呈现，窄屏的字段会重新排列。各行可以混合使用。

| 组件                   | 用途                                                                              |
| ---------------------- | --------------------------------------------------------------------------------- |
| `SettingsSubtitle`     | 组内小标题和说明                                                                  |
| `SettingsRow`          | 链接、操作按钮、受控开关或静态信息                                                |
| `SettingsTextInputRow` | 通过 `inputProps` 配置 `TextInput`                                                |
| `SettingsSelectRow`    | 通过 `selectProps` 配置选择按钮，包含选项、当前值和变更回调                       |
| `SettingsDrawerRow`    | 通过 `drawerTitle` 和 `children` 配置侧边抽屉，可用 `open` 和 `onOpenChange` 控制 |
| `SettingsRow control`  | 渲染自定义控件并接收已生成的标签、描述和禁用状态                                  |

```tsx
<SettingsView title="账户设置">
  <SettingsGroup title="偏好">
    <SettingsSubtitle>交易显示</SettingsSubtitle>
    <SettingsTextInputRow
      label="显示名称"
      inputProps={{ value: name, onChange: (event) => setName(event.target.value) }}
    />
    <SettingsRow label="订单预览" checked={preview} onChange={setPreview} />
    <SettingsSelectRow label="赔率格式" selectProps={{ options, value, onChange: setValue }} />
    <SettingsDrawerRow label="通知" drawerTitle="通知设置">
      <SettingsGroup>
        <SettingsRow label="订单更新" checked={updates} onChange={setUpdates} />
      </SettingsGroup>
    </SettingsDrawerRow>
  </SettingsGroup>
</SettingsView>
```
