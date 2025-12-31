/**
 * 数据模型类型定义
 */

/**
 * 音频曲目
 */
export interface AudioTrack {
  /** 唯一标识（使用文件路径的 hash） */
  id: string
  /** 文件名（不含扩展名） */
  name: string
  /** 完整文件路径 */
  path: string
  /** 文件扩展名 */
  extension: string
  /** 时长（秒），初始为 0，加载后更新 */
  duration: number
  /** 是否有歌词文件 */
  hasLyrics: boolean
}

/**
 * 歌词行
 */
export interface LyricLine {
  /** 时间戳（秒） */
  time: number
  /** 歌词文本 */
  text: string
}

/**
 * 播放模式枚举
 */
export enum PlayMode {
  /** 列表循环 */
  LOOP = 'loop',
  /** 单曲循环 */
  SINGLE = 'single',
  /** 随机播放 */
  SHUFFLE = 'shuffle',
  /** 顺序播放（播完停止） */
  SEQUENCE = 'sequence'
}

/**
 * 播放状态枚举
 */
export enum PlaybackState {
  PLAYING = 'playing',
  PAUSED = 'paused',
  STOPPED = 'stopped'
}

/**
 * 文件条目（Tauri API 返回类型）
 */
export interface FileEntry {
  /** 文件路径 */
  path: string
  /** 文件名 */
  name?: string
  /** 子文件（目录时） */
  children?: FileEntry[]
}

/**
 * 播放器状态接口
 */
export interface PlayerState {
  /** 播放列表 */
  tracks: AudioTrack[]
  /** 当前曲目索引 */
  currentTrackIndex: number
  /** 播放状态 */
  isPlaying: boolean
  /** 当前播放时间（秒） */
  currentTime: number
  /** 总时长（秒） */
  duration: number
  /** 音量 (0-100) */
  volume: number
  /** 当前歌词 */
  lyrics: LyricLine[]
  /** 当前文件夹路径 */
  currentFolder: string | null
}

/**
 * 支持的音频格式
 */
export const SUPPORTED_AUDIO_FORMATS = ['.mp3', '.flac', '.wav', '.ogg'] as const

/**
 * 音频格式类型
 */
export type AudioFormat = typeof SUPPORTED_AUDIO_FORMATS[number]

/**
 * 检查文件扩展名是否为支持的音频格式
 */
export function isSupportedAudioFormat(extension: string): boolean {
  return SUPPORTED_AUDIO_FORMATS.includes(extension.toLowerCase() as AudioFormat)
}

/**
 * 从文件路径生成唯一 ID
 */
export function generateTrackId(filePath: string): string {
  // 简单的哈希函数
  let hash = 0
  for (let i = 0; i < filePath.length; i++) {
    const char = filePath.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36)
}

/**
 * 从文件路径提取文件名（不含扩展名）
 */
export function extractFileName(filePath: string): string {
  const parts = filePath.split(/[/\\]/)
  const fileName = parts[parts.length - 1]
  const lastDotIndex = fileName.lastIndexOf('.')
  return lastDotIndex > 0 ? fileName.substring(0, lastDotIndex) : fileName
}

/**
 * 从文件路径提取扩展名
 */
export function extractFileExtension(filePath: string): string {
  const lastDotIndex = filePath.lastIndexOf('.')
  return lastDotIndex > 0 ? filePath.substring(lastDotIndex) : ''
}

/**
 * 格式化时间（秒）为 mm:ss 格式
 */
export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) {
    return '00:00'
  }
  
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * 解析时间字符串（mm:ss 或 mm:ss.xx）为秒数
 */
export function parseTime(timeStr: string): number {
  const parts = timeStr.split(':')
  if (parts.length !== 2) {
    return 0
  }
  
  const minutes = parseInt(parts[0], 10)
  const seconds = parseFloat(parts[1])
  
  if (isNaN(minutes) || isNaN(seconds)) {
    return 0
  }
  
  return minutes * 60 + seconds
}
