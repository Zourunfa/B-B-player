# 类型定义

本目录包含应用程序的所有 TypeScript 类型定义。

## 核心类型

### AudioTrack
音频曲目的数据模型，包含文件信息和元数据。

```typescript
interface AudioTrack {
  id: string          // 唯一标识
  name: string        // 文件名（不含扩展名）
  path: string        // 完整文件路径
  extension: string   // 文件扩展名
  duration: number    // 时长（秒）
  hasLyrics: boolean  // 是否有歌词
}
```

### LyricLine
歌词行，包含时间戳和文本。

```typescript
interface LyricLine {
  time: number  // 时间戳（秒）
  text: string  // 歌词文本
}
```

### PlaybackState
播放状态枚举。

```typescript
enum PlaybackState {
  PLAYING = 'playing',
  PAUSED = 'paused',
  STOPPED = 'stopped'
}
```

### PlayerState
播放器完整状态。

```typescript
interface PlayerState {
  tracks: AudioTrack[]
  currentTrackIndex: number
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  lyrics: LyricLine[]
  currentFolder: string | null
}
```

## 工具函数

### 文件格式
- `isSupportedAudioFormat(extension: string): boolean` - 检查是否为支持的音频格式
- `SUPPORTED_AUDIO_FORMATS` - 支持的音频格式常量

### 文件路径
- `generateTrackId(filePath: string): string` - 生成唯一 ID
- `extractFileName(filePath: string): string` - 提取文件名
- `extractFileExtension(filePath: string): string` - 提取扩展名

### 时间格式化
- `formatTime(seconds: number): string` - 格式化秒数为 mm:ss
- `parseTime(timeStr: string): number` - 解析时间字符串为秒数

## 使用示例

```typescript
import {
  AudioTrack,
  LyricLine,
  PlaybackState,
  isSupportedAudioFormat,
  formatTime,
} from '@/types'

// 检查文件格式
if (isSupportedAudioFormat('.mp3')) {
  // 处理音频文件
}

// 格式化时间
const timeStr = formatTime(125) // "02:05"
```
