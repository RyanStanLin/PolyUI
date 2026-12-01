# 本轮验收记录

日期：2026-12-01。原始 Git 基线：`2591cb5`。验收目标是保留现有设计，系统化组件与维护流程，并修复圆角、阴影和已有报错。

## 环境与结果

本机为 macOS 27 / arm64，Node.js 22.12.0、pnpm 10.18.0。依赖由锁文件固定；Storybook 相关包统一为 8.6.19。

| 检查               | 结果                                                                           |
| ------------------ | ------------------------------------------------------------------------------ |
| `pnpm check`       | 类型、零警告 lint、格式、tokens、API 同步、单元测试、构建、安装包检查通过      |
| Vitest             | 9 个文件，37 项通过                                                            |
| Playwright         | Chromium / WebKit × light / dark，24 项通过                                    |
| Storybook 初始渲染 | 每个组合遍历全部 48 个 story，共 192 次示例渲染，未发现运行时或 hydration 报错 |
| 固定截图           | 按钮、胶囊、选择控件在四个浏览器／主题组合下共 12 份基线                       |
| 原有公共 API       | 224 个原始导出保留；当前共 226 个导出，其中 101 个运行时值、125 个类型         |
| 包消费验证         | ESM、CommonJS 与各自 NodeNext 类型解析通过；CSS 入口与 sideEffects 正确        |
| 圆角规则哨兵       | 临时错误 CSS 的 max radius 缺少 round 时被拒绝，修正后通过                     |

## 外观对比

从原始提交建立临时 worktree，在相同的 Chromium、1440 × 1100 viewport、DPR 1、字体、动态数据和减少动画设置下比较两个版本。浅色、深色各检查七组：按钮、胶囊、OutcomeButton、Badge、选择控件、文本与数值输入、首页模板。

共比较 260 个表面的坐标、宽高与文字颜色。258 个完全一致；两个主题下的筛选栏活动背景宽度均从 122px 调整为 123px，匹配按钮测量结果。其他布局测量未变化。原生圆弧、连续轮廓和阴影的修正属于本次允许的视觉变化。

原始测量数据见 [layout-comparison.json](visual/layout-comparison.json)。胶囊截图：

| 主题  | 原始                                         | 修复后                                        |
| ----- | -------------------------------------------- | --------------------------------------------- |
| Light | [原始截图](visual/capsules-before-light.png) | [修复后截图](visual/capsules-after-light.png) |
| Dark  | [原始截图](visual/capsules-before-dark.png)  | [修复后截图](visual/capsules-after-dark.png)  |

这些对比覆盖代表性页面的初始状态，不等同于与外部 Polymarket 参考站逐个交互状态的像素认证。

## 关键回归与对应测试

| Requirement                        | Evidence                                                                                                                               |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 胶囊轮廓与原生 ref                 | `uses round capsule geometry and forwards its native button ref`                                                                       |
| 原生表单属性与禁用                 | `forwards form attributes and prevents disabled activation`                                                                            |
| 筛选栏受控状态                     | `keeps filter selection controlled and ignores disabled options`                                                                       |
| 空选项及移除当前项                 | `accepts empty filters without manufacturing a selection`；`clears the indicator when the active option disappears`                    |
| 边框、内容与阴影共用轮廓           | `uses one measured contour for smooth content and elevation`；`smooth elevation follows the content contour at fractional sizes`       |
| 浏览器真实圆弧、完整数值名称及重测 | `capsules remain round and the filter indicator follows label and viewport changes`                                                    |
| 可移除 Token 不嵌套按钮            | `keeps selection and removal as separate native actions`；`disables both primary and remove actions`                                   |
| 主题受控状态与文档清理             | `reports controlled changes without mutating the controlled theme`；`restores document attributes after a document theme is unmounted` |
| 键盘跳过禁用选项                   | `keeps an enabled tab stop and skips disabled options when the selection is disabled`                                                  |
| 示例运行时错误                     | `every Storybook example renders without runtime or hydration errors`                                                                  |

## 边界

CI 配置已加入仓库，本轮未创建远端仓库、推送、执行远端 CI 或发布包。截图环境固定为 macOS，CI 浏览器任务使用对应的 macOS runner；Linux 上执行独立的库质量检查。

Storybook 8.6.19 构建仍会产生其上游 runtime 使用 eval 和大文档 chunk 的提示；这两项不是本库的 TypeScript、lint 或组件运行时错误。没有通过屏蔽日志或放宽错误断言隐藏它们。
