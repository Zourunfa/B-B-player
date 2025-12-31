# 设计文档

## 概述

音乐播放器是一个使用 Tauri + Vue 3 构建的跨平台桌面应用。Tauri 提供轻量级的桌面容器，Vue 3 负责构建响应式用户界面和所有业务逻辑。应用采用纯前端架构，所有功能（文件读取、音频播放、歌词解析）都在 Vue 层实现，通过 Tauri 的 API 访问本地文件系统。

## 架构

### 整体架构

```
┌─────────────────────────────────────────────────┐
│              Tauri 桌面容器                      │
│  ┌───────────────────────────────────────────┐ │
│  │         Vue 3 应用层                       │ │
│  │  ┌─────────────────────────────────────┐ │ │
│  │  │  UI 组件                             │ │ │
│  │  │  - FileSelector (文件夹选择)        │ │ │
│  │  │  - PlaylistView (播放列表)          │ │ │
│  │  │  - PlayerControls (播放控制器)      │ │ │
│  │  │  - LyricsDisplay (歌词显示)         │ │ │
│  │  │  - ProgressBar (进度条)             │ │ │
│  │  │  - VolumeControl (音量控制)         │ │ │
│  │  └─────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────┐ │ │
│  │  │  业务逻辑层                          │ │ │
│  │  │  - 状态管理 (Pinia Store)           │ │ │
│  │  │  - 文件扫描服务                      │ │ │
│  │  │  - 歌词解析服务                      │ │ │
│  │  │  - 音频播放服务                      │ │ │
│  │  └─────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────┐ │ │
│  │  │  Tauri API 调用                      │ │ │
│  │  │  - @tauri-apps/api/dialog           │ │ │
│  │  │  - @tauri-apps/api/fs               │ │ │
│  │  │  - HTML5 Audio API                  │ │ │
│  │  └─────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

### 技术栈

- **桌面框架**: Tauri 1.x
- **前端框架**: Vue 3 (Composition API) + TypeScript
- **状态管理**: Pinia
- **UI 样式**: Tailwind CSS
- **音频播放**: HTML5 Audio API
- **文件系统**: Tauri File System API (@tauri-apps/api/fs)
- **对话框**: Tauri Dialog API (@tauri-apps/api/dialog)
- **构建工具**: Vite
- **测试框架**: Vitest + fast-check

## 组件和接口

### Vue 组件

#### 1. App.vue (根组件)
- 职责: 应用入口，主布局容器
- 子组件: FileSelector, PlaylistView, PlayerControls, LyricsDisplay

#### 2. FileSelector.vue
- 职责: 文件夹选择和音频文件扫描
- 方法:
  - `selectFolder()`: 使用 Tauri dialog API 选择文件夹
  - `scanAudioFiles(dirPath)`: 扫描文件夹中的音频文件
- Events:
  - `@folder-loaded`: 发出文件加载完成事件

#### 3. PlaylistView.vue
- 职责: 显示音频文件列表
- Props:
  - `tracks: AudioTrack[]`: 音频文件列表
  - `currentTrackId: string`: 当前播放曲目 ID
- Events:
  - `@track-select`: 用户选择曲目事件

#### 4. PlayerControls.vue
- 职责: 播放控制按钮和进度条
- Props:
  - `isPlaying: boolean`: 播放状态
  - `currentTime: number`: 当前播放时间
  - `duration: number`: 总时长
  - `volume: number`: 音量
- Events:
  - `@play`, `@pause`, `@next`, `@previous`: 播放控制事件
  - `@seek`: 进度跳转事件
  - `@volume-change`: 音量变化事件

#### 5. LyricsDisplay.vue
- 职责: 显示同步歌词
- Props:
  - `lyrics: LyricLine[]`: 歌词行数组
  - `currentTime: number`: 当前播放时间
- 计算属性:
  - `activeLyricIndex`: 当前高亮歌词索引

### 服务层

#### FileService
```typescript
class FileService {
  // 选择文件夹
  async selectFolder(): Promise<string | null>
  
