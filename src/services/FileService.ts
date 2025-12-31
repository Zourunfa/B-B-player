/**
 * 文件服务
 * 负责文件系统操作，包括文件夹选择、文件扫描和歌词读取
 */

import { open } from '@tauri-apps/api/dialog'
import { readDir, readTextFile } from '@tauri-apps/api/fs'
import {
  AudioTrack,
  isSupportedAudioFormat,
  generateTrackId,
  extractFileName,
  extractFileExtension,
} from '@/types'

export class FileService {
  /**
   * 选择文件夹
   * 使用 Tauri dialog API 打开文件夹选择对话框
   * @returns 选择的文件夹路径，如果用户取消则返回 null
   */
  async selectFolder(): Promise<string | null> {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: '选择音乐文件夹',
      })

      // open 返回 string | string[] | null
      if (typeof selected === 'string') {
        return selected
      }

      return null
    } catch (error) {
      console.error('选择文件夹失败:', error)
      throw new Error(`选择文件夹失败: ${error}`)
    }
  }

  /**
   * 递归扫描音频文件
   * @param dirPath 目录路径
   * @returns 音频文件列表
   */
  async scanAudioFiles(dirPath: string): Promise<AudioTrack[]> {
    try {
      const audioFiles: AudioTrack[] = []
      await this.scanDirectory(dirPath, audioFiles)
      return audioFiles
    } catch (error) {
      console.error('扫描音频文件失败:', error)
      throw new Error(`扫描音频文件失败: ${error}`)
    }
  }

  /**
   * 递归扫描目录（内部方法）
   * @param dirPath 目录路径
   * @param audioFiles 累积的音频文件列表
   */
  private async scanDirectory(
    dirPath: string,
    audioFiles: AudioTrack[]
  ): Promise<void> {
    try {
      const entries = await readDir(dirPath, { recursive: false })

      for (const entry of entries) {
        if (entry.children) {
          // 这是一个目录，递归扫描
          await this.scanDirectory(entry.path, audioFiles)
        } else {
          // 这是一个文件，检查是否为音频文件
          const extension = extractFileExtension(entry.path)

          if (isSupportedAudioFormat(extension)) {
            const track: AudioTrack = {
              id: generateTrackId(entry.path),
              name: extractFileName(entry.path),
              path: entry.path,
              extension: extension,
              duration: 0, // 初始为 0，需要加载音频后才能获取
              hasLyrics: await this.checkLyricsExists(entry.path),
            }
            audioFiles.push(track)
          }
        }
      }
    } catch (error) {
      // 如果某个目录无法访问，记录错误但继续扫描其他目录
      console.warn(`无法访问目录 ${dirPath}:`, error)
    }
  }

  /**
   * 读取歌词文件
   * @param audioPath 音频文件路径
   * @returns 歌词文件内容，如果不存在则返回 null
   */
  async readLyricsFile(audioPath: string): Promise<string | null> {
    try {
      const lyricsPath = this.getLyricsPath(audioPath)

      // 尝试读取歌词文件
      const content = await readTextFile(lyricsPath)
      return content
    } catch (error) {
      // 文件不存在或读取失败
      return null
    }
  }

  /**
   * 检查歌词文件是否存在
   * @param audioPath 音频文件路径
   * @returns 是否存在歌词文件
   */
  private async checkLyricsExists(audioPath: string): Promise<boolean> {
    try {
      const lyricsPath = this.getLyricsPath(audioPath)
      // 尝试读取文件，如果成功则存在
      await readTextFile(lyricsPath)
      return true
    } catch {
      return false
    }
  }

  /**
   * 获取歌词文件路径
   * @param audioPath 音频文件路径
   * @returns 歌词文件路径（.lrc）
   */
  private getLyricsPath(audioPath: string): string {
    const lastDotIndex = audioPath.lastIndexOf('.')
    if (lastDotIndex > 0) {
      return audioPath.substring(0, lastDotIndex) + '.lrc'
    }
    return audioPath + '.lrc'
  }

  /**
   * 检查文件是否存在
   * @param path 文件路径
   * @returns 文件是否存在
   */
  async fileExists(path: string): Promise<boolean> {
    try {
      await readTextFile(path)
      return true
    } catch {
      return false
    }
  }
}

// 导出单例实例
export const fileService = new FileService()
