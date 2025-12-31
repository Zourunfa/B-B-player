# 音乐播放器

基于 Tauri + Vue 3 的桌面音乐播放器应用

## 功能特性

- 🎵 播放本地音频文件（MP3、FLAC、WAV、OGG）
- 📝 同步显示 LRC 歌词
- 🎛️ 播放控制（播放、暂停、上一曲、下一曲）
- 📊 进度条和音量控制
- 📁 文件夹扫描和播放列表管理

## 技术栈

- **前端**: Vue 3 + TypeScript + Tailwind CSS
- **状态管理**: Pinia
- **桌面框架**: Tauri
- **构建工具**: Vite
- **测试**: Vitest + fast-check

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run tauri dev

# 构建应用
npm run tauri build

# 运行测试
npm test
```

## 项目结构

```
src/
├── components/     # Vue 组件
├── services/       # 业务逻辑服务
├── stores/         # Pinia 状态管理
├── types/          # TypeScript 类型定义
├── App.vue         # 根组件
└── main.ts         # 应用入口

src-tauri/          # Tauri 后端
```
