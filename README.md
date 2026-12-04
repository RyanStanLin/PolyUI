# PolyUI

以 Polymarket 视觉语言为基础的 React UI 组件库。提供浅色／深色主题、设计 tokens、连续圆角、胶囊控件、动态数字、数据展示与交易界面组件。

## 开发

要求 Node.js 22+、pnpm 10。仓库通过 `packageManager` 固定 pnpm 版本。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Storybook 默认位于 `http://localhost:6006`，包含组件示例、交互 playground、主题和赔率格式切换。

## 接入应用

有仓库访问权限的用户可从 [GitHub Releases](https://github.com/RyanStanLin/PolyUI/releases) 下载指定版本的 `.tgz`，然后在消费项目中安装。

```sh
pnpm add ./polyui-*.tgz
```

也可以从当前源码生成本地安装包。

```sh
pnpm build
pnpm pack
```

在应用入口导入一次样式；组件与类型统一从包根入口导入：

```tsx
import { Button, CapsuleFilterBar, PolyThemeProvider } from 'polyui';
import 'polyui/styles.css';
import { useState } from 'react';

export function App() {
  const [category, setCategory] = useState('all');
  return (
    <PolyThemeProvider defaultTheme="system">
      <CapsuleFilterBar
        ariaLabel="市场分类"
        value={category}
        onChange={setCategory}
        options={[
          { id: 'all', label: '全部' },
          { id: 'sports', label: '体育' },
        ]}
      />
      <Button variant="brand">查看市场</Button>
    </PolyThemeProvider>
  );
}
```

React 与 React DOM 是 peer dependencies，支持范围见 `package.json`。`styles.css` 包含字体、tokens、现有 html/body 默认样式和组件样式；仅需设计变量时可导入 `polyui/tokens.css`。Provider 的主题默认作用于自己的子树，需要设置文档根节点的主题属性时使用 `applyToDocument`。

## 文档

- [组件使用与状态契约](docs/components.md)：组件目录、组合方式、胶囊与表面 API、键盘操作。
- [完整公共 API](docs/api.md)：由源码生成的导出索引、props、联合类型与函数签名。
- [架构与样式规范](docs/architecture.md)：依赖方向、组件边界、形状与阴影规则。
- [开发与发布流程](CONTRIBUTING.md)：新增组件、兼容性、验证与发布检查。
- [升级说明](docs/migration.md) 与 [变更记录](CHANGELOG.md)。
- [本轮验收记录](docs/verification.md)：测试、兼容性、截图对比及验证边界。

## 验证

```sh
pnpm check
pnpm exec playwright install chromium webkit
pnpm test:browser
```

`check` 包括类型检查、零警告 lint、格式、设计 token 检查、API 文档同步、单元测试、库构建和安装包检查。浏览器验证构建实际 Storybook，在 Chromium 与 WebKit 的浅色／深色主题下检查运行时错误、胶囊轮廓、指示器重测和阴影对齐。

API 变化后运行 `pnpm docs:api`，审查 `docs/api.md` 与 `api/public-api.json` 的 Git diff。CI 使用同样的命令；浏览器失败时上传截图与 trace。
