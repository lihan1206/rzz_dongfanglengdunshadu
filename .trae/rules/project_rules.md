# 东方棱盾杀毒软件 - 项目规则

## 技术栈
- 框架：Tauri 2.x
- 后端：Rust
- 前端：React 18 + TypeScript + Vite
- 样式：Vanilla CSS
- 存储：SQLite (rusqlite)

## 代码规范

### 通用规则
- 不做过度抽象，保持代码直白易读
- 注释仅出现在关键逻辑处，说明原因而非行为
- 禁止使用 TODO、FIXME、HACK 等标记注释
- 禁止在代码和注释中出现"模拟"、"测试"、"Mock"等字样
- 禁止使用 emoji 字符，图标一律使用 SVG
- 禁止引用任何开源项目的原始代码片段

### Rust 后端
- 错误处理统一使用 Result 返回
- Tauri Command 函数放在 commands 模块中
- 文件扫描使用异步任务，通过事件通道上报进度

### 前端
- 组件使用函数式组件 + Hooks
- 样式使用 Vanilla CSS，不引入 Tailwind 等框架
- SVG 图标封装为独立组件
- 页面级组件放在 pages 目录，可复用组件放在 components 目录

### 数据与安全
- 隔离文件使用 AES-256 加密存储
- 数据库使用 SQLite，存储在用户数据目录
- 不内置任何真实恶意代码样本

## 项目结构
```
src-tauri/     Rust后端代码
src/           前端React代码
docs/          项目文档
```

## 界面风格
- 深色科技风格，与安全软件行业匹配
- 主色调：深墨蓝 + 棱盾蓝(#1e90ff)
- 图标使用内联SVG，不使用emoji