  // 递归扫描音频文件
  async scanAudioFiles(dirPath: string): Promise<AudioTrack[]>
  
  // 读取歌词文件
  async readLyricsFile(audioPath: string): Promise<string | null>
  
  // 检查文件是否存在
  async fileExists(path: string): Promise<boolean>
}
```

#### LyricsService
```typescript
class LyricsService {
  // 解析 LRC 格式歌词
  parseLRC(content: string): LyricLine[]
  
  // 根据时间获取当前歌词索引
  getActiveLyricIndex(lyrics: LyricLine[], currentTime: number): number
  
  // 格式化歌词为 LRC 格式（用于测试往返）
  formatToLRC(lyrics: LyricLine[]): string
}
```

#### AudioService
```typescript
class AudioService {
  private audio: HTMLAudioElement
  
  // 加载音频文件
  load(filePath: string): Promise<void>
  
  // 播放
  play(): void
  
  // 暂停
  pause(): void
  
  // 跳转到指定时间
  seek(time: number): void
  
  // 设置音量
  setVolume(volume: number): void
  
  // 获取当前时间
  getCurrentTime(): number
  
  // 获取总时长
  getDuration(): number
  
  // 监听播放结束事件
  onEnded(callback: () => void): void
  
  // 监听时间更新事件
  onTimeUpdate(callback: (time: number) => void): void
}
```

### Pinia Store

#### PlayerStore
```typescript
interface PlayerState {
  tracks: AudioTrack[]           // 播放列表
  currentTrackIndex: number      // 当前曲目索引
  isPlaying: boolean             // 播放状态
  currentTime: number            // 当前播放时间
  duration: number               // 总时长
  volume: number                 // 音量 (0-100)
  lyrics: LyricLine[]            // 当前歌词
  currentFolder: string | null   // 当前文件夹路径
}

actions:
  - async loadFolder(folderPath: string): 加载文件夹中的音频文件
  - async playTrack(index: number): 播放指定索引的曲目
  - play(): 播放当前曲目
  - pause(): 暂停播放
  - next(): 播放下一曲
  - previous(): 播放上一曲
  - seek(time: number): 跳转到指定时间
  - setVolume(volume: number): 设置音量
  - updateCurrentTime(time: number): 更新当前播放时间
  - async loadLyrics(trackPath: string): 加载歌词
  - saveVolumeToStorage(): 保存音量到本地存储
  - loadVolumeFromStorage(): 从本地存储加载音量
```

### Tauri API 使用

#### 文件对话框
```typescript
import { open } from '@tauri-apps/api/dialog'

// 选择文件夹
const selectedPath = await open({
  directory: true,
  multiple: false
})
```

#### 文件系统操作
```typescript
import { readDir, readTextFile } from '@tauri-apps/api/fs'

// 读取目录
const entries = await readDir(dirPath, { recursive: true })

// 读取文本文件（歌词）
const lyricsContent = await readTextFile(lyricsPath)
```

#### 路径转换
```typescript
import { convertFileSrc } from '@tauri-apps/api/tauri'

