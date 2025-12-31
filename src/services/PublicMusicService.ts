/**
 * Public 音乐文件服务
 * 直接从 public/mp3 文件夹加载音乐
 */

import type { AudioTrack } from '@/types'
import { generateTrackId, extractFileName, extractFileExtension } from '@/types'

export class PublicMusicService {
  private readonly musicFolder = '/mp3'

  /**
   * 获取 public/mp3 文件夹下的所有音频文件
   */
  async getMusicList(): Promise<AudioTrack[]> {
    try {
      console.log('开始加载音乐列表...')
      // 在浏览器环境中，我们需要手动列出文件
      // 由于无法直接读取 public 文件夹，我们需要预定义文件列表
      const files = await this.fetchMusicFiles()
      console.log('找到的文件:', files)
      
      const tracks: AudioTrack[] = files.map(file => ({
        id: generateTrackId(file),
        name: extractFileName(file),
        path: `${this.musicFolder}/${file}`,
        extension: extractFileExtension(file),
        duration: 0,
        hasLyrics: false, // 稍后检查
      }))

      console.log('生成的曲目列表:', tracks)
      return tracks
    } catch (error) {
      console.error('加载音乐列表失败:', error)
      return []
    }
  }

  /**
   * 获取音频文件列表
   * 注意：在生产环境中，你需要提供一个 API 或配置文件来列出文件
   */
  private async fetchMusicFiles(): Promise<string[]> {
    // 方案1: 从配置文件读取
    try {
      const response = await fetch('/mp3/playlist.json')
      if (response.ok) {
        const data = await response.json()
        return data.files || []
      }
    } catch (e) {
      console.log('未找到 playlist.json，使用默认列表')
    }

    // 方案2: 返回默认列表（你需要手动维护）
    return [
      '王菲 - 容易受伤的女人.ncm',
      // 在这里添加更多文件
    ]
  }

  /**
   * 检查歌词文件是否存在
   */
  async checkLyricsExists(audioPath: string): Promise<boolean> {
    const lyricsPath = audioPath.replace(/\.[^.]+$/, '.lrc')
    try {
      const response = await fetch(lyricsPath, { method: 'HEAD' })
      return response.ok
    } catch {
      return false
    }
  }

  /**
   * 读取歌词文件
   */
  async readLyricsFile(audioPath: string): Promise<string | null> {
    const lyricsPath = audioPath.replace(/\.[^.]+$/, '.lrc')
    try {
      const response = await fetch(lyricsPath)
      if (response.ok) {
        return await response.text()
      }
      return null
    } catch {
      return null
    }
  }
}

export const publicMusicService = new PublicMusicService()
