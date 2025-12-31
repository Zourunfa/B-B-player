/**
 * 音频服务
 * 封装 HTML5 Audio API，提供音频播放控制功能
 */

import { convertFileSrc } from '@tauri-apps/api/tauri'

export class AudioService {
  private audio: HTMLAudioElement
  private currentFilePath: string | null = null

  constructor() {
    this.audio = new Audio()
    // 设置默认属性
    this.audio.preload = 'metadata'
  }

  /**
   * 加载音频文件
   * 支持 public 文件夹的相对路径和 Tauri 文件路径
   * 
   * @param filePath 音频文件路径
   * @returns Promise，在音频元数据加载完成后 resolve
   */
  async load(filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        let audioUrl: string
        
        // 判断是否为 public 文件夹的路径
        if (filePath.startsWith('/')) {
          // public 文件夹路径，直接使用
          audioUrl = filePath
        } else {
          // Tauri 文件路径，需要转换
          audioUrl = convertFileSrc(filePath)
        }
        
        // 设置音频源
        this.audio.src = audioUrl
        this.currentFilePath = filePath

        // 监听元数据加载完成事件
        const onLoadedMetadata = () => {
          this.audio.removeEventListener('loadedmetadata', onLoadedMetadata)
          this.audio.removeEventListener('error', onError)
          resolve()
        }

        // 监听加载错误
        const onError = () => {
          this.audio.removeEventListener('loadedmetadata', onLoadedMetadata)
          this.audio.removeEventListener('error', onError)
          reject(new Error(`加载音频文件失败: ${filePath}`))
        }

        this.audio.addEventListener('loadedmetadata', onLoadedMetadata)
        this.audio.addEventListener('error', onError)

        // 开始加载
        this.audio.load()
      } catch (error) {
        reject(error)
      }
    })
  }

  /**
   * 播放音频
   */
  play(): void {
    if (this.audio.src) {
      this.audio.play().catch((error) => {
        console.error('播放失败:', error)
      })
    }
  }

  /**
   * 暂停播放
   */
  pause(): void {
    this.audio.pause()
  }

  /**
   * 跳转到指定时间
   * @param time 目标时间（秒）
   */
  seek(time: number): void {
    if (isFinite(time) && time >= 0) {
      // 限制在有效范围内
      const duration = this.getDuration()
      this.audio.currentTime = Math.min(time, duration)
    }
  }

  /**
   * 设置音量
   * @param volume 音量值 (0-100)
   */
  setVolume(volume: number): void {
    // 将 0-100 转换为 0-1
    const normalizedVolume = Math.max(0, Math.min(100, volume)) / 100
    this.audio.volume = normalizedVolume
  }

  /**
   * 获取当前播放时间
   * @returns 当前时间（秒）
   */
  getCurrentTime(): number {
    return this.audio.currentTime || 0
  }

  /**
   * 获取音频总时长
   * @returns 总时长（秒）
   */
  getDuration(): number {
    return this.audio.duration || 0
  }

  /**
   * 获取当前音量
   * @returns 音量值 (0-100)
   */
  getVolume(): number {
    return Math.round(this.audio.volume * 100)
  }

  /**
   * 检查是否正在播放
   * @returns 是否正在播放
   */
  isPlaying(): boolean {
    return !this.audio.paused && !this.audio.ended
  }

  /**
   * 监听播放结束事件
   * @param callback 回调函数
   */
  onEnded(callback: () => void): void {
    this.audio.addEventListener('ended', callback)
  }

  /**
   * 移除播放结束事件监听
   * @param callback 回调函数
   */
  offEnded(callback: () => void): void {
    this.audio.removeEventListener('ended', callback)
  }

  /**
   * 监听时间更新事件
   * @param callback 回调函数，接收当前时间
   */
  onTimeUpdate(callback: (time: number) => void): void {
    const handler = () => {
      callback(this.getCurrentTime())
    }
    this.audio.addEventListener('timeupdate', handler)
  }

  /**
   * 移除时间更新事件监听
   * @param callback 回调函数
   */
  offTimeUpdate(callback: () => void): void {
    this.audio.removeEventListener('timeupdate', callback)
  }

  /**
   * 监听加载完成事件
   * @param callback 回调函数
   */
  onLoadedMetadata(callback: () => void): void {
    this.audio.addEventListener('loadedmetadata', callback)
  }

  /**
   * 监听错误事件
   * @param callback 回调函数
   */
  onError(callback: (error: Event) => void): void {
    this.audio.addEventListener('error', callback)
  }

  /**
   * 获取当前加载的文件路径
   * @returns 文件路径
   */
  getCurrentFilePath(): string | null {
    return this.currentFilePath
  }

  /**
   * 销毁音频实例
   */
  destroy(): void {
    this.pause()
    this.audio.src = ''
    this.currentFilePath = null
  }
}

// 导出单例实例
export const audioService = new AudioService()
