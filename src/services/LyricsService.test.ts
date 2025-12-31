import { describe, it, expect, beforeEach } from 'vitest'
import { LyricsService } from './LyricsService'

describe('LyricsService', () => {
  let service: LyricsService

  beforeEach(() => {
    service = new LyricsService()
  })

  describe('parseLRC', () => {
    it('should parse standard LRC format', () => {
      const lrc = `[00:12.00]第一句歌词
[00:17.20]第二句歌词
[00:21.10]第三句歌词`

      const result = service.parseLRC(lrc)

      expect(result).toHaveLength(3)
      expect(result[0]).toEqual({ time: 12.0, text: '第一句歌词' })
      expect(result[1]).toEqual({ time: 17.2, text: '第二句歌词' })
      expect(result[2]).toEqual({ time: 21.1, text: '第三句歌词' })
    })

    it('should parse LRC without milliseconds', () => {
      const lrc = `[00:12]第一句歌词
[00:17]第二句歌词`

      const result = service.parseLRC(lrc)

      expect(result).toHaveLength(2)
      expect(result[0]).toEqual({ time: 12.0, text: '第一句歌词' })
      expect(result[1]).toEqual({ time: 17.0, text: '第二句歌词' })
    })

    it('should handle multiple timestamps on same line', () => {
      const lrc = '[00:12.00][00:24.00]重复的歌词'

      const result = service.parseLRC(lrc)

      expect(result).toHaveLength(2)
      expect(result[0]).toEqual({ time: 12.0, text: '重复的歌词' })
      expect(result[1]).toEqual({ time: 24.0, text: '重复的歌词' })
    })

    it('should ignore empty lines', () => {
      const lrc = `[00:12.00]第一句

[00:17.20]第二句

`

      const result = service.parseLRC(lrc)

      expect(result).toHaveLength(2)
    })

    it('should ignore lines without timestamps', () => {
      const lrc = `[ti:歌曲标题]
[ar:艺术家]
[00:12.00]第一句歌词
这行没有时间戳
[00:17.20]第二句歌词`

      const result = service.parseLRC(lrc)

      expect(result).toHaveLength(2)
      expect(result[0].text).toBe('第一句歌词')
      expect(result[1].text).toBe('第二句歌词')
    })

    it('should sort lyrics by time', () => {
      const lrc = `[00:17.20]第二句
[00:12.00]第一句
[00:21.10]第三句`

      const result = service.parseLRC(lrc)

      expect(result[0].time).toBe(12.0)
      expect(result[1].time).toBe(17.2)
      expect(result[2].time).toBe(21.1)
    })

    it('should return empty array for empty content', () => {
      expect(service.parseLRC('')).toEqual([])
      expect(service.parseLRC('   ')).toEqual([])
    })

    it('should handle special characters in lyrics', () => {
      const lrc = '[00:12.00]歌词 with English & 特殊字符！@#$%'

      const result = service.parseLRC(lrc)

      expect(result).toHaveLength(1)
      expect(result[0].text).toBe('歌词 with English & 特殊字符！@#$%')
    })
  })

  describe('getActiveLyricIndex', () => {
    const lyrics = [
      { time: 10.0, text: '第一句' },
      { time: 15.0, text: '第二句' },
      { time: 20.0, text: '第三句' },
      { time: 25.0, text: '第四句' },
    ]

    it('should return correct index for exact time match', () => {
      expect(service.getActiveLyricIndex(lyrics, 15.0)).toBe(1)
      expect(service.getActiveLyricIndex(lyrics, 20.0)).toBe(2)
    })

    it('should return correct index for time between lyrics', () => {
      expect(service.getActiveLyricIndex(lyrics, 12.5)).toBe(0)
      expect(service.getActiveLyricIndex(lyrics, 17.0)).toBe(1)
      expect(service.getActiveLyricIndex(lyrics, 22.5)).toBe(2)
    })

    it('should return -1 for time before first lyric', () => {
      expect(service.getActiveLyricIndex(lyrics, 5.0)).toBe(-1)
      expect(service.getActiveLyricIndex(lyrics, 0)).toBe(-1)
    })

    it('should return last index for time after last lyric', () => {
      expect(service.getActiveLyricIndex(lyrics, 30.0)).toBe(3)
      expect(service.getActiveLyricIndex(lyrics, 100.0)).toBe(3)
    })

    it('should return -1 for empty lyrics', () => {
      expect(service.getActiveLyricIndex([], 10.0)).toBe(-1)
    })
  })

  describe('formatToLRC', () => {
    it('should format lyrics to LRC format', () => {
      const lyrics = [
        { time: 12.0, text: '第一句歌词' },
        { time: 17.2, text: '第二句歌词' },
      ]

      const result = service.formatToLRC(lyrics)

      expect(result).toContain('[00:12.00]第一句歌词')
      expect(result).toContain('[00:17.20]第二句歌词')
    })

    it('should handle minutes correctly', () => {
      const lyrics = [{ time: 125.5, text: '歌词' }]

      const result = service.formatToLRC(lyrics)

      expect(result).toContain('[02:05.50]歌词')
    })

    it('should return empty string for empty lyrics', () => {
      expect(service.formatToLRC([])).toBe('')
    })

    it('should pad numbers with zeros', () => {
      const lyrics = [{ time: 5.05, text: '歌词' }]

      const result = service.formatToLRC(lyrics)

      expect(result).toContain('[00:05.05]歌词')
    })
  })

  describe('isValidLRC', () => {
    it('should return true for valid LRC content', () => {
      expect(service.isValidLRC('[00:12.00]歌词')).toBe(true)
      expect(service.isValidLRC('[00:12]歌词')).toBe(true)
      expect(service.isValidLRC('[ti:标题]\n[00:12.00]歌词')).toBe(true)
    })

    it('should return false for invalid LRC content', () => {
      expect(service.isValidLRC('')).toBe(false)
      expect(service.isValidLRC('   ')).toBe(false)
      expect(service.isValidLRC('没有时间戳的文本')).toBe(false)
      expect(service.isValidLRC('[invalid]文本')).toBe(false)
    })
  })

  describe('round trip consistency', () => {
    it('should maintain time and text after parse and format', () => {
      const originalLRC = `[00:12.00]第一句歌词
[00:17.20]第二句歌词
[00:21.10]第三句歌词`

      const parsed = service.parseLRC(originalLRC)
      const formatted = service.formatToLRC(parsed)
      const reparsed = service.parseLRC(formatted)

      expect(reparsed).toEqual(parsed)
    })
  })
})
