# 项目设置指南

## 已完成的配置

### ✅ 任务 1: 项目初始化
- Tauri + Vue + TypeScript 项目结构
- Tailwind CSS 配置
- Vitest 测试环境
- fast-check 属性测试库
- 项目目录结构（components, stores, services, types）

### ✅ 任务 2: Tauri 权限配置

#### 文件系统权限
配置文件: `src-tauri/tauri.conf.json`

已启用的权限：
- `readDir`: 递归读取目录内容
- `readFile`: 读取二进制文件
- `readTextFile`: 读取文本文件（歌词）
- `exists`: 检查文件是否存在

访问范围：
- `$HOME/**`: 用户主目录
- `$AUDIO/**`: 系统音频目录
- `$MUSIC/**`: 系统音乐目录
- `$DOCUMENT/**`: 系统文档目录

#### 对话框权限
- `open`: 文件/文件夹选择对话框

#### 协议权限
- `asset`: Asset 协议（安全加载本地文件）
- `assetScope`: 与文件系统相同的访问范围

## 验证配置

运行以下命令验证配置：

```bash
npm run verify-config
```

## 开发命令

```bash
# 启动开发服务器（仅 Web）
npm run dev

# 启动 Tauri 开发环境
npm run tauri dev

# 构建前端
npm run build

# 构建 Tauri 应用
npm run tauri build

# 运行测试
npm test

# 验证配置
npm run verify-config
```

## 下一步

继续执行任务 3: 实现数据模型和类型定义
