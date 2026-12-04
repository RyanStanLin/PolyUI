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

GitHub Actions 为每次推入 `main` 的新增提交分别运行 `pnpm check`。检查通过后，各提交会生成独立的 GitHub Release 和可安装的 `.tgz`。分支和 PR 的质量检查及浏览器回归由 Library checks 工作流运行。

- Git tag 使用 `vYYYYMMDD+N`。日期按 `Asia/Taipei` 的 Git 提交时间计算。Build number 从 1 开始，按进入 `main` 的提交顺序递增，一次 push 中的多个提交也分别编号。
- 安装包沿用 `package.json` 的基础版本并追加 `-build.YYYYMMDD.N`，例如 `0.1.0-build.20261204.1`。打包时设置版本，源码中的版本号由维护者管理。
- 保持 `main` 历史可快进。临时失败可在 Actions 中重跑原先的工作流，版本号保持一致。校验失败的提交可通过后续修复提交发布新版本。
- 变更公共 API 时审查 API diff，更新 CHANGELOG，并为破坏性变更提供迁移步骤。
