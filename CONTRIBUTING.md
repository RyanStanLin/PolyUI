# 开发与发布流程

## 修改流程

1. 从已提交的基线建立分支，按目标拆分提交；生成文件与源码一起审查。
2. 阅读所属组件族及调用方，先确认这是视觉修复、行为修复还是 API 变化。
3. 在 src/components 的所属目录修改实现、CSS 和必要回归。跨组件逻辑应有明确所有者；不要复制圆角或尺寸测量代码。
4. 通过 index.ts 公开组件与 props 类型，在 Storybook 中提供可操作示例。
5. 运行 `pnpm format`；API 变化运行 `pnpm docs:api`，审查导出清单与声明 diff。
6. 运行 `pnpm check`，再运行 `pnpm test:browser`。提交变更说明与已执行的验证。

不要求为纯格式或文档修改增加测试。会改变行为、形状或包边界的修改应提供能捕获该回归的证据。

## 代码与样式

- TypeScript strict，不使用 any 绕过真实类型错误。
- 两空格缩进、LF、单引号、尾逗号，由 EditorConfig／Prettier 管理。
- ESLint 检查 TypeScript、Hooks 与 JSX 可访问性；例外必须紧贴代码说明实际原因。
- 所有颜色和组件尺寸使用 --pk-* tokens。新增语义 token 时同时检查两个主题。
- 普通 CSS 元素声明 border-radius 时明确 corner-shape；max radius 对应 round。不要添加全局通配 squircle 规则。
- 原生控件默认显式 type，透传的 props 和 ref 必须到达公开承诺的元素。
- hooks 的订阅、观察器、定时器和文档级副作用要有清理逻辑。
- 组件不得导入 stories、测试或构建文件。公共导出不得依赖包外相对路径。

## 视觉回归

对比时固定浏览器、viewport、DPR、主题、字体加载和动态数据。先检查原始参考，再检查修复后的截图。圆角与阴影的修复应记录为允许变化；页面布局、颜色、字体、尺寸和无关组件保持原样。

浏览器测试读取真正构建的 Storybook 索引，逐个打开所有 story；测试失败会保留截图与 trace。只更新截图不能证明变化合理，更新基线前必须审查图像。单元测试不能替代浏览器的裁切、阴影和滚动验证。

## 发布

当前工作只建立本地构建与维护流程，不会自动发布 npm 或部署网站。

发布前：

1. 明确包名、归属、授权协议与发布目标，更新版本和 CHANGELOG。
2. 运行 `pnpm install --frozen-lockfile`、`pnpm check`、`pnpm test:browser`。
3. 运行 `pnpm pack`，在消费项目安装生成的 tgz，确认 styles.css 导入和应用交互。
4. 检查 API diff。破坏性变化必须提供迁移步骤；补充 optional prop 与新增导出也要写变更记录。
5. 经项目所有者授权发布后，为实际发布提交建立版本 tag。

CI 分为库质量与浏览器两个任务；仅在校验通过后考虑发布，不添加默认发布凭据或隐含发布动作。
