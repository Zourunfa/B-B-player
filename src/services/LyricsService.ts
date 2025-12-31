/**
 * 歌词服务
 * 负责 LRC 格式歌词的解析、格式化和时间同步
 */

import { LyricLine } from '@/types'

export class LyricsService {
  /**
   * 解析 LRC 格式歌词
   * LRC 格式示例：
   * [00:12.00]第一句歌词
   * [00:17.20]第二句歌词
   * 
   * @param content LRC 文件内容
   * @returns 解析后的歌词行数组，按时间排序
   */
  parseLRC(content: string): LyricLine[] {
    if (!content || content.trim() === '') {
      return []
    }

    const lines: LyricLine[] = []
    const lrcLines = content.split('\n')

    // LRC 时间戳正则：[mm:ss.xx] 或 [mm:ss]
    const timeRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/g

    for (const line of lrcLines) {
      const trimmedLine = line.trim()
      if (!trimmedLine) {
        continue
      }

      // 查找所有时间戳
      const timestamps: number[] = []
      let match: RegExpExecArray | null

      // 重置正则表达式的 lastIndex
      timeRegex.lastIndex = 0

      while ((match = timeRegex.exec(trimmedLine)) !== null) {
        const minutes = parseInt(match[1], 10)
        const seconds = parseInt(match[2], 10)
        const milliseconds = match[3] ? parseInt(match[3].padEnd(3, '0'), 10) : 0

        const totalSeconds = minutes * 60 + seconds + milliseconds / 1000
        timestamps.push(totalSeconds)
      }

      // 提取歌词文本（移除所有时间戳）
      const text = trimmedLine.replace(/\[\d{2}:\d{2}(?:\.\d{2,3})?\]/g, '').trim()

      // 如果有时间戳和文本，添加到结果中
      if (timestamps.length > 0 && text) {
        for (const time of timestamps) {
          lines.push({ time, text })
        }
      }
    }

    // 按时间排序
    lines.sort((a, b) => a.time - b.time)

    return lines
  }

  /**
   * 根据时间获取当前歌词索引
   * 返回时间戳小于等于当前时间的最后一行歌词的索引
   * 
   * @param lyrics 歌词列表
   * @param currentTime 当前播放时间（秒）
   * @returns 当前歌词索引，如果没有则返回 -1
   */
  getActiveLyricIndex(lyrics: LyricLine[], currentTime: number): number {
    if (!lyrics || lyrics.length === 0) {
      return -1
    }

    // 找到时间戳小于等于当前时间的最后一行
    let activeIndex = -1

    for (let i = 0; i < lyrics.length; i++) {
      if (lyrics[i].time <= currentTime) {
        activeIndex = i
      } else {
        // 因为歌词已按时间排序，后面的都会更大
        break
      }
    }

    return activeIndex
  }

  /**
   * 格式化歌词为 LRC 格式
   * 用于测试往返一致性
   * 
   * @param lyrics 歌词列表
   * @returns LRC 格式字符串
   */
  formatToLRC(lyrics: LyricLine[]): string {
    if (!lyrics || lyrics.length === 0) {
      return ''
    }

    const lines: string[] = []

    for (const lyric of lyrics) {
      const minutes = Math.floor(lyric.time / 60)
      const seconds = lyric.time % 60
      const wholeSeconds = Math.floor(seconds)
      const milliseconds = Math.round((seconds - wholeSeconds) * 100)

      const timeTag = `[${minutes.toString().padStart(2, '0')}:${wholeSeconds
        .toString()
        .padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}]`

      lines.push(`${timeTag}${lyric.text}`)
    }

    return lines.join('\n')
  }

  /**
   * 验证 LRC 内容是否有效
   * @param content LRC 文件内容
   * @returns 是否为有效的 LRC 格式
   */
  isValidLRC(content: string): boolean {
    if (!content || content.trim() === '') {
      return false
    }

    // 至少要有一个有效的时间戳
    const timeRegex = /\[\d{2}:\d{2}(?:\.\d{2,3})?\]/
    return timeRegex.test(content)
  }
}

// 导出单例实例
export const lyricsService = new LyricsService()