// 将文件路径转换为可用于 Audio 元素的 URL
const audioUrl = convertFileSrc(filePath)
```

## 数据模型

### AudioTrack
```typescript
interface AudioTrack {
  id: string              // 唯一标识（使用文件路径的 hash）
  name: string            // 文件名（不含扩展名）
  path: string            // 完整文件路径
  extension: string       // 文件扩展名
  duration: number        // 时长（秒），初始为 0，加载后更新
  hasLyrics: boolean      // 是否有歌词文件
}
```

### LyricLine
```typescript
interface LyricLine {
  time: number      // 时间戳（秒）
  text: string      // 歌词文本
}
```

### PlaybackState
```typescript
enum PlaybackState {
  PLAYING = 'playing',
  PAUSED = 'paused',
  STOPPED = 'stopped'
}
```

### FileEntry (Tauri API 返回类型)
```typescript
interface FileEntry {
  path: string
  name?: string
  children?: FileEntry[]
}
```


## 正确性属性

*属性是系统在所有有效执行中应该保持为真的特征或行为 - 本质上是关于系统应该做什么的形式化陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### 文件扫描属性

**属性 1: 扫描结果只包含支持的格式**
*对于任何* 文件夹路径，扫描返回的所有文件都应该具有支持的扩展名（.mp3, .flac, .wav, .ogg）
**验证需求: 1.1, 1.2**

**属性 2: 递归扫描完整性**
*对于任何* 嵌套文件夹结构，扫描应该返回所有层级中的音频文件，不遗漏任何子文件夹
**验证需求: 1.4**

**属性 3: 扫描结果数据完整性**
*对于任何* 扫描返回的音频文件对象，都应该包含 name、path 和 extension 字段
**验证需求: 1.5**

### 播放控制属性

**属性 4: 播放状态转换正确性**
*对于任何* 播放器状态，调用 play() 应该将状态设置为 PLAYING，调用 pause() 应该设置为 PAUSED
**验证需求: 2.1, 2.2**

**属性 5: 暂停保持位置不变性**
*对于任何* 播放位置，暂停操作前后的 currentTime 值应该保持不变
**验证需求: 2.2**

**属性 6: 播放列表导航边界正确性**
*对于任何* 播放列表和当前索引，next() 和 previous() 操作应该正确更新索引，并在边界处正确处理（不超出范围）
**验证需求: 2.3, 2.4**

**属性 7: 进度跳转准确性**
*对于任何* 有效的时间值（0 到 duration 之间），调用 seek(time) 后 currentTime 应该等于该时间值
**验证需求: 2.5**

**属性 8: 自动播放下一曲**
*对于任何* 非最后一首的曲目，当播放结束时，currentTrackIndex 应该自动递增 1
**验证需求: 2.6**

### 歌词同步属性

**属性 9: 歌词文件自动加载**
*对于任何* 存在同名 .lrc 文件的音频文件，加载该音频时应该成功加载歌词内容
**验证需求: 3.1**

**属性 10: LRC 解析往返一致性**
*对于任何* 有效的 LRC 格式字符串，解析后的歌词数据重新格式化应该保持时间戳和文本的对应关系
**验证需求: 3.2**

**属性 11: 歌词时间同步准确性**
*对于任何* 播放时间和歌词列表，活动歌词索引应该指向时间戳小于等于当前时间的最后一行歌词
**验证需求: 3.3, 3.4**

**属性 12: 无效歌词格式拒绝**
*对于任何* 格式错误的 LRC 内容，解析器应该返回错误或空列表，而不是崩溃
**验证需求: 3.6**

### 音量控制属性

**属性 13: 音量设置范围有效性**
*对于任何* 0-100 范围内的音量值，setVolume() 应该成功设置，且后续读取应该返回相同值
**验证需求: 4.1**

**属性 14: 音量持久化往返**
*对于任何* 设置的音量值，保存到本地存储后重新加载应该得到相同的音量值
**验证需求: 4.4**

### 进度显示属性

**属性 15: 进度实时更新单调性**
*对于任何* 播放中的曲目，currentTime 应该随时间单调递增，直到达到 duration
**验证需求: 5.1, 5.2**

**属性 16: 切换曲目重置进度**
*对于任何* 曲目切换操作，新曲目的 currentTime 应该重置为 0
**验证需求: 5.4**

### 曲目信息显示属性

**属性 17: 当前曲目信息同步**
*对于任何* 播放列表和当前索引，显示的曲目信息应该与 tracks[currentTrackIndex] 的数据一致
**验证需求: 6.1, 6.3**

**属性 18: 播放列表高亮同步**
*对于任何* 当前播放的曲目，播放列表中的高亮索引应该等于 currentTrackIndex
**验证需求: 6.2**

## 错误处理

### 文件系统错误
- 文件夹不存在或无权限访问: 显示错误提示，不崩溃
- 音频文件损坏或无法读取: 跳过该文件，继续扫描其他文件
- 歌词文件读取失败: 显示"暂无歌词"，继续播放音频

### 音频播放错误
- 音频格式不支持: 显示错误提示，跳到下一首
- 播放过程中文件被删除: 停止播放，显示错误提示
- 音频解码失败: 显示错误提示，允许用户重试或跳过

### 歌词解析错误
- LRC 格式错误: 显示"歌词格式错误"，继续播放
- 时间戳格式无效: 忽略该行，解析其他有效行
- 空歌词文件: 显示"暂无歌词"

### 边界情况
- 空播放列表: 禁用播放控制按钮
- 播放列表末尾: 停止播放，不循环
- 音量超出范围: 自动限制在 0-100 之间
- 进度跳转超出范围: 限制在 0-duration 之间

## 测试策略

### 单元测试

使用 **Vitest** 作为测试框架，针对以下模块编写单元测试：

1. **LRC 解析器测试**
   - 测试标准 LRC 格式解析
   - 测试边缘情况（空文件、无时间戳、格式错误）
   - 测试特殊字符处理

2. **文件扫描逻辑测试**
   - 测试支持格式识别
   - 测试递归扫描
   - 测试空文件夹处理

3. **播放器状态管理测试**
   - 测试状态转换（播放、暂停、停止）
   - 测试播放列表导航
   - 测试进度跳转

4. **音量控制测试**
   - 测试音量设置和读取
   - 测试边界值（0, 100）
   - 测试持久化

### 基于属性的测试

使用 **fast-check** 库进行基于属性的测试，每个测试至少运行 100 次迭代：

1. **文件扫描属性测试**
   - 生成随机文件夹结构，验证属性 1、2、3

2. **播放控制属性测试**
   - 生成随机播放列表和状态，验证属性 4、5、6、7、8

3. **歌词同步属性测试**
   - 生成随机 LRC 内容和播放时间，验证属性 9、10、11、12

4. **音量和进度属性测试**
   - 生成随机音量值和时间值，验证属性 13、14、15、16

5. **UI 状态同步属性测试**
   - 生成随机播放状态，验证属性 17、18

**测试标注要求:**
- 每个基于属性的测试必须使用注释标注对应的设计文档属性
- 格式: `// Feature: music-player, Property {number}: {property_text}`
- 示例: `// Feature: music-player, Property 1: 扫描结果只包含支持的格式`

### 集成测试

1. **端到端播放流程**
   - 加载文件夹 → 选择曲目 → 播放 → 显示歌词 → 切换曲目

2. **Tauri API 集成**
   - 测试文件对话框调用
   - 测试文件系统读取
   - 测试路径转换

3. **音频引擎集成**
   - 测试 HTML5 Audio API 与状态管理的集成
   - 测试事件监听和状态同步

### 测试覆盖目标

- 单元测试覆盖率: > 80%
- 关键路径覆盖: 100%（播放、暂停、切换、歌词同步）
- 属性测试: 所有 18 个正确性属性都有对应的测试

## Tauri 配置

### tauri.conf.json 关键配置

```json
{
  "tauri": {
    "allowlist": {
      "fs": {
        "all": false,
        "readDir": true,
        "readFile": true,
        "scope": ["$HOME/**"]
      },
      "dialog": {
        "all": false,
        "open": true
      },
      "protocol": {
        "asset": true,
        "assetScope": ["$HOME/**"]
      }
    }
  }
}
```

### 安全考虑

- 文件系统访问限制在用户主目录
- 只允许读取操作，不允许写入
- 使用 Tauri 的 asset protocol 安全加载音频文件
